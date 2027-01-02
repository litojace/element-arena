// Its features, each laid on the moon's own skin as a view turns it: eyes sewn
// shut with thread, or open and wet; brows, blush and mouth.
import { dot, line, type Ctx } from "../kit/brush";
import { dizzyEye, openEye, type Eye, type EyeColors } from "../kit/eye";
import { drawMouth, type MouthColors, type MouthShape } from "../kit/mouth";
import { vec, type Pt } from "../kit/view";
import { blush, stroke } from "../sculpt/marks";
import { onFace } from "../sculpt/on-face";
import { crescent } from "./crescent";
import { MOON_VIEWS, SPINE } from "./measures";
import type { EyeSet } from "./moods";
import type { Stuff } from "./palette";

/** A place on its face, where the camera sees it once the moon has turned: its
 *  body curves away from us and we look down on it, so what is further round
 *  lies higher. All of it is the model's (scripts/boss-redesign/face-blender):
 *  nothing is moved by eye. */
export const onMoon = onFace({
  skin: crescent,
  views: MOON_VIEWS,
  front: 90,
  edge: 4,
});
const EYE = { x: 43, y: 100, w: 30, h: 27.5 },
  CHEEK = { x: 77, y: 79 },
  MOUTH = { y: 66, half: 23 },
  /** A feature nearer its edge than this is round the corner. */
  SEEN = 0.16;
type Side = 1 | -1;

/** An eye leans with the line of his body by this much of what the model has:
 *  all of it would squash its round into a slant. */
const LEANS = 0.5;
interface MoonEye extends Eye {
  side: Side;
  /** How much of its front width is left, and how it leans with the body. */
  wide: number;
  lean: number;
}
/** The eyes a view shows, the far one first: turned, the moon is so flat that
 *  both of them stay in sight (scripts/boss-redesign/face-blender). */
export function eyesIn(view: number): MoonEye[] {
  return ([1, -1] as const)
    .map((side) => ({ side, on: onMoon(view, EYE.x * side, EYE.y) }))
    .filter(({ on }) => on.facing > SEEN)
    .map(({ side, on }) => {
      // The far one runs out over the curve: its two corners say how far.
      const reach = EYE.w * (view ? on.wide : 1),
        [left, right] =
          view && side === 1
            ? [-1, 1].map((end) => onMoon(view, EYE.x + EYE.w * end, EYE.y).x)
            : [on.x - reach, on.x + reach];
      return {
        side,
        wide: on.wide,
        lean: view ? on.tilt * LEANS : 0,
        at: { x: (left + right) / 2, y: on.y },
        w: (right - left) / 2,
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
      };
    });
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
    deep: 9.5,
    thread: 3.6,
    lash: 2.3,
    lashes: [
      [14.5, -3.2, 11.5, 3.4],
      [8, 0.4, 7, 8.5],
    ],
  },
  /** Its outer end on his outline: one lash, straight down, clear of it. */
  ON_THE_EDGE: Stitches["lashes"] = [[1, 2, 1.5, 8.5]],
  NARROW = 0.7;
/** Shut by thread, or squeezed tight when he is hurt. */
type Shut = "asleep" | "hurt";
/** How large a shut eye is sewn, across and down, of the stitches' own units. */
const sewnSize = ({ wide, out }: MoonEye) => ({
  across: (EYE.w / 20) * (0.25 + 0.75 * wide) * out,
  down: EYE.w / 20,
});
/** The pointed corner by the nose, from the eye's middle, before it is leveled. */
function innerCorner(eye: MoonEye, shut: Shut): Pt {
  if (shut === "hurt") return { x: -eye.out * eye.w * 0.6, y: 0 };
  const { across, down } = sewnSize(eye);
  return { x: -17 * across, y: -5 * down };
}
export interface ShutEye extends MoonEye {
  /** Its corner by the nose, from its middle, in its own leaning frame. */
  inner: Pt;
  /** That corner as the camera sees it. */
  tip: Pt;
}
/** How each view levels the two lids: how much more than an open eye a lid
 *  leans with the body, and how far up or down it may move for it. */
const LIDS: Record<number, { leans: number; moves: number }> = {
  1: { leans: 2, moves: 0 },
  2: { leans: 1, moves: 6 },
};
/**
 * The same eyes shut. A lid is one line, so it leans further with the body than
 * an open eye's round does, and its corner by the nose is level with the other
 * lid's, though the far eye as a whole lies higher. What the lean leaves, the
 * lid moves, and past that its corner bends.
 */
export function shutEyesIn(view: number, shut: Shut): ShutEye[] {
  const { leans, moves } = LIDS[view] ?? { leans: 1, moves: 0 },
    eyes = eyesIn(view).map((eye) => {
      const lean = eye.lean * leans,
        inner = innerCorner(eye, shut),
        [c, s] = [Math.cos(lean), Math.sin(lean)],
        y = eye.at.y + inner.x * s + inner.y * c;
      return { eye: { ...eye, lean }, inner, c, s, y };
    }),
    level = eyes.reduce((sum, { y }) => sum + y, 0) / eyes.length;
  return eyes.map(({ eye, inner: { x, y: own }, c, s, y }) => {
    const off = level - y,
      moved = Math.max(-moves, Math.min(moves, off)),
      at = { x: eye.at.x, y: eye.at.y + moved },
      inner = { x, y: own + (off - moved) / c };
    return {
      ...eye,
      at,
      inner,
      tip: { x: at.x + inner.x * c - inner.y * s, y: level },
    };
  });
}
/** An eye squeezed shut: two lines from its corner by the nose. */
function squeezedEye(ctx: Ctx, { at, w, h, out, inner }: ShutEye, ink: string) {
  const arrow = new Path2D(),
    outer = at.x + out * w * 0.8;
  arrow.moveTo(outer, at.y - h * 0.55);
  arrow.lineTo(at.x + inner.x, at.y + inner.y);
  arrow.lineTo(outer, at.y + h * 0.5);
  line(ctx, arrow, ink, 5);
}
/** A shut eye with its lashes, sewn in thread. */
function sewnEye(ctx: Ctx, eye: ShutEye, color: string) {
  const { across, down } = sewnSize(eye),
    on = (x: number, y: number): Pt => ({
      x: eye.at.x + x * across,
      y: eye.at.y + y * down,
    }),
    corner = { x: eye.at.x + eye.inner.x, y: eye.at.y + eye.inner.y },
    sewn = eye.wide < NARROW ? TURNED_AWAY : FACING_US;
  stroke(ctx, [corner, on(0, sewn.deep), on(18, -6)], sewn.thread, color);
  const lashes = eye.lashes?.length ? sewn.lashes : ON_THE_EDGE;
  for (const [x, y, dx, dy] of lashes)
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
/** How thick a brow is: finer where the turn leaves it short. */
export const BROW_WIDE = [7, 7, 4.8];
/** Where a brow runs, from the nose out. It sits over its eye as in front, and
 *  turns and leans with it: the skin up there curls back into the hollow, and
 *  would take the brow along. */
export function browLine(
  view: number,
  side: Side,
  { down, up }: NonNullable<EyeSet["brow"]>,
): [Pt, Pt, Pt] {
  const eyeOf = (v: number) => eyesIn(v).find((eye) => eye.side === side)!,
    ahead = eyeOf(0).at,
    { at, w, lean } = eyeOf(view),
    narrowed = w / EYE.w,
    over = (out: number, high: number): Pt => {
      const p = onMoon(0, out * side, EYE.y + high),
        x = (p.x - ahead.x) * narrowed,
        y = p.y - ahead.y;
      return {
        x: at.x + x * Math.cos(lean) - y * Math.sin(lean),
        y: at.y + x * Math.sin(lean) + y * Math.cos(lean),
      };
    };
  const runs: [Pt, Pt, Pt] = [
    over(18, 25 + up - down),
    over(44, 31 + up - down * 0.3),
    over(69, 24 + up + down * 0.4),
  ];
  return view ? keptOnMoon(view, runs) : runs;
}
/** A raised brow, lowered until the edge of the hollow cuts none of it. */
function keptOnMoon(view: number, brow: [Pt, Pt, Pt]): [Pt, Pt, Pt] {
  for (let drop = 0; drop < 12; drop += 0.5) {
    const lower = brow.map(({ x, y }) => ({ x, y: y + drop })) as [Pt, Pt, Pt],
      [from, over, to] = lower,
      whole = Array.from({ length: 11 }, (_, i) => i / 10).every((u) => {
        const along = (axis: "x" | "y") =>
          (1 - u) ** 2 * from[axis] +
          2 * u * (1 - u) * over[axis] +
          u ** 2 * to[axis];
        return isOnMoon(
          view,
          { x: along("x"), y: along("y") },
          BROW_WIDE[view] * Math.min(1, u / 0.4, (1 - u) / 0.6),
        );
      });
    if (whole) return lower;
  }
  return brow;
}
export function paintEyes(ctx: Ctx, view: number, set: EyeSet, m: Stuff) {
  const colors: EyeColors = set.blaze ? { ...m.eyes, iris: m.blaze } : m.eyes;
  ctx.save();
  ctx.clip(edgeOf(view));
  for (const side of [1, -1] as const) {
    const cheek = onMoon(view, CHEEK.x * side, CHEEK.y);
    if (cheek.facing > SEEN)
      blush(ctx, cheek, 15 * cheek.wide, 10, m.blush, 0.6);
  }
  for (const open of eyesIn(view)) {
    const look = set.eyes[open.side === 1 ? 1 : 0],
      shut =
        look === "asleep" || look === "hurt"
          ? shutEyesIn(view, look).find(({ side }) => side === open.side)
          : undefined,
      eye = shut ?? open;
    ctx.save();
    ctx.translate(eye.at.x, eye.at.y);
    ctx.rotate(eye.lean);
    ctx.translate(-eye.at.x, -eye.at.y);
    if (shut) (look === "hurt" ? squeezedEye : sewnEye)(ctx, shut, m.line);
    else if (look === "dizzy") {
      dot(ctx, eye.at.x, eye.at.y, eye.w * 0.86, eye.h * 0.84, colors.dark);
      dizzyEye(ctx, { ...eye, w: eye.w * 0.8, h: eye.h * 0.8 }, colors);
    } else if (typeof look === "object") {
      const lashes = eye.lashes?.slice(0, set.lashes);
      openEye(ctx, { ...eye, lashes }, look, colors);
    }
    ctx.restore();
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
    (u, up) => onMoon(view, u * MOUTH.half, MOUTH.y + up),
    shape,
    colors,
  );
}
/** Where its breath comes out. */
export const lipsAt = (view: number): Pt => onMoon(view, 0, 63);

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
