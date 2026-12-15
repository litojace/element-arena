import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";
import { type Reply } from "../../packages/shared/src/index";

// Parties and rooms, phase 2 of PLAY follows the party (owner, 6 Dec 2026):
// a party of two plays 2v2 with bots on the other side, and a party opened
// to everyone is listed in Rooms, its joins checked on the server only.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  clients: Socket[],
  logs: string[];
const emit = (socket: Socket, event: string, data: unknown = {}) =>
  new Promise<Reply>((resolve, reject) =>
    socket
      .timeout(3000)
      .emit(event, data, (error: Error | null, value: Reply) =>
        error ? reject(error) : resolve(value),
      ),
  );
const connect = async () => {
  const { token, account } = accounts.add(false);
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
  return Object.assign(socket, { account });
};
const list = async (socket: Socket) => {
  const reply = await emit(socket, "rooms-list");
  expect(reply.ok).toBe(true);
  return reply.rooms!;
};
beforeEach(async () => {
  accounts = fakeAccounts();
  clients = [];
  logs = [];
  server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
    connectionLog: (event, details) =>
      logs.push(JSON.stringify({ event, details })),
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

/** A leader and a friend in a party (friends first, as the game needs). */
async function partyOfTwo() {
  const lead = accounts.add(false),
    pal = accounts.add(false);
  accounts.provider.rpc = async (token, name) => {
    if (name !== "arena_friends") return {};
    const other = token === lead.token ? pal : lead;
    return {
      code: "ABCDEF12",
      friends: [{ id: other.account.id, name: other.account.displayName }],
      incoming: [],
      outgoing: [],
    };
  };
  const join = async (token: string) => {
    const socket = io(url, {
      auth: { accessToken: token },
      transports: ["websocket"],
      reconnection: false,
    });
    clients.push(socket);
    await new Promise<void>((r) => socket.once("connect", () => r()));
    return socket;
  };
  const leader = Object.assign(await join(lead.token), {
      account: lead.account,
    }),
    friend = Object.assign(await join(pal.token), { account: pal.account });
  await new Promise((r) => setTimeout(r, 50));
  const invited = new Promise<{ code: string }>((r) =>
    friend.once("room-invite", r),
  );
  expect(
    (
      await emit(leader, "party-invite", {
        playerId: pal.account.id,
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
  return { leader, friend };
}

it("a party of two plays 2v2: both on one side, bots take the other once both are ready", async () => {
  const { leader, friend } = await partyOfTwo();
  const states: any[] = [];
  leader.on("state", (st: any) => states.push(st));
  const room = await emit(leader, "create", {
    name: "L",
    mode: "teams",
    fill: true,
  });
  expect(room.ok).toBe(true);
  // The pick room says so: bots to come, and no rank moves.
  await expect
    .poll(() => states.at(-1))
    .toMatchObject({ botsFill: true, unranked: true });
  const arena = server.rooms.get(room.code!)!;
  expect((await emit(friend, "join", { name: "F", code: room.code })).ok).toBe(
    true,
  );
  // Friends on one side from the start (the pick room shows them together).
  expect(arena.players.map((p) => arena.teamOf(p))).toEqual([0, 0]);
  // One ready is not everyone: no bots yet.
  expect((await emit(leader, "ready")).ok).toBe(true);
  expect(arena.bots.size).toBe(0);
  expect(arena.phase).toBe("lobby");
  // Teammates can't bring the same fighter (pick-rules.ts).
  expect((await emit(friend, "select", "tidefin")).ok).toBe(true);
  const ready = await emit(friend, "ready");
  expect(ready, ready.error).toMatchObject({ ok: true });
  expect(arena.players).toHaveLength(4);
  expect(arena.bots.size).toBe(2);
  // The bots on the other side, and the match on.
  for (const p of arena.players)
    expect(arena.teamOf(p)).toBe(arena.bots.has(p.id) ? 1 : 0);
  expect(arena.phase).not.toBe("lobby");
});

it("bots fill only a party leader's own unlisted 2v2 or Free-for-all", async () => {
  const solo = await connect();
  expect(
    await emit(solo, "create", { name: "S", mode: "teams", fill: true }),
  ).toMatchObject({ ok: false });
  const { leader, friend } = await partyOfTwo();
  for (const data of [
    { name: "L", mode: "ffa", fill: true, listed: true },
    { name: "L", mode: "duel", fill: true },
    { name: "L", mode: "teams", fill: true, listed: true },
  ])
    expect(await emit(leader, "create", data)).toMatchObject({ ok: false });
  // A member who doesn't lead can't make one either.
  expect(
    await emit(friend, "create", { name: "F", mode: "teams", fill: true }),
  ).toMatchObject({ ok: false });
});

/** The parties open to everyone this player sees in Rooms. */
const openParties = async (socket: Socket) => {
  const reply = await emit(socket, "rooms-list");
  expect(reply.ok).toBe(true);
  return reply.parties!;
};
/** Wait for this player's next party state. */
const partyOf = (socket: Socket) =>
  new Promise<any>((r) => socket.once("party", r));

it("a player alone opens a party to everyone: Rooms lists it, anyone joins at once", async () => {
  const leader = await connect(),
    stranger = await connect();
  const made = partyOf(leader);
  expect(
    (await emit(leader, "party-list", { plan: "teams", character: "voltkit" }))
      .ok,
  ).toBe(true);
  const party = await made;
  // A party of one, open, with its plan.
  expect(party.members).toHaveLength(1);
  expect(party.listing).toEqual({ plan: "teams" });
  expect(party.privacy).toBe("open");
  expect(await openParties(stranger)).toEqual([
    {
      code: party.code,
      host: leader.account.displayName,
      plan: "teams",
      players: 1,
      size: 4,
    },
  ]);
  // Never your own in your list.
  expect(await openParties(leader)).toEqual([]);
  const both = Promise.all([partyOf(leader), partyOf(stranger)]);
  expect(
    (
      await emit(stranger, "party-join", {
        code: party.code,
        character: "tidefin",
      })
    ).ok,
  ).toBe(true);
  const [seen] = await both;
  expect(seen.members.map((m: any) => m.id)).toEqual([
    leader.account.id,
    stranger.account.id,
  ]);
  expect(seen.leader).toBe(leader.account.id);
});

it("only the leader lists or unlists; alone, unlisting ends the party", async () => {
  const { leader, friend } = await partyOfTwo();
  expect(
    await emit(friend, "party-list", { plan: "duel", character: "voltkit" }),
  ).toMatchObject({ ok: false });
  expect(
    await emit(leader, "party-list", { plan: "nope", character: "voltkit" }),
  ).toMatchObject({ ok: false });
  expect(
    (await emit(leader, "party-list", { plan: "raid", character: "voltkit" }))
      .ok,
  ).toBe(true);
  expect(await emit(friend, "party-unlist")).toMatchObject({ ok: false });
  const solo = await connect();
  await emit(solo, "party-list", { plan: "ffa", character: "voltkit" });
  const ended = partyOf(solo);
  expect((await emit(solo, "party-unlist")).ok).toBe(true);
  expect(await ended).toBeNull();
  const viewer = await connect();
  expect((await openParties(viewer)).map((p: any) => p.plan)).toEqual(["raid"]);
});

it("the server decides who joins: a removed player, a full party, a player in a room", async () => {
  const leader = await connect();
  const listed = partyOf(leader);
  await emit(leader, "party-list", { plan: "ffa", character: "voltkit" });
  const { code } = await listed;
  const a = await connect();
  expect((await emit(a, "party-join", { code, character: "tidefin" })).ok).toBe(
    true,
  );
  // The leader removes them: they can't come back, nor see it.
  expect(
    (await emit(leader, "party-kick", { playerId: a.account.id })).ok,
  ).toBe(true);
  expect(
    await emit(a, "party-join", { code, character: "tidefin" }),
  ).toMatchObject({
    ok: false,
    error: "The leader removed you from this party.",
  });
  expect(await openParties(a)).toEqual([]);
  // The leader stays, alone and still listed.
  const viewer = await connect();
  expect((await openParties(viewer))[0]).toMatchObject({ code, players: 1 });
  // In a room: leave it first.
  const busy = await connect();
  expect((await emit(busy, "create", { name: "B", mode: "duel" })).ok).toBe(
    true,
  );
  expect(
    await emit(busy, "party-join", { code, character: "tidefin" }),
  ).toMatchObject({ ok: false });
  // Full: three join, a fifth can't, and it leaves the list.
  for (let i = 0; i < 3; i++) {
    const p = await connect();
    expect(
      (await emit(p, "party-join", { code, character: "cindrake" })).ok,
    ).toBe(true);
  }
  const late = await connect();
  expect(
    await emit(late, "party-join", { code, character: "tidefin" }),
  ).toMatchObject({ ok: false, error: "That party is full." });
  expect(await openParties(late)).toEqual([]);
});

it("a party with someone you blocked, or who blocked you, is neither listed nor joinable", async () => {
  const blocked: Record<string, string[]> = {};
  accounts.provider.rpc = async (token, fn) => {
    if (fn !== "arena_blocked_players") throw new Error("no rpc");
    const who = accounts.users.get(token)!;
    return (blocked[who.id] ?? []).map((id) => ({ id }));
  };
  const leader = await connect();
  const listed = partyOf(leader);
  await emit(leader, "party-list", { plan: "duel", character: "voltkit" });
  const { code } = await listed;
  const next = accounts.add(false);
  blocked[next.account.id] = [leader.account.id];
  const guest = io(url, {
    auth: { accessToken: next.token },
    transports: ["websocket"],
    reconnection: false,
  });
  clients.push(guest);
  await new Promise<void>((r) => guest.once("connect", () => r()));
  await new Promise((r) => setTimeout(r, 100));
  expect(await openParties(guest)).toEqual([]);
  expect(
    await emit(guest, "party-join", { code, character: "tidefin" }),
  ).toMatchObject({ ok: false, error: "This party isn't open any more." });
});

it("a party playing in its room leaves the list until it is back", async () => {
  const leader = await connect();
  const listed = partyOf(leader);
  await emit(leader, "party-list", { plan: "teams", character: "voltkit" });
  await listed;
  const a = await connect();
  const viewer = await connect();
  const { code } = (await openParties(a))[0];
  expect((await emit(a, "party-join", { code, character: "tidefin" })).ok).toBe(
    true,
  );
  expect(
    (await emit(leader, "create", { name: "L", mode: "teams", fill: true })).ok,
  ).toBe(true);
  expect((await emit(leader, "party-room")).ok).toBe(true);
  expect(await openParties(viewer)).toEqual([]);
});

it("a duel party has two seats; asking first or invite only takes it out of Rooms", async () => {
  const { leader, friend } = await partyOfTwo();
  const viewer = await connect();
  // Two already: a duel party is full, so it isn't listed.
  expect(
    (await emit(leader, "party-list", { plan: "duel", character: "voltkit" }))
      .ok,
  ).toBe(true);
  expect(await openParties(viewer)).toEqual([]);
  const third = await connect();
  const { code } = await new Promise<any>((r) => {
    leader.once("party", r);
    void emit(leader, "party-list", { plan: "teams", character: "voltkit" });
  });
  expect((await openParties(viewer))[0]).toMatchObject({ code, size: 4 });
  expect(
    (await emit(third, "party-join", { code, character: "cindrake" })).ok,
  ).toBe(true);
  // Three can't plan a duel.
  expect(
    await emit(leader, "party-list", { plan: "duel", character: "voltkit" }),
  ).toMatchObject({ ok: false });
  // Invite only: off the list, and no one joins from it.
  expect((await emit(leader, "party-privacy", { privacy: "closed" })).ok).toBe(
    true,
  );
  expect(await openParties(viewer)).toEqual([]);
  expect(
    await emit(viewer, "party-join", { code, character: "tidefin" }),
  ).toMatchObject({ ok: false, error: "This party isn't open any more." });
  void friend;
});
