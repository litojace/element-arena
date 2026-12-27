import { flat, line, path, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { twistedCord } from "../../edging";
import { clothFill } from "../../fabric";
import { fading, fold, seam } from "../../folds";
import type { Kit, TailorView } from "../../types";
import type { WingCaps } from "../../wing-caps";
import { jeogori, ROUND, sideOf } from "../jeogori";
import { foldedFan } from "../props/folded-fan";
import { CORD, INK, JADE, SHADE, WHITE } from "./cloth";

/**
 * A dopo: the scholar's long coat, crossed like a jacket and falling to the
 * shins. Its back is split, with one more panel laid over the split. A thin
 * cord (sejodae) goes round the chest, its two tassels hanging in front, and
 * a folded fan is tucked in it.
 */
const FOOT = 166;
const CHEST = 139;
const falling = (k: Kit, on: Drape, dir: RedesignView) =>
  (dir === "up"
    ? [
        [-0.5, -6],
        [0.5, 6],
      ]
    : [
        [0.36, 6],
        [0.74, 7],
        [-0.1, -5],
      ]
  )
    .map(([u, wide], i) =>
      fold(k, `fall${i}`, on.down(u, CHEST + 3, FOOT + 6), wide, JADE, {
        depth: 0.55,
      }),
    )
    .join("");
/** The panel over the split, from the shoulders to the hem. */
const backPanel = (k: Kit, on: Drape) => {
  const edge = (u: number) => on.down(u, 108, FOOT + 6);
  return (
    fading(k, "panelL", edge(-0.34), 5, JADE.deep, 0.6, true) +
    fading(k, "panelR", edge(0.34), -5, JADE.deep, 0.6, true) +
    seam(edge(-0.34), JADE, 1.3) +
    seam(edge(0.34), JADE, 1.3)
  );
};
const cord = (on: Drape) =>
  line(on.level(CHEST + 1.8), JADE.deep, 2.6, 0.5) +
  twistedCord(
    on.along(CHEST, -0.95, 0.95),
    2.8,
    [CORD.base, CORD.lit, CORD.deep],
    25,
  );
const TIED: Partial<Record<TailorView["facing"], number>> = {
  down: 0.1,
  left: -0.5,
  right: -0.5,
};
/** One end of the cord, and the tassel at its foot. */
const tassel = (
  k: Kit,
  name: string,
  [x, y]: Pt,
  lean: number,
  long: number,
) => {
  const [fx, fy] = [x + lean, y + long];
  return (
    twistedCord(
      [
        [x, y],
        [x + lean * 0.7, y + long * 0.5],
        [fx, fy],
      ],
      1.9,
      [CORD.base, CORD.lit, CORD.deep],
      7,
    ) +
    path(
      `M${fx - 2} ${fy}Q${fx - 3.6} ${fy + 4} ${fx - 3.4} ${fy + 9}Q${fx} ${fy + 10.4} ${fx + 3.4} ${fy + 9}Q${fx + 3.6} ${fy + 4} ${fx + 2} ${fy}Z`,
      k.linear(
        name,
        [fx - 3, 0, fx + 3, 0],
        [
          [0, CORD.base],
          [0.35, CORD.lit],
          [1, CORD.deep],
        ],
      ),
      ' stroke-width="1.4"',
    ) +
    line(
      `M${fx - 1} ${fy + 3}V${fy + 8.6}M${fx + 1.2} ${fy + 3}V${fy + 8.6}`,
      CORD.deep,
      0.8,
      0.8,
    )
  );
};
const tied = (k: Kit, facing: TailorView["facing"]) => {
  const u = TIED[facing];
  if (u === undefined) return "";
  const { x, y } = ROUND[facing === "down" ? "front" : "side"].spot(u, CHEST);
  return (
    tassel(k, "tasselA", [x, y], -3, 13) +
    tassel(k, "tasselB", [x, y], 4, 17) +
    path(
      `M${x - 3.4} ${y - 2.6}Q${x} ${y - 4} ${x + 3.4} ${y - 2.6}Q${x + 4.4} ${y} ${x + 3.4} ${y + 2.8}Q${x} ${y + 4} ${x - 3.4} ${y + 2.8}Q${x - 4.4} ${y} ${x - 3.4} ${y - 2.6}Z`,
      CORD.base,
      ' stroke-width="1.4"',
    ) +
    line(`M${x - 2} ${y - 2}L${x + 2} ${y + 2}`, CORD.lit, 1.1)
  );
};
/** The fan, stuck in the cord on the wearer's left. */
const FAN: Partial<
  Record<TailorView["facing"], { foot: Pt; lean: number; size: number }>
> = {
  down: { foot: [114, 150], lean: 22, size: 0.9 },
  left: { foot: [99, 151], lean: 16, size: 0.9 },
};
const fan = (k: Kit, facing: TailorView["facing"]) => {
  const at = FAN[facing];
  return at ? foldedFan(k, at) : "";
};
const coat = jeogori({
  cloth: JADE,
  collar: JADE,
  ties: JADE,
  ink: INK,
  shade: SHADE,
  foot: FOOT,
  over: (k, on, { dir }) =>
    falling(k, on, dir) + (dir === "up" ? backPanel(k, on) : ""),
});
/** The white jacket's skirt, and the trousers, a hand's breadth past the hem. */
const under = (k: Kit, dir: RedesignView) => {
  const on = ROUND[sideOf(dir)];
  return k.form(
    on.band(160, 169.4),
    clothFill(k, "hem", WHITE, [68, 160, 132, 168]),
    flat(on.band(158, 168), WHITE.deep, 0.5),
  );
};
export const dress = (view: TailorView) => (k: Kit) => {
  const { dir, facing } = view;
  return (
    under(k, dir) +
    coat(view)(k) +
    fan(k, facing) +
    cord(ROUND[sideOf(dir)]) +
    tied(k, facing)
  );
};
/** Wide sleeves, a white lining at their ends. */
export const SLEEVES: WingCaps = {
  cloth: JADE,
  ink: INK,
  shade: SHADE,
  edged: (hem) =>
    line(hem, JADE.deep, 7.4) +
    line(hem, WHITE.base, 6) +
    line(hem, WHITE.light, 1.4, 0.9),
};
