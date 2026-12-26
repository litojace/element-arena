import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { BLOUSE, garment } from "../../alma-mexicana/garment";
import { skirtDrape } from "../../alma-mexicana/skirt";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit } from "../../types";
import { STEEL } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { scallops } from "../props/scallops";
import { GAUZE, INK, PEARL, PINK, SATIN } from "./cloth";

/** Ribbons that hang like tentacles under the bell, each with its own sway. */
const RIBBONS: readonly (readonly [u: number, foot: number, sway: number])[] = [
  [-0.74, 168, -2],
  [-0.46, 173, 2],
  [-0.16, 170, -2],
  [0.16, 174, 2],
  [0.46, 170, -2],
  [0.74, 168, 2],
];
const ribbons = (dir: RedesignView) => {
  const on = skirtDrape(dir, { waist: 146, hem: 166, flare: 8 });
  return RIBBONS.map(([u, foot, sway], i) => {
    const { x, y } = on.spot(u, 150),
      end = foot + 1;
    const d = smooth(
      [
        [x, y],
        [x + sway, y + (end - y) * 0.4],
        [x - sway, y + (end - y) * 0.75],
        [x + sway * 0.3, end],
      ],
      false,
    );
    const color = i % 2 ? PINK : GAUZE.light;
    return line(d, INK, 7) + line(d, color, 4.2) + line(d, "#ffffff", 1, 0.7);
  }).join("");
};
/** The bell itself: a round overskirt with a scalloped edge. */
const HEM = 155;
const bell = (k: Kit, dir: RedesignView) => {
  const [a, b] = dir === "left" ? [72, 131] : [69.6, 130.4];
  const on = drape([
    [137, a, b, 5],
    [146, a - 9, b + 9, 6],
    [HEM, a - 12, b + 12, 6],
  ]);
  const side = (u: number): Pt[] => on.down(u, 137, HEM);
  const foot = on.along(HEM);
  const frill = scallops(foot, 9, 6).replace(/^M.*?C/, "C");
  const right = side(1),
    shape = `${smooth(on.along(137), false)}${smooth(right, false).replace("M", "L")}${frill.replace(/Z$/, "")}${smooth(side(-1).reverse(), false).replace("M", "L")}Z`;
  return k.form(
    shape,
    clothFill(k, "jelly", GAUZE, [a - 8, 138, b + 8, HEM + 4]),
    [-0.7, -0.35, 0, 0.35, 0.7]
      .map((u, i) =>
        fold(k, `bell${i}`, on.down(u, 139, HEM + 4), 6, GAUZE, { depth: 0.5 }),
      )
      .join("") +
      line(on.level(HEM - 2), PINK, 1.8, 0.9) +
      flat(on.band(136, 141), GAUZE.deep, 0.4),
  );
};
export const jellyDress = (k: Kit, dir: RedesignView) =>
  ribbons(dir) +
  bell(k, dir) +
  garment(k, dir, {
    cut: BLOUSE,
    cloth: SATIN,
    ink: INK,
    sewnOn: (_, on) =>
      line(on.level(139), INK, 7) +
      line(on.level(139), PEARL.base, 4.4) +
      line(on.level(138), "#ffffff", 1.1, 0.9),
  }) +
  neckRing(k, dir, STEEL, INK);
