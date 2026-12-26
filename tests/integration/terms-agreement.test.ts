import type { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { io, type Socket } from "socket.io-client";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { TERMS_API } from "../../packages/shared/src/terms";
import { fakeAccounts } from "../helpers/accounts";
import { as, openDatabase, signUp, type Player } from "./player-trail";

// Which version of the Terms a player agreed to, and when: the records
// (migration 20261226150000) and the two routes (legal/terms-routes.ts).
const FILE = "supabase/migrations/20261226150000_terms_agreements.sql";
const V1 = "2027-01-15";
const V2 = "2027-06-01";

let db: PGlite;
const ana: Player = {
  id: "a3a3a3a3-0000-4000-8000-00000000ac01",
  name: "Anazul",
};
const ben: Player = {
  id: "a3a3a3a3-0000-4000-8000-00000000ac02",
  name: "Benito",
};
async function asPlayer(who: Player, sql: string, args: unknown[] = []) {
  await as(db, who.id);
  return (await db.query(sql, args)).rows;
}
const agree = (who: Player, version: unknown) =>
  asPlayer(who, "select public.arena_agree_terms($1)", [version]);
const agreed = async (who: Player) =>
  (
    (await asPlayer(who, "select public.arena_my_terms() as r")) as {
      r: string | null;
    }[]
  )[0].r;
async function rows() {
  await db.exec("reset role");
  return (
    await db.query<{ player_id: string; version: string; agreed_at: Date }>(
      "select player_id, version, agreed_at from public.arena_terms_agreements order by player_id, version",
    )
  ).rows;
}

beforeAll(async () => {
  db = await openDatabase();
  await signUp(db, ana);
  await signUp(db, ben);
}, 120000);
afterAll(async () => db.close());

it("keeps each player's own version and time, the first time it was agreed to", async () => {
  expect(await agreed(ana)).toBeNull();
  await agree(ana, V1);
  const [first] = await rows();
  expect(first).toMatchObject({ player_id: ana.id, version: V1 });
  expect(Date.now() - +new Date(first.agreed_at)).toBeLessThan(60_000);
  await agree(ana, V1);
  expect(await rows()).toEqual([first]);
  expect(await agreed(ana)).toBe(V1);
  expect(await agreed(ben)).toBeNull();
  // A newer version is another line: the older one stays on record.
  await agree(ana, V2);
  expect(await agreed(ana)).toBe(V2);
  expect((await rows()).map((r) => r.version)).toEqual([V1, V2]);
});

it("takes a day only, through its function only", async () => {
  for (const version of ["", "soon", "2027-1-5", null])
    await expect(agree(ben, version)).rejects.toThrow(/terms version/i);
  await expect(
    asPlayer(ben, "select * from public.arena_terms_agreements"),
  ).rejects.toThrow(/permission denied/);
  await db.exec("reset role;set role anon");
  await expect(db.query("select public.arena_my_terms()")).rejects.toThrow(
    /permission denied/,
  );
});

it("is safe to run again, and goes with the account", async () => {
  const before = await rows();
  expect(before.length).toBeGreaterThan(0);
  await db.exec(await readFile(FILE, "utf8"));
  expect(await rows()).toEqual(before);
  await db.query("delete from auth.users where id=$1", [ana.id]);
  expect(await rows()).toEqual([]);
});

let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  asked: string[],
  saved: string | null,
  socket: Socket | undefined;
async function start(termsVersion: string | null) {
  await server?.close();
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    connectionLog: () => {},
    termsVersion,
  });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
}
beforeEach(async () => {
  accounts = fakeAccounts();
  asked = [];
  saved = null;
  const other = accounts.provider.rpc;
  accounts.provider.rpc = async (token, name, args) => {
    if (!name.endsWith("_terms")) return other(token, name, args);
    asked.push(name);
    if (name === "arena_agree_terms") saved = String(args.p_version);
    return name === "arena_my_terms" ? saved : null;
  };
  await start(V2);
});
afterEach(async () => {
  socket?.disconnect();
  socket = undefined;
  await server.close();
});
const call = (token: string | null, body?: unknown, path: string = TERMS_API) =>
  fetch(url + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

it("tells the version in force and the one you agreed to, and keeps your yes", async () => {
  const { token } = accounts.add(false);
  const before = await call(token);
  expect(before.headers.get("cache-control")).toBe("no-store");
  expect(await before.json()).toEqual({ version: V2, agreed: null });
  expect((await call(token, { version: V2 })).status).toBe(200);
  expect(await (await call(token)).json()).toEqual({ version: V2, agreed: V2 });
});

it("needs a login, and takes a yes to the version in force only", async () => {
  expect((await call(null)).status).toBe(401);
  expect((await call(null, { version: V2 })).status).toBe(401);
  const { token } = accounts.add(false);
  expect((await call(token, { version: V1 })).status).toBe(409);
  expect((await call(token, {})).status).toBe(400);
  expect(saved).toBeNull();
});

it("asks nothing while no Terms page is in force", async () => {
  await start(null);
  const { token } = accounts.add(false);
  expect(await (await call(token)).json()).toEqual({
    version: null,
    agreed: null,
  });
  expect((await call(token, { version: V2 })).status).toBe(409);
  expect(asked).toEqual([]);
});

it("never refuses a player who hasn't agreed: apps 1.0 and 1.1 don't ask", async () => {
  const { token } = accounts.add(false);
  expect((await call(token, undefined, "/api/account")).status).toBe(200);
  socket = io(url, {
    transports: ["websocket"],
    auth: { accessToken: token },
    reconnection: false,
  });
  await new Promise<void>((resolve, reject) => {
    socket!.once("connect", resolve);
    socket!.once("connect_error", reject);
  });
  const room = await socket
    .timeout(5000)
    .emitWithAck("create", { name: "One" });
  expect(room).toMatchObject({ ok: true });
  // Nothing on the way in even looked.
  expect(asked).toEqual([]);
});
