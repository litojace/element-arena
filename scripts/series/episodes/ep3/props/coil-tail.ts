/**
 * Coilemur's tail on any line: the game's own (plush/coilemur.ts, `magnet`),
 * a steel horseshoe wound with copper, its spark between its ends. For when it
 * holds something, or somebody holds it; the rig's own tail can't bend.
 */
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import {
  alongSpine,
  bars,
  ribbon,
  ribbonEdge,
} from "../../../../../apps/client/src/champion-redesign/kit";
import {
  rail,
  type Spine,
} from "../../../../../apps/client/src/champion-redesign/plush/materials";
import { placeOf } from "../../../engine/arms";
import { put, type Picture } from "../../../engine/paint";
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { clamp } from "../../../engine/time";
import { CM } from "../../ep2/kitchen/surfaces";
import type { DrawsOn } from "../cast/roof-actors";
import { onSheet } from "./on-sheet";
import { lastRingAt, ringsFromTip, WOUND_FROM } from "./tail-winding";

const INK = "#2c2a42",
  STEEL = mixHex("#d3d9e6", "#fff7e9", 0.15),
  COPPER = "#d67334",
  COPPER_DEEP = mixHex(COPPER, INK, 0.3),
  GLOW = "#ffd84a",
  WHITE_HOT = "#fffdf0";
const TURNS = 8;
const OUTLINE = 1.7;
/** Farther than any tail reaches. */
const ALL_OF_IT = 600;

export interface CoilTail {
  /** Where its root is on the sheet of somebody else who holds it: from their
   *  feet, in cm, to the picture's right and up. Its owner's own, if left
   *  out. */
  root?: { x: number; up: number };
  /** From its root, in the body's own art units: to the picture's right, down,
   *  and half as wide as it is. */
  spine: Spine;
  /** Rings; about one for every 1.4 of its half width, or their copper runs
   *  together. */
  turns?: number;
  /** So many points of its spine, from the root on, lie on the floor: they
   *  neither turn with their owner's body nor swing with the rest. */
  lies?: number;
  /** How much the floor keeps it from its owner's turns, 0 to 1, on its way down
   *  to the floor or up from it: all of it where it lies, if not told. */
  grips?: number;
  /** Its stripes have run so many of their own steps toward its root
   *  (tail-spin.ts). */
  runs?: number;
  /** Its rings lie so many art units apart, counted from its tip: of one that
   *  slides out from behind its owner (tail-slides.ts). */
  every?: number;
  /** Its spark, between two spots; none for a tail at rest. */
  spark?: readonly [readonly [number, number], readonly [number, number]];
}
export const gripOf = ({ lies, grips = lies ? 1 : 0 }: CoilTail) => grips;
/** At its owner's side, its end curled over, as in the game. (Without the
 *  game's spark between its ends: in a still picture that reads as a small
 *  chain hanging loose.) */
export const CURLED: CoilTail = {
  spine: [
    [0, 0, 8],
    [22, 2, 9],
    [34, -18, 9.8],
    [38, -42, 10],
    [52, -60, 10],
    [70, -52, 9.8],
    [72, -32, 9.6],
  ],
  turns: 8,
};
/** Two and a half heights, its outer half upright: a post behind somebody's
 *  back, that bends a little under them. */
export const POST: CoilTail = {
  spine: [
    [0, 0, 8],
    [-40, 5, 10],
    [-100, 3.2, 11.8],
    [-160, 2, 13],
    [-194, -28, 14],
    [-203, -90, 14.6],
    [-210, -160, 15],
    [-228, -228, 15],
  ],
  turns: 20,
  lies: 4,
};
function drawSpark(
  c: CanvasRenderingContext2D,
  [[x0, y0], [x1, y1]]: NonNullable<CoilTail["spark"]>,
) {
  const middle = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 },
    light = c.createRadialGradient(
      ...([middle.x, middle.y, 0] as const),
      ...([middle.x, middle.y, 24] as const),
    );
  light.addColorStop(0, `${GLOW}bf`);
  light.addColorStop(1, `${GLOW}00`);
  c.fillStyle = light;
  c.beginPath();
  c.arc(middle.x, middle.y, 24, 0, 7);
  c.fill();
  const bolt = new Path2D(),
    off = [0, 3.4, -1.6, 2.6, -3, 0];
  off.forEach((by, i) => {
    const k = i / (off.length - 1);
    bolt.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + by);
  });
  for (const [color, wide] of [
    [INK, 5.4],
    [GLOW, 3],
    [WHITE_HOT, 1.2],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke(bolt);
  }
}
/** What goes along behind somebody: their feet are on the floor by themselves,
 *  wherever it lies (cast/roof-actors.ts). */
const trails = new WeakSet<DrawsOn>();
function trailing(draw: DrawsOn) {
  trails.add(draw);
  return draw;
}
export const isTrailing = (draw: DrawsOn) => trails.has(draw);
/** The pen at its root, in the body's own art units. */
function toRoot({ c, studio, p }: Parameters<DrawsOn>[0], tail: CoilTail) {
  const unit = studio.sizeOf(p) * BODY_ART_IN_RIG,
    { root } = tail;
  if (root) c.translate(...onSheet(p, root));
  else {
    const joint = studio.figures.joint(p.id, "tail"),
      at = placeOf(studio, p, joint);
    c.translate(at.x, at.y);
    c.rotate(joint.turn * (1 - gripOf(tail)) + (p.turn ?? 0));
  }
  c.scale(unit, unit);
}
/** What it has pulled to itself, and where: a share of its length from the
 *  root, how far off its middle, in art units, and turned in degrees. */
export interface Stuck {
  art: Picture;
  along: number;
  off?: readonly [number, number];
  turn: number;
}
/** Art units a cm. */
export const PER_CM = RIG_TALL / CM / BODY_ART_IN_RIG;
export const stuckOn = (tail: CoilTail, things: readonly Stuck[]): DrawsOn =>
  trailing((on) => {
    const { c } = on;
    for (const { art, along, off: [right, down] = [0, 0], turn } of things) {
      const [{ x, y }] = alongSpine(tail.spine, 1, [along, along]);
      c.save();
      toRoot(on, tail);
      c.translate(x + right, y + down);
      c.rotate((turn * Math.PI) / 180);
      c.scale(PER_CM, PER_CM);
      put(c, art);
      c.restore();
    }
  });
/** Close under what lies on the floor, in art units: how thick and how soft. */
const CONTACT = { wide: 5, soft: 5, dark: 0.55 } as const;
function shadeUnder({ c, studio, p }: Parameters<DrawsOn>[0], tail: CoilTail) {
  const { spine, lies = 0 } = tail,
    line = new Path2D();
  for (const [x, y, half] of spine.slice(0, lies)) line.lineTo(x, y + half);
  c.save();
  c.filter = `blur(${CONTACT.soft * studio.sizeOf(p) * BODY_ART_IN_RIG}px)`;
  c.globalAlpha = CONTACT.dark * gripOf(tail);
  c.strokeStyle = "#0d0720";
  c.lineWidth = CONTACT.wide * 2;
  c.lineCap = c.lineJoin = "round";
  c.stroke(line);
  c.restore();
}
/** On its owner's sheet: as `behind` or `before` of an Actor (`noTail`). */
export const coilTail = (tail: CoilTail): DrawsOn =>
  trailing((on) => {
    on.c.save();
    toRoot(on, tail);
    if (tail.lies) shadeUnder(on, tail);
    drawCoil(on.c, tail);
    on.c.restore();
  });
/** It and what it has caught, seen from in front or from the side: the tail is
 *  before them all. (From behind they are before the tail: caughtBehind,
 *  shots/things-slide.ts.) */
export const tailHolding = (
  tail: CoilTail,
  things: readonly Stuck[],
): DrawsOn[] => [stuckOn(tail, things), coilTail(tail)];
/** The same tail past its owner's left flank, in art units from its root: what
 *  of it lies before a thing it holds, over the rest of it. */
export const coilPast =
  (tail: CoilTail, flank: number): DrawsOn =>
  (on) => {
    on.c.save();
    toRoot(on, tail);
    on.c.beginPath();
    on.c.rect(-ALL_OF_IT, -ALL_OF_IT, ALL_OF_IT - flank, 2 * ALL_OF_IT);
    on.c.clip();
    drawCoil(on.c, tail);
    on.c.restore();
  };
/** Its copper rings, and how wide each is: as they run, one grows out of its
 *  end while another goes into its root. */
function ringsOf({ spine, turns = TURNS, runs, every }: CoilTail) {
  const last = lastRingAt(spine),
    ringAt = (at: number) =>
      new Path2D(bars(alongSpine(spine, 1, [at, at]), 0.5));
  if (every)
    return ringsFromTip(spine, every).map((at) => ({
      ...{ line: ringAt(at), wide: 1 },
    }));
  if (!runs)
    return [
      {
        line: new Path2D(
          bars(alongSpine(spine, turns, [WOUND_FROM, last]), 0.5),
        ),
        wide: 1,
      },
    ];
  const gone = runs - Math.floor(runs),
    step = (last - WOUND_FROM) / (turns - 1);
  return Array.from({ length: turns + 1 }, (_, i) => ({
    line: ringAt(clamp(WOUND_FROM + (i - gone) * step, WOUND_FROM, last)),
    wide: i === 0 ? 1 - gone : i === turns ? gone : 1,
  }));
}
/** With the pen at its root, in the body's own art units. */
export function drawCoil(c: CanvasRenderingContext2D, tail: CoilTail) {
  const { spine, spark } = tail,
    [{ half }] = alongSpine(spine, 1, [1, 1]),
    shape = new Path2D(ribbon(spine)),
    rings = ringsOf(tail);
  c.save();
  c.lineCap = c.lineJoin = "round";
  const stroke = (line: Path2D, color: string, wide: number, alpha = 1) => {
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke(line);
    c.globalAlpha = 1;
  };
  c.save();
  c.clip(shape);
  c.fillStyle = STEEL;
  c.fill(shape);
  for (const { line, wide } of rings)
    stroke(line, COPPER_DEEP, half * 1.16 * wide);
  for (const { line, wide } of rings) stroke(line, COPPER, half * 0.92 * wide);
  // Round: its shade below, its light above (materials.ts, `rounded`).
  stroke(new Path2D(rail(spine, 0.78)), INK, half * 0.62, 0.34);
  stroke(new Path2D(rail(spine, -0.42)), "#ffffff", half * 0.34, 0.6);
  c.restore();
  stroke(new Path2D(ribbonEdge(spine, [0, 0])), INK, OUTLINE);
  if (spark) drawSpark(c, spark);
  c.restore();
}
