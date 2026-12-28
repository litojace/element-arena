// Its features, each laid on the moon's own skin as a view turns it: eyes sewn
// shut with thread, or open and wet; brows, blush and mouth.
import { dot, line, type Ctx } from "../kit/brush";
import {
  dizzyEye,
  openEye,
  squeezedEye,
  type Eye,
  type EyeColors,
} from "../kit/eye";
import { drawMouth, type MouthColors, type MouthShape } from "../kit/mouth";
import { vec, type Pt } from "../kit/view";
import { blush, stroke } from "../sculpt/marks";
import { onFace } from "../sculpt/on-face";
import { crescent } from "./crescent";
import { BELLY, FACE_VIEWS, MOON_VIEWS } from "./measures";
import type { EyeSet } from "./moods";
import type { Stuff } from "./palette";

export const onMoon = onFace({
  skin: crescent,
  views: FACE_VIEWS,
  front: 90,
  edge: 4,
});
const EYE = { x: 40, y: 101, w: 27, h: 25 },
  CHEEK = { x: 71, y: 82 },
  MOUTH = { y: 68, half: 21 },
  /** A feature nearer its edge than this is round the corner. */
  SEEN = 0.16;
type Side = 1 | -1;

/** Turned from us, its whole face keeps to the cheek we see. */
const CHEEKWARD = [0, -6, -21];
const onCheek = (view: number, x: number, y: number) =>
  onMoon(view, x + CHEEKWARD[view], y);
/** The eyes a view shows, the far one first. */
export function eyesIn(view: number): (Eye & { side: Side; wide: number })[] {
  return (
    ([1, -1] as const)
      .map((side) => ({ side, on: onCheek(view, EYE.x * side, EYE.y) }))
      // In profile it shows the near one only.
      .filter(({ side, on }) => on.facing > SEEN && !(view === 2 && side === 1))
      .map(({ side, on }) => ({
        side,
        wide: on.wide,
        at: { x: on.x, y: on.y },
        w: EYE.w * (0.22 + 0.78 * on.wide),
        h: EYE.h,
        out: side,
        plump: true,
        lashes: [
          [0, 0.3, 0.02, 2.4],
          [2, 0.24, -0.16, 2],
        ],
      }))
  );
}
/** A shut eye with its lashes, sewn in thread. */
function sewnEye(ctx: Ctx, eye: Eye & { wide: number }, color: string) {
  const k = EYE.w / 20,
    across = k * (0.25 + 0.75 * eye.wide) * eye.out,
    on = (x: number, y: number): Pt => ({
      x: eye.at.x + x * across,
      y: eye.at.y + y * k,
    });
  stroke(ctx, [on(-17, -5), on(0, 19), on(18, -6)], 5.6, color);
  for (const [x, y, dx, dy] of [
    [15, -1, 9, 4],
    [8, 5, 6, 9],
    [-2, 7.4, 0.5, 10],
  ])
    stroke(
      ctx,
      [on(x, y), on(x + dx * 0.55, y + dy * 0.5), on(x + dx, y + dy)],
      3.6,
      color,
      0.3,
    );
}
/** Its belly's outline as a view shows it: nothing of its face hangs over it. */
const edgeOf = (view: number): Path2D => {
  const V = MOON_VIEWS[view],
    { at, size } = BELLY,
    [i, j, k] = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)].map(V.turn),
    edge = new Path2D();
  for (let n = 0; n < 60; n++) {
    const a = (n / 60) * Math.PI * 2,
      [c, s] = [Math.cos(a), Math.sin(a)],
      // That way across the screen, in the body's own space.
      way = vec(i.x * c + i.y * s, j.x * c + j.y * s, k.x * c + k.y * s),
      far = Math.hypot(way.x * size.x, way.y * size.y, way.z * size.z),
      p = V.at(
        vec(
          at.x + (way.x * size.x ** 2) / far,
          at.y + (way.y * size.y ** 2) / far,
          at.z + (way.z * size.z ** 2) / far,
        ),
      );
    if (n) edge.lineTo(p.x, p.y);
    else edge.moveTo(p.x, p.y);
  }
  edge.closePath();
  return edge;
};
function brow(
  ctx: Ctx,
  view: number,
  side: Side,
  { down, up }: NonNullable<EyeSet["brow"]>,
  color: string,
) {
  const at = (out: number, over: number) => {
    const p = onCheek(view, out * side, EYE.y + over);
    return { x: p.x, y: p.y };
  };
  stroke(
    ctx,
    [
      at(17, 25 + up - down),
      at(41, 31 + up - down * 0.3),
      at(64, 24 + up + down * 0.4),
    ],
    7,
    color,
    0.4,
  );
}
export function paintEyes(ctx: Ctx, view: number, set: EyeSet, m: Stuff) {
  const colors: EyeColors = set.blaze ? { ...m.eyes, iris: m.blaze } : m.eyes;
  ctx.save();
  ctx.clip(edgeOf(view));
  for (const side of [1, -1] as const) {
    const cheek = onCheek(view, CHEEK.x * side, CHEEK.y);
    if (cheek.facing > SEEN)
      blush(ctx, cheek, 15 * cheek.wide, 10, m.blush, 0.6);
  }
  const shown = eyesIn(view);
  for (const eye of shown) {
    // One eye open, and only one in sight: that is the open one.
    const look = set.eyes[eye.side === 1 || shown.length === 1 ? 1 : 0];
    if (look === "asleep") sewnEye(ctx, eye, m.line);
    else if (look === "dizzy") {
      dot(ctx, eye.at.x, eye.at.y, eye.w * 0.86, eye.h * 0.84, colors.dark);
      dizzyEye(ctx, { ...eye, w: eye.w * 0.8, h: eye.h * 0.8 }, colors);
    } else if (look === "hurt") squeezedEye(ctx, eye, m.line, 5);
    else openEye(ctx, eye, look, colors);
    if (set.brow) brow(ctx, view, eye.side, set.brow, m.brow);
  }
  ctx.restore();
}
export function paintMouth(
  ctx: Ctx,
  view: number,
  shape: MouthShape,
  m: Stuff,
) {
  const colors: MouthColors = {
    mouth: m.line,
    tongue: "#f0806c",
    tooth: "#fffaf0",
    gleam: "#fffbe8",
    dark: "#2c1020",
    cream: m.wool.ramp,
    fine: 1.7,
  };
  drawMouth(
    ctx,
    (u, up) => onCheek(view, u * MOUTH.half, MOUTH.y + up),
    shape,
    colors,
  );
}
/** Where its breath comes out. */
export const lipsAt = (view: number): Pt => onCheek(view, 0, 63);

/** A big soft Z. */
export function paintZed(ctx: Ctx, size: number) {
  const p = new Path2D(),
    s = size / 2;
  p.moveTo(-s, -s);
  p.lineTo(s, -s);
  p.lineTo(-s, s);
  p.lineTo(s, s);
  line(ctx, p, "#33268c", size * 0.46);
  line(ctx, p, "#ffffff", size * 0.2);
}
/** A small bolt out of its storm. */
export function paintBolt(ctx: Ctx) {
  const p = new Path2D();
  for (const [i, [x, y]] of [
    [4, 0],
    [-9, 17],
    [0, 17],
    [-6, 36],
    [13, 11],
    [4, 11],
    [12, 0],
  ].entries())
    if (i) p.lineTo(x, y);
    else p.moveTo(x, y);
  p.closePath();
  line(ctx, p, "#4a2410", 4.4);
  ctx.fillStyle = "#ffe05a";
  ctx.fill(p);
}
