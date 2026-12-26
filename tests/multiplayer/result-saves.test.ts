import { afterEach, expect, it, vi } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts, fakeSpire } from "../helpers/accounts";
import type { Arena } from "../../apps/server/src/simulation";
import type { RaidArena } from "../../apps/server/src/raid";
import type { SpireArena } from "../../apps/server/src/spire";
import {
  MetaCache,
  unpackSnapshot,
  type Reply,
  type Snapshot,
  type WireSnapshot,
} from "@arena/shared";
import { SPIRE_PARTY } from "../../packages/shared/src/spire";
import type { ActivityReceipt } from "../../packages/shared/src/shop";

/*
 * Each result is saved exactly once, at the moment it happens: a finished
 * match's summary, coins and missions; a raid clear; each Spire floor
 * (docs/code-health-plan.md, step S6). The saving used to sit in the
 * function that sends a room's state, guarded by "not saved yet" markers,
 * so a send that never happened skipped a save, and a marker reset saved
 * twice. These pin when each save happens and that it happens once, on
 * every way a match can end.
 */
let server: ReturnType<typeof createArenaServer> | undefined;
const sockets: Socket[] = [];
afterEach(async () => {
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

async function setup() {
  const accounts = fakeAccounts();
  const recordActivity = vi.fn(async (_r: ActivityReceipt) => {});
  const recordRaid = vi.fn(async (_r: { id: string }) => {});
  accounts.provider.recordActivity = recordActivity;
  accounts.provider.recordRaid = recordRaid;
  accounts.provider.rpc = async (_token, name) =>
    name === "arena_raid_progress"
      ? { highestPeril: 0, clears: 0, cosmetics: [] }
      : null;
  const spire = fakeSpire(accounts.provider);
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  const filed = vi.spyOn(server.ledger, "add");
  await new Promise<void>((r) => server!.http.listen(0, "127.0.0.1", r));
  const port = (server.http.address() as { port: number }).port;
  const connect = async () => {
    const user = accounts.add(false);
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
    // Every state this connection is sent, decoded as the app does.
    const meta = new MetaCache();
    const states: Snapshot[] = [];
    socket.on("state", (wire: WireSnapshot) =>
      states.push(unpackSnapshot(wire, meta)),
    );
    return { socket, account: user.account, states };
  };
  return { connect, recordActivity, recordRaid, filed, spire };
}
type Player = Awaited<ReturnType<Awaited<ReturnType<typeof setup>>["connect"]>>;

const steps = (n: number) => {
  for (let i = 0; i < n; i++) server!.step();
};
const playing = (a: Arena) => {
  for (let i = 0; i < 200 && a.phase !== "playing"; i++) server!.step();
  expect(a.phase).toBe("playing");
};
/** Two people in a duel room, picked, ready and fighting. */
async function duel(connect: () => Promise<Player>) {
  const host = await connect(),
    guest = await connect();
  const created = await emit(host.socket, "create", { name: "Host" });
  expect(created.ok).toBe(true);
  const joined = await emit(guest.socket, "join", {
    name: "Guest",
    code: created.code,
  });
  expect(joined.ok).toBe(true);
  const a = server!.rooms.get(created.code!)!;
  for (const [p, fighter] of [
    [host, "voltkit"],
    [guest, "cindrake"],
  ] as const) {
    expect((await emit(p.socket, "select", fighter)).ok).toBe(true);
    expect((await emit(p.socket, "ready")).ok).toBe(true);
  }
  for (const p of [host, guest]) await emit(p.socket, "instructions-ready");
  playing(a);
  return { a, host, guest, hostId: created.id!, guestId: joined.id! };
}
/** The tick itself ends the match: the last round's knockout. */
function knockOut(a: Arena, winnerId: string) {
  const winner = a.players.find((p) => p.id === winnerId)!;
  const team = a.teamOf(winner);
  a.teamScores[team] = a.roundsToWin - 1;
  for (const p of a.players)
    if (a.teamOf(p) !== team) a.damage(p, 1e6, winner.id);
  for (let i = 0; i < 10 && a.phase === "playing"; i++) server!.step();
  expect(a.phase).toBe("finished");
}
const firstFinished = async (states: Snapshot[]) => {
  for (let i = 0; i < 100 && !states.some((s) => s.phase === "finished"); i++)
    await settle();
  return states.find((s) => s.phase === "finished");
};
const matchIds = (calls: [ActivityReceipt][]) =>
  calls.map(([r]) => r.id).filter((id) => id.startsWith("match:"));

it("files a played match once, in the tick it ends: its first finished state carries the id", async () => {
  const { connect, recordActivity, filed } = await setup();
  const { a, host, hostId } = await duel(connect);
  knockOut(a, hostId);
  // Saved before the state went out, in the same tick.
  expect(a.matchId).toBeTruthy();
  expect(recordActivity).toHaveBeenCalledTimes(1);
  expect(filed).toHaveBeenCalledTimes(1);
  expect(filed.mock.calls[0][0]).toBe(a.matchId);
  const first = await firstFinished(host.states);
  expect(first?.matchId).toBe(a.matchId);
  expect(first?.activityStatus).toBe("saving");
  // Later ticks and sends file nothing more.
  steps(60);
  await vi.waitFor(() => expect(a.activityStatus).toBe("saved"));
  steps(30);
  expect(recordActivity).toHaveBeenCalledTimes(1);
  expect(filed).toHaveBeenCalledTimes(1);
  expect(recordActivity.mock.calls[0][0]).toMatchObject({
    id: `match:${a.matchId}`,
    kind: "match",
  });
});

it("files a rematch as a second match under a new id, once", async () => {
  const { connect, recordActivity, filed } = await setup();
  const { a, host, guest, hostId, guestId } = await duel(connect);
  knockOut(a, hostId);
  const first = a.matchId;
  await vi.waitFor(() => expect(a.activityStatus).toBe("saved"));
  for (const p of [host, guest])
    expect((await emit(p.socket, "rematch")).ok).toBe(true);
  expect(a.matchId).toBeNull();
  for (const p of [host, guest]) await emit(p.socket, "instructions-ready");
  playing(a);
  knockOut(a, guestId);
  steps(60);
  await vi.waitFor(() => expect(a.activityStatus).toBe("saved"));
  expect(a.matchId).toBeTruthy();
  expect(a.matchId).not.toBe(first);
  expect(matchIds(recordActivity.mock.calls)).toEqual([
    `match:${first}`,
    `match:${a.matchId}`,
  ]);
  expect(filed.mock.calls.map((c) => c[0])).toEqual([first, a.matchId]);
});

it("files a match forfeited by leaving once, before the forfeit is sent", async () => {
  const { connect, recordActivity, filed } = await setup();
  const { a, host, guest, guestId } = await duel(connect);
  expect((await emit(guest.socket, "leave")).ok).toBe(true);
  expect(a.phase).toBe("finished");
  expect(a.matchId).toBeTruthy();
  const first = await firstFinished(host.states);
  expect(first?.matchId).toBe(a.matchId);
  expect(first?.activityStatus).toBe("saving");
  steps(60);
  await vi.waitFor(() => expect(a.activityStatus).toBe("saved"));
  expect(recordActivity).toHaveBeenCalledTimes(1);
  expect(filed).toHaveBeenCalledTimes(1);
  const leaver = recordActivity.mock.calls[0][0].players.find(
    (p) => p.accountId === guest.account.id,
  );
  expect(leaver).toMatchObject({ won: false, abandoned: true });
  expect(a.players.find((p) => p.id === guestId)).toBeTruthy();
});

it("files a match forfeited by a dropped seat that never came back once", async () => {
  const { connect, recordActivity, filed } = await setup();
  const { a, host, guest } = await duel(connect);
  guest.socket.disconnect();
  await vi.waitFor(() => expect(a.phase).toBe("paused"));
  // The grace runs out: the next tick forfeits the seat.
  for (const s of server!.sessions.values())
    if (s.code === a.code && !s.socketId) s.expires = 0;
  server!.step();
  expect(a.phase).toBe("finished");
  expect(a.matchId).toBeTruthy();
  expect(recordActivity).toHaveBeenCalledTimes(1);
  const first = await firstFinished(host.states);
  expect(first?.matchId).toBe(a.matchId);
  steps(60);
  await vi.waitFor(() => expect(a.activityStatus).toBe("saved"));
  expect(recordActivity).toHaveBeenCalledTimes(1);
  expect(filed).toHaveBeenCalledTimes(1);
  expect(
    recordActivity.mock.calls[0][0].players.find(
      (p) => p.accountId === guest.account.id,
    ),
  ).toMatchObject({ won: false, abandoned: true });
});

/** One person against a bot, fighting. */
async function botDuel(connect: () => Promise<Player>) {
  const me = await connect();
  const created = await emit(me.socket, "bot-match", {
    name: "Solo",
    character: "voltkit",
    difficulty: "normal",
  });
  expect(created.ok).toBe(true);
  const a = server!.rooms.get(created.code!)!;
  await emit(me.socket, "instructions-ready");
  playing(a);
  return { a, me };
}

it("files a bot match the player leaves once, though its room closes", async () => {
  const { connect, recordActivity, filed } = await setup();
  const { a, me } = await botDuel(connect);
  expect((await emit(me.socket, "leave")).ok).toBe(true);
  expect(server!.rooms.has(a.code)).toBe(false);
  expect(a.phase).toBe("finished");
  expect(recordActivity).toHaveBeenCalledTimes(1);
  expect(filed).toHaveBeenCalledTimes(1);
  expect(recordActivity.mock.calls[0][0].players).toEqual([
    expect.objectContaining({
      accountId: me.account.id,
      won: false,
      abandoned: true,
    }),
  ]);
  steps(30);
  expect(recordActivity).toHaveBeenCalledTimes(1);
});

it("files nothing for a bot match whose only player timed out (decided: not a quit)", async () => {
  // Kept on purpose (LEAD, 11 Dec; docs/code-health-plan.md, S6): timing
  // out is mostly an accident (the app in the background, lost signal),
  // so it adds no abandoned loss, streak or mission effect, and in a bot
  // match nobody else is owed a result. Leaving by the button (above) is a
  // choice, and is filed. Don't "fix" this without a new decision.
  const { connect, recordActivity, filed } = await setup();
  const { a, me } = await botDuel(connect);
  me.socket.disconnect();
  await vi.waitFor(() => expect(a.phase).toBe("paused"));
  for (const s of server!.sessions.values())
    if (s.code === a.code) s.expires = 0;
  steps(5);
  expect(server!.rooms.has(a.code)).toBe(false);
  expect(a.phase).toBe("finished");
  expect(recordActivity).not.toHaveBeenCalled();
  expect(filed).not.toHaveBeenCalled();
});

it("saves a raid clear once, in the tick it ends, and a retry's clear once under its new id", async () => {
  const { connect, recordActivity, recordRaid } = await setup();
  const host = await connect();
  const created = await emit(host.socket, "create", {
    name: "Raider",
    mode: "raid",
    boss: "grumblecrag",
  });
  const a = server!.rooms.get(created.code!) as RaidArena;
  await emit(host.socket, "ready");
  const clear = async () => {
    await emit(host.socket, "instructions-ready");
    while (a.raid.offers[created.id!]?.length)
      await emit(host.socket, "rite", { id: a.raid.offers[created.id!][0] });
    playing(a);
    a.raid.elapsed = 30;
    for (let stage = 1; stage <= 3 && a.phase === "playing"; stage++) {
      a.damage(a.boss()!, 1e6, created.id!);
      server!.step();
    }
    expect(a.raid.result).toBe("victory");
    // Saved in the tick the boss fell, before anything was sent.
    expect(a.raid.rewardStatus).toBe("saving");
    expect(recordRaid.mock.calls.at(-1)![0].id).toBe(a.raid.resultId);
  };
  await clear();
  const firstRun = a.raid.resultId;
  steps(60);
  await vi.waitFor(() => expect(a.raid.rewardStatus).toBe("saved"));
  await vi.waitFor(() => expect(a.activityStatus).toBe("saved"));
  steps(30);
  expect(recordRaid).toHaveBeenCalledTimes(1);
  expect(recordActivity).toHaveBeenCalledTimes(1);
  expect(recordActivity.mock.calls[0][0].id).toBe(`raid:${firstRun}`);
  // A raid is never filed as a match.
  expect(a.matchId).toBeNull();
  // Again, in the same room.
  expect((await emit(host.socket, "rematch")).ok).toBe(true);
  await clear();
  steps(60);
  await vi.waitFor(() => expect(a.raid.rewardStatus).toBe("saved"));
  expect(a.raid.resultId).not.toBe(firstRun);
  expect(recordRaid.mock.calls.map(([r]) => r.id)).toEqual([
    firstRun,
    a.raid.resultId,
  ]);
  expect(recordActivity.mock.calls.map(([r]) => r.id)).toEqual([
    `raid:${firstRun}`,
    `raid:${a.raid.resultId}`,
  ]);
});

it("saves each Spire floor once, in the tick it is cleared", async () => {
  const { connect, recordActivity, recordRaid, spire } = await setup();
  const { socket } = await connect();
  const created = await emit(socket, "create", {
    name: "Climber",
    mode: "raid",
    spire: 0,
  });
  const a = server!.rooms.get(created.code!) as SpireArena;
  await emit(socket, "ready");
  await settle();
  await emit(socket, "instructions-ready");
  playing(a);
  let clearedIn = -1;
  for (let wave = 0; wave < 2; wave++) {
    steps(40);
    for (const p of a.players) if (p.echo) p.hp = 0;
    for (const p of a.heroes()) p.hp = 999;
    for (let i = 0; i < (SPIRE_PARTY.waveGap + 0.3) * 30; i++) {
      const before = a.raid.spire!.saves.length;
      server!.step();
      if (a.raid.spire!.saves.length > before) {
        // The floor that cleared this tick was handed to storage in it.
        expect(a.spire.pending).toEqual([]);
        expect(spire.floors).toHaveLength(1);
        clearedIn = i;
      }
    }
  }
  expect(clearedIn).toBeGreaterThanOrEqual(0);
  steps(60);
  await vi.waitFor(() =>
    expect(a.raid.spire!.saves).toEqual([
      expect.objectContaining({ floor: 1, status: "saved" }),
    ]),
  );
  expect(spire.floors.map((f) => f.floor)).toEqual([1]);
  expect(recordRaid).not.toHaveBeenCalled();
  expect(recordActivity).not.toHaveBeenCalled();
});
