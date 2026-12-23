import { afterEach, beforeEach, expect, it } from "vitest";
import { TurnMirrorTaps } from "../../apps/client/src/battle/turn-mirror-taps";
import type { Snapshot } from "../../packages/shared/src/index";
import { prismellRoom, type PrismellRoom } from "../helpers/prismell-room";

// The Turn mirror button as the app sends it now: a message per tap, through
// a real socket, on a connection as slow and uneven as a phone's.

const FAR = { x: 1300, y: 450 };
const STEP = Math.PI / 4;
const TICK = 1000 / 30;
/** How many 45° steps ahead `to` is, 0 to 7. */
const steps = (from: number, to: number) =>
  ((Math.round((to - from) / STEP) % 8) + 8) % 8;

let room: PrismellRoom;
beforeEach(async () => {
  room = await prismellRoom();
});
afterEach(() => room.close());

/** Ticks a message takes at tick `i`: 150 ms, give or take 50, in order. */
const lagAt = (i: number) => 4.5 + [0, 1.5, -1.5, 1, -1, 0.5][i % 6];
class Line<T> {
  private sent: { at: number; what: T }[] = [];
  send(now: number, what: T) {
    const at = Math.max(now + lagAt(now), this.sent.at(-1)?.at ?? 0);
    this.sent.push({ at, what });
  }
  arrived(now: number) {
    const n = this.sent.filter((m) => m.at <= now).length;
    return this.sent.splice(0, n).map((m) => m.what);
  }
}

/** Plays `ticks` ticks of an app that taps on `tapsAt`, both ways delayed. */
async function playApp(
  tapsAt: number[],
  ticks: number,
  extra: (i: number) => Parameters<PrismellRoom["input"]>[1] = () => ({}),
) {
  const taps = new TurnMirrorTaps(),
    up = new Line<[string, unknown]>(),
    down = new Line<Snapshot>();
  let shot = room.seen(),
    served = 0,
    angle = room.angles()[0];
  const start = angle,
    shown: number[] = [],
    casts: number[] = [];
  for (let i = 0; i < ticks; i++) {
    for (const s of down.arrived(i)) shot = s;
    taps.settle(room.me.id, shot.raid!.mirrorTurns, i * TICK);
    for (const at of tapsAt) if (at === i) taps.tap(room.me.id, 0, i * TICK);
    const input = room.input(FAR, extra(i));
    up.send(i, ["input", input]);
    taps.send(input.seq, (tap) => up.send(i, ["turn-mirror", tap]));
    for (const [event, data] of up.arrived(i)) room.emit(event, data);
    await room.tick();
    down.send(i, structuredClone(room.seen()));
    const now = room.angles()[0];
    served += steps(angle, now);
    angle = now;
    shown.push(
      steps(
        start,
        shot.raid!.mirrors![0].angle +
          taps.ahead(0, shot.raid!.mirrorTurns) * STEP,
      ),
    );
    casts.push(room.me.basicAt);
  }
  return { served, shown, casts };
}

it("8 quick taps on a slow, uneven connection are 8 steps, each shown at once", async () => {
  await room.standBy(0);
  const tapsAt = [2, 5, 9, 12, 15, 19, 22, 25];
  const { served, shown } = await playApp(tapsAt, 60);
  expect(served).toBe(8);
  // The phone is never behind its taps, and never jumps back.
  expect(shown).toEqual(
    shown.map((_, i) => tapsAt.filter((at) => at <= i).length % 8),
  );
});

it("Turn mirror attacks nothing: no cast, cooldown or basic attack", async () => {
  await room.standBy(0);
  const before = { casts: room.me.basicAt, dealt: room.arena.events.length };
  const { served } = await playApp([1, 4, 7], 40);
  expect(served).toBe(3);
  expect(room.me.basicAt).toBe(before.casts);
  expect(room.arena.projectiles).toEqual([]);
  expect(
    room.arena.events.filter(
      (e) => e.owner === room.me.id && e.kind !== "raid-impact",
    ),
  ).toEqual([]);
});

it("a basic attack held at the same time still goes off, and the mirror still turns", async () => {
  await room.standBy(0);
  const { served, casts } = await playApp([3, 6], 40, () => ({ basic: true }));
  expect(served).toBe(2);
  expect(new Set(casts).size, "attacks went off").toBeGreaterThan(1);
});

it("a tap while running past counts where the raider stood on their screen", async () => {
  await room.standBy(0);
  // Straight away from the mirror from its edge of reach.
  const { served } = await playApp([1], 40, (i) => ({ dy: i < 3 ? 0 : -1 }));
  expect(served).toBe(1);
});

it("refuses a tap that isn't one", async () => {
  await room.standBy(0);
  const before = room.angles();
  for (const bad of [
    undefined,
    {},
    { n: 1, mirror: 4, seq: 0 },
    { n: 1, mirror: -1, seq: 0 },
    { n: 0, mirror: 0, seq: 0 },
    { n: 1.5, mirror: 0, seq: 0 },
    // Out of reach.
    { n: 1, mirror: 3, seq: 0 },
  ])
    room.emit("turn-mirror", bad);
  for (let i = 0; i < 6; i++) await room.play(FAR);
  expect(room.angles()).toEqual(before);
});
