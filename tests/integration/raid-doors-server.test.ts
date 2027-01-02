import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import type { Reply } from "../../packages/shared/src/index";
import {
  RAID_DOORS_VERSION,
  type RaidDoorFacts,
} from "../../packages/shared/src/raid-doors";
import { fakeAccounts, fakeSpire } from "../helpers/accounts";

// The game server decides who may start a boss's raid (raid-doors.ts): from
// what storage says, never from the app. Friends' rooms stay open to all.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  clients: Socket[],
  facts: Record<string, Partial<RaidDoorFacts>>,
  asked: string[],
  kept: string[],
  settled: string[];
const emit = (socket: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply>((resolve, reject) =>
    socket
      .timeout(3000)
      .emit(event, data, (error: Error | null, value: Reply) =>
        error ? reject(error) : resolve(value),
      ),
  );
/** A player on an app that knows the doors, or (`old`) one from before. */
const connect = async (has: Partial<RaidDoorFacts> = {}, old = false) => {
  const { token, account } = accounts.add(false);
  facts[account.id] = has;
  const socket = io(url, {
    auth: { accessToken: token, ...(old ? {} : { doors: RAID_DOORS_VERSION }) },
    transports: ["websocket"],
    reconnection: false,
  });
  clients.push(socket);
  await new Promise<void>((resolve, reject) => {
    socket.once("connect", resolve);
    socket.once("connect_error", reject);
  });
  return Object.assign(socket, { account });
};
const raid = (socket: Socket, boss: string, more: object = {}) =>
  emit(socket, "create", { name: "P", mode: "raid", boss, ...more });

beforeEach(async () => {
  accounts = fakeAccounts();
  clients = [];
  facts = {};
  asked = [];
  kept = [];
  settled = [];
  accounts.provider.raidDoorFacts = async (id) => {
    asked.push(id);
    return { level: 1, clears: {}, story: [], kept: [], ...facts[id] };
  };
  accounts.provider.keepRaids = async (id) => void kept.push(id);
  accounts.provider.raidDoorsKnown = async (id) => void settled.push(id);
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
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
  vi.restoreAllMocks();
});

const SHUT = { ok: false, error: "That boss isn't open for you yet." };

it("opens a boss's room by either door, and refuses it with neither", async () => {
  const nobody = await connect({ level: 5 });
  expect(await raid(nobody, "grumblecrag")).toMatchObject(SHUT);
  // No boss named is the first one, asked the same way.
  expect(
    await emit(nobody, "create", { name: "P", mode: "raid" }),
  ).toMatchObject(SHUT);
  const levelled = await connect({ level: 6 });
  expect(await raid(levelled, "tidewyrm")).toMatchObject(SHUT);
  expect(await raid(levelled, "grumblecrag")).toMatchObject({ ok: true });
  const reader = await connect({ story: ["gloomshade"] });
  expect(await raid(reader, "somnara")).toMatchObject(SHUT);
  expect(await raid(reader, "gloomshade")).toMatchObject({ ok: true });
  const raider = await connect({ clears: { grumblecrag: 1 } });
  expect(await raid(raider, "tidewyrm")).toMatchObject({ ok: true });
  const veteran = await connect({ kept: ["storm-twins"] });
  expect(await raid(veteran, "storm-twins")).toMatchObject({ ok: true });
});

it("never believes what an app says it has open", async () => {
  const player = await connect();
  const claims = { doors: { level: 99, story: ["storm-twins"] }, level: 99 };
  expect((await raid(player, "storm-twins", claims)).ok).toBe(false);
  expect(server.sessions.size).toBe(0);
});

it("lets anyone into a friend's raid, whatever they have open", async () => {
  const host = await connect({ story: ["storm-twins"] });
  const room = await raid(host, "storm-twins");
  expect(room.ok).toBe(true);
  const friend = await connect();
  asked.length = 0;
  expect(
    await emit(friend, "join", { name: "F", code: room.code }),
  ).toMatchObject({ ok: true });
  expect(asked).toEqual([]);
});

it("doesn't ask for the Spire, which has its own gate", async () => {
  fakeSpire(accounts.provider);
  const climber = await connect();
  expect(
    await emit(climber, "create", { name: "P", mode: "raid", spire: 1 }),
  ).toMatchObject({ ok: true });
  expect(asked).toEqual([]);
});

it("an app from before the doors goes on by the old rule, and keeps its bosses", async () => {
  const old = await connect({}, true);
  expect(await raid(old, "storm-twins")).toMatchObject({ ok: true });
  expect(asked).toEqual([]);
  expect(kept).toEqual([old.account.id]);
  old.disconnect();
  await vi.waitFor(() => expect(kept).toHaveLength(2));
  expect(settled).toEqual([]);
  const updated = await connect({});
  expect(kept).toHaveLength(2);
  expect(settled).toEqual([updated.account.id]);
});

it("lets them play when storage can't answer, and says so in the log", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  accounts.provider.raidDoorFacts = async () => {
    throw new Error("storage is down");
  };
  const player = await connect();
  expect(await raid(player, "tidewyrm")).toMatchObject({ ok: true });
  expect(log.mock.calls.flat().join(" ")).toContain("tidewyrm");
});
