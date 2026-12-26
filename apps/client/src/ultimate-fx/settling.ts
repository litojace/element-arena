import { smoothstep } from "../animation/fade-curves";

/*
 * What is solid leaves by settling, then fading, never by shrinking: drawn
 * smaller and smaller, a ring of boulders or of snowdrifts ends as specks. It
 * settles solid, or what lies under and behind it would show through, and is
 * low by the time it fades.
 */

/** The share of its height it settles to. */
const SETTLED = 0.4;
/** With this much of its time left it has settled, and begins to fade. */
const FADES = 0.35;

/**
 * Something solid with `left` 1 to 0 of its time to go: the share of its
 * height it keeps (its width stays as it was), and how solid it still is.
 */
export const settling = (left: number) => ({
  height: SETTLED + (1 - SETTLED) * smoothstep(FADES, 1, left),
  alpha: smoothstep(0, FADES, left),
});
