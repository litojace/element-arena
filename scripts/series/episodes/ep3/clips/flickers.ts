/** A small flame: it leans and stands up again, never to a beat, and its light
 *  and every shadow it throws go with it. Never a blink. */
import type { Lit } from "../../ep2/kitchen/surfaces";
import { bump } from "../../../engine/time";

/** When it leans, about every 1.1 s, and how far; and for how long. */
const LEANS = [
    { at: -0.75, far: 0.7 },
    { at: 0.3, far: 1 },
    { at: 1.52, far: 0.75 },
    { at: 2.5, far: 1 },
    { at: 3.74, far: 0.6 },
    { at: 4.78, far: 0.95 },
    { at: 5.95, far: 0.8 },
  ] as const,
  LASTS = 0.95;
/** From 0, upright, to 1, as low as it gets. */
export const flameLow = (t: number) =>
  LEANS.reduce((sum, { at, far }) => sum + far * bump(t, at, at + LASTS), 0);

/** So much of its light is gone when it is low. */
const DIMMER = 0.16;
export const flickers = (t: number) =>
  1.04 -
  DIMMER * flameLow(t) +
  0.025 * Math.sin(t * 7.3) +
  0.015 * Math.sin(t * 11.9 + 1);
/** Lights that come from it, `strong` of what they are in the still. */
export const byFlame = (
  lights: readonly Lit[] = [],
  t: number,
  strong = 1,
): Lit[] =>
  lights.map((it) => ({ ...it, power: it.power * strong * flickers(t) }));
/** Where the middle of that flame is, in units off its place. */
export const flameLeans = (t: number) => ({
  right: 0.05 * Math.sin(t * 2.3 + 0.4) + 0.02 * Math.sin(t * 7.9),
  up: -0.05 * flameLow(t) + 0.01 * Math.sin(t * 5.3 + 1),
});
