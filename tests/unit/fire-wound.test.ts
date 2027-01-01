import { expect, it } from "vitest";
import type { StripPlace } from "../../apps/client/src/battle/fx-strips";
import { STRIP_PAIRS } from "../../apps/client/src/battle/fx-strips";
import { BEATS, WOUND } from "../../apps/client/src/fire/shapes";
import { FIRE } from "../../apps/client/src/fire/tones";
import { fireWound, type Wound } from "../../apps/client/src/fire/wound";
import { FIRE_SHEETS } from "./fire-boxes";

/** Fire wound round a funnel (fire/wound.ts): one strip bent to its shape. */
const FUNNEL: Wound = {
  ...{ low: 0, high: 430, melts: 30, time: 0, seed: 3, tones: FIRE },
  ...{ alpha: 1, depth: 2 },
  middle: (h) => ({ x: 500 + h * 0.2, y: 400 - h }),
  half: (h) => 30 + h * 0.15,
};
function strip(more: Partial<Wound> = {}): StripPlace {
  const all: StripPlace[] = [];
  const fx = {
    strip: (p: StripPlace) =>
      all.push({
        ...p,
        corners: p.corners.slice(),
        spots: p.spots.slice(),
        strengths: p.strengths.slice(),
      }),
  };
  fireWound(fx as any, { ...FUNNEL, ...more });
  expect(all).toHaveLength(1);
  return all[0];
}

it("has a picture for each beat of its loop", () => {
  for (let i = 0; i < BEATS; i++)
    expect(FIRE_SHEETS.molten[`wound-${i}`]).toBeDefined();
});

it("reaches from its foot to its top, as wide as the funnel at each height", () => {
  const { corners: c, pairs } = strip();
  expect(c[1]).toBeCloseTo(400);
  expect(c[pairs * 4 - 3]).toBeCloseTo(-30);
  // Its licks reach past its half on both sides, all the way up.
  for (let i = 0; i < pairs; i++) {
    const h = 400 - c[i * 4 + 1],
      { x } = FUNNEL.middle(h);
    expect(x - c[i * 4]).toBeGreaterThan(FUNNEL.half(h));
    expect(c[i * 4 + 2] - x).toBeGreaterThan(FUNNEL.half(h));
  }
});

it("shows no more of the picture than there is, and never runs out of room", () => {
  for (const [half, high] of [
    [6, 1200],
    [30, 430],
    [140, 2000],
  ]) {
    const { spots, pairs } = strip({ half: () => half, high });
    expect(pairs).toBeLessThanOrEqual(STRIP_PAIRS);
    for (const spot of spots.slice(0, pairs * 4)) {
      expect(spot).toBeGreaterThanOrEqual(0);
      expect(spot).toBeLessThanOrEqual(1);
    }
  }
});

it("climbs all the time, by less than a tenth of the picture in a frame", () => {
  // Up the picture is down its places, and each picture has climbed a beat more.
  const foot = (time: number) => {
    const { spots, frame } = strip({ time });
    return spots[1] + Number(frame.split("-")[1]) / BEATS;
  };
  let last = foot(0);
  for (let time = 1000 / 60; time < 2000; time += 1000 / 60) {
    const now = foot(time),
      went = (now - last + 2) % 1;
    expect(went, `${time}`).toBeGreaterThan(0);
    expect(went, `${time}`).toBeLessThan(0.1);
    last = now;
  }
});

it("comes to its full strength over its foot, and burns at any time", () => {
  const { strengths, pairs } = strip();
  expect(strengths[0]).toBe(0);
  expect(strengths[pairs - 1]).toBe(1);
  for (const time of [-90_000, -1, 123_456_789])
    expect(() => strip({ time })).not.toThrow();
  expect(WOUND.half).toBeGreaterThan(0);
});
