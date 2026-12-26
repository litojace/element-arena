// The lantern itself, in each mood: its paper, the band, the gold crown on
// top, the little heart of fire in its open hem, and the blush on its face.
import { alpha, tone } from "../kit/color";
import { dot, line, linear, radial, wash, type Ctx } from "../kit/brush";
import { paintLathe } from "../kit/lathe";
import type { PieceSpec } from "../kit/atlas";
import { vec } from "../kit/view";
import { L_BOT, L_TOP } from "../../boss-lumiwick-shape";
import { heartShape } from "./heart";
import type { Materials } from "./palette";
import { paperOf, type Mood } from "./paper";
import { CHEEK, LANTERN_VIEWS, PAPER, knotAt, onFace } from "./shape";
import { SIDES } from "./skeleton";

export type Box = PieceSpec["box"];
export const LANTERN_BOX: Box = [-90, -122, 90, 86];

export function paintLantern(ctx: Ctx, view: number, mood: Mood, m: Materials) {
  const V = LANTERN_VIEWS[view],
    dim = mood === "dim";
  paintLathe(ctx, PAPER, V, paperOf(m, mood));
  if (!dim) {
    if (view < 3) blush(ctx, view, m);
    const at = V.at(vec(0, L_BOT, 0));
    ember(ctx, at.x, at.y + 1, m);
  }
  goldwork(ctx, view, dim ? m.dimGold : m.gold, m);
}
/** Its crown, and the beads its ribbons are knotted to. */
export function goldwork(
  ctx: Ctx,
  view: number,
  gold: Materials["gold"] | Materials["dimGold"],
  m: Materials,
) {
  const V = LANTERN_VIEWS[view],
    top = V.at(vec(0, L_TOP, 0));
  topKnot(ctx, top.x, top.y + 1.5, gold, m);
  for (const side of SIDES) {
    const knot = V.at(knotAt(side));
    if (knot.z > -6) bead(ctx, knot.x, knot.y, 5.4, gold);
  }
}
function blush(ctx: Ctx, view: number, m: Materials) {
  for (const side of [1, -1]) {
    const p = onFace(view, CHEEK.x * side, CHEEK.y);
    if (p.facing < 0.05) continue;
    wash(
      ctx,
      p.x,
      p.y,
      CHEEK.r * Math.max(0.35, p.wide),
      CHEEK.r * 0.72,
      alpha(m.blush, 0.62),
      alpha(m.blush, 0),
    );
    dot(
      ctx,
      p.x - 4 * p.wide,
      p.y - 3.4,
      2.6 * p.wide,
      1.3,
      alpha(m.gleam, 0.5),
      -0.4,
    );
  }
}
/** The heart its fire has the shape of, small in the open hem. */
function ember(ctx: Ctx, x: number, y: number, m: Materials) {
  wash(ctx, x, y, 26, 9, alpha(m.fire[4], 0.9), alpha(m.fire[3], 0));
  ctx.save();
  ctx.translate(x, y - 1);
  ctx.scale(0.5, 0.42);
  const heart = heartShape();
  ctx.fillStyle = alpha(m.fire[4], 1);
  ctx.fill(heart);
  line(ctx, heart, alpha(m.fire[1], 0.9), 3);
  ctx.restore();
}
/** A gold ball with the light on it. */
export function bead(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  gold: Materials["gold"] | Materials["dimGold"],
) {
  dot(
    ctx,
    x,
    y,
    r,
    r,
    radial(
      ctx,
      { x, y },
      r * 1.1,
      [
        [0, tone(gold, 1)],
        [0.4, tone(gold, 0.72)],
        [0.8, tone(gold, 0.36)],
        [1, tone(gold, 0.1)],
      ],
      { x: x - r * 0.35, y: y - r * 0.4 },
    ),
  );
}
/** A low gold bowl on top, a bead chain round it, that holds the flame. */
export function topKnot(
  ctx: Ctx,
  x: number,
  y: number,
  gold: Materials["gold"] | Materials["dimGold"],
  m: Materials,
) {
  const across = linear(ctx, { x: x - 20, y }, { x: x + 20, y }, [
    [0, tone(gold, 0.42)],
    [0.28, tone(gold, 0.98)],
    [0.55, tone(gold, 0.6)],
    [1, tone(gold, 0.16)],
  ]);
  const lip = new Path2D();
  lip.roundRect(x - 13.5, y - 9.6, 27, 6, 3);
  ctx.fillStyle = across;
  ctx.fill(lip);
  line(ctx, lip, alpha(m.line, 0.85), 1.1);
  const dome = new Path2D();
  dome.moveTo(x - 20, y + 2);
  dome.bezierCurveTo(x - 19, y - 9, x + 19, y - 9, x + 20, y + 2);
  dome.ellipse(x, y + 2, 20, 4.6, 0, 0, Math.PI);
  dome.closePath();
  ctx.fillStyle = across;
  ctx.fill(dome);
  line(ctx, dome, alpha(m.line, 0.9), 1.3);
  const rim = new Path2D();
  rim.ellipse(x, y + 1.6, 18, 3.6, 0, 0.15, Math.PI - 0.15);
  line(ctx, rim, tone(gold, 0.95, 0.8), 1.2);
}
