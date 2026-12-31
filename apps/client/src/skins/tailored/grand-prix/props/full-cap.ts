import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import {
  capPlaces,
  type CapPlaces,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";

/** A cap whose crown rounds out from its band, whatever the head under it. */
export interface FullCap extends Omit<CloseCap, "worn" | "full"> {
  /** How far the cloth hangs out past the band. */
  out: number;
  /** How broad it is near its top, as a share of the band. */
  broad: number;
  /** How far the front slopes down in profile, toward the bill. */
  slope?: number;
  worn: (on: CapPlaces) => string;
}
export const placesOf = (dir: RedesignView, cap: FullCap) =>
  capPlaces(dir, { ...cap, worn: undefined });
/** The band's line, lifted off its lower edge. */
export const bandOf = ({ edge }: CapPlaces, lift: number) =>
  smooth(
    edge.map(([x, y]): Pt => [x, y - lift]),
    false,
  );
export const fullCap = (k: Kit, dir: RedesignView, cap: FullCap) => {
  const places = placesOf(dir, cap),
    { edge, middle, half, rib } = places,
    { top, cloth, out, broad, slope = 0, worn } = cap;
  const [ax, ay] = edge[0],
    [bx, by] = edge[edge.length - 1],
    front = top + (dir === "left" ? slope : 0);
  const crown = `M${ax} ${ay}C${ax - out} ${ay - 13} ${middle - half * broad} ${front} ${middle} ${top}C${middle + half * broad} ${top} ${bx + out} ${by - 13} ${bx} ${by}`;
  return `<g data-hat="worn">${k.form(
    `${crown}${smooth([...edge].reverse(), false).replace("M", "L")}Z`,
    clothFill(k, "cap", cloth, [ax, top, bx, 74]),
    (dir === "left" ? [-0.5, 0.1, 0.65] : [-0.6, 0, 0.6])
      .map((u) => seam(rib(u), cloth, 1.4))
      .join("") +
      line(bandOf(places, 7), cloth.deep, 5, 0.4) +
      worn(places),
  )}</g>`;
};
