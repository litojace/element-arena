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
  expect(arena.phase).not.toBe("lobby");
});
