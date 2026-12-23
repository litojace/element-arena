// Twin Rush: both skate down their lanes on their own current. What stays is
// two grooves each, still hot, and a spark where the lanes cross.
import {
  STORM_TWINS as S,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import { bow } from "../kit/round";
import { drawSparks, drawStar } from "./current";
import { currentOf, STORM } from "./palette";
import { between, isBlue, isFirst, ownColors, type Point } from "./twins";

export const RUSH_LIFE = 1.7;
/** How far each skate is from the middle of its lane (px). */
const SKATE = 15;
/** A spray of sparks every so far (px). */
const SPRAY = 90;
interface Kept {
  /** How far down its lane it has come (px). */
  far: number;
  sprays: { at: number; born: number; thrown: Throw[] }[];
  cross?: { at: number; point: Point };
}
/** Where two lanes cross, and how far down the first that is. */
export function crossing(
  a: Point,
  b: Point,
  c: Point,
  d: Point,
): { at: number; point: Point } | undefined {
  const rx = b.x - a.x,
    ry = b.y - a.y,
    sx = d.x - c.x,
    sy = d.y - c.y,
    over = rx * sy - ry * sx;
  if (Math.abs(over) < 1) return undefined;
  const u = ((c.x - a.x) * sy - (c.y - a.y) * sx) / over,
    v = ((c.x - a.x) * ry - (c.y - a.y) * rx) / over;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1
    ? { at: u * Math.hypot(rx, ry), point: between(a, b, u) }
    : undefined;
}
export function rushWarning(stage: Stage, w: RaidWarning) {
  // It scrapes to and fro where it starts, a little further each time.
  const k = stage.progress(w),
    angle = Math.atan2(w.ty - w.y, w.tx - w.x),
    long = 18 + 46 * smooth(k),
    [ux, uy] = [Math.cos(angle), Math.sin(angle)],
    [, body, , light] = ownColors(stage),
    g = stage.fx.floorSolid,
    show = smooth(k * 5);
  for (const side of [-SKATE, SKATE]) {
    const x = w.x - uy * side,
      y = w.y + ux * side + 8;
    for (const [wide, color] of [
      [9, STORM.line],
      [5, body],
      [2, light],
    ])
      g.lineStyle(wide, color, show).lineBetween(
        x - ux * long * 0.6,
        y - uy * long * 0.6,
        x + ux * long,
        y + uy * long,
      );
  }
  if (stage.calm) return;
  const beat = Math.floor(stage.time * 5),
    since = stage.time - beat / 5;
  drawSparks(
    stage,
    spray({ x: w.x - ux * 20, y: w.y - uy * 20 + 8 }, angle + Math.PI, 3, beat),
    since,
    0.2,
    isBlue(stage),
  );
}
/** Sparks thrown one way from under a skate. */
const spray = (from: Point, angle: number, count: number, seed: number) =>
  Array.from({ length: count }, (_, i): Throw => {
    const s = seed * 17 + i * 5;
    return {
      from,
      angle: angle + (hash(s) - 0.5) * 1.3,
      speed: 120 + 230 * hash(s + 1),
      up: 70 + 150 * hash(s + 2),
      seed: s,
    };
  });
export function drawRush(stage: Stage, hit: Landing<Kept>) {
  const { cast: c, age, kept } = hit,
    long = Math.hypot(c.tx - c.x, c.ty - c.y) || 1,
    [ux, uy] = [(c.tx - c.x) / long, (c.ty - c.y) / long],
    down = clamp(
      (stage.boss.x - c.x) * ux + (stage.boss.y - c.y) * uy,
      0,
      long,
    ),
    // Never back: once it is there it is free to float off.
    far = (kept.far = stage.calm
      ? long
      : age > S.rush.seconds
        ? Math.max(kept.far ?? 0, long * 0.97)
        : Math.max(kept.far ?? 0, down)),
    head = { x: c.x + ux * far, y: c.y + uy * far },
    clears = clearsAt(hit, stage.state),
    left = leftOf(age, clears),
    cool = smooth((age - 0.3) / 0.7),
    [deep, body, , light] = ownColors(stage),
    g = stage.fx.floorSolid,
    wide = S.rush.width;
  // All of the lane it has been through.
  g.fillStyle(deep, 0.5 * (1 - smooth((age - 0.35) / 0.5))).fillPoints(
    [
      { x: c.x - uy * wide, y: c.y + ux * wide },
      { x: head.x - uy * wide, y: head.y + ux * wide },
      { x: head.x + uy * wide, y: head.y - ux * wide },
      { x: c.x + uy * wide, y: c.y - ux * wide },
    ],
    true,
  );
  for (const side of [-SKATE, SKATE]) {
    const [ax, ay] = [c.x - uy * side, c.y + ux * side],
      [bx, by] = [head.x - uy * side, head.y + ux * side],
      groove = (width: number, color: number, alpha: number, off = 0) =>
        g
          .lineStyle(width, color, alpha * left)
          .lineBetween(ax, ay + off, bx, by + off);
    // Its far lip is in the shade, its near one catches the light.
    groove(11, STORM.line, 0.9);
    groove(2.5, STORM.dust, 0.75, 5.5);
    groove(6, deep, 1);
    groove(4.5, body, 1 - cool);
    groove(2, light, 1 - smooth((age - 0.15) / 0.5));
  }
  if (stage.calm) return;
  kept.sprays ??= [];
  for (let at = kept.sprays.length * SPRAY; at < far; at += SPRAY)
    kept.sprays.push({
      at,
      born: age,
      thrown: spray(
        { x: c.x + ux * at, y: c.y + uy * at },
        c.angle + Math.PI,
        stage.low ? 2 : 5,
        c.id + at,
      ),
    });
  for (const s of kept.sprays)
    drawSparks(stage, s.thrown, age - s.born, 0.5, isBlue(stage));
  drawCrossing(stage, hit, far);
}
/** Where the two have both been by: one spark, in both their colors. */
function drawCrossing(stage: Stage, hit: Landing<Kept>, far: number) {
  if (!isFirst(stage)) return;
  const { cast: c, age, kept } = hit,
    other = stage.state.raid!.stormRushes?.find((r) => r.id !== stage.boss.id);
  if (other)
    kept.cross ??= crossing(c, { x: c.tx, y: c.ty }, other, {
      x: other.tx,
      y: other.ty,
    });
  const at = kept.sprays?.find((s) => s.at >= (kept.cross?.at ?? Infinity));
  if (!kept.cross || !at || far < kept.cross.at) return;
  const since = age - at.born,
    { x, y } = kept.cross.point,
    left = 1 - smooth((since - 0.12) / 0.4);
  if (left <= 0.01) return;
  for (const blue of [false, true]) {
    const from = blue ? Math.PI : 0,
      g = stage.fx.floorSolid;
    g.lineStyle(7 * left + 1, currentOf(blue)[2], left);
    bow(g, x, y, 20 + 44 * easeOut(since / 0.4), from, from + TAU / 2);
  }
  drawStar(stage.fx.solid, x, y - 10, 34 * easeOut(since / 0.1), left, 0.2);
  drawSparks(
    stage,
    thrownRound(x, y, 12, stage.low ? 5 : 12, [120, 300], [90, 260], c.id),
    since,
    0.6,
    "both",
  );
}
