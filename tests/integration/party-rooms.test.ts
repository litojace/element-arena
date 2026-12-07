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
  const room = await emit(leader, "create", {
    name: "L",
    mode: "teams",
    fill: true,
  });
  expect(room.ok).toBe(true);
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

it("bots fill only a party leader's own unlisted 2v2", async () => {
  const solo = await connect();
  expect(
    await emit(solo, "create", { name: "S", mode: "teams", fill: true }),
  ).toMatchObject({ ok: false });
  const { leader, friend } = await partyOfTwo();
  for (const data of [
    { name: "L", mode: "ffa", fill: true },
    { name: "L", mode: "duel", fill: true },
    { name: "L", mode: "teams", fill: true, listed: true },
  ])
    expect(await emit(leader, "create", data)).toMatchObject({ ok: false });
  // A member who doesn't lead can't make one either.
  expect(
    await emit(friend, "create", { name: "F", mode: "teams", fill: true }),
  ).toMatchObject({ ok: false });
});
