/**
 * Moss grown over someone who has sat still for longer than anybody
 * remembers (the finale's panel 3): low cushions along the back of the head
 * and the top of the shell, thickest where the years lay longest, thinning
 * out to nothing. The comic draws it only where its figure is (ThingInHand
 * `clings`), so it ends at the figure's own outline. Lit as the bed they
 * sit on is (roots-burrow.ts).
 */
import { css, fbm, rng, type Ctx } from "./brush";
import { cushion, moss } from "./roots-burrow";
import type { ScenerySet } from "./scene-picture";
import { FRAME } from "../vale-frame";

const OLD_MOSS_SIZE = { w: 520, h: 520 } as const;
/** Where in the tunnel its light is taken from: where the first of them sits. */
const LIT_AT = { x: 0.643 * FRAME.w, y: 560 };

/** Moss along a round of the figure, `rx` by `ry`, from one angle to another
 *  (degrees, 0 its right, -90 its top), up to `thick` deep. */
interface Along {
  x: number;
  y: number;
  rx: number;
  ry: number;
  from: number;
  to: number;
  thick: number;
}
interface Growth {
  seed: number;
  along: readonly Along[];
}
/** The heads it grows on. */
const TERRADON = { x: 200, y: 200, rx: 180, ry: 162 } as const;
const MOSSLOTH = { x: 200, y: 200, rx: 200, ry: 158 } as const;
/** One for each of the two, from behind and from the side (looking left). */
const GROWTHS = {
  "terradon-back": {
    seed: 211,
    along: [
      { ...TERRADON, from: -172, to: -62, thick: 118 },
      { x: 200, y: 395, rx: 158, ry: 130, from: -100, to: 12, thick: 96 },
    ],
  },
  "terradon-side": {
    seed: 223,
    along: [
      { ...TERRADON, from: -78, to: 42, thick: 112 },
      { x: 358, y: 422, rx: 122, ry: 131, from: -62, to: 40, thick: 74 },
    ],
  },
  "mossloth-back": {
    seed: 227,
    along: [
      { ...MOSSLOTH, from: -50, to: 52, thick: 112 },
      { ...MOSSLOTH, from: -196, to: -128, thick: 70 },
    ],
  },
  "mossloth-side": {
    seed: 229,
    along: [
      { ...MOSSLOTH, from: -58, to: 62, thick: 96 },
      { x: 348, y: 415, rx: 74, ry: 101, from: -52, to: 50, thick: 52 },
    ],
  },
} as const satisfies Record<string, Growth>;

function tuftsOf({ x, y, rx, ry, from, to, thick }: Along, seed: number) {
  const random = rng(seed);
  const long = (Math.abs(to - from) * Math.PI * (rx + ry)) / 360;
  return Array.from({ length: Math.round((long * thick) / 70) }, () => {
    const t = random();
    const a = ((from + (to - from) * t) * Math.PI) / 180;
    // It thins toward both its ends, and here and there between.
    const deep =
      thick *
      Math.sin(Math.PI * t) ** 0.7 *
      Math.max(0.12, 0.62 + (fbm(t * 9, 2, seed, 3) - 0.5) * 1.9);
    // From inside the outline, which stays whole, on in.
    const d = -14 - random() * deep;
    return {
      x: x + Math.cos(a) * (rx + d),
      y: y + Math.sin(a) * (ry + d),
      s: 8 + random() * 9,
      k: random(),
    };
  });
}

const oldMoss = (which: keyof typeof GROWTHS) => (c: Ctx) => {
  const { seed, along }: Growth = GROWTHS[which];
  const tufts = along
    .flatMap((one, i) => tuftsOf(one, seed + i))
    .sort((p, q) => p.y - q.y);
  // One line round it all, as round its bed.
  c.fillStyle = css([52, 44, 30], 0.85);
  for (const t of tufts) cushion(c, t.x, t.y, t.s + 2.2);
  for (const t of tufts) {
    const k = (t.k - 0.5) * 0.9 + 0.15;
    c.fillStyle = css(moss(k, LIT_AT.x, LIT_AT.y));
    cushion(c, t.x, t.y, t.s);
    c.fillStyle = css(moss(k + 0.55, LIT_AT.x, LIT_AT.y), 0.75);
    cushion(c, t.x - t.s * 0.1, t.y - t.s * 0.24, t.s * 0.55);
  }
};

export const OLD_MOSS_SET = {
  id: "old-moss",
  pictures: Object.fromEntries(
    (Object.keys(GROWTHS) as (keyof typeof GROWTHS)[]).map((which) => [
      `old-moss-${which}`,
      { ...OLD_MOSS_SIZE, paint: oldMoss(which) },
    ]),
  ),
} satisfies ScenerySet;
