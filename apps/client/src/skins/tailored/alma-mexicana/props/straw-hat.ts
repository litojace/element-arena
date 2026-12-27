import type { CharacterId } from "@arena/shared";
import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill, fabric, type Fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/**
 * A hat plaited in straw or palm, or blocked in felt: a flat brim seen a little
 * from above, and a crown as wide at its foot as the champion's own head there,
 * so it goes round the skull in every view.
 */
export interface StrawHat {
  head: CharacterId;
  straw: Fabric;
  /** The height where it sits, how far its brim reaches, how tall it stands. */
  y: number;
  brim: number;
  crown: number;
  /** The crown's half width at its top, halfway and at its foot (1). */
  cut: readonly [top: number, middle: number];
  /** How much its top is rounded. */
  dome: number;
  band: { cloth: Fabric; wide: number };
  /** Plaited, or smooth felt. */
  plaited?: boolean;
  /** The head's own tip is folded away in the crown, which need not hold it. */
  tipInside?: boolean;
  /** Worn on the band and the crown. */
  worn?: (k: Kit, on: Drape, dir: RedesignView) => string;
}
export const STRAW = fabric("cotton", "#f3cd7c", {
  light: "#fff3c4",
  deep: "#ad6d28",
});
const TILT: Record<RedesignView, number> = { down: 8, left: 6.4, up: 8.6 };
const n = (v: number) => +v.toFixed(1);

export const strawHat = (k: Kit, dir: RedesignView, hat: StrawHat) => {
  const { head, straw, y, brim, crown, cut, dome, band, plaited = true } = hat;
  const [a, b] = sides(head, dir, y),
    middle = (a + b) / 2,
    half = (b - a) / 2 + 1,
    reach = half + brim,
    tilt = TILT[dir],
    foot = (tilt * half) / reach,
    top = y - crown;
  const wide = (share: number) =>
    [middle - half * share, middle + half * share] as const;
  const on = drape([
    [top, ...wide(cut[0]), foot * 0.6],
    [top + crown * 0.45, ...wide(cut[1]), foot * 0.8],
    [y, ...wide(1), foot],
  ]);
  const ring = (rx: number, dy = 0) => {
    const ry = (tilt * rx) / reach;
    return `M${n(middle - rx)} ${n(y + dy)}A${n(rx)} ${n(ry)} 0 1 1 ${n(middle + rx)} ${n(y + dy)}A${n(rx)} ${n(ry)} 0 1 1 ${n(middle - rx)} ${n(y + dy)}Z`;
  };
  const plaits = [0.96, 0.88, 0.8, 0.72, 0.64]
    .map((s) => ring(reach * s))
    .join("");
  const edge = (u: 1 | -1): Pt[] => on.down(u, top, y);
  const [l, r] = [on.spot(-1, top), on.spot(1, top)];
  const shape = `${smooth(edge(-1).reverse(), false)}Q${n(l.x + 2)} ${n(top - dome)} ${n(middle)} ${n(top - dome)}Q${n(r.x - 2)} ${n(top - dome)} ${n(r.x)} ${n(top)}${smooth(edge(1), false).replace(/^M\S+ \S+?(?=C)/, "")}${smooth(on.along(y).reverse(), false).replace("M", "L")}Z`;
  const rows = Array.from({ length: Math.floor(crown / 4.4) }, (_, i) =>
    on.level(top + 1 + i * 4.4),
  ).join("");
  const bandAt = y - band.wide / 2 - 0.6;
  return `<g data-hat="${hat.tipInside ? "folded" : "worn"}">${
    // The brim's thickness under its near edge, then its upper side.
    path(ring(reach, 1.8), straw.deep) +
    path(
      ring(reach),
      k.linear(
        "brim",
        [0, y - tilt, 0, y + tilt],
        [
          [0, straw.base],
          [0.5, straw.base],
          [1, straw.light],
        ],
      ),
    ) +
    (plaited
      ? line(plaits, straw.deep, 0.9, 0.55)
      : line(ring(reach * 0.95), straw.light, 1.2, 0.8)) +
    flat(ring(half * 1.12, 1), straw.deep, 0.55) +
    k.form(
      shape,
      clothFill(k, "hatcrown", straw, [
        middle - half,
        top,
        middle + half,
        y - 2,
      ]),
      (plaited ? line(rows, straw.deep, 0.9, 0.55) : "") +
        line(on.level(bandAt), band.cloth.deep, band.wide + 2) +
        line(on.level(bandAt), band.cloth.base, band.wide) +
        line(on.level(bandAt - band.wide * 0.3), band.cloth.light, 0.9, 0.8),
    ) +
    (hat.worn?.(k, on, dir) ?? "")
  }</g>`;
};
