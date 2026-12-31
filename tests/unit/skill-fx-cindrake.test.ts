import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { fireTones } from "../../apps/client/src/fire/tones";
import { fxFor } from "../../apps/client/src/fx-engine";
import { cindrakeFx } from "../../apps/client/src/skill-fx/cindrake";
import type { Pt } from "../../apps/client/src/ultimate-fx/solids";
import { fakeScene } from "./ultimate-scene";

/** Cinder Snap: seen at a glance in a crowd, and honest about its reach. */
const COLOR = 0xff7a22,
  SNAP = CHARACTERS.cindrake.basic,
  HALF = Math.acos(SNAP.arc!),
  TONES = fireTones(COLOR, "molten");
const LOOKS = {
  "every effect": {},
  "Low graphics": { density: 0.35 },
  "Reduce motion": { reduced: true },
};

describe.each(Object.entries(LOOKS))("Cinder Snap with %s", (_name, look) => {
  /** What one swipe draws `k` of the way through, and for how long it lasts. */
  const swipe = (k: number, from: Pt, angle: number, made = fakeScene()) => {
    Object.assign(fxFor(made.scene), look);
    const before = made.outlines.length;
    let lasts = 0;
    cindrakeFx["cinder-snap"].cast!(
      made.scene,
      SNAP,
      from.x,
      from.y,
      angle,
      COLOR,
      (ms, draw) => {
        lasts = ms;
        draw(k);
      },
      () => from,
    );
    return { ...made, drawn: made.outlines.slice(before), lasts };
  };
  /** Every point as how far from its caster it is, and how far off its aim. */
  const reached = (drawn: Pt[][], from: Pt, angle: number) =>
    drawn.flat().map((p) => {
      const way = Math.atan2(p.y - from.y, p.x - from.x) - angle;
      return {
        r: Math.hypot(p.x - from.x, p.y - from.y),
        off: Math.abs(Math.atan2(Math.sin(way), Math.cos(way))),
      };
    });

  it("sweeps to the end of its reach and from side to side, never past", () => {
    const at = { x: 640, y: 360 };
    for (const angle of [0, 1.3, Math.PI, -2]) {
      const marks = reached(swipe(0.4, at, angle).drawn, at, angle);
      expect(Math.max(...marks.map((m) => m.r))).toBeCloseTo(SNAP.range, 0);
      expect(Math.max(...marks.map((m) => m.off))).toBeGreaterThan(HALF * 0.85);
      for (const { r, off } of marks) {
        expect(r).toBeLessThanOrEqual(SNAP.range + 0.01);
        expect(off).toBeLessThanOrEqual(HALF + 0.01);
      }
    }
  });

  it("has a dark rim and a pale core, to stand off sand, night and fire", () => {
    const { paints } = swipe(0.4, { x: 640, y: 360 }, 0);
    expect(paints).toContain(TONES.ink);
    expect(paints).toContain(TONES.pale);
  });

  it("stands at full strength a tenth of a second, then fades out", () => {
    const strongest = (k: number) =>
        Math.max(0, ...swipe(k, { x: 640, y: 360 }, 0).strengths),
      { lasts } = swipe(0.5, { x: 640, y: 360 }, 0),
      full = Array.from({ length: 101 }, (_, i) => i / 100).filter(
        (k) => strongest(k) > 0.95,
      );
    expect((full.at(-1)! - full[0]) * lasts).toBeGreaterThan(100);
    expect(strongest(0.9)).toBeLessThan(0.5);
    expect(swipe(1, { x: 640, y: 360 }, 0).drawn).toEqual([]);
    // Gone before the next one, which comes every half second.
    expect(lasts).toBeLessThan(SNAP.interval! * 1000);
  });

  it("keeps two Cindrakes' swipes apart in one crowd of six", () => {
    const made = fakeScene(),
      one = { x: 600, y: 360 },
      two = { x: 720, y: 380 },
      first = swipe(0.4, one, 0, made).drawn,
      second = swipe(0.4, two, Math.PI, made).drawn;
    // Three marks each, however many swing at once, each within its own reach.
    expect(second.length).toBe(first.length);
    for (const [drawn, from, angle] of [
      [first, one, 0],
      [second, two, Math.PI],
    ] as const)
      for (const { r } of reached(drawn, from, angle))
        expect(r).toBeLessThanOrEqual(SNAP.range + 0.01);
  });
});
