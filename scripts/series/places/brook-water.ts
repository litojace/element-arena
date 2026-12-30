/**
 * What moves on the brook, and what it has in it: the bridge's front, its
 * banks, the reeds and stones by it, each upside down from its own waterline;
 * the sun's glints; the rings round the piles. All of it lies under what
 * stands in it. (Whoever is on the bridge: brook-folk.ts.)
 */
import {
  css,
  mix,
  trace,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import type { Picture } from "../engine/paint";
import { put } from "../engine/paint";
import { paintBridgeFront, PILES } from "../props/footbridge";
import { drawRings } from "../props/in-water";
import { asInWater, upsideDown, wakeMirror } from "../props/still-water";
import { drawWaterGlints, type Glinting } from "../props/water-glints";
import { AHEAD_X, DECK, DROP, edgesOf, SUN } from "./brook-ground";
import { duskOnWater, sunOnWater } from "./brook-dusk";
import { painting } from "./land";
import { EYE_LINE } from "./woods-ground";

/** The water before the bridge. */
const OPEN = { x: 1190, y: 806, w: 700, h: 354 } as const;
const DENSE = 3;
/** The piles' waterline, and how far down their picture is whole. */
const LINE = PILES[0].y;
const BREAKS = { from: LINE, to: LINE + 230 } as const;

/** The bank on one side, as deep in the water as it is high over it. */
function bankUnder(c: CanvasRenderingContext2D, side: 1 | -1) {
  const ys = (up: number) => (tall: number) =>
    [
      AHEAD_X + side * (DECK.half + 0.03) * tall,
      EYE_LINE + (1 + up) * tall,
    ] as const;
  const talls = Array.from({ length: 30 }, (_, i) => 200 + i * 15);
  trace(c, [
    ...talls.map(ys(DROP - 0.02)),
    ...talls.reverse().map(ys(DROP * 2)),
  ]);
  c.fillStyle = css(mix(VALE.soil, VALE.soilDeep, 0.6));
  c.fill();
}
export interface ByTheWater {
  /** Its own waterline. */
  y: number;
  paint: (c: CanvasRenderingContext2D) => void;
}
const paintUpsideDown = (
  stones: (c: CanvasRenderingContext2D) => void,
  others: readonly ByTheWater[],
) =>
  asInWater(
    painting(OPEN, DENSE, (c) => {
      bankUnder(c, -1);
      bankUnder(c, 1);
      stones(c);
      upsideDown(c, LINE, () => paintBridgeFront(c));
      for (const { y, paint } of others) upsideDown(c, y, () => paint(c));
    }),
    { ...BREAKS, strong: 0.82 },
  );

/** The sun's path up in the meadow, and what of its light comes past the
 *  bridge. */
const GLINTS: readonly Glinting[] = [
  {
    at: { x: SUN.x - 12, y: 556, w: 26, h: 96 },
    long: { far: 7, near: 26 },
    ...{ many: 26, color: "255,250,222", strong: 0.85, seed: 5 },
  },
  {
    at: { x: 1552, y: 1038, w: 130, h: 90 },
    long: { far: 22, near: 46 },
    ...{ many: 26, color: "255,214,150", strong: 0.6, seed: 8 },
  },
  {
    at: { x: 1290, y: 1030, w: 500, h: 100 },
    long: { far: 18, near: 40 },
    ...{ many: 18, color: "255,196,176", strong: 0.34, seed: 12 },
  },
];

/** The water at any moment; `front`: what stands in it and over it. */
export function wakeBrook(
  front: Picture,
  stones: (c: CanvasRenderingContext2D) => void,
  others: readonly ByTheWater[],
) {
  const drawMirror = wakeMirror(paintUpsideDown(stones, others), BREAKS);
  const water = new Path2D();
  for (const [x, y] of edgesOf("water")) water.lineTo(x, y);
  water.closePath();
  return (c: CanvasRenderingContext2D, t: number, gone: number) => {
    const sun = sunOnWater(gone);
    c.save();
    c.clip(water);
    if (gone > 0) duskOnWater(c, water, gone);
    drawMirror(c, t);
    for (const it of GLINTS)
      drawWaterGlints(c, t, { ...it, strong: it.strong * sun });
    for (const it of PILES) drawRings(c, t, it, "far");
    c.restore();
    put(c, front);
    for (const it of PILES) drawRings(c, t, it, "near");
  };
}
