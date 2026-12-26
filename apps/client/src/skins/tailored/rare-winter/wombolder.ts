import { line, path, smooth } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment, sideOf } from "../alma-mexicana/garment";
import { sewn, type Drape } from "../drape";
import { clothFill, fabric } from "../fabric";
import { seam } from "../folds";
import { cutTo, FRONT } from "../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import type { Kit, TailoredCostume } from "../types";
import { bobbleHat } from "./kit/bobble-hat";
import { RED, SNOW } from "./kit/cloth";

const INK = "#2a3646";
const WOOL = fabric("cotton", "#6c849e", { light: "#92a9c0", deep: "#3a4d64" }),
  FELT = fabric("cotton", "#475c78", { light: "#8ba3c0", deep: "#26364a" }),
  HORN = fabric("cotton", "#e2c08c", { light: "#fff0cc", deep: "#8a6234" });
const COAT = cutTo({ hem: 159, wide: [38, 37], sag: 6 });
const { front, side, far } = ARM_POSES.wombolder;
const LONG = 0.74;
const sleeves = pairOfSleeves(
  {
    fabric: WOOL,
    ink: INK,
    ease: [3, 4, 4.4],
    crush: 0.5,
    cuff: { fabric: FELT, share: 0.26, line: FELT.light },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const button =
  `<circle r="4" fill="${HORN.base}" stroke="${INK}" stroke-width="1.7"/>` +
  line("M-1.8 -1.7Q0 -2.7 1.8 -1.7", HORN.light, 1.1) +
  line("M-1 .5H1", HORN.deep, 1.8);
/** A deep patch pocket, its mouth turned over once. */
const pocket = (wide: number) =>
  path(
    `M${-wide} -6H${wide}V5Q${wide} 10 ${wide - 4} 10.4Q0 11.6 ${-wide + 4} 10.4Q${-wide} 10 ${-wide} 5Z`,
    WOOL.base,
    ` stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`,
  ) +
  path(
    `M${-wide - 0.6} -7H${wide + 0.6}V-1.4Q0 .8 ${-wide - 0.6} -1.4Z`,
    FELT.base,
    ` stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"`,
  );
/** Boiled wool has no weave left: matte, with small knots of the fleece in it. */
const knots = (on: Drape) =>
  [124, 129.6, 135.2, 140.8, 146.4]
    .map((v, i) => {
      const run = (by: number, color: string) =>
        `<path d="${on.level(v + by)}" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-dasharray=".1 ${5.6 + (i % 2) * 1.3}" opacity=".55"/>`;
      return run(0, WOOL.deep) + run(2.7, WOOL.light);
    })
    .join("");
/** Two broad points of collar, turned down. */
const collar = (k: Kit, on: Drape, dir: RedesignView) => {
  const c = FRONT[dir];
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(Math.max(-0.99, Math.min(0.99, u)), v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  if (dir === "up")
    return k.form(
      on.band(106, 119, -0.8, 0.8),
      clothFill(k, "collar", FELT, [74, 108, 126, 124]),
      line(on.level(117, -0.76, 0.76), FELT.light, 1.2, 0.5),
    );
  const point = (way: 1 | -1) => {
    const far = dir === "left" && way < 0 ? 0.6 : 1;
    return k.form(
      `M${at(c, 109)}L${at(c + way * 0.86 * far, 104)}L${at(c + way * 0.92 * far, 115)}Q${at(c + way * 0.76 * far, 122)} ${at(c + way * 0.54 * far, 122.6)}Z`,
      clothFill(k, way < 0 ? "cl" : "cr", FELT, [78, 108, 122, 124]),
      line(
        `M${at(c, 110)}L${at(c + way * 0.52 * far, 120)}`,
        FELT.light,
        1.3,
        0.7,
      ),
    );
  };
  return point(1) + point(-1);
};
const coat = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir],
    on = COAT.on[sideOf(dir)];
  const front = smooth(on.down(c + 0.14, 112, 168), false);
  return (
    garment(k, dir, {
      cut: COAT,
      cloth: WOOL,
      ink: INK,
      backSeam: true,
      woven: () => knots(on),
      sewnOn: () =>
        // The broad hem, a band of heavier felt.
        line(on.level(157.6), WOOL.deep, 14.4, 0.5) +
        line(on.level(158.4), FELT.base, 13) +
        line(on.level(152.8), FELT.light, 1.3, 0.6) +
        (dir === "up"
          ? ""
          : line(front, WOOL.deep, 2.4) +
            [129, 142].map((v) => sewn(button, on.spot(c, v))).join("") +
            (dir === "down" ? [-0.58, 0.58] : [c + 0.74])
              .map((u) => sewn(pocket(9), on.spot(u, 143)))
              .join("")),
    }) +
    collar(k, on, dir) +
    (dir === "up" ? seam(on.down(0, 122, 156), WOOL, 1.4) : "")
  );
};

/** Wombolder "Snowplough": a stout coat of boiled wool, and a chunky red hat. */
export const WOMBOLDER: TailoredCostume = {
  // Its belt is under the coat.
  takesOff: ["scarf"],
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => coat(k, view.dir) },
    flame: {
      keep: "",
      over: (k) =>
        bobbleHat(k, view.dir, {
          cut: {
            head: "wombolder",
            brow: 66,
            nape: 71,
            top: 41,
            past: 1,
            round: 3,
          },
          wool: RED,
          ink: INK,
          ribs: 7,
          cuff: { cloth: RED, wide: 12, rib: [2.2, 4.4] },
          pompom: { r: 8.4, cloth: SNOW },
        }),
    },
  }),
};
