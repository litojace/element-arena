import type { BodyView } from "../../../pets/pet-bodies";
import { f } from "../../kit";
import { onShell, SHELL, SHELL_SEEN } from "../../shellkin-place";
import { put } from "../around";
import type { SkinLook } from "../look";

/** The shell as a view shows it: its middle, half its width, its top. */
export const domeOf = (view: BodyView) => SHELL[SHELL_SEEN[view]];
/**
 * Something drawn about (0, 0), at a point of the drawn shell (x 50 its
 * middle, y 28 its top, 74 its rim), as big as this view's shell is.
 */
export const onDome = (
  view: BodyView,
  svg: string,
  x: number,
  y: number,
  { size = 1, turn = 0 } = {},
) => {
  const [px, py] = onShell(view, x, y);
  return put(svg, px, py, { sx: size, turn });
};
/** A point of the drawn rim's middle line, `t` from -1 (left) to 1. */
export const onRim = (view: BodyView, t: number) => {
  const { x, half } = domeOf(view);
  return { x: f(x + t * half * 1.02), y: f(78.6 - 6 * t * t) };
};
/** Its head's middle on the crown, and its size there, in each view that shows it. */
export const CROWN: Partial<
  Record<BodyView, { x: number; y: number; k: number }>
> = {
  front: { x: 50, y: 52.6, k: 1 },
  front3q: { x: 36, y: 53.4, k: 0.97 },
  side: { x: 21, y: 45, k: 0.84 },
};
/**
 * Its head's crown from behind, past the shell that hides it: as far under
 * the dome's top as from the side. A hat that stands higher shows over it.
 */
const CROWN_BEHIND: Partial<typeof CROWN> = {
  back3q: { x: 44, y: domeOf("back3q").top + 3.6, k: 0.84 },
  back: { x: 50, y: domeOf("back").top + 3.6, k: 0.84 },
};
/** A hat at (0, 0) as seen past the shell; nothing in the other views. */
export const pastShell = (view: BodyView, hat: string, turn = 0) => {
  const at = CROWN_BEHIND[view];
  return at ? { body: put(hat, at.x, at.y, { sx: at.k, turn }) } : {};
};
/** Where a hat on its crown sits (`SkinLook.hatAt`). */
export const HAT_AT: SkinLook["hatAt"] = Object.fromEntries(
  Object.entries(CROWN).map(([view, { x, y }]) => [view, [x, y]]),
);
