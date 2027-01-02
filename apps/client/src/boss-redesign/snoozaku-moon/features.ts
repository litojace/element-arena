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
import { FACE_VIEWS, MOON_VIEWS, SPINE } from "./measures";
import type { EyeSet } from "./moods";
import type { Stuff } from "./palette";

export const onMoon = onFace({
  skin: crescent,
  views: FACE_VIEWS,
  front: 90,
  edge: 4,
});
const EYE = { x: 43, y: 100, w: 30, h: 27.5 },
  CHEEK = { x: 77, y: 79 },
  MOUTH = { y: 66, half: 23 },
  /** A feature nearer its edge than this is round the corner. */
  SEEN = 0.16;
type Side = 1 | -1;

/** Turned from us, its whole face keeps a little to the cheek we see. */
const CHEEKWARD = [0, -3, -9];
/** How much of an eye's front width a view shows, as measured in Blender
 *  (scripts/boss-redesign/face-blender), the far one a little less. */
const SHOWS: Record<"near" | "far", number>[] = [
  { near: 1, far: 1 },
  { near: 0.84, far: 0.82 },
  { near: 0.54, far: 0.45 },
];
/** The same skin as the camera sees it, from a little above. */
const onTilted = onFace({
  skin: crescent,
  views: MOON_VIEWS,
  front: 90,
  edge: 4,
});
/** How far his features climb with the curve of his body as he turns: 0, as
 *  level as in front; 1, all the camera's tilt gives the far side. */
const CLIMBS = 0.5;
/** His body curves away from us, and we look down on it: what is further round
 *  it lies higher, his far eye and brow above the near ones. */
function onCheek(view: number, x: number, y: number) {
  const along = x + CHEEKWARD[view],
    level = onMoon(view, along, y);
  if (!view) return level;
  const seen = onTilted(view, along, y);
  return {
    ...level,
    y: level.y + (seen.y - level.y) * CLIMBS,
    tilt: level.tilt + (seen.tilt - level.tilt) * CLIMBS,
  };
}
/** The eyes a view shows, the far one first: turned, the moon is so flat that
 *  both of them stay in sight (scripts/boss-redesign/face-blender). */
export function eyesIn(view: number): (Eye & { side: Side; wide: number })[] {
  return ([1, -1] as const)
    .map((side) => ({ side, on: onCheek(view, EYE.x * side, EYE.y) }))
    .filter(({ on }) => on.facing > SEEN)
    .map(({ side, on }) => ({
      side,
      wide: on.wide,
      at: { x: on.x, y: on.y },
      w: EYE.w * SHOWS[view][side === 1 ? "far" : "near"],
      h: EYE.h,
      out: side,
      plump: true,
      // From the side the far one's outer lashes are round the corner.
      lashes:
        view === 2 && side === 1
          ? []
          : [
              [0, 0.3, 0.02, 2.4],
              [2, 0.24, -0.16, 2],
            ],
    }));
}
/** How a shut eye is sewn: how deep its arc hangs, its thread, its lashes. */
interface Stitches {
  deep: number;
  thread: number;
  lash: number;
  /** Where each grows from, and how far it reaches. */
  lashes: [x: number, y: number, dx: number, dy: number][];
}
const FACING_US: Stitches = {
    deep: 19,
    thread: 5.6,
    lash: 3.6,
    lashes: [
      [15, -1, 9, 4],
      [8, 5, 6, 9],
      [-2, 7.4, 0.5, 10],
    ],
  },
  /** Narrow, the front's thick thread would close up into a blot. */
  TURNED_AWAY: Stitches = {
    deep: 13,
    thread: 3.6,
    lash: 2.3,
    lashes: [
      [14.5, -2.6, 11.5, 3.4],
      [8, 1.8, 7, 8.5],
    ],
  },
  NARROW = 0.7;
/** A shut eye with its lashes, sewn in thread. */
function sewnEye(ctx: Ctx, eye: Eye & { wide: number }, color: string) {
  const k = EYE.w / 20,
    across = k * (0.25 + 0.75 * eye.wide) * eye.out,
    on = (x: number, y: number): Pt => ({
      x: eye.at.x + x * across,
      y: eye.at.y + y * k,
    }),
    sewn = eye.wide < NARROW ? TURNED_AWAY : FACING_US;
  stroke(ctx, [on(-17, -5), on(0, sewn.deep), on(18, -6)], sewn.thread, color);
  // The first lash is the outermost: gone where the open eye has none there.
  for (const [x, y, dx, dy] of sewn.lashes.slice(eye.lashes?.length ? 0 : 1))
    stroke(
      ctx,
      [on(x, y), on(x + dx * 0.55, y + dy * 0.5), on(x + dx, y + dy)],
      sewn.lash,
      color,
      0.3,
    );
}
/** The rounds that make up the moon as a view shows it. */
const roundsOf = (view: number) =>
  SPINE.flatMap(({ x, y, z, r }) =>
    [1, -1].map((side) => {
      const p = MOON_VIEWS[view].at(vec(x * side, y, z));
      return { x: p.x, y: p.y, r };
    }),
  );
/** Its outline: nothing of its face hangs over it. */
const edgeOf = (view: number): Path2D => {
  const edge = new Path2D();
  for (const { x, y, r } of roundsOf(view)) {
    edge.moveTo(x + r, y);
    edge.arc(x, y, r, 0, Math.PI * 2);
  }
  return edge;
};
/** Whether a view's moon is under all of a spot this wide. */
export const isOnMoon = (view: number, at: Pt, wide = 0) =>
  roundsOf(view).some(
    ({ x, y, r }) => Math.hypot(at.x - x, at.y - y) + wide / 2 <= r,
  );
/** Turned, its brows keep under the edge of the hollow. */
const LOWER = [0, 5, 6];
/** How thick a brow is: finer where the turn leaves it short. */
export const BROW_WIDE = [7, 7, 4.8];
/** Where a brow runs, from the nose out. */
export function browLine(
  view: number,
  side: Side,
  { down, up }: NonNullable<EyeSet["brow"]>,
): [Pt, Pt, Pt] {
  const at = (out: number, over: number) => {
    const p = onCheek(view, out * side, EYE.y + over - LOWER[view]);
    return { x: p.x, y: p.y };
  };
  return [
    at(view === 2 ? 22 : 18, 25 + up - down),
    at(44, 31 + up - down * 0.3),
    at(69, 24 + up + down * 0.4),
  ];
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
  for (const eye of eyesIn(view)) {
    const look = set.eyes[eye.side === 1 ? 1 : 0];
    if (look === "asleep") sewnEye(ctx, eye, m.line);
    else if (look === "dizzy") {
      dot(ctx, eye.at.x, eye.at.y, eye.w * 0.86, eye.h * 0.84, colors.dark);
      dizzyEye(ctx, { ...eye, w: eye.w * 0.8, h: eye.h * 0.8 }, colors);
    } else if (look === "hurt") squeezedEye(ctx, eye, m.line, 5);
    else {
      const lashes = eye.lashes?.slice(0, set.lashes);
      openEye(ctx, { ...eye, lashes }, look, colors);
    }
    if (set.brow)
      stroke(
        ctx,
        browLine(view, eye.side, set.brow),
        BROW_WIDE[view],
        m.brow,
        0.4,
      );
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
