import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { seated, type Seen } from "../shellkin-place";
import type { WornDraw } from "./worn";

/**
 * What Shellkin wears. What sits on its head is drawn on the head as
 * shellkin.ts draws it, then put in its place with it (`seated`); a hat about
 * the middle of its brow, 16 to each side. From behind its shell hides its
 * head and neck: only a tall hat stands out past it.
 */
export const SEEN: Partial<Record<BodyView, Seen>> = {
  front: "front",
  front3q: "turned",
  side: "side",
};

/** The middle of its brow, the hat's size there, and its tilt. */
const BROW: Record<Seen, { x: number; y: number; k: number; turn: number }> = {
  front: { x: 50, y: 53.2, k: 1, turn: 0 },
  turned: { x: 36, y: 53.8, k: 1, turn: 0 },
  side: { x: 21.4, y: 45, k: 0.9, turn: 5 },
};
/** How far what is pinned on a hat's front has moved round, of its half width. */
export const FACE: Record<Seen, number> = {
  front: 0,
  turned: -0.42,
  side: -0.82,
};
export const onBrow = (seen: Seen, svg: string) => {
  const { x, y, k, turn } = BROW[seen];
  return seated(
    seen,
    `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${svg}</g>`,
  );
};
export const hat =
  (draw: (p: BodyPaint, seen: Seen) => string): WornDraw =>
  (p, view) => {
    const seen = SEEN[view];
    return seen ? { front: onBrow(seen, draw(p, seen)) } : {};
  };
