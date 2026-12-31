import { group, line, path, type Pt } from "../kit";
import type { Fur, Kit } from "./soft";

/**
 * The closed paw is one soft round mitt over a haft that stands upright at
 * (0, 0), its fingertips on the left, with no toes of its own and no thumb (the
 * owner, 26 Dec 2026). Two short creases say where the fingers end. The
 * costumes' hands (skins/tailored/closed-paw.ts) and a champion's own are both
 * this one.
 */
export const MITT =
  "M1 -7.2C-5 -7.2 -8 -4 -8 0C-8 4.4 -5 7.6 1 7.6C7 7.6 9.6 4.4 9.6 0C9.6 -4.4 7 -7.2 1 -7.2Z";
/** Its two creases, seen only where the fingertips are. */
export const CREASES = "M-6.8 -2.2H-3.2M-6.8 2.6H-3.2";
/** How wide it is drawn across, before it is sized. */
export const DRAWN_WIDE = 16;
/** The hand under it, half as wide: it shows no second edge past the mitt. */
export const UNDER_MITT = 6.6;

export interface Mitt {
  fur: Pick<Fur, "lit" | "mid" | "deep" | "ink">;
  /** The middle of the grip, and the haft's lean from upright (degrees). */
  at: Pt;
  lean: number;
  size: number;
}
/** On which side of the haft the knuckles are: 1 the viewer's right. */
export type Knuckles = 1 | -1;
const n = (v: number) => +v.toFixed(1);
/** From a haft that stands upright at (0, 0), its knuckles on the right. */
const placed = ({ at, lean, size }: Mitt, knuckles: Knuckles) =>
  `translate(${at.join(" ")}) rotate(${lean}) scale(${knuckles * size} ${size})`;

/** The middle of the hand, on the knuckles' side of the haft, and its half. */
export const middle = (
  { at: [x, y], lean, size }: Mitt,
  knuckles: Knuckles,
) => {
  const out = knuckles * 0.8 * size,
    a = (lean * Math.PI) / 180;
  return {
    cx: x + out * Math.cos(a),
    cy: y + out * Math.sin(a),
    r: UNDER_MITT * size,
  };
};
type Stops = Parameters<Kit["linear"]>[2];
/**
 * The light across the whole hand, from the picture's upper left, in the fist's
 * own frame: however it is turned, the mitt is lit as the hand is.
 */
const lightOnFist = (k: Kit, name: string, paw: Mitt, knuckles: Knuckles) => {
  const { cx, cy, r } = middle(paw, knuckles),
    a = (-paw.lean * Math.PI) / 180;
  const local = (px: number, py: number) => {
    const dx = (px - paw.at[0]) / paw.size,
      dy = (py - paw.at[1]) / paw.size;
    return [
      n(knuckles * (dx * Math.cos(a) - dy * Math.sin(a))),
      n(dx * Math.sin(a) + dy * Math.cos(a)),
    ] as const;
  };
  return k.linear(
    name,
    [...local(cx - r, cy - r), ...local(cx + r, cy + r)],
    coatOf(paw),
  );
};
export const coatOf = ({ fur }: Pick<Mitt, "fur">): Stops => [
  [0, fur.lit],
  [0.6, fur.mid],
  [1, fur.deep],
];

/** The mitt; `claws` come out from under it. */
export const closedMitt = (k: Kit, paw: Mitt, knuckles: Knuckles, claws = "") =>
  group(
    claws +
      path(MITT, lightOnFist(k, "mitt", paw, knuckles), ' stroke-width="2.1"'),
    placed(paw, knuckles),
  );
/** Its creases, drawn after all that lies over the mitt. */
export const mittCreases = (paw: Mitt, knuckles: Knuckles) =>
  group(line(CREASES, paw.fur.ink, 1.7, 0.55), placed(paw, knuckles));
