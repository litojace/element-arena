import { afterEach, beforeEach, expect, it } from "vitest";
import type { Fighter, Input, Snapshot } from "../../packages/shared/src/index";
import { PRISMATAIL } from "../../packages/shared/src/raid-prismatail";
import { prismellRoom, type PrismellRoom } from "../helpers/prismell-room";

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

let room: PrismellRoom;
beforeEach(async () => {
  room = await prismellRoom();
});
afterEach(() => room.close());
/** The raider's app sends one input, and the server plays one tick. */
const send = (aim: { x: number; y: number }, extra: Partial<Input>) =>
  room.play(aim, extra);

it.each(PRISMATAIL.mirrors.map((_, i) => i))(
  "1.0's Turn mirror turns mirror %i one step",
  async (index) => {
    const raider = await room.standBy(index);
    const aim = turnMirrorIn10(room.seen(), raider);
    expect(aim, "the button finds the mirror").toBeDefined();
    const before = room.angles();
    // It keeps sending the press until it sees its attack: a few inputs.
    for (let i = 0; i < 6; i++) await send(aim!, { basic: true });
    expect(room.me.ack, "the server took every input").toBe(room.seq());
    const step =
      (room.angles()[index] - before[index] + Math.PI * 2) % (Math.PI * 2);
    expect(step).toBeCloseTo(Math.PI / 4);
    before[index] = room.angles()[index];
    expect(room.angles()).toEqual(before);
  },
);

it("a quick double tap on 1.0 turns two steps", async () => {
  const raider = await room.standBy(0);
  const aim = turnMirrorIn10(room.seen(), raider)!;
  const before = room.angles()[0];
  // The first tap, until the app sees its attack; then the second, 0.17 s in.
  for (let i = 0; i < 4; i++) await send(aim, { basic: true });
  await send({ x: 1300, y: 450 }, {});
  for (let i = 0; i < 4; i++) await send(aim, { basic: true });
  for (let i = 0; i < 15; i++) await send({ x: 1300, y: 450 }, {});
  expect(room.angles()[0] - before).toBeCloseTo(Math.PI / 2);
});

it("an ordinary basic attack sent the same way turns none", async () => {
  await room.standBy(0);
  const before = room.angles(),
    m = PRISMATAIL.mirrors[0],
    casts = room.me.basicAt;
  // Through the mirror, at the boss, and a mouse a pixel off its center.
  for (const aim of [
    { x: m.x + 200, y: m.y },
    room.arena.boss()!,
    { x: m.x + 1, y: m.y },
  ])
    for (let i = 0; i < 20; i++) await send(aim, { basic: true });
  expect(room.me.basicAt, "it did attack").toBeGreaterThan(casts);
  expect(room.angles()).toEqual(before);
});
