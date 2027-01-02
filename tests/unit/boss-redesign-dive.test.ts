import { describe, expect, it } from "vitest";
import { TIDELOTL_CASTLE } from "../../apps/client/src/boss-redesign/tidelotl-castle/design-castle";
import {
  dip,
  lightThrough,
  throughWater,
} from "../../apps/client/src/boss-redesign/tidelotl/waterline";
import {
  tidelotlPlacements,
  tidelotlPose,
  type LotlCue,
} from "../../apps/client/src/boss-tidelotl";
import { AT_REST } from "../../scripts/boss-redesign/page/tidelotl-moves";

const FACINGS = [0, 1, 2, 3, 4, 5, 6, 7];
/** How far into a dive, or how far from being up again. */
const DEPTHS = [0.05, 0.2, 0.4, 0.6, 0.8, 0.95];
const WAYS: [string, (depth: number) => Partial<LotlCue>][] = [
  ["dives", (depth) => ({ dive: depth })],
  ["comes up", (depth) => ({ rise: 1 - depth })],
];

/** Tidelotl at a moment, in the redesign (2.0) or as version 1 draws it. */
function frame(asked: Partial<LotlCue>, facing: number, redesigned = true) {
  const cue: LotlCue = { ...AT_REST, lavish: true, ...asked },
    build = redesigned ? TIDELOTL_CASTLE.build : undefined,
    pose = tidelotlPose(cue);
  build?.temper?.settle(pose, cue);
  return {
    pose,
    placements: tidelotlPlacements(
      pose,
      facing,
      cue.phase,
      true,
      false,
      "raid",
      build,
    ).placements,
  };
}

/** An image as the rig places it before the water takes it: 100 × 80, upright. */
function image(change = {}) {
  const img = {
    frame: { width: 100, height: 80 },
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    originX: 0.5,
    originY: 0.5,
    alpha: 1,
    tintTopLeft: 0xffffff,
    isCropped: false,
    visible: true,
    crop: undefined as number[] | undefined,
    alphas: [1, 1, 1, 1],
    tints: [0xffffff, 0xffffff, 0xffffff, 0xffffff],
    setCrop: (...crop: number[]) => ((img.crop = crop), img),
    setAlpha: (...alphas: number[]) => ((img.alphas = alphas), img),
    setTint: (...tints: number[]) => ((img.tints = tints), img),
    setVisible: (visible: boolean) => ((img.visible = visible), img),
    ...change,
  };
  return img;
}

describe("Tidelotl going under", () => {
  it.each(WAYS)("cuts no piece off as it %s: it fades", (_, at) => {
    for (const facing of FACINGS)
      for (const depth of DEPTHS)
        for (const p of frame(at(depth), facing).placements)
          if (p.cut !== undefined)
            // Hardly under, the foam round it hides the cut as at rest.
            expect(
              p.fade ?? 0,
              `${p.key}, facing ${facing}, ${depth} under`,
            ).toBeGreaterThan(depth > 0.3 ? 20 : -1);
  });

  it.each(WAYS)("takes its gills with it as it %s", (_, at) => {
    for (const facing of FACINGS)
      for (const depth of DEPTHS) {
        const { pose, placements } = frame(at(depth), facing);
        for (const p of placements)
          if (/^gill[A-Z]?\d/.test(p.key) && pose.sunk === 1)
            expect(p.alpha, `${p.key}, facing ${facing}`).toBeCloseTo(
              pose.alpha,
            );
      }
  });

  it.each(WAYS)("%s without a jump, and is gone at the bottom", (_, at) => {
    const depths = Array.from({ length: 41 }, (_, i) => i / 40),
      poses = depths.map((depth) => frame(at(depth), 2).pose);
    poses.slice(1).forEach((pose, i) => {
      expect(Math.abs(pose.h - poses[i].h)).toBeLessThan(12);
      expect(Math.abs(pose.alpha - poses[i].alpha)).toBeLessThan(0.25);
    });
    expect(poses.at(-1)!.alpha).toBe(0);
  });

  it("only fades where it is under Reduce motion", () => {
    const rest = frame({ reduced: true, seen: 1 }, 2),
      half = frame({ reduced: true, seen: 0.5 }, 2);
    expect(half.pose.h).toBe(rest.pose.h);
    expect(half.pose.alpha).toBeCloseTo(rest.pose.alpha / 2);
    expect(half.placements.map((p) => [p.key, p.x, p.y])).toEqual(
      rest.placements.map((p) => [p.key, p.x, p.y]),
    );
  });

  it("leaves it as it was at rest, and version 1 always", () => {
    for (const facing of FACINGS) {
      expect(frame({}, facing).placements.some((p) => p.fade)).toBe(false);
      for (const [, at] of WAYS)
        expect(
          frame(at(0.5), facing, false).placements.some((p) => p.fade),
        ).toBe(false);
    }
  });
});

describe("the light of its pearl", () => {
  it("fades with the body, and is gone when the body is", () => {
    for (const seen of [1, 0.5, 0]) {
      const { pose } = frame({ reduced: true, seen }, 2);
      expect(lightThrough(pose, -60)).toBeCloseTo(seen);
    }
  });

  it("fades with its depth as it goes under, and is whole at rest", () => {
    expect(lightThrough({ alpha: 1 }, 30)).toBe(1);
    expect(lightThrough({ alpha: 1, sunk: 1 }, -5)).toBe(1);
    expect(lightThrough({ alpha: 1, sunk: 1 }, 22)).toBeCloseTo(0.5);
    expect(lightThrough({ alpha: 1, sunk: 1 }, 80)).toBe(0);
  });
});

describe("a piece in the water", () => {
  const under = { key: "body", cut: 10, fade: 20 };

  it("is drawn twice going under: above the water, and what fades below", () => {
    expect([...throughWater([under])]).toEqual([
      under,
      { ...under, key: "body~", under: true },
    ]);
    expect([...throughWater([{ key: "body", cut: 10 }])]).toHaveLength(1);
  });

  it("goes from whole at the surface to nothing, with no line between", () => {
    const above = image(),
      below = image();
    dip(above as never, under);
    dip(below as never, { ...under, under: true });
    // The picture's middle is at 0: the surface (10) is its row 50.
    expect(above.crop).toEqual([0, 0, 100, 50]);
    expect(below.crop).toEqual([0, 50, 100, 20]);
    expect(below.alphas).toEqual([1, 1, 0, 0]);
    expect(below.tints.slice(0, 2)).toEqual([0xffffff, 0xffffff]);
    expect(below.tints[2]).toBeLessThan(0xffffff);
  });

  it("fades downwards however it lies", () => {
    const flipped = image({ scaleY: -1 }),
      side = image({ rotation: Math.PI / 2 });
    dip(flipped as never, { ...under, under: true });
    dip(side as never, { ...under, under: true });
    // Upside down its top row is the lowest; on its side, its right.
    expect(flipped.alphas).toEqual([0, 0, 1, 1]);
    side.alphas.forEach((alpha, i) => expect(alpha).toBeCloseTo(1 - (i % 2)));
  });

  it("shows no edge at the bottom when it is tilted", () => {
    const tilted = image({ rotation: 0.3 });
    dip(tilted as never, { ...under, under: true });
    tilted.alphas.forEach((alpha, i) => expect(alpha).toBeCloseTo(+(i < 2)));
  });

  it("is hidden below once all of it is over the water", () => {
    const img = image({ y: -100 });
    dip(img as never, { ...under, under: true });
    expect(img.visible).toBe(false);
  });
});
