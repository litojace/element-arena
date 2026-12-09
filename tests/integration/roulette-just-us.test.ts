import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";
import {
  FIGHTER_IDS,
  maxHealth,
  type Reply,
} from "../../packages/shared/src/index";

// Roulette with a party of two or three (owner, 9 Dec 2026: "friends want
// to play it two or three, without bots"). The leader chooses: "Just us"
// (fill: false; two play a 1v1, three a Free-for-all of three, no bots
// ever) or bots in the seats left once everyone is ready, as before.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  clients: Socket[],
  receipts: any[];
const emit = (socket: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply>((resolve, reject) =>
    socket
      .timeout(3000)
      .emit(event, data, (error: Error | null, value: Reply) =>
        error ? reject(error) : resolve(value),
      ),
  );
beforeEach(async () => {
  accounts = fakeAccounts();
  clients = [];
  receipts = [];
  accounts.provider.recordActivity = async (r) => void receipts.push(r);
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
});

/** A leader and `n - 1` friends in one party (everyone friends first). */
async function partyOf(n: number) {
  const people = Array.from({ length: n }, () => accounts.add(false));
  accounts.provider.rpc = async (token, name) => {
    if (name !== "arena_friends") return {};
    return {
      code: "ABCDEF12",
      friends: people
        .filter((p) => p.token !== token)
        .map((p) => ({ id: p.account.id, name: p.account.displayName })),
      incoming: [],
      outgoing: [],
    };
  };
  const sockets: (Socket & { account: { id: string } })[] = [];
  for (const p of people) {
    const socket = io(url, {
      auth: { accessToken: p.token },
      transports: ["websocket"],
      reconnection: false,
    });
    clients.push(socket);
    await new Promise<void>((r) => socket.once("connect", () => r()));
    sockets.push(Object.assign(socket, { account: p.account }));
  }
  await new Promise((r) => setTimeout(r, 50));
  const [leader, ...friends] = sockets;
  for (const friend of friends) {
    const invited = new Promise<{ code: string }>((r) =>
      friend.once("room-invite", r),
    );
    expect(
      (
        await emit(leader, "party-invite", {
          playerId: friend.account.id,
          character: "voltkit",
        })
      ).ok,
    ).toBe(true);
    const invite = await invited;
    expect(
      (
        await emit(friend, "party-accept", {
          code: invite.code,
          character: "tidefin",
        })
      ).ok,
    ).toBe(true);
  }
  return { leader, friends };
}

/** The party's Roulette room, everyone in it; and the leader's snapshots. */
async function rouletteRoom(
  n: number,
  create: Record<string, unknown>,
): Promise<{
  code: string;
  everyone: Socket[];
  states: any[];
}> {
  const { leader, friends } = await partyOf(n);
  const states: any[] = [];
  leader.on("state", (st: any) => states.push(st));
  const room = await emit(leader, "create", { name: "L", ...create });
  expect(room, room.error).toMatchObject({ ok: true });
  for (const [i, friend] of friends.entries())
    expect(
      (await emit(friend, "join", { name: `F${i}`, code: room.code })).ok,
    ).toBe(true);
  return { code: room.code!, everyone: [leader, ...friends], states };
}

/** Finish the match on the spot (a win for the first seat), as step() does. */
function finish(code: string) {
  const arena = server.rooms.get(code)!;
  arena.phase = "finished";
  for (const p of arena.players) p.ready = arena.bots.has(p.id);
  arena.winner = arena.players[0].id;
  arena.winnerTeam = arena.teamOf(arena.players[0]);
}

it("a party of two, Just us: a 1v1 Roulette, no bots, random fighters each round, unranked", async () => {
  const { code, everyone, states } = await rouletteRoom(2, {
    mode: "duel",
    random: true,
    fill: false,
  });
  const arena = server.rooms.get(code)!;
  expect(arena.mode).toBe("duel");
  expect(arena.rule("random")).toBe(true);
  // The room says it: no bots to come, and no rank moves.
  await expect.poll(() => states.at(-1)?.unranked).toBe(true);
  expect(states.at(-1).botsFill).toBeUndefined();
  for (const s of everyone) expect((await emit(s, "ready")).ok).toBe(true);
  expect(arena.bots.size).toBe(0);
  expect(arena.players).toHaveLength(2);
  expect(arena.phase).not.toBe("lobby");
  // A fresh random fighter every round, with the duel's health.
  const seen = new Set<string>();
  for (let round = 0; round < 8; round++) {
    arena.resetRound();
    for (const p of arena.players) {
      expect(FIGHTER_IDS).toContain(p.character);
      expect(p.hp).toBe(maxHealth(p.character, "duel", 2));
      seen.add(p.character);
    }
  }
  expect(seen.size).toBeGreaterThan(2);
  // Best of five, as any duel.
  expect(arena.roundsToWin).toBe(3);
});

it("a party of two, Just us: the rematch is the same 1v1 Roulette, still without bots", async () => {
  const { code, everyone } = await rouletteRoom(2, {
    mode: "duel",
    random: true,
    fill: false,
  });
  const arena = server.rooms.get(code)!;
  for (const s of everyone) await emit(s, "ready");
  finish(code);
  for (const s of everyone)
    expect((await emit(s, "rematch")).ok).toBe(true);
  expect(arena.phase).not.toBe("finished");
  expect(arena.mode).toBe("duel");
  expect(arena.rule("random")).toBe(true);
  expect(arena.players).toHaveLength(2);
  expect(arena.bots.size).toBe(0);
});

it("a party of three, Just us: a Free-for-all of three, no bots, with the three-player tuning", async () => {
  const { code, everyone, states } = await rouletteRoom(3, {
    mode: "ffa",
    random: true,
    fill: false,
  });
  const arena = server.rooms.get(code)!;
  await expect.poll(() => states.at(-1)?.unranked).toBe(true);
  expect(states.at(-1).botsFill).toBeUndefined();
  // Two ready of three: nothing yet.
  await emit(everyone[0], "ready");
  await emit(everyone[1], "ready");
  expect(arena.phase).toBe("lobby");
  await emit(everyone[2], "ready");
  expect(arena.bots.size).toBe(0);
  expect(arena.players).toHaveLength(3);
  expect(arena.phase).not.toBe("lobby");
  arena.resetRound();
  for (const p of arena.players) {
    expect(FIGHTER_IDS).toContain(p.character);
    // FFA_THREE_TUNING: modeFactor reads the three seated.
    expect(p.hp).toBe(maxHealth(p.character, "ffa", 3));
  }
  // Rematch: the same three, still no bots.
  finish(code);
  for (const s of everyone) expect((await emit(s, "rematch")).ok).toBe(true);
  expect(arena.phase).not.toBe("finished");
  expect(arena.players).toHaveLength(3);
  expect(arena.bots.size).toBe(0);
});

it("a party of three, Just us: someone leaves before the start, and no bot takes the seat", async () => {
  const { code, everyone } = await rouletteRoom(3, {
    mode: "ffa",
    random: true,
    fill: false,
  });
  const arena = server.rooms.get(code)!;
  expect((await emit(everyone[2], "leave")).ok).toBe(true);
  await emit(everyone[0], "ready");
  await emit(everyone[1], "ready");
  // A Free-for-all needs three: it waits for a friend, never for a bot.
  expect(arena.bots.size).toBe(0);
  expect(arena.phase).toBe("lobby");
});

it("a Just us match pays as a match against people (no bots in it)", async () => {
  const { code, everyone } = await rouletteRoom(2, {
    mode: "duel",
    random: true,
    fill: false,
  });
  const arena = server.rooms.get(code)!;
  for (const s of everyone) await emit(s, "ready");
  arena.playTime = 60;
  finish(code);
  // The receipt is filed when the finished state goes out.
  server.broadcast(arena);
  await expect.poll(() => receipts.length).toBeGreaterThan(0);
  const match = receipts.find((r) => r.kind === "match");
  expect(match.players).toHaveLength(2);
  for (const p of match.players) {
    // A match against people: the database pays it as any friend room,
    // under the same daily cap (arena_pvp_paid_per_day).
    expect(p.vsPeople).toBe(true);
    expect(p.botLevel).toBeNull();
    expect(p.mode).toBe("duel");
  }
  // Its summary is a custom room's: no rank moves.
  const owner = (everyone[0] as any).account.id;
  expect(server.ledger.forPlayer(arena.matchId!, owner)).toMatchObject({
    custom: true,
  });
});

it("a party of three, Fill with bots: as before, a bot takes the fourth seat at Ready", async () => {
  const { code, everyone, states } = await rouletteRoom(3, {
    mode: "ffa",
    random: true,
  });
  const arena = server.rooms.get(code)!;
  await expect.poll(() => states.at(-1)?.botsFill).toBe(true);
  for (const s of everyone) await emit(s, "ready");
  expect(arena.players).toHaveLength(4);
  expect(arena.bots.size).toBe(1);
  expect(arena.phase).not.toBe("lobby");
});

it("a party of two, Fill with bots: as before, two bots make a Free-for-all of four", async () => {
  const { code, everyone } = await rouletteRoom(2, {
    mode: "ffa",
    random: true,
  });
  const arena = server.rooms.get(code)!;
  for (const s of everyone) await emit(s, "ready");
  expect(arena.players).toHaveLength(4);
  expect(arena.bots.size).toBe(2);
  expect(arena.mode).toBe("ffa");
});

it("Just us is only for a private Roulette room", async () => {
  const { leader } = await partyOf(2);
  for (const data of [
    // A duel is Roulette only without bots.
    { mode: "duel", random: true },
    { mode: "duel", random: true, fill: true },
    // No bots means nothing without Roulette.
    { mode: "duel", fill: false },
    { mode: "ffa", fill: false },
    // A listed Roulette room fills with bots, as before.
    { mode: "ffa", random: true, fill: false, listed: true },
  ])
    expect(
      await emit(leader, "create", { name: "L", ...data }),
      JSON.stringify(data),
    ).toMatchObject({ ok: false });
});

// Free-for-all with a party (owner, 9 Dec 2026): two friends play it with
// two bots (just two is a duel); three choose Just us (today's three) or a
// bot in the fourth seat. With bots it is a bot match, as any bot-filled
// Free-for-all: no rank moves, the bot match's pay.
it("a party of two, Free-for-all: two bots take the empty seats at Ready", async () => {
  const { code, everyone, states } = await rouletteRoom(2, {
    mode: "ffa",
    fill: true,
  });
  const arena = server.rooms.get(code)!;
  await expect
    .poll(() => states.at(-1))
    .toMatchObject({ botsFill: true, unranked: true });
  await emit(everyone[0], "ready");
  expect(arena.bots.size).toBe(0);
  await emit(everyone[1], "ready");
  expect(arena.players).toHaveLength(4);
  expect(arena.bots.size).toBe(2);
  expect(arena.mode).toBe("ffa");
  expect(arena.rule("random")).toBe(false);
  expect(arena.phase).not.toBe("lobby");
  // Everyone on their own side (no team set by the 2v2's seating).
  expect(new Set(arena.players.map((p) => arena.teamOf(p))).size).toBe(4);
});

it("a party of three, Free-for-all with bots: one bot, and the match pays as a bot match", async () => {
  const { code, everyone } = await rouletteRoom(3, { mode: "ffa", fill: true });
  const arena = server.rooms.get(code)!;
  for (const s of everyone) await emit(s, "ready");
  expect(arena.players).toHaveLength(4);
  expect(arena.bots.size).toBe(1);
  expect(new Set(arena.players.map((p) => arena.teamOf(p))).size).toBe(4);
  arena.playTime = 60;
  finish(code);
  server.broadcast(arena);
  await expect.poll(() => receipts.length).toBeGreaterThan(0);
  const match = receipts.find((r) => r.kind === "match");
  for (const p of match.players) {
    expect(p.vsPeople).toBe(false);
    expect(p.botLevel).toBe("hard");
  }
});

it("a party of three, Free-for-all, Just us: three players, no bots, as before", async () => {
  const { code, everyone, states } = await rouletteRoom(3, { mode: "ffa" });
  const arena = server.rooms.get(code)!;
  await expect.poll(() => states.length).toBeGreaterThan(0);
  expect(states.at(-1).botsFill).toBeUndefined();
  for (const s of everyone) await emit(s, "ready");
  expect(arena.bots.size).toBe(0);
  expect(arena.players).toHaveLength(3);
  expect(arena.phase).not.toBe("lobby");
});
