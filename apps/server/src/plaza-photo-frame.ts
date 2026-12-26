import { plazaSpotAt } from "../../../packages/shared/src/plaza.js";
import { PLAZA_PHOTO_SHOT } from "../../../packages/shared/src/plaza-photo.js";

/**
 * Who is having a photo taken, and what it shows: while a player stands on
 * the Photo Spot, no townsperson walks up to them there or stops in the
 * picture (owner, 25 Dec: "nó cứ nhảy vô chụp chung"). Players may join.
 */
export interface Point {
  x: number;
  y: number;
}
/** Where feet put any part of a townsperson in one photo. */
export interface PhotoFrame {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
/** How far a townsperson is drawn from their feet: to each side (the sprite,
 * 84 px wide), and up (the sprite, the name and an emote's bubble). */
const FIGURE = { side: 45, up: 125 } as const;

/** The photos the players standing on the Photo Spot would take now. */
export function photoFrames(players: readonly Point[]): PhotoFrame[] {
  const { w, h, zoom, up } = PLAZA_PHOTO_SHOT,
    halfW = w / 2 / zoom,
    halfH = h / 2 / zoom;
  return players
    .filter((p) => plazaSpotAt(p.x, p.y)?.id === "photo")
    .map(({ x, y }) => ({
      x0: x - halfW - FIGURE.side,
      x1: x + halfW + FIGURE.side,
      y0: y - up - halfH,
      y1: y - up + halfH + FIGURE.up,
    }));
}
/** Someone standing here shows in one of the photos. */
export const inPhoto = (p: Point, frames: readonly PhotoFrame[]) =>
  frames.some((f) => p.x > f.x0 && p.x < f.x1 && p.y > f.y0 && p.y < f.y1);

/** The straight walk from `a` to `b` passes through the frame. */
function crosses(a: Point, b: Point, f: PhotoFrame) {
  let from = 0,
    to = 1;
  for (const [at, by, lo, hi] of [
    [a.x, b.x - a.x, f.x0, f.x1],
    [a.y, b.y - a.y, f.y0, f.y1],
  ]) {
    if (by === 0) {
      if (at <= lo || at >= hi) return false;
      continue;
    }
    const t0 = (lo - at) / by,
      t1 = (hi - at) / by;
    from = Math.max(from, Math.min(t0, t1));
    to = Math.min(to, Math.max(t0, t1));
  }
  return from < to;
}
/** A walk that keeps out of the photos: it doesn't end in one, nor pass
 * through one unless it starts there (walking off). */
export const walkClearOfPhotos = (
  a: Point,
  b: Point,
  frames: readonly PhotoFrame[],
) =>
  !inPhoto(b, frames) &&
  (inPhoto(a, frames) || !frames.some((f) => crosses(a, b, f)));
