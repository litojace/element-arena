import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import type { RaidArena } from "../../apps/server/src/raid";
import {
  blankInput,
  unpackSnapshot,
  type Fighter,
  type Input,
  type Reply,
  type Snapshot,
  type WireSnapshot,
} from "../../packages/shared/src/index";
import { PRISMATAIL } from "../../packages/shared/src/raid-prismatail";
import { fakeAccounts } from "../helpers/accounts";

// Only Turn mirror turns a mirror in the Prismell raid. The app that was
// live when that rule came (1.0, built from 1957671) has no message of its
// own for the button: it sends a basic attack aimed at the nearest mirror's
// center. This plays that app through a real socket, so the server keeps
// understanding it. Don't change `turnMirrorIn10` when the client changes.

/** 1.0's `prismatailAim` with Turn mirror pressed: `{ ...mirror, basic: true }`. */
function turnMirrorIn10(state: Snapshot, me: Fighter) {
  const mirror = [...(state.raid?.mirrors ?? [])].sort(
    (a, b) =>
      Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y),
  )[0];
  return mirror && Math.hypot(mirror.x - me.x, mirror.y - me.y) <= 145
    ? { x: mirror.x, y: mirror.y }
    : undefined;
}

let server: ReturnType<typeof createArenaServer>;
let socket: Socket;
let arena: RaidArena;
let me: Fighter;
let seen: Snapshot | undefined;
let seq: number;

const request = (event: string, data: unknown) =>
  new Promise<Reply>((resolve, reject) =>
    socket
      .timeout(2000)
      .emit(event, data, (error: Error | null, reply: Reply) =>
        error ? reject(error) : resolve(reply),
      ),
  );
/** Everything sent so far, both ways, has arrived. */
const arrived = () => request("rtt", {});
/** The raider's app sends one input, and the server plays one tick. */
async function send(aim: { x: number; y: number }, extra: Partial<Input>) {
  socket.emit("input", {
    ...blankInput(),
    seq: ++seq,
    aimX: aim.x,
    aimY: aim.y,
    ...extra,
  });
  await arrived();
  server.step();
  await arrived();
}
const angles = () => arena.raid.mirrors!.map((m) => m.angle);

beforeEach(async () => {
  const accounts = fakeAccounts();
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No server address");
  socket = io(`http://127.0.0.1:${address.port}`, {
    auth: { accessToken: accounts.add(false).token },
    transports: ["websocket"],
    reconnection: false,
  });
  await new Promise<void>((resolve, reject) => {
    socket.once("connect", resolve);
    socket.once("connect_error", reject);
  });
  seen = undefined;
  seq = 0;
  socket.on("state", (s: WireSnapshot) => (seen = unpackSnapshot(s)));
  const room = await request("create", {
    name: "One",
    mode: "raid",
    boss: "prismatail",
  });
  expect(room).toMatchObject({ ok: true });
  arena = server.rooms.get(room.code!) as RaidArena;
  arena.start();
  arena.phase = "playing";
  arena.deadline = 1e9;
  Object.assign(arena, { nextAttack: Infinity });
  me = arena.players.find((p) => p.id === room.id)!;
});
afterEach(async () => {
  socket.disconnect();
  await server.close();
});

/** Stand above or below a mirror, away from the others, at the button's edge. */
async function standBy(index: number) {
  const m = PRISMATAIL.mirrors[index];
  const away = m.y < 450 ? -1 : 1;
  Object.assign(me, { x: m.x - 11.23, y: m.y + away * 143.37, vx: 0, vy: 0 });
  // The app sees where it stands (snapshots go out every other tick).
  for (let i = 0; i < 4; i++) await send({ x: 1300, y: 450 }, {});
  return seen!.players.find((p) => p.id === me.id)!;
}

it.each(PRISMATAIL.mirrors.map((_, i) => i))(
  "1.0's Turn mirror turns mirror %i one step",
  async (index) => {
    const raider = await standBy(index);
    const aim = turnMirrorIn10(seen!, raider);
    expect(aim, "the button finds the mirror").toBeDefined();
    const before = angles();
    // It keeps sending the press until it sees its attack: a few inputs.
    for (let i = 0; i < 6; i++) await send(aim!, { basic: true });
    expect(me.ack, "the server took every input").toBe(seq);
    const step =
      (angles()[index] - before[index] + Math.PI * 2) % (Math.PI * 2);
    expect(step).toBeCloseTo(Math.PI / 4);
    before[index] = angles()[index];
    expect(angles()).toEqual(before);
  },
);

it("a quick double tap on 1.0 turns two steps", async () => {
  const raider = await standBy(0);
  const aim = turnMirrorIn10(seen!, raider)!;
  const before = angles()[0];
  // The first tap, until the app sees its attack; then the second, 0.17 s in.
  for (let i = 0; i < 4; i++) await send(aim, { basic: true });
  await send({ x: 1300, y: 450 }, {});
  for (let i = 0; i < 4; i++) await send(aim, { basic: true });
  for (let i = 0; i < 15; i++) await send({ x: 1300, y: 450 }, {});
  expect(angles()[0] - before).toBeCloseTo(Math.PI / 2);
});

it("an ordinary basic attack sent the same way turns none", async () => {
  await standBy(0);
  const before = angles(),
    m = PRISMATAIL.mirrors[0],
    casts = me.basicAt;
  // Through the mirror, at the boss, and a mouse a pixel off its center.
  for (const aim of [
    { x: m.x + 200, y: m.y },
    arena.boss()!,
    { x: m.x + 1, y: m.y },
  ])
    for (let i = 0; i < 20; i++) await send(aim, { basic: true });
  expect(me.basicAt, "it did attack").toBeGreaterThan(casts);
  expect(angles()).toEqual(before);
});
