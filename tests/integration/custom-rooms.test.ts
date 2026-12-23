import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";
import { type Reply } from "../../packages/shared/src/index";

// Rooms (owner, 5 Dec 2026): a host lists a room, with a password if they
// like; the list shows who hosts it, the mode and the seats; joining a
// locked room asks for its password, checked on the server only.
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

it("lists a listed room with its host, mode and seats, and never an unlisted one", async () => {
  const host = await connect(),
    other = await connect(),
    viewer = await connect();
  const listed = await emit(host, "create", {
    name: "H",
    mode: "teams",
    listed: true,
  });
  expect(listed.ok).toBe(true);
  expect((await emit(other, "create", { name: "O", mode: "duel" })).ok).toBe(
    true,
  );
  expect(await list(viewer)).toEqual([
    {
      code: listed.code,
      host: host.account.displayName,
      mode: "teams",
      players: 1,
      size: 4,
      locked: false,
      playing: false,
    },
  ]);
  // An open room needs no password: anyone in the list can take a seat.
  expect(
    (await emit(viewer, "join", { name: "V", code: listed.code })).ok,
  ).toBe(true);
  expect((await list(other))[0]).toMatchObject({ players: 2 });
});

it("a locked room asks for its password, checks it on the server, and never shows it", async () => {
  const host = await connect(),
    guest = await connect();
  const snapshots: string[] = [];
  host.on("state", (s: unknown) => snapshots.push(JSON.stringify(s)));
  const room = await emit(host, "create", {
    name: "H",
    mode: "duel",
    listed: true,
    password: "s3cret-pw",
  });
  expect(room.ok).toBe(true);
  const rooms = await list(guest);
  expect(rooms[0]).toMatchObject({ code: room.code, locked: true });
  expect(JSON.stringify(rooms)).not.toContain("s3cret");

  expect(await emit(guest, "join", { name: "G", code: room.code })).toEqual({
    ok: false,
    error: "This room needs a password.",
    password: true,
  });
  expect(
    await emit(guest, "join", { name: "G", code: room.code, password: "nope" }),
  ).toMatchObject({
    ok: false,
    error: "Wrong password. Try again.",
    password: true,
  });
  // Watching a locked room needs a seat's welcome too.
  expect(await emit(guest, "watch", { code: room.code })).toMatchObject({
    ok: false,
    error: "This room is locked.",
  });
  const joined = await emit(guest, "join", {
    name: "G",
    code: room.code,
    password: "s3cret-pw",
  });
  expect(joined.ok).toBe(true);
  expect(server.rooms.get(room.code!)!.players).toHaveLength(2);
  await new Promise((r) => setTimeout(r, 50));
  expect(snapshots.length).toBeGreaterThan(0);
  expect(snapshots.at(-1)).toContain('"listing":{"locked":true}');
  expect(snapshots.join("")).not.toContain("s3cret");
  expect(logs.join("")).not.toContain("s3cret");
});

it("limits password guesses to five a minute per account", async () => {
  const host = await connect(),
    guesser = await connect();
  const room = await emit(host, "create", {
    name: "H",
    mode: "ffa",
    listed: true,
    password: "right1",
  });
  for (let i = 0; i < 5; i++)
    expect(
      (
        await emit(guesser, "join", {
          name: "G",
          code: room.code,
          password: `bad${i}`,
        })
      ).error,
    ).toBe("Wrong password. Try again.");
  // Even the right one waits now.
  expect(
    await emit(guesser, "join", {
      name: "G",
      code: room.code,
      password: "right1",
    }),
  ).toMatchObject({
    ok: false,
    error: "Too many attempts. Try again shortly.",
  });
});

it("refuses a listed raid and a password on an unlisted room", async () => {
  const a = await connect();
  expect(
    await emit(a, "create", { name: "A", mode: "raid", listed: true }),
  ).toMatchObject({
    ok: false,
    error: "Only 1v1, 2v2 and Free-for-all rooms can be listed.",
  });
  expect(
    await emit(a, "create", { name: "A", mode: "duel", password: "abcd" }),
  ).toMatchObject({ ok: false, error: "Only listed rooms take a password." });
  expect(
    await emit(a, "create", {
      name: "A",
      mode: "duel",
      listed: true,
      password: "abc",
    }),
  ).toMatchObject({ ok: false, error: "Use a password of 4–16 characters." });
});

it("the host removes a player, who can't come back or see the room", async () => {
  const host = await connect(),
    guest = await connect(),
    third = await connect();
  const room = await emit(host, "create", {
    name: "H",
    mode: "ffa",
    listed: true,
  });
  await emit(guest, "join", { name: "G", code: room.code });
  await emit(third, "join", { name: "T", code: room.code });
  const arena = server.rooms.get(room.code!)!;
  const guestId = arena.players[1].id;
  // Only the host can.
  expect(await emit(third, "room-kick", { playerId: guestId })).toMatchObject({
    ok: false,
    error: "Only the room host can remove players.",
  });
  const kicked = new Promise((r) => guest.once("room-kicked", r));
  expect((await emit(host, "room-kick", { playerId: guestId })).ok).toBe(true);
  expect(await kicked).toEqual({ code: room.code });
  expect(arena.players.map((p) => p.id)).not.toContain(guestId);
  expect(await list(guest)).toEqual([]);
  expect(
    await emit(guest, "join", { name: "G", code: room.code }),
  ).toMatchObject({
    ok: false,
    error: "The host removed you from this room.",
  });
});

it("the host hands over when they leave, and the room leaves the list when empty", async () => {
  const host = await connect(),
    guest = await connect(),
    viewer = await connect();
  const room = await emit(host, "create", {
    name: "H",
    mode: "teams",
    listed: true,
  });
  await emit(guest, "join", { name: "G", code: room.code });
  await emit(host, "leave");
  expect((await list(viewer))[0]).toMatchObject({
    host: guest.account.displayName,
    players: 1,
  });
  await emit(guest, "leave");
  expect(await list(viewer)).toEqual([]);
});

it("a match everyone else left is over, and the one who stays can't rematch alone", async () => {
  // How a forfeit happens with someone still in the room (server.ts,
  // expire()): the leavers stay in it, out, so the rematch gate refuses.
  // A rematch is not a way back from a forfeit; returning to the lobby is.
  const host = await connect(),
    guest = await connect(),
    third = await connect();
  const room = await emit(host, "create", { name: "H", mode: "ffa" });
  await emit(guest, "join", { name: "G", code: room.code });
  await emit(third, "join", { name: "T", code: room.code });
  for (const s of [host, guest, third])
    expect((await emit(s, "ready")).ok).toBe(true);
  const arena = server.rooms.get(room.code!)!;
  expect(arena.phase).not.toBe("lobby");
  const [me, left, last] = arena.players;
  // One leaves: three were playing, so the other two play on.
  await emit(guest, "leave");
  expect(left.out).toBe(true);
  expect(arena.phase).not.toBe("finished");
  // The next leaves: only the host is left, who takes the match.
  await emit(third, "leave");
  expect(last.out).toBe(true);
  expect(arena.phase).toBe("finished");
  expect(arena.winner).toBe(me.id);
  expect(arena.players.map((p) => p.ready)).toEqual([false, false, false]);
  expect(await emit(host, "rematch")).toMatchObject({
    ok: false,
    error:
      "Everyone must still be here for a rematch. Return to the lobby to refill the room.",
  });
  expect(arena.phase).toBe("finished");
});

it("the host fills the empty seats with bots once everyone is ready", async () => {
  const host = await connect(),
    guest = await connect();
  const room = await emit(host, "create", {
    name: "H",
    mode: "ffa",
    listed: true,
  });
  await emit(guest, "join", { name: "G", code: room.code });
  await emit(host, "ready");
  expect(await emit(host, "room-bots")).toMatchObject({
    ok: false,
    error: "Everyone in the room must be ready first.",
  });
  await emit(guest, "ready");
  expect(await emit(guest, "room-bots")).toMatchObject({
    ok: false,
    error: "Only the room host can add bots.",
  });
  expect((await emit(host, "room-bots")).ok).toBe(true);
  const arena = server.rooms.get(room.code!)!;
  expect(arena.players).toHaveLength(4);
  expect(arena.bots.size).toBe(2);
  // Fill bots are Hard (owner, 7 Dec 2026).
  for (const b of arena.bots.values()) expect(b.difficulty).toBe("hard");
  expect(arena.phase).not.toBe("lobby");
});

it("a room takes you out of the Quick Match queue, and a seat keeps you out of it", async () => {
  const a = await connect();
  expect(
    await emit(a, "quick-join", { name: "A", character: "voltkit" }),
  ).toMatchObject({ ok: true, queued: true });
  expect(
    (await emit(a, "create", { name: "A", mode: "duel", listed: true })).ok,
  ).toBe(true);
  // A second player searching now meets nobody: the first left the queue.
  const b = await connect();
  expect(
    await emit(b, "quick-join", { name: "B", character: "voltkit" }),
  ).toMatchObject({ ok: true, queued: true });
  expect(
    await emit(a, "quick-join", { name: "A", character: "voltkit" }),
  ).toMatchObject({ ok: false, error: "Leave your current room first." });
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

it("a party follows its leader into a locked room without the password", async () => {
  const { leader, friend } = await partyOfTwo();
  const stranger = await connect();
  const room = await emit(leader, "create", {
    name: "L",
    mode: "teams",
    listed: true,
    password: "partytime",
  });
  expect(room.ok).toBe(true);
  const follow = new Promise<{ code: string }>((r) =>
    friend.once("party-room", r),
  );
  expect((await emit(leader, "party-room")).ok).toBe(true);
  expect((await follow).code).toBe(room.code);
  expect((await emit(friend, "join", { name: "F", code: room.code })).ok).toBe(
    true,
  );
  // Everyone else still needs it.
  expect(
    await emit(stranger, "join", { name: "S", code: room.code }),
  ).toMatchObject({ ok: false, password: true });
});

it("a player who blocked the host, or was blocked, neither sees the room nor joins it by code", async () => {
  const host = await connect();
  const blocked: Record<string, string[]> = {};
  accounts.provider.rpc = async (token, fn) => {
    if (fn !== "arena_blocked_players") throw new Error("no rpc");
    const who = accounts.users.get(token)!;
    return (blocked[who.id] ?? []).map((id) => ({ id }));
  };
  const room = await emit(host, "create", {
    name: "H",
    mode: "ffa",
    listed: true,
  });
  // The guest blocked the host; their block list loads as they connect.
  const next = accounts.add(false);
  blocked[next.account.id] = [host.account.id];
  const guest = io(url, {
    auth: { accessToken: next.token },
    transports: ["websocket"],
    reconnection: false,
  });
  clients.push(guest);
  await new Promise<void>((r) => guest.once("connect", () => r()));
  await new Promise((r) => setTimeout(r, 100));
  expect(await list(guest)).toEqual([]);
  expect(
    await emit(guest, "join", { name: "G", code: room.code }),
  ).toMatchObject({
    ok: false,
    error: "Room not found. Check the code with your friend.",
  });
});

it("custom rooms are unranked: their summary says so; a party's room and its matches stay ranked", async () => {
  /** Two players in a room made by `make`; the match ends; its summary. */
  const finish = async (code: string) => {
    const arena = server.rooms.get(code)!;
    arena.forfeit(arena.players[1].id);
    server.step();
    expect(arena.matchId).toBeTruthy();
    const owner = [...server.sessions.values()].find((x) => x.code === code)!;
    return server.ledger.forPlayer(arena.matchId!, owner.accountId)!;
  };
  // A listed room.
  const a = await connect(),
    b = await connect();
  const listed = await emit(a, "create", {
    name: "A",
    mode: "duel",
    listed: true,
  });
  await emit(b, "join", { name: "B", code: listed.code });
  expect(server.rooms.get(listed.code!)!.snapshot(0)).toBeTruthy();
  expect((await finish(listed.code!)).custom).toBe(true);
  // A code room made outside a party.
  const c = await connect(),
    d = await connect();
  const coded = await emit(c, "create", { name: "C", mode: "duel" });
  await emit(d, "join", { name: "D", code: coded.code });
  expect((await finish(coded.code!)).custom).toBe(true);
  // A party's own room: ranked as before.
  const { leader, friend } = await partyOfTwo();
  const party = await emit(leader, "create", { name: "L", mode: "duel" });
  await emit(friend, "join", { name: "F", code: party.code });
  expect((await finish(party.code!)).custom).toBeUndefined();
});
