import { afterEach, expect, it, vi } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import type { SpireRoom } from "../../apps/server/src/spire";
import type { Reply } from "@arena/shared";
import type { SpireMember } from "../../packages/shared/src/spire";
import { spireWeekly } from "../../packages/shared/src/spire-weekly";
import { fakeAccounts, fakeSpire } from "../helpers/accounts";

// The Spire's weekly challenge over the network: the server makes the room,
// checks Hard from storage, and saves each floor once under the players'
// accounts, never as climb progress.
let server: ReturnType<typeof createArenaServer> | undefined;
const sockets: Socket[] = [];
afterEach(async () => {
  vi.useRealTimers();
  sockets.splice(0).forEach((s) => s.disconnect());
  await server?.close();
});
const emit = (s: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply>((resolve, reject) =>
    s
      .timeout(2000)
      .emit(event, data, (err: Error | null, r: Reply) =>
        err ? reject(err) : resolve(r),
      ),
  );
const settle = () => new Promise((r) => setTimeout(r, 20));

async function setup(member?: SpireMember) {
  const accounts = fakeAccounts(),
    logged: [string, Record<string, unknown>][] = [];
  accounts.provider.rpc = async () => null;
  const spire = fakeSpire(accounts.provider);
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    connectionLog: (event, details) => void logged.push([event, details]),
  });
  await new Promise<void>((r) => server!.http.listen(0, "127.0.0.1", r));
  const { port } = server.http.address() as { port: number };
  const connect = async () => {
    const user = accounts.add(false);
    if (member) spire.members[user.account.id] = structuredClone(member);
    const socket = io(`http://127.0.0.1:${port}`, {
      auth: { accessToken: user.token },
      transports: ["websocket"],
      reconnection: false,
    });
    sockets.push(socket);
    await new Promise<void>((r, j) => {
      socket.once("connect", r);
      socket.once("connect_error", j);
    });
    return { socket, account: user.account };
  };
  return { connect, spire, logged, provider: accounts.provider };
}
/** Make the room and press ready. */
async function open(socket: Socket, weekly: "normal" | "hard" = "normal") {
  const made = await emit(socket, "create", {
    name: "Climber",
    mode: "raid",
    weekly,
  });
  expect(made.ok).toBe(true);
  await emit(socket, "ready");
  await settle();
  return {
    a: server!.rooms.get(made.code!) as SpireRoom,
    id: made.id!,
  };
}
/** Echoes fall as they appear and the first card is taken, until `done`. */
async function play(
  a: SpireRoom,
  seat: { socket: Socket; id: string },
  done: () => boolean,
) {
  for (let i = 0; i < 6000 && !done(); i++) {
    for (const p of a.heroes()) p.hp = Math.max(p.hp, 400);
    if (a.phase === "briefing") await emit(seat.socket, "instructions-ready");
    if (a.phase === "playing")
      for (const p of a.players) if (p.echo && p.hp > 0) p.hp = 0;
    const card = a.raid.spire!.offers[seat.id]?.[0];
    if (a.phase === "intermission" && card)
      await emit(seat.socket, "rite", { id: card });
    server!.step();
  }
  expect(done()).toBe(true);
}

it("plays the week's five floors, saving each once and nothing as a climb", async () => {
  const { connect, spire } = await setup({ checkpoint: 1, clears: {} });
  const { socket, account } = await connect();
  const { a, id } = await open(socket),
    s = a.raid.spire!,
    week = spireWeekly();
  expect(a.phase).toBe("briefing");
  expect(s.set).toMatchObject({ id: week.week, rule: week.rule });
  await play(a, { socket, id }, () => !!a.raid.result);
  await vi.waitFor(() =>
    expect(s.set!.saves!.map((x) => x.status)).toEqual(
      Array.from({ length: 5 }, () => "saved"),
    ),
  );
  expect(a.raid.result).toBe("victory");
  expect(spire.floors).toEqual([]);
  expect(spire.weekly.map((r) => r.place)).toEqual([1, 2, 3, 4, 5]);
  for (const r of spire.weekly)
    expect(r).toEqual({
      runId: spire.weekly[0].runId,
      week: week.week,
      difficulty: "normal",
      place: r.place,
      partySize: 1,
      seconds: expect.any(Number),
      players: [{ accountId: account.id, character: "voltkit" }],
    });
  const paid = s.set!.saves!.flatMap((x) => x.claims!);
  expect(paid.reduce((n, c) => n + c.coins, 0)).toBe(150);
  expect(paid.reduce((n, c) => n + c.shards, 0)).toBe(15);
  expect(paid.every((c) => c.playerId === id)).toBe(true);
  // The room's state never carries an account.
  expect(JSON.stringify(s)).not.toContain(account.id);
}, 30_000);

it("opens Hard to a climber past floor 30 and says why to anyone else", async () => {
  const { connect, spire } = await setup();
  const low = await connect(),
    high = await connect();
  spire.members[low.account.id] = {
    checkpoint: 25,
    highestFloor: 29,
    clears: {},
  };
  spire.members[high.account.id] = {
    checkpoint: 30,
    highestFloor: 30,
    clears: {},
  };
  const refused = await open(low.socket, "hard");
  expect(refused.a.phase).toBe("lobby");
  expect(refused.a.raid.spire!.problem).toMatch(/floor 30/);
  expect(refused.a.heroes()[0].ready).toBe(false);
  const opened = await open(high.socket, "hard");
  expect(opened.a.phase).toBe("briefing");
  expect(opened.a.raid.spire!.set).toMatchObject({ difficulty: "hard" });
});

it("won't start or replay a room once its week is over", async () => {
  const { connect, spire } = await setup();
  const { socket } = await connect();
  const { a } = await open(socket);
  // The room was made in another week.
  a.raid.spire!.set!.id = "2026-01-05";
  a.phase = "finished";
  a.raid.result = "defeat";
  const again = await emit(socket, "rematch");
  expect(again.ok).toBe(false);
  expect(again.error).toMatch(/new week/);
  expect(a.phase).toBe("finished");
  expect(spire.weekly).toEqual([]);
});

it("tries a failed save once more, then says so in the room and the log", async () => {
  const { connect, provider, logged } = await setup();
  const { socket } = await connect();
  const save = vi.fn(async () => {
    throw new Error("storage is down");
  });
  provider.recordSpireWeekly = save;
  const { a, id } = await open(socket),
    set = a.raid.spire!.set!;
  await play(a, { socket, id }, () => set.cleared === 1);
  await vi.waitFor(() => expect(set.saves![0].status).toBe("unavailable"), {
    timeout: 6000,
  });
  expect(save).toHaveBeenCalledTimes(2);
  const [, details] = logged.find(([e]) => e === "arena-weekly-unsaved")!;
  expect(details).toMatchObject({ place: 1, error: "storage is down" });
  expect(Object.keys(details).sort()).toEqual([
    "error",
    "place",
    "run",
    "week",
  ]);
}, 20_000);
