import { mixColour } from "../animation/colour-cycle";
import type { Fx } from "../fx-engine";
import type { G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";

export { landingOf } from "./landing";

/**
 * Solid things for the ultimates redrawn as scenes (docs/signature-effects.md,
 * "Real things"): a wall, the shade it casts, an area's edge. Tools only: no
 * ultimate is one of these on its own. Light falls from the upper left.
 */
export type Pt = { x: number; y: number };
/**
 * How flat a round *thing* lying on the floor is drawn: a hole, a puddle, a
 * flower, a footprint. Never an area that hits or a distance on the court:
 * the server's are true circles, so somebody above or below would be hit
 * outside a flattened one (docs/signature-effects.md, "True circles").
 */
export const SQ = 0.82;
/** A point `r` out at angle `a` from (x, y): a true circle, as hits are. */
export const onRing = (x: number, y: number, r: number, a: number): Pt => ({
  x: x + Math.cos(a) * r,
  y: y + Math.sin(a) * r,
});
/** A point on the rim of a round thing lying flat, `r` across half of it. */
export const onDisc = (x: number, y: number, r: number, a: number): Pt => ({
  x: x + Math.cos(a) * r,
  y: y + Math.sin(a) * r * SQ,
});
const SHADE = 0x17132b;

export interface WallTones {
  ink: number;
  /** The side that shows, in light and in shade. */
  lit: number;
  shade: number;
  /** Its top, under the sky. */
  top: number;
}
/** One material's tones from its colour: pale on top, deep in the shade. */
export const wallTones = (color: number, ink: number): WallTones => ({
  ink,
  lit: mixColour(color, ink, 0.22),
  shade: mixColour(color, ink, 0.58),
  top: mixColour(color, 0xffffff, 0.58),
});

const lift = (p: Pt, h: number): Pt => ({ x: p.x, y: p.y - h });

/** A piece of wall to stand, feet on the floor. */
export interface WallPiece {
  /** The foot of the side that shows, and of the side turned away. */
  near: [Pt, Pt];
  far: [Pt, Pt];
  /** How high it stands at its first point, and at its second. */
  h: readonly [number, number];
  /** Where the wall stops: this piece's first or second point, or both. */
  stops?: [boolean, boolean];
  /** Which half of its courses the joints fall in: turn and turn about. */
  odd?: boolean;
}
/** The ground line a piece stands on: what it is sorted by. */
export const footOf = (p: WallPiece) => (p.near[0].y + p.near[1].y) / 2;

/** A piece of wall: its face in two courses of blocks, its top, its edges. */
export function wallPiece(g: G, p: WallPiece, tones: WallTones, alpha = 1) {
  if (Math.max(...p.h) <= 0.5 || alpha <= 0) return;
  const flip = p.near[0].x > p.near[1].x,
    [ha, hb] = flip ? [p.h[1], p.h[0]] : p.h,
    [a, b] = flip ? [p.near[1], p.near[0]] : p.near,
    [c, d] = flip ? [p.far[1], p.far[0]] : p.far,
    [stopA, stopB] = flip
      ? [p.stops?.[1], p.stops?.[0]]
      : [p.stops?.[0], p.stops?.[1]],
    // A face turned to the left catches the light, one to the right is in
    // shade: its foot runs down to the right when it faces left.
    slope = (b.y - a.y) / Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)),
    face = mixColour(tones.shade, tones.lit, 0.5 + 0.5 * slope),
    line = (from: Pt, to: Pt, z0: number, z1: number) =>
      g.lineBetween(from.x, from.y - z0, to.x, to.y - z1);
  g.fillStyle(face, alpha).fillPoints([a, b, lift(b, hb), lift(a, ha)], true);
  // Where the wall stops with that end toward the camera: its end face, in
  // shade, whole in its ink.
  for (const [end, on, back, h] of [
    stopA ? ([a, b, c, ha] as const) : undefined,
    stopB ? ([b, a, d, hb] as const) : undefined,
  ].flatMap((e) => (e ? [e] : [])))
    if (end.y - on.y > 0.5)
      g.fillStyle(mixColour(tones.shade, tones.ink, 0.25), alpha)
        .fillPoints([end, back, lift(back, h), lift(end, h)], true)
        .lineStyle(1.8, tones.ink, alpha)
        .lineBetween(end.x, end.y, back.x, back.y)
        .lineBetween(back.x, back.y, back.x, back.y - h);
  // Darker where it meets the floor.
  g.fillStyle(tones.ink, 0.2 * alpha).fillPoints(
    [a, b, lift(b, hb * 0.4), lift(a, ha * 0.4)],
    true,
  );
  // The blocks: one course line, and a joint in one course or the other.
  g.lineStyle(1.2, tones.ink, 0.34 * alpha);
  line(a, b, ha * 0.5, hb * 0.5);
  line(b, b, p.odd ? 0 : hb * 0.5, p.odd ? hb * 0.5 : hb);
  g.fillStyle(tones.top, alpha).fillPoints(
    [lift(a, ha), lift(b, hb), lift(d, hb), lift(c, ha)],
    true,
  );
  g.lineStyle(1.8, tones.ink, alpha);
  line(a, b, 0, 0);
  line(c, d, ha, hb);
  if (stopA) line(a, a, 0, ha);
  if (stopB) line(b, b, 0, hb);
  if (stopA) line(a, c, ha, ha);
  if (stopB) line(b, d, hb, hb);
  g.lineStyle(1, tones.ink, 0.55 * alpha);
  line(a, b, ha, hb);
}

/** Where a thing's foot meets the floor: a tight dark shadow round it. */
export function footShade(
  fx: Fx,
  x: number,
  y: number,
  w: number,
  alpha: number,
  /** Of what it lies on, when that is not the floor (fx.shadeLayer). */
  layer: G = fx.floorSolid,
) {
  if (alpha <= 0 || w <= 0) return;
  for (const [k, share] of [
    [1.35, 0.16],
    [1.08, 0.26],
  ])
    layer
      .fillStyle(SHADE, share * alpha)
      .fillEllipse(x + w * 0.06, y + 1, w * k, w * 0.42 * k, w > 60 ? 40 : 18);
}

/** A whole ring on the floor, a true circle at any size (an area's edge). */
export function floorRing(
  g: G,
  at: Pt,
  r: number,
  width: number,
  color: number,
  alpha: number,
) {
  if (alpha <= 0.01 || r <= 2) return;
  g.lineStyle(width, color, alpha).strokeEllipse(
    at.x,
    at.y,
    r * 2,
    r * 2,
    r > 60 ? 64 : 32,
  );
}

/** A band from angle `a0` to `a1`, its points placed by `onRing` or `onDisc`. */
const arcAlong =
  (point: typeof onRing) =>
  (
    g: G,
    x: number,
    y: number,
    r: number,
    a0: number,
    a1: number,
    width: number,
    color: number,
    alpha: number,
    /** How far apart its points are: closer for a small arc seen near. */
    every = 16,
  ) => {
    if (alpha <= 0 || a1 - a0 < 0.01) return;
    const n = Math.max(2, Math.ceil(((a1 - a0) * r) / every));
    g.lineStyle(width, color, alpha).strokePoints(
      Array.from({ length: n + 1 }, (_, i) =>
        point(x, y, r, a0 + ((a1 - a0) * i) / n),
      ),
    );
  };
/** A band on the floor from angle `a0` to `a1`, for shades and grooves. */
export const floorArc = arcAlong(onRing);
/** The same round a thing lying flat: a ripple, a flower's rim. */
export const discArc = arcAlong(onDisc);

/**
 * A broad see-through band on the floor from one angle to the other, whole: a
 * line that wide shows a seam at each of its bends.
 */
export function floorBand(
  g: G,
  at: Pt,
  r: number,
  [a0, a1]: readonly [number, number],
  width: number,
  color: number,
  alpha: number,
) {
  if (alpha <= 0 || a1 - a0 < 0.01) return;
  const n = Math.max(2, Math.ceil(((a1 - a0) * r) / 16)),
    side = (d: number) =>
      Array.from({ length: n + 1 }, (_, i) =>
        onRing(at.x, at.y, d, a0 + ((a1 - a0) * i) / n),
      );
  g.fillStyle(color, alpha).fillPoints(
    [...side(r + width / 2), ...side(r - width / 2).reverse()],
    true,
  );
}

/** How wide a leaf is at its foot, against its middle, unless told. */
const STEM = 0.7;
/**
 * Where a leaf turns after its foot: how far along it, and how wide there. The
 * first lies straight between the foot and the next one if that is `STEM` wide.
 */
const LEAF_TURNS = [
  [0.18, 0.82],
  [0.45, 1],
  [0.8, 0.6],
  [1, 0],
] as const;
/** Written over by each leaf: hundreds are drawn a frame. */
const blade = new BandShape();

/** A leaf, a feather: broad in the middle, from its foot to its tip. */
export function leaf(
  g: G,
  base: Pt,
  tip: Pt,
  half: number,
  color: number,
  alpha: number,
  /** Its width where it grows from, against `half`: 0 is a point. */
  stem = STEM,
) {
  const dx = tip.x - base.x,
    dy = tip.y - base.y,
    long = Math.max(1, Math.hypot(dx, dy)),
    across = (along: number, wide: number) => {
      const x = base.x + dx * along,
        y = base.y + dy * along,
        sx = (dy / long) * wide * half,
        sy = (dx / long) * wide * half;
      blade.add(x + sx, y - sy, x - sx, y + sy);
    };
  blade.begin();
  across(0, stem);
  for (let i = stem === STEM ? 1 : 0; i < LEAF_TURNS.length; i++) {
    const [along, wide] = LEAF_TURNS[i];
    across(along, wide);
  }
  blade.fill(g.fillStyle(color, alpha));
}
