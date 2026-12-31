/**
 * Pyranda's tail where the rig can't lay it: sunk to the ground with its
 * flame a spark, or round before it in its sleep. Drawn with the game's own
 * tail shapes and colors (champion-redesign/plush/pyranda.ts), in place of the
 * rig's own: hide that one.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { mixHex } from "../../../apps/client/src/champion-markings";
import {
  alongSpine,
  bars,
  ribbon,
  ribbonEdge,
} from "../../../apps/client/src/champion-redesign/kit";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import { drawAgain } from "../engine/flame-light";
import { ASLEEP, drawFlame } from "../engine/living-flame";
import { markTip } from "../engine/tip-lights";
import type { Placed } from "../engine/stage";
import { ART_IN_RIG, type Studio } from "../engine/studio";
import { mix } from "../engine/time";
import { markTail, tailOf } from "../engine/figure-ends";
import type { TailPose } from "../engine/tail-chain";
import { reachOf, roundEnded, sitsBy, type TailEnd } from "../engine/tail-end";
import { sunkOn } from "./sunk-tail";
import { drawContact } from "../engine/tail-contact";

const { light, mid, dark, glow } = pyrandaPolished.palette!;
const COAT = mixHex(mid, light, 0.36),
  WARM = mixHex(mid, glow, 0.1),
  DEEP = mixHex(mid, dark, 0.3);

type Point = readonly [x: number, y: number, half: number];
/** From its root to its tip, in art units about the root. */
type Spine = readonly Point[];
/** Curled round in front of one who sleeps toward us: it
 *  comes out from behind the hip on the picture's right, where it is folded,
 *  and its tip ends beside the cheek that lies on it. */
const CURLED: Spine = [
  [57, -9, 3],
  [55.5, -7, 9],
  [50, -4, 14],
  [31, 2, 18.5],
  [4, 4, 20],
  [-24, 0, 20],
  [-46, -9, 16.5],
  [-60, -24, 7],
];
/** The same round one who sits and looks to the picture's left: from behind its
 *  hip, along the ground on our side of it, and under its near arm (engine/holding.ts). */
const ROUND_IT: Spine = [
  [31, 3, 3],
  [29.5, 4, 8],
  [25, 6, 12],
  [9, 10, 15],
  [-14, 13, 16],
  [-38, 13, 15],
  [-60, 11, 11.5],
  [-78, 7, 5],
];
/** How the tail of one who is `curled` in it lies, by where it looks. */
function curledSpine({ figures }: Studio, p: Placed): Spine {
  const facing = figures.facing(p.id);
  if (facing === "down") return CURLED;
  if (facing === "left") return ROUND_IT;
  throw new Error(`${p.id}: no tail is drawn round one who looks ${facing}`);
}
const SPARK = 0.42;

/** Behind whoever sits at `p`, from that pose `sinks` of the way down, and its
 *  light with it. */
export function drawSinkingTail(
  c: CanvasRenderingContext2D,
  studio: Studio,
  p: Placed,
  { pose, sinks }: { pose: TailPose; sinks: number },
) {
  if (!studio.tails) throw new Error(`${p.id}: no film asked for its tail`);
  const { root, unit, chain, ground } = studio.tails.heldBy(studio, p, pose);
  const sunk = sunkOn(ground, chain[0].half),
    lies = chain.map((held, i) => ({
      ...held,
      x: mix(held.x, sunk[i].x, sinks),
      y: mix(held.y, sunk[i].y, sinks),
      half: mix(held.half, sunk[i].half, sinks),
    }));
  c.save();
  c.translate(root.x, root.y);
  c.scale(unit, unit);
  // (What lies toward us has its own ground, lower in the picture.)
  for (const it of lies)
    drawContact(c, [it], {
      under: Math.max(ground.under, it.y + it.half + 0.8),
    });
  drawAlong(
    ...([c, studio, p] as const),
    lies.map(({ x, y, half }): Point => [x, y, half]),
    sinks,
  );
  c.restore();
  markTail(studio, p, ...tailOf(studio, p));
}
/** Over whoever is curled up in it at `p`. */
export const drawCurledTail = (
  c: CanvasRenderingContext2D,
  studio: Studio,
  p: Placed,
) => drawAtJoint(c, studio, p, curledSpine(studio, p));
/** Where the flame at its tip is, in the place's units. */
export function curledEmberOf(
  studio: Studio,
  p: Placed,
): { x: number; y: number } {
  const s = studio.sizeOf(p),
    root = studio.figures.joint(p.id, "tail"),
    [x, y] = curledSpine(studio, p).at(-1)!,
    art = s * ART_IN_RIG;
  return { x: p.x + root.x * s + x * art, y: p.y + root.y * s + (y - 8) * art };
}

/** Along that spine from the rig's own root. */
function drawAtJoint(
  c: CanvasRenderingContext2D,
  studio: Studio,
  p: Placed,
  spine: Spine,
) {
  const s = studio.sizeOf(p),
    root = studio.figures.joint(p.id, "tail");
  c.save();
  c.translate(p.x + root.x * s, p.y + root.y * s);
  c.rotate(root.turn);
  c.scale(s * ART_IN_RIG, s * ART_IN_RIG);
  drawAlong(c, studio, p, spine, 0, root.turn);
  c.restore();
}
/** Along that spine, the pen at its root, its light `out` 0 to 1; its fire is
 *  upright though the pen is turned. */
function drawAlong(
  c: CanvasRenderingContext2D,
  studio: Studio,
  p: Placed,
  spine: Spine,
  out: number,
  turned = 0,
) {
  const [tipX, tipY] = spine[spine.length - 1],
    [beforeX, beforeY] = spine[spine.length - 2],
    heading =
      ((Math.atan2(beforeY - tipY, tipX - beforeX) - turned) * 180) / Math.PI,
    whole = roundEnded(spine);
  c.save();
  c.lineCap = c.lineJoin = "round";
  const body = new Path2D(ribbon(whole));
  const coat = c.createRadialGradient(
    tipX - 2,
    tipY + 4,
    0,
    tipX - 2,
    tipY + 4,
    94,
  );
  // The light goes out of the fur with the flame.
  coat.addColorStop(0, mixHex("#fff6c9", COAT, out * 0.7));
  coat.addColorStop(0.16, mixHex(glow, COAT, out * 0.8));
  coat.addColorStop(0.4, mixHex(COAT, WARM, out * 0.5));
  coat.addColorStop(0.7, WARM);
  coat.addColorStop(1, DEEP);
  c.fillStyle = coat;
  c.fill(body);
  c.save();
  c.clip(body);
  c.strokeStyle = DEEP;
  c.globalAlpha = 0.3;
  c.lineWidth = 8;
  c.stroke(new Path2D(bars(alongSpine(spine, 3, [0.34, 0.72]), 0.5)));
  c.restore();
  c.strokeStyle = dark;
  c.lineWidth = CHAMPION_OUTLINE;
  // (Open where it leaves the body; whole where that is out of sight.)
  c.stroke(p.curled ? body : new Path2D(ribbonEdge(whole, [0, 0])));
  const size = mix(1, SPARK, out);
  c.translate(tipX, tipY);
  c.rotate(-turned);
  const end = { heading, reach: reachOf(spine) },
    draw = drawItsFire(c, studio, p, end, size);
  markTip(
    ...([studio, p.id, { x: 0, y: 0 }, size] as const),
    ...([{ shines: 1, small: 1 - size, draw }] as const),
  );
  c.restore();
}
/** The weight of the line round that fire, at its full size. */
const FLAME_PEN = 1.7;
/** Its fire, the tail's end where the pen is, pointing along `heading`: quieter round one who lies in it. It can be drawn
 *  again as it is here. */
function drawItsFire(
  c: CanvasRenderingContext2D,
  studio: Studio,
  { id, curled }: Placed,
  end: TailEnd,
  size: number,
) {
  if (!studio.tails)
    throw new Error(`${id}: no film asked for its tail's fire`);
  const flame = studio.tails.flameOf(id, "down"),
    burning = {
      t: studio.now,
      leans:
        curled && studio.figures.facing(id) === "down" ? FROM_HIS_CHEEK : 0,
      lively: curled ? ASLEEP : 1,
    };
  c.save();
  const at = { x: flame.foot.x, y: flame.foot.y - FOOT_UNDER },
    sits = sitsBy(flame, at, end, size);
  c.translate(sits.x, sits.y);
  c.scale(size, size);
  c.translate(-at.x, -at.y);
  const draw = drawAgain(c, (on) =>
    drawFlame(on, flame, burning, { pen: FLAME_PEN / size ** 0.5 }),
  );
  c.restore();
  return draw;
}
/** By the cheek of one who sleeps toward us it leans away from it. */
const FROM_HIS_CHEEK = -0.28;
/** How far that fire's foot is under its tail's end (`ember` in
 *  champion-redesign/pyranda.ts). */
const FOOT_UNDER = 6;
