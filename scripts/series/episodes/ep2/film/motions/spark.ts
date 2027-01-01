/** The spark that misses, what it does to the flour sack, and the white: shots
 *  27 and 28. */
import { arm, both, SIDE } from "../../../../engine/arm-poses";
import { newCanvas } from "../../../../engine/paint";
import { tailBetween } from "../../../../engine/tail-moves";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, jolt, mix } from "../../../../engine/time";
import { bows, earsBack, leansBack } from "../../cast/leaning";
import { GLARES, headDownOn } from "../../cast/push-poses";
import {
  BENCH,
  onBench,
  SACK,
  VOLTKIT_FLOURED,
  VOLTKIT_RECOILS,
  VOLTKIT_SHOOTS,
} from "../../kitchen-map";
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
import { nearer, type Motion } from "../motion";
import { trucked, walks, winksAt } from "../moves";

/** Seconds of 27. */
const GATHERS = { from: 0, full: 0.9 } as const,
  CATCHES = 0.54,
  SQUEEZES = 0.6,
  /** Against the box, which is stuck. */
  SHOVES = [0.72, 1.62],
  // (Long enough after that to see that it sees nothing.)
  LEAVES = 1.1,
  // (Slow enough to be seen on its way over Cindrake.)
  HITS = 1.5,
  /** Voltkit's shout, and when it sees what it has hit. */
  SHOUTS = { from: 0.26, to: LEAVES + 0.16 },
  SEES = HITS + 0.05,
  JUMPS = 1.7,
  /** The sack is as round as it gets, holds its breath, and bursts. */
  ROUND = 1.9,
  BURSTS = 2.2;
/** So far back it goes when it sees that, in units. */
const still27: Place = { ...VOLTKIT_SHOOTS, up: 0 };
/** Where the sack is struck, and its foot. */
const FOOT: Place = { ...SACK, up: BENCH.tall },
  MIDDLE: Place = { ...FOOT, up: BENCH.tall + 0.6 };
const dartAt = (k: number): Place => ({
  x: mix(ORB_CHARGED.x, MIDDLE.x, k),
  y: mix(ORB_CHARGED.y, MIDDLE.y, k),
  // (Over Cindrake, clear of its flame, and down into the sack.)
  up:
    mix(ORB_CHARGED.up, MIDDLE.up, k) +
    0.95 * Math.sin(Math.PI * Math.max(0, k) ** 0.9),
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
      breath = bump(t, 0.04, SHOUTS.from + 0.12),
      stops = ease(t, SHOUTS.from - 0.06, SHOUTS.from + 0.12),
      ohNo = ease(t, SEES, SEES + 0.12),
      box = boxAt(t),
      drops = ease(t, CATCHES, CATCHES + 0.14),
      shoves = SHOVES.reduce((sum, at) => sum + bump(t, at, at + 0.34), 0),
      thrown = clamp((t - BURSTS - 0.03) / 0.3),
      still = headDownOn(box),
      parted = bump(t, LEAVES + 0.07, HITS + 0.04);
    return {
      voltkit: {
        anew: true,
        at: { ...still27, x: VOLTKIT_SHOOTS.x + VOLTKIT_RECOILS * ohNo },
        tail: {
          bends: TAIL_CHARGED.bends.map(
            (it, i) => it + (i / 5) * (34 * flicks - 12 * charge),
          ),
        },
        stares: true,
        // "NO!", with no word of it heard; then it hopes; then it sees.
        mouth: t >= SHOUTS.from && t < SHOUTS.to ? "shout" : "small",
        gaze: t < LEAVES ? undefined : t < SEES ? "up-left" : "left",
        arms: both(
          {
            upper: mix(mix(SIDE.farHangs.upper, 70, stops), 34, ohNo),
            fore: mix(mix(SIDE.farHangs.fore, 104, stops), 118, ohNo),
          },
          {
            upper: mix(mix(20, 62, stops), 14, ohNo),
            fore: mix(mix(60, 88, stops), 122, ohNo),
          },
        ),
        act(s) {
          // (A breath in, then all of it toward Cindrake, and the throw.)
          leansBack(s, 5 * breath - 13 * stops + 17 * ohNo - 9 * flicks);
          bows(s, -5 * breath + 3 * stops - 5 * ohNo);
          earsBack(s, 0.5 * stops * (1 - ohNo) + 0.85 * ohNo);
          s.squash(
            1 - 0.03 * breath + 0.04 * ohNo + 0.004 * kicks,
            1 + 0.04 * breath - 0.05 * ohNo,
          );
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
              ...{ box: undefined, mouth: "eek" as const },
              tail: tailBetween(
                OUT_OF_THE_WAY,
                TAILS.streams,
                clamp(3 * thrown),
              ),
              mood: "surprised" as const,
              lifted: 0.35 * Math.sin(Math.PI * 0.8 * thrown),
              arms: both(SIDE.farReaches, SIDE.reaches),
            }
          : {}),
        flame: mix(1.15, 0.72, parted),
        act(s) {
          leansBack(s, thrown ? 24 * thrown : -15 - 4 * drops - 1.5 * shoves);
          s.squash(1 + 0.03 * shoves, 1 - 0.03 * shoves);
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
    voltkit: [
      { mood: "surprised", gaze: "up-left" },
      { mood: "surprised", gaze: "left" },
    ],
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
  ...{ comes: 0.18, all: 0.5, rolls: 0.74, wakes: 1.5 },
} as const;
/** The wave takes it along while nothing but its eyes is seen: a bump stops
 *  them beside Mossloth's place, and they are shut for that. */
const SWEPT = { from: 0.52, to: 1.16, bumps: 0.035 } as const;
const sweptTo = (t: number): Place => ({
  ...{ ...VOLTKIT_FLOURED, up: 0 },
  x:
    mix(
      VOLTKIT_SHOOTS.x + VOLTKIT_RECOILS,
      VOLTKIT_FLOURED.x,
      1 - (1 - clamp((t - SWEPT.from) / (SWEPT.to - SWEPT.from))) ** 1.5,
    ) -
    SWEPT.bumps * bump(t, SWEPT.to, SWEPT.to + 0.24),
});
/** So far off that both are in the picture until they are swallowed; and in the
 *  white, with the wave, to where the clue is seen from: the eyes are where its
 *  head was. */
const GOES_NEAR = { from: 0.5, to: 1.16 } as const;
function seesBoth(lens: Lens, t: number): Lens {
  const far = 1 - ease(t, GOES_NEAR.from, GOES_NEAR.to);
  return trucked(nearer(lens, 1 - 0.28 * far), -0.27 * far);
}
/** The burst as old as it is at the cut to the white one. */
const CUT_AT = 0.5;
export const allWhite: Motion = {
  nears: 0,
  who: ({ t }) =>
    t < WHITE_OUT.all
      ? {
          mossloth: { floured: undefined, dusted: 0 },
          voltkit: {
            at: sweptTo(t),
            ...{ anew: true, inWhite: 0, floured: undefined, stares: true },
            ...{ mood: "surprised", mouth: "eek", facing: "down" },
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
          // (Asleep on its feet: it was all the same to it.)
          mossloth: {
            ...{ inWhite: t < WHITE_OUT.wakes ? 0 : 1, stares: true },
            act: (s) =>
              s.shut(1 - ease(t, WHITE_OUT.wakes, WHITE_OUT.wakes + 0.34)),
          },
          voltkit: {
            ...{ stares: true, at: sweptTo(t) },
            act: (s) => s.shut(winksAt(t, [SWEPT.to + 0.04])),
          },
        },
  scene: ({ t }, still) => ({
    lens: seesBoth(still.lens, t),
    ...(t < WHITE_OUT.all ? {} : { things: [] }),
  }),
  over(c, t, { burst }, { lens }) {
    const { comes, all, rolls } = WHITE_OUT;
    if (t < all) {
      drawFlourWall(c, (t - comes) / (all - comes), t);
      return;
    }
    const thick = 1 - ease(t, rolls - 0.2, rolls);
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
