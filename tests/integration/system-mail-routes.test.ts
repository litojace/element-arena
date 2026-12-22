import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";

// System mail's routes (apps/server/src/mail/routes.ts): shapes checked
// before the database is asked, admins only where it sends, open games
// told when mail comes (everyone's, or one account's), and a claim's answer
// checked before it goes back. The database's own rules are in
// system-mail.test.ts.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  calls: [string, Record<string, unknown>][],
  sockets: Socket[];
const GIVEN = {
  coins: 500,
  shards: null,
  items: [],
  titles: [],
  alreadyOwned: ["Candy Frame"],
};
beforeEach(async () => {
  accounts = fakeAccounts();
  calls = [];
  sockets = [];
  accounts.provider.rpc = async (_token, name, args) => {
    calls.push([name, args]);
    if (name === "arena_admin_send_mail") return { id: 7, reach: 12 };
    if (name === "arena_admin_end_mail") return null;
    if (name === "arena_admin_mail") return [];
    if (name === "arena_my_mail")
      return { now: "2026-12-17T03:00:00Z", mail: [] };
    if (name === "arena_mail_read") return null;
    if (name === "arena_mail_claim") return GIVEN;
    throw new Error(`unexpected ${name}`);
  };
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
});
afterEach(async () => {
  for (const s of sockets) s.disconnect();
  await server.close();
});
const request = (token: string, path: string, body?: unknown) =>
  fetch(`${url}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
/** An open game, signed in with `token` (or a guest's, without). */
async function game(token?: string) {
  const socket = io(url, {
    forceNew: true,
    transports: ["websocket"],
    auth: token ? { accessToken: token } : {},
  });
  sockets.push(socket);
  await new Promise<void>((resolve) => socket.on("connect", () => resolve()));
  return socket;
}
const heard = (socket: Socket) => {
  let n = 0;
  socket.on("mail", () => n++);
  return () => n;
};
const settle = () => new Promise((r) => setTimeout(r, 150));
const MAIL = {
  title: "Sorry for the wait!",
  body: "Maintenance ran long.",
  gift: { coins: 500 },
  audience: "all",
  playerId: null,
  hours: 72,
};

it("sends to everyone and tells every open game", async () => {
  const { token } = accounts.add(true);
  const count = heard(await game());
  const response = await request(token, "/api/admin/mail", MAIL);
  expect(response.status).toBe(200);
  expect(calls).toEqual([
    [
      "arena_admin_send_mail",
      {
        p_title: "Sorry for the wait!",
        p_body: "Maintenance ran long.",
        p_gift: { coins: 500 },
        p_player: null,
        p_hours: 72,
        p_include_new: false,
        p_translations: {},
      },
    ],
  ]);
  await settle();
  expect(count()).toBe(1);
});

it("tells only that account's games about a personal mail", async () => {
  const { token } = accounts.add(true);
  const ana = accounts.add(false);
  const nova = accounts.add(false);
  const anaHeard = heard(await game(ana.token));
  const novaHeard = heard(await game(nova.token));
  expect(
    (
      await request(token, "/api/admin/mail", {
        ...MAIL,
        audience: "player",
        playerId: ana.account.id,
      })
    ).status,
  ).toBe(200);
  await settle();
  expect(anaHeard()).toBe(1);
  expect(novaHeard()).toBe(0);
});

it("refuses bad mail before the database, and is for admins only", async () => {
  const player = accounts.add(false);
  expect((await request(player.token, "/api/admin/mail", MAIL)).status).toBe(
    403,
  );
  expect((await request(player.token, "/api/admin/mail")).status).toBe(403);
  expect(
    (await request(player.token, "/api/admin/mail/end", { id: 1 })).status,
  ).toBe(403);
  const { token } = accounts.add(true);
  for (const bad of [
    { ...MAIL, title: "Hi" },
    { ...MAIL, hours: 0 },
    { ...MAIL, hours: 24 * 61 },
    { ...MAIL, gift: { coins: 50_001 } },
    { ...MAIL, gift: { shards: { champion: "pangrove", amount: 501 } } },
    { ...MAIL, gift: { gems: 5 } },
    { ...MAIL, translations: { fr: { title: "Bonjour", body: "Salut" } } },
    { ...MAIL, translations: { vi: { title: "Xin lỗi", body: "" } } },
    { ...MAIL, audience: "player" },
    { ...MAIL, playerId: "00000000-0000-4000-8000-000000000001" },
    {
      ...MAIL,
      audience: "player",
      playerId: "00000000-0000-4000-8000-000000000001",
      includeNew: true,
    },
  ])
    expect(
      (await request(token, "/api/admin/mail", bad)).status,
      JSON.stringify(bad),
    ).toBe(400);
  expect(calls).toEqual([]);
});

it("claims with the player's own login and checks the answer", async () => {
  const player = accounts.add(false);
  const response = await request(player.token, "/api/mail/claim", { id: 7 });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(GIVEN);
  expect(calls).toEqual([["arena_mail_claim", { p_id: 7 }]]);
  // Only an id, nothing else (no player, no amount).
  expect(
    (
      await request(player.token, "/api/mail/claim", {
        id: 7,
        coins: 50_000,
      })
    ).status,
  ).toBe(400);
  expect(
    (await request(player.token, "/api/mail/read", { ids: [] })).status,
  ).toBe(400);
});
