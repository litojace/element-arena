/**
 * Who is dealt the Spire's golden blessings: only a player whose app said it
 * knows them when it connected (`rares`, client-caps.ts). An app shipped
 * before them, in the same party, is dealt ordinary cards, and so is a player
 * who comes back on one while golden cards lie on the table.
 */
import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import type { SpireArena } from "../../apps/server/src/spire";
import {
  COURTS_VERSION,
  RULES,
  type Reply,
} from "../../packages/shared/src/index";
import {
  SPIRE_BLESSINGS,
  type SpireBlessingId,
} from "../../packages/shared/src/spire";
import { SPIRE_RARES_VERSION } from "../../packages/shared/src/spire-rares";
import { fakeAccounts, fakeSpire } from "../helpers/accounts";

let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  spire: ReturnType<typeof fakeSpire>,
  url: string,
  clients: Socket[];

/** A climber who has beaten zone 1's elite, on an app that knows them or not. */
function climber() {
  const { account, token } = accounts.add(false);
  spire.members[account.id] = {
    checkpoint: 1,
    highestFloor: 5,
    clears: { grumblecrag: 1 },
  };
  return token;
}
async function connect(token: string, rares: boolean) {
  const socket = io(url, {
    auth: {
      accessToken: token,
      courts: COURTS_VERSION,
      ...(rares ? { rares: SPIRE_RARES_VERSION } : {}),
    },
    transports: ["websocket"],
    reconnection: false,
  });
  clients.push(socket);
  await new Promise<void>((resolve, reject) => {
    socket.once("connect", resolve);
    socket.once("connect_error", reject);
  });
  return socket;
}
const emit = (socket: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply>((resolve, reject) =>
    socket
      .timeout(2000)
      .emit(event, data, (error: Error | null, value: Reply) =>
        error ? reject(error) : resolve(value),
      ),
  );
const settle = () => new Promise((r) => setTimeout(r, 60));
const golden = (ids: readonly SpireBlessingId[] = []) =>
  ids.filter((id) => SPIRE_BLESSINGS[id].rare).length;

beforeEach(async () => {
  accounts = fakeAccounts();
  spire = fakeSpire(accounts.provider);
  clients = [];
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((r) => server.http.listen(0, "127.0.0.1", r));
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
});
afterEach(async () => {
  for (const client of clients) client.disconnect();
  await server.close();
});

/** A party resumed past the elite, at the choice its floor leaves. */
async function atTheElitesGift() {
  const tokens = { knows: climber(), old: climber() };
  const knows = await connect(tokens.knows, true),
    old = await connect(tokens.old, false);
  const made = await emit(knows, "create", {
    name: "Nova",
    mode: "raid",
    spire: 1,
  });
  expect(made.ok, JSON.stringify(made)).toBe(true);
  expect((await emit(old, "join", { name: "Olly", code: made.code })).ok).toBe(
    true,
  );
  await emit(knows, "ready");
  await emit(old, "ready");
  await settle();
  const room = server.rooms.get(made.code!) as unknown as SpireArena;
  for (const p of room.heroes()) room.acknowledgeInstructions(p.id);
  const s = room.raid.spire!,
    // In the order they sat down.
    [nova, olly] = room.heroes().map((p) => p.id);
  for (let t = 0; t < 200 && (s.catchUp?.round ?? 0) < 5; t += 1 / RULES.tick) {
    if (s.catchUp && s.catchUp.round < 5)
      for (const id of [nova, olly])
        if (s.offers[id]) {
          if (id === olly) expect(golden(s.offers[id])).toBe(0);
          // Never a golden one: two taken early leave a climber without a
          // heal or a pet fewer than the elite's three.
          room.pickRite(
            id,
            s.offers[id].find((card) => !SPIRE_BLESSINGS[card].rare)!,
          );
        }
    room.tick(1 / RULES.tick);
  }
  expect(s.catchUp?.round).toBe(5);
  return { room, s, nova, olly, tokens, knows, host: made };
}

it("deals the elite's golden three to an app that knows them, never to an older one beside it", async () => {
  const { s, nova, olly } = await atTheElitesGift();
  expect(golden(s.offers[nova])).toBe(3);
  expect(s.offers[olly]).toHaveLength(3);
  expect(golden(s.offers[olly])).toBe(0);
});

it("deals ordinary cards again to a player who comes back on an older app", async () => {
  const { s, nova, tokens, knows, host } = await atTheElitesGift();
  knows.disconnect();
  await settle();
  const back = await connect(tokens.knows, false);
  expect((await emit(back, "resume", { token: host.token })).ok).toBe(true);
  expect(s.offers[nova]).toHaveLength(3);
  expect(golden(s.offers[nova])).toBe(0);
});
