import { smoothstep } from "../animation/fade-curves";

/*
 * What is solid leaves by settling, then fading, never by shrinking: drawn
 * smaller and smaller, a ring of boulders or of snowdrifts ends as specks. It
 * settles solid, or what lies under and behind it would show through, and is
 * lower by the time it fades; pressed flat, a crystal or a slab is a sliver. It comes the same way back: low and fading in,
 * then up, never as a ring of thorns that thicken.
 */

/** The share of its height it settles to. */
const SETTLED = 0.62;
/** With this much of its time left it has settled, and begins to fade. */
const FADES = 0.5;

/**
 * Something solid with `left` 1 to 0 of its time to go (or 0 to 1 of its way
 * out of the ground): the share of its height it has (its width stays as it
 * is), and how solid it is.
 */
export const settling = (left: number) => ({
  height: SETTLED + (1 - SETTLED) * smoothstep(FADES, 1, left),
  alpha: smoothstep(0, FADES, left),
});
