/**
 * PvP courts in the match state (docs/superpowers/specs/2026-12-04-pvp-
 * courts-redesign-design.md): a client that sends `courts: 1` at connect
 * is sent each match's court; a room with any seat whose client didn't
 * plays the courts old builds know, and is sent none.
 */
import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";
import type { Reply, WireSnapshot } from "../../packages/shared/src/index";

let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  clients: Socket[];
const emit = (
  socket: Socket,
  event: string,
  data: unknown = {},
): Promise<Reply> =>
  new Promise((resolve, reject) =>
    socket
      .timeout(2000)
      .emit(event, data, (error: Error | null, value: Reply) =>
        error ? reject(error) : resolve(value),
      ),
  );
const connect = async (courts: boolean, token = accounts.add(false).token) => {
  const socket = io(url, {
    auth: { accessToken: token, ...(courts ? { courts: 1 } : {}) },
    transports: ["websocket"],
    reconnection: false,
  });
  clients.push(socket);
  const states: WireSnapshot[] = [];
  socket.on("state", (s: WireSnapshot) => states.push(s));
  await new Promise<void>((resolve, reject) => {
    socket.once("connect", resolve);
    socket.once("connect_error", reject);
  });
  return Object.assign(socket, { states, token });
};
const settle = () => new Promise((r) => setTimeout(r, 60));

beforeEach(async () => {
  accounts = fakeAccounts();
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

async function duel(aCourts: boolean, bCourts: boolean) {
  const a = await connect(aCourts),
    b = await connect(bCourts);
  const host = await emit(a, "create", { name: "A", mode: "duel" });
  expect((await emit(b, "join", { name: "B", code: host.code })).ok).toBe(true);
  await emit(a, "ready");
  await emit(b, "ready");
  await settle();
  const arena = server.rooms.get(host.code!)!;
  expect(arena.phase).toBe("briefing");
  return { a, b, arena, host };
}

it("sends no court to a room with an old build in it", async () => {
  const { a, b, arena } = await duel(true, false);
  expect(arena.legacyCourts).toBe(true);
  for (const s of [a, b]) expect(s.states.at(-1)!.court).toBeUndefined();
});

it("sends the court when every seat can read it", async () => {
  const { a, b, arena } = await duel(true, true);
  expect(arena.legacyCourts).toBe(false);
  for (const s of [a, b]) {
    const court = s.states.at(-1)!.court!;
    expect(court.obstacles.length).toBeGreaterThanOrEqual(4);
    expect(court.obstacles).toEqual(arena.layout().obstacles);
  }
});

it("keeps sending to a seat that comes back on an old build", async () => {
  const { a, host } = await duel(true, true);
  a.disconnect();
  await settle();
  const back = await connect(false, a.token);
  expect((await emit(back, "resume", { token: host.token })).ok).toBe(true);
  await settle();
  expect(back.states.length).toBeGreaterThan(0);
  expect(back.states.at(-1)!.players).toHaveLength(2);
});
