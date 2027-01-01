import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import type { TrainingReceipt } from "../../apps/server/src/accounts";
import { TrainingArena } from "../../apps/server/src/training/training-arena";
import { fakeAccounts } from "../helpers/accounts";
import { newcomer, playTraining } from "../helpers/training";
import type { Reply } from "../../packages/shared/src/index";

// The training match on the real server: who may open one, what it saves
// and pays, and where a player who was away comes back.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  clients: Socket[],
  logs: { event: string; details: Record<string, unknown> }[],
  saved: TrainingReceipt[],
  matches: unknown[];
const emit = (socket: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply>((resolve, reject) =>
    socket
      .timeout(4000)
      .emit(event, data, (error: Error | null, value: Reply) =>
        error ? reject(error) : resolve(value),
      ),
  );
const connect = async (token = accounts.add(false).token) => {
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
const train = (socket: Socket, replay = false) =>
  emit(socket, "training", { name: "A", replay });
const roomOf = (reply: Reply) => server.rooms.get(reply.code!) as TrainingArena;
const lines = () =>
  logs.filter((l) => l.event === "arena-training").map((l) => l.details);

beforeEach(async () => {
  accounts = fakeAccounts();
  clients = [];
  logs = [];
  saved = [];
  matches = [];
  accounts.provider.recordActivity = async (r) => void matches.push(r);
  accounts.provider.recordTraining = async (r) => {
    saved.push(r);
    return r.result === "done" ? 100 : 0;
  };
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    reconnectMs: 0,
    connectionLog: (event, details) => logs.push({ event, details }),
  } as Parameters<typeof createArenaServer>[0]);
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

it("played to its end it is saved and paid once, and is no match", async () => {
  const room = roomOf(await train(await connect()));
  expect(room.players.map((p) => p.character)).toEqual(["pyranda", "glacelle"]);
  playTraining(room, newcomer);
  server.step();
  await expect.poll(() => room.coins).toBe(100);
  expect(saved).toEqual([
    expect.objectContaining({ result: "done", reached: 8 }),
  ]);
  expect(room.snapshot().training!.coins).toBe(100);
  expect(matches).toEqual([]);
  expect(room.matchId).toBeNull();
  expect(lines()).toEqual([
    expect.objectContaining({ result: "done", replay: false }),
  ]);
  expect(JSON.stringify(lines())).not.toContain(saved[0].accountId);
});

it("a replay is neither saved nor paid", async () => {
  const room = roomOf(await train(await connect(), true));
  playTraining(room, newcomer);
  server.step();
  expect(saved).toEqual([]);
  expect(room.coins).toBeUndefined();
  expect(lines()).toEqual([expect.objectContaining({ replay: true })]);
});

it("the skip is saved without coins, at the step it was pressed", async () => {
  const socket = await connect();
  const room = roomOf(await train(socket));
  expect((await emit(socket, "training-hold", { held: true })).ok).toBe(true);
  expect(room.stopped).toBe(true);
  expect((await emit(socket, "training-skip")).ok).toBe(true);
  await emit(socket, "leave");
  expect(saved).toEqual([
    expect.objectContaining({ result: "skipped", reached: 0 }),
  ]);
  expect(lines()).toHaveLength(1);
});

it("left half way it isn't saved, and the next one starts at that step", async () => {
  const { token } = accounts.add(false);
  const socket = await connect(token);
  const room = roomOf(await train(socket));
  playTraining(room, (r, t) => (r.step >= 4 ? undefined : newcomer(r, t)), 15);
  expect(room.step).toBe(4);
  await emit(socket, "leave");
  expect(saved).toEqual([]);
  expect(lines()).toEqual([
    expect.objectContaining({ result: "left", reached: 4 }),
  ]);
  expect(roomOf(await train(socket)).step).toBe(4);
});

it("no other room can be stopped or skipped", async () => {
  const socket = await connect();
  const reply = await emit(socket, "create", { name: "A" });
  expect(reply.ok).toBe(true);
  for (const event of ["training-skip", "training-hold"])
    expect(await emit(socket, event, { held: true })).toMatchObject({
      ok: false,
      error: "This room is not a training match.",
    });
});

it("asks for a name and nothing it doesn't know", async () => {
  const socket = await connect();
  expect(
    (await emit(socket, "training", { name: "A", replay: false, from: 7 })).ok,
  ).toBe(false);
});
