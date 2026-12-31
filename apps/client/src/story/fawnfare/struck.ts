/**
 * Whether a hit still shows on Fawnfare's face: `hits`, how long ago each
 * recent one was (bodies/knocks.ts, s), below 0 for one the drawing hasn't
 * come to yet, which must not end the last one's look.
 */
export const struck = (hits: readonly number[], lasts: number) =>
  hits.some((since) => since >= 0 && since < lasts);
