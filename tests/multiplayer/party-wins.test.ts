import { afterEach, expect, it, vi } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";
import type { RaidArena } from "../../apps/server/src/raid";
import type {
  PartyWinAward,
  PartyWinReceipt,
} from "../../packages/shared/src/party-wins";
import {
  MetaCache,
  unpackSnapshot,
  type Reply,
  type Snapshot,
  type WireSnapshot,
} from "@arena/shared";

// A raid two friends win reaches storage once, with who took part, and each
// player's own state says what they got and why.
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
const PAID: PartyWinAward = {
  outcome: "paid",
  coins: 60,
  titles: ["Better Together"],
  items: [],
};

/** A raid of `size` people, chosen, briefed and fighting. */
async function raid(
  size: number,
  record: (r: PartyWinReceipt) => Promise<PartyWinAward> = async () => PAID,
) {
  const accounts = fakeAccounts();
  const log: { event: string; details: Record<string, unknown> }[] = [];
  const recordPartyWin = vi.fn(async (r: PartyWinReceipt) => {
    const award = await record(r);
    return r.players.map(({ accountId }) => ({ accountId, ...award }));
  });
  accounts.provider.recordRaid = async () => {};
  accounts.provider.recordPartyWin = recordPartyWin;
  accounts.provider.rpc = async (_token, name) =>
    name === "arena_raid_progress"
      ? { highestPeril: 0, clears: 0, cosmetics: [] }
      : null;
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    connectionLog: (event: string, details: Record<string, unknown>) =>
      log.push({ event, details }),
  });
  await new Promise<void>((r) => server!.http.listen(0, "127.0.0.1", r));
  const { port } = server.http.address() as { port: number };
  const players: {
    id: string;
    accountId: string;
    socket: Socket;
    states: Snapshot[];
  }[] = [];
  let code = "";
  for (let i = 0; i < size; i++) {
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
    const meta = new MetaCache(),
      states: Snapshot[] = [];
    socket.on("state", (wire: WireSnapshot) =>
      states.push(unpackSnapshot(wire, meta)),
    );
    const seat = i
      ? await emit(socket, "join", { name: `P${i}`, code })
      : await emit(socket, "create", {
          name: "P0",
          mode: "raid",
          boss: "grumblecrag",
        });
    expect(seat.ok).toBe(true);
    code = seat.code!;
    players.push({ id: seat.id!, accountId: user.account.id, socket, states });
  }
  const a = server.rooms.get(code) as RaidArena;
  for (const [i, p] of players.entries()) {
    await emit(p.socket, "select", ["voltkit", "tidefin"][i]);
    await emit(p.socket, "ready");
  }
  for (const p of players) await emit(p.socket, "instructions-ready");
  for (const p of players)
    for (let i = 0; i < 2; i++)
      await emit(p.socket, "rite", { id: a.raid.offers[p.id][0] });
  for (let i = 0; i < 300 && a.phase !== "playing"; i++) server.step();
  expect(a.phase).toBe("playing");
  return { a, players, recordPartyWin, log };
}
/** The boss falls, each raider's hits in turn. */
const win = (a: RaidArena, hitters: string[]) => {
  for (let i = 0; i < 60 && a.phase === "playing"; i++) {
    a.damage(a.boss()!, 300, hitters[i % hitters.length]);
    server!.step();
  }
  for (let i = 0; i < 5; i++) server!.step();
  expect(a.raid.result).toBe("victory");
};

it("saves a pair's win once, with who took part, and tells each of them", async () => {
  const { a, players, recordPartyWin } = await raid(2);
  const [ana, bo] = players;
  win(a, [ana.id, bo.id]);
  await vi.waitFor(() =>
    expect(bo.states.at(-1)?.raid?.partyWin?.[bo.id]).toEqual(PAID),
  );
  for (let i = 0; i < 60; i++) server!.step();
  expect(recordPartyWin).toHaveBeenCalledTimes(1);
  expect(recordPartyWin.mock.calls[0][0]).toEqual({
    kind: "raid",
    runId: a.raid.resultId,
    boss: "grumblecrag",
    players: [
      { accountId: ana.accountId, tookPart: true },
      { accountId: bo.accountId, tookPart: true },
    ],
  });
});

it("marks a raider who stood by", async () => {
  const { a, players, recordPartyWin } = await raid(2);
  win(a, [players[0].id]);
  await vi.waitFor(() => expect(recordPartyWin).toHaveBeenCalled());
  expect(
    recordPartyWin.mock.calls[0][0].players.map((p) => p.tookPart),
  ).toEqual([true, false]);
});

it("saves nothing for a solo win", async () => {
  const { a, players, recordPartyWin } = await raid(1);
  win(a, [players[0].id]);
  expect(recordPartyWin).not.toHaveBeenCalled();
  expect(a.raid.partyWin).toBeUndefined();
});

it("logs a win storage refuses, without accounts, and the raid's own save stands", async () => {
  const { a, players, log } = await raid(2, async () => {
    throw new Error("no such function");
  });
  win(
    a,
    players.map((p) => p.id),
  );
  await vi.waitFor(() =>
    expect(log.map((l) => l.event)).toContain("arena-party-win-unsaved"),
  );
  const { details } = log.find((l) => l.event === "arena-party-win-unsaved")!;
  expect(details).toEqual({
    kind: "raid",
    run: a.raid.resultId,
    error: "no such function",
  });
  await vi.waitFor(() => expect(a.raid.rewardStatus).toBe("saved"));
});
