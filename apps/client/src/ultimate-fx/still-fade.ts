import { smoothstep } from "../animation/fade-curves";

/*
 * Reduce motion: an ultimate's picture stands still where it would have grown,
 * flown or climbed. It comes and gives way in a short fade, never in one frame.
 */

/** Seconds a still picture takes to come. */
const COMES = 0.12;

/** How strongly it shows `t` seconds after it began: a little at once. */
export const comesIn = (t: number) => smoothstep(-COMES / 6, COMES, t);

/**
 * How strongly what it takes the place of still shows. That stays until most
 * of the new one is there, so there is never a moment with neither.
 */
export const givesWay = (t: number) =>
  1 - smoothstep(COMES / 2, COMES * 1.5, t);
