import { line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, type Garment } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import type { Fabric } from "../../fabric";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";

/** A one-piece rubber suit: the body of it, on trousersOf's legs. */
export interface DiveSuit extends Pick<Garment, "sewnOn" | "woven"> {
  cloth: Fabric;
  ink: string;
  /** The color of its taped seams. */
  tape: string;
}
/** Taped seams that curve from the arm down over the hip. */
const SEAMS: Record<RedesignView, readonly number[]> = {
  down: [-0.62, 0.62],
  left: [0.42],
  up: [-0.52, 0.52],
};
const taped = (on: Drape, dir: RedesignView, tape: string, deep: string) =>
  SEAMS[dir]
    .map((u) => {
      const d = smooth(on.down(u, 112, 166), false);
      return line(d, deep, 4.2) + line(d, tape, 2.2);
    })
    .join("");
export const diveSuit = (
  k: Kit,
  dir: RedesignView,
  { cloth, ink, tape, woven, sewnOn }: DiveSuit,
) =>
  seat(k, dir, cloth) +
  garment(k, dir, {
    cut: SHIRT,
    cloth,
    ink,
    woven: (kit, on) =>
      taped(on, dir, tape, cloth.deep) + (woven?.(kit, on, dir) ?? ""),
    sewnOn,
  });
/** The front zip, its pull at the top. */
export const zip = (
  on: Drape,
  dir: RedesignView,
  color: string,
  deep: string,
) => {
  if (dir === "up") return "";
  const d = smooth(on.down(frontOf(dir), 118, 166), false);
  return line(d, deep, 4) + line(d, color, 1.6);
};
