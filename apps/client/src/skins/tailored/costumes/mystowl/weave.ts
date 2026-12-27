import { line } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { stitches } from "../../folds";
import { BROWN } from "./cloth";

/**
 * What keeps the quiet brown gown from being a flat patch: small flowers woven
 * into the silk, seen only by their sheen, and the stitched seams where its
 * panels meet.
 */
const SHEEN = "#efb67c";
/** The one row that shows whole between sash and hem, and how far round each. */
const ROW = 156.2;
const TURNS = [-0.71, -0.24, 0, 0.24, 0.71] as const;

/** One woven flower: four short petals round nothing. */
const sprig = ({ x, y }: { x: number; y: number }) =>
  `M${(x - 2.3).toFixed(1)} ${y.toFixed(1)}h1.5M${(x + 0.8).toFixed(1)} ${y.toFixed(1)}h1.5M${x.toFixed(1)} ${(y - 2.3).toFixed(1)}v1.5M${x.toFixed(1)} ${(y + 0.8).toFixed(1)}v1.5`;

export const wovenSprigs = (on: Drape, from = -1, to = 1) =>
  line(
    TURNS.filter((u) => u > from && u < to)
      .map((u) => sprig(on.spot(u, ROW)))
      .join(""),
    SHEEN,
    1.4,
    0.75,
  );

/** The seams between its panels, each a line of stitches beside a fold. */
export const panelSeams = (on: Drape, turns: readonly number[]) =>
  turns
    .map((u) => {
      const points = on.down(u, 147, 163, 3);
      const d = `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
      return line(d, BROWN.deep, 1.4, 0.6) + stitches(d, BROWN.light, 0.7, 1.5);
    })
    .join("");
