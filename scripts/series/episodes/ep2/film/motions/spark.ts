/** The spark that misses, what it does to the flour sack, and the white: shots
 *  27 and 28. */
import { arm, both, SIDE } from "../../../../engine/arm-poses";
import { newCanvas } from "../../../../engine/paint";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, jolt, mix } from "../../../../engine/time";
import { bows, leansBack } from "../../cast/leaning";
import { GLARES, headDownOn } from "../../cast/push-poses";
import { BENCH, onBench, SACK, VOLTKIT_FLOURED } from "../../kitchen-map";
import { drawFlourWall } from "../../kitchen/flour-wall";
import {
  drawCharge,
  drawDart,
  drawHitStar,
  drawThread,
  glow,
} from "../../kitchen/lightning";
import { lands, type Lens, type Place } from "../../kitchen/lens";
import { drawScraps, drawStitchJets } from "../../kitchen/sack-bursts";
import { PUSHED } from "../../shots/pushed";
import {
  ORB_CHARGED,
  OUT_OF_THE_WAY,
  SHOOTS_FROM,
  TAIL_CHARGED,
} from "../../shots/spark";
import type { Motion } from "../motion";
import { walks, winksAt } from "../moves";

/** Seconds of 27. */
const GATHERS = { from: 0, full: 0.9 } as const,
  CATCHES = 0.54,
  SQUEEZES = 0.6,
  // (Long enough after that to see that it sees nothing.)
  LEAVES = 1.1,
  // (Slow enough to be seen on its way over Cindrake.)
  HITS = 1.5,
  JUMPS = 1.7,
  /** The sack is as round as it gets, holds its breath, and bursts. */
  ROUND = 1.9,
  BURSTS = 2.2;
/** Where the sack is struck, and its foot. */
const FOOT: Place = { ...SACK, up: BENCH.tall },
  MIDDLE: Place = { ...FOOT, up: BENCH.tall + 0.6 };
const dartAt = (k: number): Place => ({
  x: mix(ORB_CHARGED.x, MIDDLE.x, k),
  y: mix(ORB_CHARGED.y, MIDDLE.y, k),
  // (Over Cindrake, clear of its flame, and down into the sack.)
  up:
    mix(ORB_CHARGED.up, MIDDLE.up, k) +
    0.62 * Math.sin(Math.PI * Math.max(0, k) ** 0.9),
});
/** The box goes left with each step until it catches on a joint. */
const boxAt = (t: number) =>
  PUSHED[27] +
  0.5 * Math.max(0, CATCHES - t) -
  0.03 * ease(t, BURSTS + 0.01, BURSTS + 0.2);
/** How round the sack is. */
const roundAt = (t: number) =>
  clamp((t - HITS - 0.05) / (ROUND - HITS - 0.05)) ** 1.5 *
  (1 + 0.06 * ease(t, BURSTS - 0.08, BURSTS));

export const sparkDart: Motion = {
  nears: 0,
  who(m) {
    const { t } = m,
      charge =
        ease(t, GATHERS.from, GATHERS.full) *
        (1 - ease(t, LEAVES, LEAVES + 0.09)),
      flicks = bump(t, LEAVES - 0.06, LEAVES + 0.24),
      kicks = jolt(t, LEAVES, 18, 8),
      box = boxAt(t),
      drops = ease(t, CATCHES, CATCHES + 0.14),
      thrown = clamp((t - BURSTS - 0.03) / 0.3),
      still = headDownOn(box),
      parted = bump(t, LEAVES + 0.07, HITS + 0.04);
    return {
      voltkit: {
        anew: true,
        tail: {
          bends: TAIL_CHARGED.bends.map(
            (it, i) => it + (i / 5) * (34 * flicks - 12 * charge),
          ),
        },
        stares: true,
        ...(t < LEAVES + 0.08
          ? {}
          : ({
              mood: t < HITS + 0.1 ? "determined" : "surprised",
              mouth: "small",
            } as const)),
        arms: both(SIDE.farBehind, {
          upper: mix(70, 84, charge),
          fore: mix(82, 90, charge),
        }),
        act(s) {
          leansBack(s, mix(-6, -14, charge) - 4 * kicks);
          bows(s, 6 * charge);
          s.p.ears.y += 5 * charge;
          s.squash(1 + 0.03 * charge, 1 - 0.03 * charge);
        },
      },
      cindrake: {
        ...{ ...still, anew: true, tail: OUT_OF_THE_WAY },
        // (It runs with its eyes open; the box digs in, and it squeezes them
        //  shut to push, long before the lightning leaves.)
        ...(t < SQUEEZES ? GLARES : {}),
        ...(t < CATCHES
          ? {
              legs: walks(
                "cindrake",
                {
                  ...{ from: still.at.x + 1, to: still.at.x - 1 },
                  ...{ start: t - 1, end: t + 1, facing: "left" },
                },
                t,
              ).legs,
            }
          : {}),
        ...(thrown
          ? {
              // Tipped off the bench, toward us.
              at: { ...onBench(box + 0.5, mix(BENCH.lane, 2.1, thrown)) },
              ...{ box: undefined, mouth: "eek" as const, tail: TAILS.streams },
              mood: "surprised" as const,
              lifted: 0.35 * Math.sin(Math.PI * 0.8 * thrown),
              arms: both(SIDE.farReaches, SIDE.reaches),
            }
          : {}),
        flame: mix(1.15, 0.72, parted),
        act(s) {
          leansBack(s, thrown ? 24 * thrown : -15 - 4 * drops);
          bows(s, thrown ? 0 : mix(-14, 12, drops));
          s.p.flame.rotation -= 0.35 * parted;
        },
      },
    };
  },
  scene({ t }, still, ready) {
    const k = clamp((t - LEAVES) / (HITS - LEAVES)),
      flies = t >= LEAVES && t < HITS,
      charge =
        ease(t, GATHERS.from, GATHERS.full) *
        (1 - ease(t, LEAVES, LEAVES + 0.11)),
      cracks =
        ease(t, HITS, HITS + 0.03) * (1 - ease(t, BURSTS, BURSTS + 0.05));
    return {
      things: [
        ...(t > BURSTS + 0.03 ? [ready.box(9, onBench(boxAt(t)))] : []),
        // What the orb, the dart and the hit throw on all that is near.
        {
          ...{ at: ORB_CHARGED, shadow: [0, 0], surfaces: () => [] },
          lights: [
            {
              ...{ at: ORB_CHARGED, color: [0.75, 1.25, 1.5], reach: 1.7 },
              power: 0.75 * charge,
            },
            {
              ...{ at: dartAt(k), color: [1.6, 1.25, 0.5], reach: 1.6 },
              power: flies ? 0.6 : 0,
            },
            {
              at: { ...MIDDLE, y: MIDDLE.y + 0.5 },
              ...{ color: [1.6, 1.3, 0.6], reach: 2.2, power: 0.85 * cracks },
            },
          ],
        },
      ],
      sack:
        t < BURSTS + 0.04
          ? {
              round: roundAt(t),
              dent: bump(t, HITS - 0.02, HITS + 0.3),
            }
          : "burst",
    };
  },
  over(c, t, { burst }, { lens }) {
    const size = lands(lens, ORB_CHARGED).size;
    drawCharge(
      c,
      SHOOTS_FROM.map((at) => lands(lens, at)),
      ...([size, t] as const),
      ease(t, GATHERS.from, GATHERS.full) *
        (1 - ease(t, LEAVES, LEAVES + 0.08)),
    );
    if (t > LEAVES && t < HITS + 0.03) flight(c, lens, t);
    if (t > HITS) struck(c, lens, t);
    burst(c, lens, MIDDLE, t - BURSTS);
    drawScraps(c, lens, MIDDLE, t - BURSTS);
  },
  faces: {
    voltkit: [{ mood: "surprised" }],
    cindrake: [GLARES, { mood: "surprised" }],
  },
};
function flight(c: CanvasRenderingContext2D, lens: Lens, t: number) {
  const k = clamp((t - LEAVES) / (HITS - LEAVES)),
    way = Array.from({ length: 25 }, (_, i) =>
      lands(lens, dartAt(k * (1 - i / 24))),
    ),
    [head] = way,
    before = lands(lens, dartAt(k - 0.05));
  drawDart(
    ...([c, way] as const),
    Math.atan2(head.y - before.y, head.x - before.x),
    ...([head.size * 0.5, t] as const),
  );
}
/** The star, the current along the seams, and the stitches that jump. */
function struck(c: CanvasRenderingContext2D, lens: Lens, t: number) {
  const hit = lands(lens, { ...MIDDLE, y: SACK.y + SACK.deep / 2 }),
    round = roundAt(t),
    seen = 1 - ease(t, BURSTS, BURSTS + 0.06),
    cm = hit.size / 100,
    foot = lands(lens, { ...FOOT, y: SACK.y + SACK.deep / 2 }),
    spot = (x: number, up: number) => ({
      x: foot.x + x * cm * (1 + 0.42 * round),
      y: foot.y - up * cm,
    });
  glow(c, hit, hit.size * (0.5 + 0.35 * round), "255, 226, 140", 0.5 * seen);
  for (const [i, [a, b]] of [
    [spot(0, 58), spot(35, 82)],
    [spot(0, 58), spot(-35, 78)],
    [spot(0, 58), spot(36, 14)],
    [spot(0, 58), spot(-36, 18)],
    [spot(35, 82), spot(38, 30)],
    [spot(-35, 78), spot(-38, 28)],
  ].entries())
    drawThread(c, a, b, {
      ...{ t, seed: 60 + 13 * i, wide: cm * 1, stray: cm * 5, step: cm * 11 },
      alpha: seen * ease(t, HITS + 0.03 * i, HITS + 0.06 + 0.03 * i),
    });
  if (t < BURSTS + 0.05)
    drawStitchJets(c, lens, { ...FOOT, y: SACK.y + 0.4 }, t - JUMPS);
  drawHitStar(c, hit, hit.size * 0.42, (t - HITS) / 0.26);
}

/** Seconds of 28: oops, the wall, and then as before. */
const WHITE_OUT = {
  ...{ comes: 0.2, all: 0.45, rolls: 0.95, opens: 0.95, blinks: 1.6 },
} as const;
/** The burst as old as it is at the cut to the white one. */
const CUT_AT = 0.5;
export const allWhite: Motion = {
  nears: 0,
  who: ({ t }) =>
    t < WHITE_OUT.all
      ? {
          voltkit: {
            ...{ anew: true, inWhite: 0, floured: undefined, stares: true },
            ...{ mood: "surprised", mouth: "small", facing: "down" },
            tail: TAILS.low,
            // (Its mitt still says where the sack was.)
            arms: [
              arm("armL", { upper: 72, fore: 88 }),
              arm("armR", { upper: 16, fore: 10 }),
            ],
            act(s) {
              const oops = ease(t, 0, 0.16);
              s.p.ears.y += 5 * oops;
              s.squash(1 + 0.03 * oops, 1 - 0.05 * oops);
              leansBack(s, 0);
            },
          },
        }
      : {
          voltkit: {
            stares: true,
            act: (s) =>
              s.shut(
                Math.max(
                  1 - ease(t, WHITE_OUT.opens, WHITE_OUT.opens + 0.14),
                  winksAt(t, [WHITE_OUT.blinks]),
                ),
              ),
          },
        },
  over(c, t, { burst }, { lens }) {
    const { comes, all, rolls } = WHITE_OUT;
    if (t < all) {
      drawFlourWall(c, (t - comes) / (all - comes), t);
      return;
    }
    const thick = 1 - ease(t, rolls - 0.3, rolls);
    if (!thick) return;
    // (All of it is flour, so it billows from the middle, near to us.)
    const flour = newCanvas(c.canvas.width, c.canvas.height);
    flour.c.fillStyle = "#faf9f8";
    flour.c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    burst(
      flour.c,
      { ...lens, focal: lens.focal * 1.5 },
      { ...VOLTKIT_FLOURED, up: BENCH.tall + 0.35 },
      CUT_AT + 0.55 * ((t - all) / 1.8) ** 0.6,
    );
    c.save();
    c.globalAlpha = thick;
    c.drawImage(flour.canvas, 0, 0);
    c.restore();
  },
  faces: { voltkit: [{ mood: "surprised" }] },
};
