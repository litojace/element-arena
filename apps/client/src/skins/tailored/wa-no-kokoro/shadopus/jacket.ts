import { group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import type { Kit, TailorView } from "../../types";
import type { Side } from "../haori";
import { kimono } from "../kimono";
import { DUSK, INK, SHADE, STEEL, VIOLET } from "./cloth";

/**
 * The jacket: plain dark cotton crossed left over right, its skirt cut short
 * over eight busy arms, a wide sash folded round it.
 */
export const CUT: Record<Side, string> = {
  front:
    "M85 107Q78 112 74.6 121Q71.4 132 71.4 144L67.6 159Q84 165 100 165Q116 165 132.4 159L128.6 144Q128.6 132 125.4 121Q122 112 115 107Z",
  side: "M87 107Q80 112 76.6 121Q73.6 132 74 144L70 159Q86 165 101 165Q117 165 133 159L129 144Q128.6 132 122.8 121Q120 112 113 107Z",
};
export const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 81, 119, 4],
    [121, 74.6, 125.4, 5],
    [144, 71.4, 128.6, 6],
    [159, 67.6, 132.4, 6],
  ]),
  side: drape([
    [108, 84, 116, 4],
    [121, 76.6, 122.8, 5],
    [144, 74, 129, 6],
    [159, 70, 133, 6],
  ]),
};
/** The sash's own folds, run round it. */
const pleats = (on: Drape) =>
  line(on.level(138) + on.level(144.4), VIOLET.deep, 1.2, 0.75) +
  line(on.level(136) + on.level(141.4), VIOLET.light, 1.1, 0.7);
const dressed = kimono({
  cloth: DUSK,
  cut: CUT,
  on: ROUND,
  waist: 147,
  foot: 160,
  lining: VIOLET.base,
  neck: STEEL.base,
  ink: INK,
  shade: SHADE,
  collar: {
    cloth: VIOLET,
    worked: (lineAt) => line(lineAt(0), VIOLET.light, 1.2, 0.8),
  },
  obi: {
    cloth: VIOLET,
    ink: INK,
    from: 134,
    to: 147,
    woven: pleats,
  },
  edged: (on) => line(on.level(158.6), VIOLET.base, 2.2),
});
/** Its ends, tied flat on the hip and hanging. */
const KNOT: Record<
  RedesignView,
  readonly [x: number, y: number, wide: number]
> = { down: [119, 144, 1], left: [116, 145, 1], up: [81, 144, -1] };
const knot = (k: Kit, dir: RedesignView) => {
  const [x, y, way] = KNOT[dir];
  const end = (name: string, d: string) =>
    k.form(d, clothFill(k, name, VIOLET, [-6, 0, 8, 14]), "");
  return group(
    end("tiea", "M-1 1Q-5 9 -6.4 17L0.4 19.4Q2 10 3 2Z") +
      end("tieb", "M1 1Q6 7 9 14.4L14.6 10.4Q9 4 4 -1Z") +
      path(
        "M-5 -4.6Q0 -7 5 -4.6Q6.6 0 5 4.6Q0 6.8 -5 4.6Q-6.6 0 -5 -4.6Z",
        VIOLET.base,
        ` stroke="${INK}" stroke-width="1.8"`,
      ) +
      line("M-2.6 -4.6Q-1 0 -2.6 4.4M2 -4.8Q3.4 0 2 4.6", VIOLET.deep, 1.1),
    `translate(${x} ${y}) scale(${way} 1)`,
  );
};
export const jacket = (view: TailorView) => (k: Kit) =>
  dressed(view)(k) + knot(k, view.dir);
