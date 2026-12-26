import type { CharacterId } from "@arena/shared";
import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/**
 * A broad felt hat: a crown as wide as the champion's own head where it sits,
 * and a brim all round it, its near lip dipping over the brow.
 */
export interface BroadHat {
  head: CharacterId;
  felt: Fabric;
  /** The height where it sits, and how far its brim reaches past the head. */
  y: number;
  brim: number;
  /** How tall the crown stands, and how wide its top is, as a share. */
  crown: number;
  top?: number;
  /** How much lower (or, below 0, higher) the brim's two ends hang. */
  ends: readonly [left: number, right: number];
  /** The same in profile: over the face, and over the nape. */
  sideEnds: readonly [face: number, nape: number];
  band: { cloth: Fabric; wide: number };
  /** The tip of its hood comes out through the crown (Duskveil). */
  tipThrough?: boolean;
  /** Along the brim's edge. */
  trim: (d: string) => string;
  /** Pinned on the band: not the hat itself, whose fit is measured. */
  worn?: (k: Kit, on: HatPlaces, dir: RedesignView) => string;
}
export interface HatPlaces {
  middle: number;
  half: number;
  round: Drape;
}
const n = (v: number) => +v.toFixed(1);
/** How far the near lip of the brim dips, and the far one stands up. */
const LIP = 9.4,
  FAR = 6;

export const broadHat = (k: Kit, dir: RedesignView, hat: BroadHat) => {
  const { head, felt, y, brim, crown, top = 0.8, band, trim, worn } = hat;
  const [a, b] = sides(head, dir, y) as [number, number],
    m = n((a + b) / 2),
    half = (b - a) / 2 + 0.8,
    reach = half + brim,
    peak = y - crown;
  const [e0, e1] = dir === "left" ? hat.sideEnds : hat.ends,
    // From behind its left end is on the viewer's right.
    [left, right] = dir === "up" ? [e1, e0] : [e0, e1];
  const round = drape([
    [peak + 4, m - half * top, m + half * top, 2],
    [y - crown * 0.45, m - half * 0.95, m + half * 0.95, 4],
    [y, m - half, m + half, 6],
  ]);
  // Low enough that the side runs on into the top without a corner.
  const shoulder = n(peak + Math.max(crown * 0.3, 12.5));
  const x = (share: number) => n(m + half * share);
  const crownShape = `M${x(-1)} ${y + 2}C${x(-1)} ${n(y - crown * 0.4)} ${x(-top - 0.06)} ${shoulder} ${x(-top * 0.94)} ${n(peak + 6)}Q${x(-top * 0.8)} ${peak} ${m} ${n(peak - 1)}Q${x(top * 0.8)} ${peak} ${x(top * 0.94)} ${n(peak + 6)}C${x(top + 0.06)} ${shoulder} ${x(1)} ${n(y - crown * 0.4)} ${x(1)} ${y + 2}Q${m} ${n(y + 13)} ${x(-1)} ${y + 2}Z`;
  const lip = `M${n(m - reach)} ${n(y + left)}C${n(m - reach + 7)} ${n(y + left + 6)} ${n(m - half * 0.7)} ${n(y + LIP)} ${m} ${n(y + LIP)}C${n(m + half * 0.7)} ${n(y + LIP)} ${n(m + reach - 7)} ${n(y + right + 6)} ${n(m + reach)} ${n(y + right)}`;
  const brimShape = `${lip}C${n(m + reach - 8)} ${n(y + right - 5)} ${n(m + half * 0.8)} ${n(y - FAR)} ${m} ${n(y - FAR)}C${n(m - half * 0.8)} ${n(y - FAR)} ${n(m - reach + 8)} ${n(y + left - 5)} ${n(m - reach)} ${n(y + left)}Z`;
  const bandAt = y - band.wide / 2 - 2;
  return `<g data-hat="${hat.tipThrough ? "through" : "worn"}">${
    k.form(
      brimShape,
      clothFill(k, "brim", felt, [m - reach, y - 6, m + reach * 0.9, y + 10]),
      flat(
        `M${x(-1.08)} ${y - 9}Q${m} ${y + 14} ${x(1.08)} ${y - 9}Z`,
        felt.deep,
        0.6,
      ) + trim(lip),
    ) +
    k.form(
      crownShape,
      clothFill(k, "crown", felt, [m - half, peak, m + half, y]),
      line(
        `M${x(-top * 0.72)} ${n(peak + 9)}Q${x(-top * 0.6)} ${n(peak + 4.6)} ${x(-top * 0.2)} ${n(peak + 4)}`,
        felt.light,
        2.6,
        0.7,
      ) +
        line(round.level(bandAt), felt.deep, band.wide + 3.4) +
        line(round.level(bandAt), band.cloth.base, band.wide) +
        line(
          round.level(bandAt - band.wide * 0.28),
          band.cloth.light,
          1.1,
          0.85,
        ),
    )
  }</g>${worn?.(k, { middle: m, half, round }, dir) ?? ""}`;
};
