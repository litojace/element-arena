import type { RedesignView } from "../../../champion-redesign/registry";
import { sewn, type Drape } from "../drape";

/** Where the motifs stand: how far round, and how far above the row's middle. */
const ROW: Record<
  RedesignView,
  readonly (readonly [u: number, up: number, turn: number])[]
> = {
  down: [
    [-0.74, 1.6, -12],
    [-0.12, -1, 10],
    [0.2, 2.4, -20],
    [0.52, -1.2, 16],
    [0.82, 2, -8],
  ],
  left: [
    [-0.5, -1, 12],
    [-0.12, 2, -14],
    [0.22, -1.2, 18],
    [0.54, 2, -10],
    [0.84, -0.6, 12],
  ],
  up: [
    [-0.8, 1.6, -12],
    [-0.44, -1.2, 14],
    [-0.08, 2, -18],
    [0.28, -1, 10],
    [0.62, 2, -10],
    [0.88, -0.4, 14],
  ],
};
/**
 * A small quiet print: one motif, drawn round (0, 0) some 8 wide, in a single
 * loose row above the hem.
 */
export const hemPrint =
  (motif: string, { size = 1 } = {}) =>
  (on: Drape, dir: RedesignView, foot: number) =>
    ROW[dir]
      .map(([u, up, turn]) =>
        sewn(
          `<g transform="rotate(${turn})">${motif}</g>`,
          on.spot(u, foot - 9 - up),
          size,
        ),
      )
      .join("");
