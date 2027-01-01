// The beds behind a story comic (sounds/sound-beds.ts) on a stand-in audio
// context whose params follow the Web Audio rules that matter here: what is
// scheduled at a moment is dropped by a cancel at that moment, and a curve
// starts from the value the param has then.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  SoundBeds,
  type BedLayer,
} from "../../apps/client/src/sounds/sound-beds";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";

interface Event {
  at: number;
  to: number;
  /** A curve's time constant; none: a jump. */
  curve?: number;
}
class Param {
  events: Event[] = [];
  constructor(public value: number) {}
  setValueAtTime(to: number, at: number) {
    this.events.push({ at, to });
  }
  setTargetAtTime(to: number, at: number, curve: number) {
    this.events.push({ at, to, curve });
  }
  cancelScheduledValues(from: number) {
    this.events = this.events.filter((e) => e.at < from);
  }
  /** Its value at `time`. */
  heard(time: number) {
    let v = this.value;
    this.events.forEach((e, i) => {
      if (e.at > time) return;
      const until = Math.min(time, this.events[i + 1]?.at ?? time);
      v = e.curve
        ? e.to + (v - e.to) * Math.exp(-(until - e.at) / e.curve)
        : e.to;
    });
    return v;
  }
}
class Node {
  gain = new Param(1);
  frequency = new Param(350);
  starts: number[] = [];
  stops: number[] = [];
  onended?: () => void;
  connect(to: Node) {
    return to;
  }
  disconnect() {}
  start(at: number) {
    this.starts.push(at);
  }
  stop(at: number) {
    this.stops.push(at);
  }
}
class Context {
  currentTime = 0;
  sources: Node[] = [];
  gains: Node[] = [];
  createGain() {
    this.gains.push(new Node());
    return this.gains.at(-1)!;
  }
  createBiquadFilter = () => new Node();
  createBufferSource() {
    this.sources.push(new Node());
    return this.sources.at(-1)!;
  }
}

const SEA: BedLayer = { bed: "story-bed-surf" };
const LEAVES: BedLayer = { bed: "story-bed-leaves", volume: 0.5 };
let ctx: Context;
let decoded: boolean;
const player = () =>
  new SoundBeds(
    () => ({ ctx, bus: new Node() }) as never,
    () => (decoded ? ({} as AudioBuffer) : undefined),
  );
beforeEach(() => {
  vi.useFakeTimers();
  ctx = new Context();
  decoded = true;
});
afterEach(() => void vi.useRealTimers());

it("a bed fades in from nothing, never from full", () => {
  ctx.currentTime = 5;
  player().play([SEA], 1.2);
  // (The first gain is the one they all go through.)
  const { gain } = ctx.gains[1];
  const level = SOUND_FILES["story-bed-surf"].gain;
  expect(gain.heard(5)).toBe(0);
  for (let t = 5; t < 8; t += 0.05)
    expect(gain.heard(t)).toBeLessThanOrEqual(level);
  expect(gain.heard(6.2)).toBeGreaterThan(level * 0.9);
});
it("a bed two places share plays on; the other leaves without a jump", () => {
  const beds = player();
  beds.play([SEA, LEAVES], 1.2);
  ctx.currentTime = 10;
  const [, sea, leaves] = ctx.gains.map((n) => n.gain);
  const before = leaves.heard(10);
  beds.play([{ ...SEA, volume: 0.5 }], 1.2);
  expect(ctx.sources).toHaveLength(2);
  expect(beds.playing()).toEqual(["story-bed-surf"]);
  expect(leaves.heard(10)).toBeCloseTo(before);
  expect(leaves.heard(11.2)).toBeLessThan(before * 0.1);
  expect(ctx.sources[1].stops[0]).toBeGreaterThan(12);
  expect(sea.heard(12)).toBeCloseTo(
    SOUND_FILES["story-bed-surf"].gain * 0.5,
    2,
  );
});
it("one decoded late comes in by itself, faded", () => {
  decoded = false;
  const beds = player();
  beds.play([SEA], 1.2);
  expect(beds.playing()).toEqual([]);
  decoded = true;
  ctx.currentTime = 2;
  vi.advanceTimersByTime(300);
  expect(beds.playing()).toEqual(["story-bed-surf"]);
  expect(ctx.gains[1].gain.heard(2)).toBe(0);
});
it("a fresh audio context has them again, at the level they had", () => {
  const beds = player();
  beds.play([SEA], 1.2);
  beds.level(0.12, 0.4);
  ctx = new Context();
  vi.advanceTimersByTime(300);
  expect(ctx.sources).toHaveLength(1);
  expect(ctx.gains[0].gain.heard(0)).toBe(0.12);
});
