import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { seam } from "../../folds";
import type { Kit } from "../../types";
import { inked } from "./inked";

/** Dungarees over a shirt: bib, straps and buttons, on the shirt's own drape. */
export interface Dungarees {
  cloth: Fabric;
  /** Its topstitching. */
  thread: string;
  button: string;
}
const WAIST = 145,
  BIB = 127,
  HALF = 0.42;
/** How much of the far half profile still shows. */
const FAR = 0.7;
export const dungarees = (
  k: Kit,
  on: Drape,
  dir: RedesignView,
  { cloth, thread, button }: Dungarees,
) => {
  const c = dir === "up" ? 0 : frontOf(dir);
  const at = (way: 1 | -1, half: number, v: number) => {
    const { x, y } = on.spot(
      c + way * half * (dir === "left" && way < 0 ? FAR : 1),
      v,
    );
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const both = (draw: (way: 1 | -1) => string) => draw(-1) + draw(1);
  const back = dir === "up";
  const strap = both((way) => {
    const d = back
      ? `M${at(way, 0.4, WAIST)}L${at(way === 1 ? -1 : 1, 0.42, 104)}`
      : `M${at(way, HALF * 0.86, BIB + 2)}L${at(way, HALF + 0.12, 104)}`;
    return (
      line(d, cloth.deep, 8) +
      line(d, cloth.base, 5.4) +
      line(d, cloth.light, 0.9, 0.6)
    );
  });
  const legs = inked(
    path(
      on.band(WAIST, 170),
      clothFill(k, "denim", cloth, [70, 146, 131, 160]),
    ),
    cloth.deep,
  );
  const topstitch = (d: string) =>
    `<path d="${d}" fill="none" stroke="${thread}" stroke-width="1" stroke-dasharray="2.2 1.4"/>`;
  if (back)
    return (
      strap +
      legs +
      topstitch(on.level(WAIST + 2.4)) +
      seam(on.down(0, WAIST, 168), cloth, 1.3)
    );
  const bib = `M${at(-1, HALF, BIB)}L${at(1, HALF, BIB)}L${at(1, HALF + 0.1, WAIST + 2)}L${at(-1, HALF + 0.1, WAIST + 2)}Z`;
  return (
    legs +
    seam(on.down(c, WAIST + 6, 168), cloth, 1.3) +
    strap +
    inked(
      path(bib, clothFill(k, "bib", cloth, [78, 126, 122, 148])),
      cloth.deep,
    ) +
    topstitch(
      `M${at(-1, HALF - 0.05, WAIST)}L${at(-1, HALF - 0.05, BIB + 2.2)}L${at(1, HALF - 0.05, BIB + 2.2)}L${at(1, HALF - 0.05, WAIST)}`,
    ) +
    topstitch(on.level(WAIST + 4)) +
    both((way) => {
      const { x, y } = on.spot(
        c + way * HALF * 0.86 * (dir === "left" && way < 0 ? FAR : 1),
        BIB + 2.6,
      );
      return (
        dot(x, y, 2.9, 2.9, cloth.deep) +
        dot(x, y, 2, 2, button) +
        dot(x - 0.6, y - 0.7, 0.7, 0.7, "#ffffff")
      );
    })
  );
};
