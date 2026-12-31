import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  domeOf,
  type Dome,
  type DomeCut,
} from "../../abyssal-expedition/props/dome";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";
import { fluffBall } from "./fluff";
import { knitRoll } from "./knit";

/** A knitted hat on the crown of the head: its cuff turned up, a pompom on top. */
export interface BobbleHat {
  cut: DomeCut;
  wool: Fabric;
  ink: string;
  cuff: { cloth: Fabric; wide: number; rib?: readonly [number, number] };
  /** Ribs down its crown. */
  ribs: number;
  pompom?: { r: number; cloth: Fabric };
  /** In a pompom's place, a loop of the yarn to hang it by. */
  loop?: boolean;
  /** Knitted into the crown, under the cuff. */
  worn?: (on: Dome) => string;
}
export const bobbleHat = (
  k: Kit,
  dir: RedesignView,
  { cut, wool, ink, cuff, ribs, pompom, loop, worn }: BobbleHat,
) => {
  const on = domeOf(dir, cut),
    { middle, half, shape, rib, rim } = on;
  const at = (by: number) =>
    Array.from({ length: ribs }, (_, i) =>
      rib(-0.9 + (i * 1.8) / (ribs - 1) + by),
    ).join("");
  return `<g data-hat="worn">${
    (pompom
      ? fluffBall(k, "pompom", {
          at: [middle, cut.top - pompom.r * 0.62],
          r: pompom.r,
          cloth: pompom.cloth,
          ink,
        })
      : "") +
    (loop
      ? (
          [
            [ink, 6.6],
            [wool.base, 3.2],
          ] as const
        )
          .map(([color, wide]) =>
            line(
              `M${middle - 2} ${cut.top + 3}Q${middle - 8} ${cut.top - 9} ${middle} ${cut.top - 9}Q${middle + 8} ${cut.top - 9} ${middle + 2} ${cut.top + 3}`,
              color,
              wide,
            ),
          )
          .join("")
      : "") +
    k.form(
      shape,
      clothFill(k, "hat", wool, [
        middle - half,
        cut.top,
        middle + half,
        cut.nape,
      ]),
      line(at(0), wool.deep, 1.7, 0.6) +
        line(at(0.8 / ribs), wool.light, 1.2, 0.45) +
        (worn?.(on) ?? ""),
    ) +
    knitRoll(rim(cuff.wide * 0.3), cuff.cloth, ink, cuff.wide, cuff.rib)
  }</g>`;
};
