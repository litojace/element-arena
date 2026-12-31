import type { Piece } from "../types";

/** Marks a flap that has its layer to itself, so the rig may nudge it alone. */
const HUNG = 'data-hung="1"';
export const isHung = (svg: string) => svg.includes(HUNG);
export const hung =
  (flap: Piece): Piece =>
  (k) =>
    `<g ${HUNG}>${flap(k)}</g>`;
