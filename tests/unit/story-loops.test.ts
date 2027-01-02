// A place's fires (story/comic/loop-nodes.ts): one picture of drawings side
// by side, and every fire in its own bowl.
import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type { Backdrop } from "../../apps/client/src/story/comic/backdrops/backdrop";
import { LOOPS } from "../../apps/client/src/story/comic/backdrops/loops";
import { FIRE_LOOP_SET } from "../../apps/client/src/story/comic/scenery/paint/fire-loop";

const FIRE = LOOPS["fire-loop"];
const FLAME = LOOPS["log-flame"];
/** The widest picture every phone takes, px. */
const WIDEST = 4096;

const BURNING = Object.entries<Backdrop>(BACKDROPS).flatMap(([id, place]) =>
  Object.values(place.layers)
    .flat()
    .flatMap(({ loops }) =>
      loops?.of === FIRE ? [{ id, place, burns: loops.plays }] : [],
    ),
);

describe("fires", () => {
  it("are drawn side by side, in a picture every phone takes", () => {
    const { w, h, scale = 1 } = FIRE_LOOP_SET.pictures["fire-loop"];
    expect(w).toBe(FIRE.w * FIRE.drawings);
    expect(h).toBe(FIRE.h);
    expect(w * scale).toBeLessThanOrEqual(WIDEST);
    // (Whole pixels: no drawing shows a sliver of the next.)
    expect((FIRE.w * scale) % 1).toBe(0);
    // (Low graphics plays every second one.)
    expect(FIRE.drawings % 2).toBe(0);
  });

  it("burn on the Sky Terrace, one in each lit brazier, each at its own pace", () => {
    expect(BURNING.map(({ id }) => id)).toEqual(["sky-terrace-alight"]);
    const [{ place, burns }] = BURNING;
    const braziers = place.floor!.things!.filter(({ what }) =>
      what.endsWith("brazier"),
    );
    expect(burns).toHaveLength(braziers.length);
    for (const { what, from, to } of braziers)
      expect(
        burns.filter(({ x }) => x > from && x < to),
        what,
      ).toHaveLength(1);
    expect(new Set(burns.map(({ from = 0 }) => from)).size).toBe(burns.length);
    const paces = burns.map(({ pace = 1 }) => pace);
    expect(new Set(paces).size).toBe(burns.length);
    // (About 12 drawings a second, and a fire, not a flicker.)
    for (const pace of paces) expect(Math.abs(pace - 1)).toBeLessThan(0.2);
  });

  it("burn in the first hearth, from its coals and under its arch", () => {
    // The hearth's opening in the frame (scripts/comic-blender/hearth_town).
    const OPENING = { from: 1047, to: 1100, arch: 551, floor: 638 };
    const hearths = Object.values<Backdrop>(BACKDROPS).flatMap(({ layers }) =>
      Object.values(layers)
        .flat()
        .flatMap(({ loops }) => (loops?.of === FLAME ? [loops.plays] : [])),
    );
    expect(hearths.length).toBeGreaterThan(0);
    for (const { x, y, tall } of hearths.flat()) {
      const half = ((FLAME.w / 2) * tall) / FLAME.tall;
      expect(x - half).toBeGreaterThanOrEqual(OPENING.from - 4);
      expect(x + half).toBeLessThanOrEqual(OPENING.to);
      expect(y).toBeLessThanOrEqual(OPENING.floor);
      expect(y - tall).toBeGreaterThanOrEqual(OPENING.arch);
    }
  });
});
