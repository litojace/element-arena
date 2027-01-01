import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";
import type { Reply } from "../../packages/shared/src/index";

// Battle performance reports (battle-perf.ts in the client) are logged as
// `arena-perf` lines and kept in the database too (recordPerf, migration
// 20261130090000), so they outlive Render's week of logs.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  clients: Socket[],
  logs: { event: string; details: Record<string, unknown> }[];
const emit = (socket: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply>((resolve, reject) =>
    socket
      .timeout(4000)
      .emit(event, data, (error: Error | null, value: Reply) =>
        error ? reject(error) : resolve(value),
      ),
  );
async function inBotMatch() {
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
  const reply = await emit(socket, "bot-match", {
    name: "A",
    character: "voltkit",
    difficulty: "easy",
  });
  expect(reply.ok).toBe(true);
  return socket;
}
const REPORT = {
  seconds: 60,
  frames: 3500,
  fps: 58.8,
  frameP95: 19,
  jank: 0.01,
  stalls: 0,
  quality: "high",
  setting: "auto",
  density: 1.5,
  os: "android",
  skillLight: true,
};
const until = async (check: () => boolean) => {
  for (let i = 0; i < 100 && !check(); i++)
    await new Promise((r) => setTimeout(r, 20));
};
beforeEach(async () => {
  accounts = fakeAccounts();
  clients = [];
  logs = [];
});
async function start() {
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    connectionLog: (event, details) => logs.push({ event, details }),
  });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
}
afterEach(async () => {
  for (const client of clients) client.disconnect();
  await server.close();
});

it("keeps each report as the log line has it, with no account", async () => {
  const kept: Record<string, unknown>[] = [];
  accounts.provider.recordPerf = async (report) => void kept.push(report);
  await start();
  const socket = await inBotMatch();
  socket.emit("battle-perf", REPORT);
  await until(() => kept.length > 0);
  const line = logs.find((l) => l.event === "arena-perf");
  expect(line).toBeDefined();
  expect(kept).toEqual([line!.details]);
  expect(kept[0]).toMatchObject({
    ...REPORT,
    mode: "duel",
    character: "voltkit",
    bots: 1,
  });
  expect(JSON.stringify(kept[0])).not.toMatch(/0000-4000-8000|Player \d/);
});

it("keeps the report of an app from before skills had their light", async () => {
  const kept: Record<string, unknown>[] = [];
  accounts.provider.recordPerf = async (report) => void kept.push(report);
  await start();
  const socket = await inBotMatch(),
    { skillLight: _, ...older } = REPORT;
  socket.emit("battle-perf", older);
  await until(() => kept.length > 0);
  expect(kept).toHaveLength(1);
  expect(kept[0]).toMatchObject(older);
  expect(kept[0]).not.toHaveProperty("skillLight");
});

it("a report it can't read costs the report alone: the match goes on", async () => {
  const kept: unknown[] = [];
  accounts.provider.recordPerf = async (report) => void kept.push(report);
  await start();
  const socket = await inBotMatch();
  // What a newer app sends to a server that doesn't know its word yet.
  socket.emit("battle-perf", { ...REPORT, aWordFromLater: true });
  expect((await emit(socket, "leave")).ok).toBe(true);
  expect(socket.connected).toBe(true);
  expect(kept).toEqual([]);
});

it("a report that fails the schema is neither logged nor kept", async () => {
  const kept: unknown[] = [];
  accounts.provider.recordPerf = async (report) => void kept.push(report);
  await start();
  const socket = await inBotMatch();
  socket.emit("battle-perf", { ...REPORT, fps: "fast" });
  socket.emit("battle-perf", REPORT);
  await until(() => kept.length > 0);
  expect(kept).toHaveLength(1);
  expect(logs.filter((l) => l.event === "arena-perf")).toHaveLength(1);
});

it("a database that can't keep reports (no table yet) is said once, and the log goes on", async () => {
  let calls = 0;
  accounts.provider.recordPerf = async () => {
    calls++;
    throw new Error('relation "arena_perf_reports" does not exist');
  };
  await start();
  const socket = await inBotMatch();
  for (let i = 0; i < 3; i++) socket.emit("battle-perf", REPORT);
  await until(() => calls === 3);
  await new Promise((r) => setTimeout(r, 50));
  expect(logs.filter((l) => l.event === "arena-perf")).toHaveLength(3);
  expect(logs.filter((l) => l.event === "arena-perf-store-failed")).toEqual([
    {
      event: "arena-perf-store-failed",
      details: { error: 'relation "arena_perf_reports" does not exist' },
    },
  ]);
  // The match carries on.
  expect((await emit(socket, "leave")).ok).toBe(true);
});
