import type { CharacterId } from "@arena/shared";
import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fold, stitches } from "../../folds";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { LEATHER, LEATHER_DARK, MOSS } from "./cloth";

/**
 * A soft bucket hat of waxed canvas: a low crown sewn in panels, and a short
 * brim that falls steeply all round and never lies quite even. Its foot is
 * as wide as the champion's own head there, in every view.
 */
export interface TrailHat {
  head: CharacterId;
  /** Where the crown's foot sits, how tall it stands. */
  y: number;
  crown: number;
  /** How far the brim reaches past the crown, and how far down it slopes. */
  brim: readonly [out: number, down: number];
  cloth?: Fabric;
  /** Over it, by its drape (`v` from the crown's top to its foot). */
  worn?: (k: Kit, on: Drape, dir: RedesignView) => string;
}
const SAG: Record<RedesignView, number> = { down: 6, left: 5, up: 7 };
/** How far its soft brim dips and lifts on the way round. */
const WAVES = 2.3;
const n = (v: number) => +v.toFixed(1);

export const trailHat = (
  k: Kit,
  dir: RedesignView,
  { head, y, crown, brim: [out, slope], cloth = MOSS, worn }: TrailHat,
) => {
  const [a, b] = sides(head, dir, y),
    m = (a + b) / 2,
    half = (b - a) / 2 + 1.4,
    top = y - crown,
    sag = SAG[dir],
    // From behind, what leans to one side leans to the other.
    turn = dir === "up" ? -1 : 1;
  const on = drape([
    [top, m - half * 0.8, m + half * 0.8, 1],
    [top + crown * 0.4, m - half * 0.93, m + half * 0.93, 3.4],
    [y, m - half, m + half, sag],
  ]);
  /** The brim round it, from the crown's foot (0) to its own edge (1). */
  const ring = (t: number): Pt[] =>
    Array.from({ length: 11 }, (_, i): Pt => {
      const u = -1 + i / 5,
        angle = (u * Math.PI) / 2;
      return [
        n(m + (half + out * t) * Math.sin(angle)),
        n(
          y +
            slope * t +
            (sag + 2 * t) * Math.cos(angle) +
            t * WAVES * Math.sin(4.4 * turn * u + 0.8),
        ),
      ];
    });
  const rim = smooth(ring(1), false);
  const left = [y, y - crown * 0.32, top + crown * 0.4, top + 1.6].map(
    (v): Pt => [on.spot(-1, v).x, v],
  );
  /** Its slouched top, from left to right. */
  const dome: Pt[] = [
    [n(m - turn * half * 0.46), n(top - 2.6)],
    [n(m + turn * half * 0.34), n(top + 1.2)],
  ];
  dome.sort(([a], [b]) => a - b);
  const right = [...left].reverse().map(([x, v]): Pt => [2 * m - x, v]);
  const level = (v: number) => smooth(on.along(v), false);
  const band = level(y - 2.6);
  return `<g data-hat="worn">${
    k.form(
      `${smooth([...left, ...dome, ...right], false)}${smooth(on.along(y + 3).reverse(), false).replace("M", "L")}Z`,
      clothFill(k, "hatcrown", cloth, [m - half, top, m + half, y]),
      [-0.46 * turn, 0.4 * turn]
        .map((u) =>
          line(smooth(on.down(u, top - 3, y), false), cloth.deep, 1.3, 0.75),
        )
        .join("") +
        fold(
          k,
          "slouch",
          [
            [n(m - turn * half * 0.1), n(top + 2)],
            [n(m + turn * half * 0.36), n(top + 5)],
            [n(m + turn * half * 0.8), n(top + 5)],
          ],
          5,
          cloth,
          { depth: 0.5 },
        ) +
        line(band, cloth.deep, 8, 0.5) +
        line(band, LEATHER_DARK.base, 5.8) +
        line(band, LEATHER.base, 3.4),
    ) +
    (worn?.(k, on, dir) ?? "") +
    k.form(
      `${smooth(ring(0), false)}${smooth(ring(1).reverse(), false).replace("M", "L")}Z`,
      clothFill(k, "brim", cloth, [m - half, y, m + half, y + slope + sag]),
      [0.36, 0.66]
        .map((t) => stitches(smooth(ring(t), false), cloth.deep, 0.9, 2.4))
        .join("") +
        line(rim, cloth.deep, 5, 0.6) +
        line(smooth(ring(0.12), false), cloth.light, 1.4, 0.8),
    )
  }</g>`;
};
