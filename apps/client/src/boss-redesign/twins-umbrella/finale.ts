// Once both are beaten they fold up, are buttoned shut, and Fizz hops over to
// lean on Crackle, who has to put up with it. Looks only: the raid is won.
import type { TwinCue, TwinPose } from "../../boss-vector-twins";
import { lerp, smooth } from "../kit/color";
import type { Pt } from "../kit/view";
import { standOn, type Umbrella } from "./stance";

/** Seconds after the second one fell: she sets off, she is there, they lean. */
export const FINALE = { leaves: 0.5, comes: 1.15, leans: 1.5 };
/** How far from his crook hers comes down (battle px), and how each leans. */
const BESIDE = 84,
  LEANS = 0.17;
/** How high she hops on her way (rig units). */
const HOP = 30;

type Beaten = Pick<TwinCue, "dead" | "deadAge" | "partner" | "reduced">;
const plays = (c: Beaten) => c.dead && !!c.partner;
const gone = (c: Beaten) =>
  c.reduced ? 1 : smooth(FINALE.leaves, FINALE.comes, c.deadAge);
const leaning = (c: Beaten) =>
  c.reduced ? 1 : smooth(FINALE.comes - 0.1, FINALE.leans, c.deadAge);
/** Which side of a twin the other is on. */
const sideOf = (c: Beaten) => (c.partner!.x < 0 ? -1 : 1);

/** Where its floor is: his own for Crackle, beside him for Fizz. */
export function standsAt(c: Beaten & Pick<TwinCue, "twin"> & Pt) {
  if (!plays(c) || c.twin === 1) return { x: c.x, y: c.y, shade: 1 };
  const k = gone(c),
    to = { x: c.partner!.x - sideOf(c) * BESIDE, y: c.partner!.y };
  return { x: c.x + to.x * k, y: c.y + to.y * k, shade: 1 };
}
const within = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
/** Both of them, from the pose they fell in. */
export function leanTogether(q: TwinPose, u: Umbrella, c: TwinCue) {
  if (!plays(c)) return;
  const k = gone(c);
  u.sorry = true;
  q.mouth = c.twin ? "flat" : "pout";
  // They face us for it, whichever way they fell, in their own colors.
  q.yaw = lerp(
    q.yaw,
    -within(c.yaw ?? 0),
    c.reduced ? 1 : smooth(0, 0.8, c.deadAge),
  );
  q.gray = lerp(q.gray, 0, leaning(c));
  q.roll = lerp(q.roll, sideOf(c) * LEANS, leaning(c));
  q.dx = 0;
  q.dy = c.twin ? 0 : HOP * Math.sin(k * Math.PI);
  q.squash = 1;
  standOn(q, c.twin);
}
