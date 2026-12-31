import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  garment,
  sideOf,
  type Cut,
  type Garment,
} from "../../alma-mexicana/garment";
import { openShoulders } from "../../bodice";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { INK, VELVET } from "./cloth";
import { constellation, type Constellation } from "./constellation";
import { bound } from "./trim";

/** A garment of the court, cut from its velvet. */
export interface Velvet {
  cut: Cut;
  /** Its bound edges, drawn along the cut: the hem, an opening. */
  edges: string;
  /** Sleeveless: its armholes are bound as well. */
  armholes?: boolean;
  /** Its constellation, if it is on this piece, and where on the front: round from the middle, and how low. */
  sign?: {
    of: Constellation;
    at: readonly [u: number, v: number];
    size?: number;
  };
  folds?: Garment["folds"];
  shade?: Garment["shade"];
  /** Anything else sewn on it. */
  sewnOn?: Garment["sewnOn"];
}
/** In profile the front is turned away, and only its near half is seen. */
const TURNED = 0.72;
export const velvet = (
  k: Kit,
  dir: RedesignView,
  { cut, edges, armholes, sign, folds, shade, sewnOn }: Velvet,
) =>
  garment(k, dir, {
    cut,
    cloth: VELVET,
    ink: INK,
    folds,
    shade,
    sewnOn: (kit, on, view) => {
      return (
        (sewnOn?.(kit, on, view) ?? "") +
        (armholes && dir !== "left"
          ? bound(openShoulders(cut.shape[sideOf(dir)], INK).armholes, 1.9)
          : "") +
        bound(edges) +
        (dir === "up" || !sign
          ? ""
          : constellation(
              on,
              sign.of,
              [
                frontOf(dir) + sign.at[0] * (dir === "left" ? TURNED : 1),
                sign.at[1],
              ],
              sign.size,
            ))
      );
    },
  });
