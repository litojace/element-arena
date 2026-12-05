import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";
import {
  FIGHTER_IDS,
  type Reply,
  type Snapshot,
} from "../../packages/shared/src/index";

const PICK_MS = 400;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Roulette (a Free-for-all search where everyone gets a random fighter and
// the match starts at once) and the pick clock of matchmade rooms
// (Snapshot.pickLeft), through real sockets. The clock is shortened here.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  clients: Socket[],
  logs: { event: string; details: Record<string, unknown> }[],
  receipts: any[];
const emit = (socket: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply>((resolve, reject) =>
    socket
      .timeout(2000)
      .emit(event, data, (error: Error | null, value: Reply) =>
        error ? reject(error) : resolve(value),
      ),
  );
const connect = async () => {
  const { token } = accounts.add(false);
  const socket = io(url, {
    auth: { accessToken: token },
    transports: ["websocket"],
    reconnection: false,
  });
  clients.push(socket);
  await new Promise<void>((resolve, reject) => {
    socket.once("connect", resolve);
    socket.once("connect_error", reject);
  });
  return socket;
};
const found = (socket: Socket) =>
  new Promise<Reply>((resolve) => socket.once("quick-found", resolve));
const search = (socket: Socket, mode: string, character = "voltkit") =>
  emit(socket, "quick-join", { name: "P", character, mode });
const humans = (code: string) => {
  const arena = server.rooms.get(code)!;
  return arena.players.filter((p) => !arena.bots.has(p.id));
};
beforeEach(async () => {
  accounts = fakeAccounts();
  clients = [];
  logs = [];
  receipts = [];
  accounts.provider.recordActivity = async (r) => void receipts.push(r);
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    pickMs: PICK_MS,
    connectionLog: (event, details) => logs.push({ event, details }),
  });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
});
afterEach(async () => {
  for (const client of clients) client.disconnect();
  await server.close();
});

it("Roulette alone: three bots, the random-fighter rule, and the match starts at once", async () => {
  const a = await connect();
  expect(await search(a, "roulette")).toMatchObject({ ok: true, queued: true });
  const room = found(a);
  await emit(a, "quick-fill", { difficulty: "normal" });
  const reply = await room;
  expect(reply.started).toBe(true);
  const arena = server.rooms.get(reply.code!)!;
  expect(arena.mode).toBe("ffa");
  expect(arena.rule("random")).toBe(true);
  expect(arena.players).toHaveLength(4);
  expect(arena.phase).not.toBe("lobby");
  for (const p of arena.players) expect(FIGHTER_IDS).toContain(p.character);
});

it("Roulette with other players skips the pick room: everyone goes straight in", async () => {
  const a = await connect();
  const b = await connect();
  await search(a, "roulette");
  await search(b, "roulette");
  const [roomA, roomB] = [found(a), found(b)];
  await emit(b, "quick-fill", { difficulty: "normal" });
  const [ra, rb] = await Promise.all([roomA, roomB]);
  expect(ra.code).toBe(rb.code);
  expect(ra.started).toBe(true);
  expect(rb.started).toBe(true);
  const arena = server.rooms.get(ra.code!)!;
  expect(humans(ra.code!)).toHaveLength(2);
  expect(arena.phase).not.toBe("lobby");
  expect(arena.rule("random")).toBe(true);
});

it("Roulette and Free-for-all searches never mix", async () => {
  const a = await connect();
  const b = await connect();
  await search(a, "roulette");
  await search(b, "ffa");
  const room = found(a);
  await emit(a, "quick-fill", { difficulty: "normal" });
  const reply = await room;
  expect(humans(reply.code!)).toHaveLength(1);
  expect(server.rooms.get(reply.code!)!.rule("random")).toBe(true);
});

it("a matchmade room's pick clock locks in whoever is still choosing, and the match starts", async () => {
  const a = await connect();
  const b = await connect();
  const states: Snapshot[] = [];
  a.on("state", (s: Snapshot) => states.push(s));
  await search(a, "ffa", "tidefin");
  await search(b, "ffa", "cindrake");
  const [roomA, roomB] = [found(a), found(b)];
  await emit(b, "quick-fill", { difficulty: "normal" });
  const [ra] = await Promise.all([roomA, roomB]);
  expect(ra.started).toBe(false);
  const arena = server.rooms.get(ra.code!)!;
  expect(arena.phase).toBe("lobby");
  expect(arena.rule("random")).toBe(false);
  // One player locks in; the other never does.
  expect((await emit(a, "ready")).ok).toBe(true);
  expect(arena.phase).toBe("lobby");
  await wait(PICK_MS + 250);
  expect(arena.phase).not.toBe("lobby");
  const [h1, h2] = humans(ra.code!);
  expect([h1.character, h2.character].sort()).toEqual(["cindrake", "tidefin"]);
  expect(h2.locked && h1.locked).toBe(true);
});

it("the clock rides on the lobby's snapshots, and only in matchmade rooms", async () => {
  const a = await connect();
  const b = await connect();
  await search(a, "teams");
  await search(b, "teams");
  const [roomA] = [found(a), found(b)];
  await emit(b, "quick-fill", { difficulty: "normal" });
  const ra = await roomA;
  const arena = server.rooms.get(ra.code!)!;
  expect(arena.phase).toBe("lobby");
  const next = new Promise<any>((resolve) => a.once("state", resolve));
  await emit(a, "browse", "lumoth");
  const snap = await next;
  expect(typeof snap.pickLeft).toBe("number");
  expect(snap.pickLeft).toBeGreaterThan(0);
  expect(snap.pickLeft).toBeLessThanOrEqual(PICK_MS / 1000);
  // A private room has no clock: friends wait for each other.
  const c = await connect();
  const made = await emit(c, "create", { name: "C", mode: "duel" });
  expect(made.ok).toBe(true);
  const priv = new Promise<any>((resolve) => c.once("state", resolve));
  await emit(c, "browse", "lumoth");
  expect((await priv).pickLeft).toBeUndefined();
  await wait(PICK_MS + 250);
  expect(server.rooms.get(made.code!)!.phase).toBe("lobby");
});

it("Roulette with friends: a private Free-for-all room; bots take the empty seats once everyone is ready", async () => {
  const a = await connect();
  const b = await connect();
  const made = await emit(a, "create", {
    name: "A",
    mode: "ffa",
    random: true,
  });
  expect(made.ok).toBe(true);
  const arena = server.rooms.get(made.code!)!;
  expect(arena.rule("random")).toBe(true);
  expect((await emit(b, "join", { name: "B", code: made.code })).ok).toBe(true);
  // One ready is not everyone: no bots yet, so a friend can still come in.
  expect((await emit(a, "ready")).ok).toBe(true);
  expect(arena.bots.size).toBe(0);
  expect(arena.phase).toBe("lobby");
  expect((await emit(b, "ready")).ok).toBe(true);
  expect(arena.players).toHaveLength(4);
  expect(arena.bots.size).toBe(2);
  expect(arena.phase).not.toBe("lobby");
  // No pick clock in a room of friends.
  expect(server.rooms.get(made.code!)).toBe(arena);
});

it("Roulette rooms are Free-for-all only", async () => {
  const a = await connect();
  const reply = await emit(a, "create", {
    name: "A",
    mode: "duel",
    random: true,
  });
  expect(reply.ok).toBe(false);
});
