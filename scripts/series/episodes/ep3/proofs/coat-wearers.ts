/** Who can be asked for in a raincoat, and doing what: what the scripts that
 *  open coat-page.ts check their words against, outside the page. */
export const WEARERS = ["pyranda", "voltkit", "mossloth"] as const;
export type Wearer = (typeof WEARERS)[number];
export const isWearer = (it?: string): it is Wearer =>
  WEARERS.some((who) => who === it);
export const MOVE_NAMES = [
  "sits",
  "crawls",
  "runs",
  "sits-to-us",
  "behind",
] as const;
export type Move = (typeof MOVE_NAMES)[number];
export const isMove = (it?: string): it is Move =>
  MOVE_NAMES.some((move) => move === it);
