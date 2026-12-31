import { describe, expect, it } from "vitest";
import { lerpColor } from "../../apps/client/src/skins/fx-timing";
import { voidTone } from "../../apps/client/src/skins/mythic-moments";
import { BRIGHT_LINE } from "../../apps/client/src/skins/rune-seal";
import { SEAL_LIFT_MS } from "../../apps/client/src/skins/seal-lift";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";

/**
 * A Void Knight's seal pulses slowly, and at its weakest it was nearly gone
 * against the greatsword's steel. While an entrance, a victory or an ultimate
 * plays it is held at its strongest, and ramps there and back.
 */
const KNIGHTS = CHAMPION_SKINS.filter((s) => s.collection === "void");
const STEP = 16;
const MOMENTS = {
  entrance: { greeting: true },
  victory: { celebrating: true },
  ultimate: { ultimate: true },
} as const;
type Moment = keyof typeof MOMENTS;

/** A Graphics stand-in that keeps the strength of the line each ellipse is
 *  drawn with: only the seal strokes ellipses on its layer. */
function noting() {
  const rings: number[] = [],
    points: (number | undefined)[] = [];
  let line = 0;
  const g: any = new Proxy(
    {},
    {
      get:
        (_, method) =>
        (...args: number[]) => {
          if (method === "lineStyle") line = args[2];
          if (method === "strokeEllipse") {
            rings.push(line);
            points.push(args[4]);
          }
          return g;
        },
    },
  );
  return { g, rings, points };
}
/** The strength of the seal's ring and of its bright line, and the points its
 *  lines are drawn with, frame by frame
 *  through `ms`, its `moment` begun at `from` on the effects' clock. */
function seal(
  moment: Moment | undefined,
  ms: number,
  from = 10_000,
  extra: (at: number) => Partial<FxContext> = () => ({}),
) {
  const wearer = {},
    { g: other } = noting();
  return Array.from({ length: Math.ceil(ms / STEP) }, (_, i) => {
    const { g, rings, points } = noting();
    drawSkinFx(
      {
        wearer,
        g: other,
        under: other,
        haloBehind: g,
        emit: () => {},
        chance: () => false,
        x: 200,
        y: 174,
        headX: 200,
        headY: 120,
        sc: 1,
        now: from + i * STEP,
        dt: STEP / 1000,
        angle: Math.PI / 2,
        moving: false,
        dashing: false,
        hurt: false,
        defeated: false,
        greeting: false,
        celebrating: false,
        knockedOut: false,
        ultimate: false,
        ambient: false,
        ...(moment && i === 0 ? MOMENTS[moment] : {}),
        ...extra(i * STEP),
      },
      SKIN_ART["voltkit-stormcrown"],
      3,
    );
    return { ring: rings[0], bright: rings[1], points };
  });
}
const RING = 0.7;
/** Its slow pulse's length, and moments of it to begin at. */
const PULSE_MS = Math.PI * 2 * 600,
  STARTS = [0, 0.25, 0.5, 0.75].map((k) => 60_000 + k * PULSE_MS);

describe("a Void Knight's seal while its moment plays", () => {
  it.each([
    ["entrance", 2600],
    ["victory", 2600],
    ["ultimate", 750],
  ] as const)("is at its strongest through the %s", (moment, ms) => {
    for (const from of STARTS) {
      const held = seal(moment, ms, from).slice(
        Math.ceil(SEAL_LIFT_MS / STEP) + 1,
      );
      expect(held.length).toBeGreaterThan(0);
      for (const { ring, bright } of held) {
        expect(ring).toBeCloseTo(RING);
        expect(bright).toBeCloseTo(BRIGHT_LINE.moment);
      }
    }
  });

  it("ramps there and back, and never jumps", () => {
    for (const from of STARTS) {
      const all = seal("victory", 4000, from),
        rest = seal(undefined, 4000, from);
      expect(all[0].ring).toBeCloseTo(rest[0].ring, 1);
      expect(all.at(-1)).toEqual(rest.at(-1));
      for (let i = 1; i < all.length; i++)
        for (const line of ["ring", "bright"] as const)
          expect(Math.abs(all[i][line] - all[i - 1][line])).toBeLessThan(0.08);
    }
  });

  it("lets go as the fight begins, with the scene", () => {
    const late = seal("entrance", 1600, STARTS[3], (at) => ({
        fighting: Math.max(0, at - 800) / 1000,
      })),
      rest = seal(undefined, 1600, STARTS[3]);
    expect(late[49].ring).toBeCloseTo(RING);
    expect(late.at(-1)).toEqual(rest.at(-1));
  });

  it("goes with its still scene's own fade under Reduce motion", () => {
    const at = (stillScene?: number) =>
      seal(undefined, STEP, 600, () => ({ held: true, dt: 0, stillScene }))[0];
    expect(at(1).ring).toBeCloseTo(RING);
    expect(at(1).bright).toBeCloseTo(BRIGHT_LINE.moment);
    expect(at(0.5).bright).toBeGreaterThan(at().bright);
    expect(at(0.5).bright).toBeLessThan(at(1).bright);
  });
});

it("is drawn round on a stage, which shows it large, and as before in a fight", () => {
  const points = (rings?: FxContext["rings"]) =>
    seal(undefined, STEP, 0, () => ({ rings }))[0].points;
  expect(points()).toEqual([32, 32, 32]);
  expect(points(noting().g)).toEqual([72, 72, 72]);
});

/** How far apart two colors are in lightness (WCAG): 1 is the same. */
function contrast(a: number, b: number) {
  const light = (color: number) =>
    [16, 8, 0]
      .map((shift) => ((color >> shift) & 255) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [hi, lo] = [light(a), light(b)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

it("stands out from every knight's blade, its lit face and its plain one", () => {
  expect(KNIGHTS).toHaveLength(18);
  for (const { id } of KNIGHTS) {
    const { hot, metal } = voidTone(SKIN_ART[id])!,
      over = (steel: number) =>
        contrast(lerpColor(steel, hot, BRIGHT_LINE.moment), steel);
    // On the lit face white itself reaches only about 2.6.
    expect(over(metal.lit), `${id}, lit`).toBeGreaterThan(1.6);
    expect(over(metal.base), `${id}, plain`).toBeGreaterThan(4.5);
  }
});
