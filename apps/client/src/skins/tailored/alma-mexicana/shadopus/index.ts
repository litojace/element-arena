import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { fabric } from "../../fabric";
import { seam } from "../../folds";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { downAt, garment, SHIRT, SHIRT_HEM } from "../garment";
import { neckKerchief } from "../props/paliacate";
import { STRAW, strawHat, type StrawHat } from "../props/straw-hat";

const INK = "#3f1f08";
const LINEN = fabric("cotton", "#fffaf0", {
    light: "#ffffff",
    deep: "#b79c9c",
  }),
  RED = fabric("cotton", "#dc2f45", { light: "#ff9a8c", deep: "#7c0f27" }),
  BLACK = fabric("cotton", "#3a2a34", { light: "#8a7480", deep: "#180c14" });

/** Rows of fine tucks from the shoulder down, and a button front. */
const guayabera = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: LINEN,
    ink: INK,
    sewnOn: (_, on) => {
      const u = dir === "left" ? -0.5 : 0;
      const tucks = (dir === "left" ? [-0.8, -0.16, 0.5] : [-0.5, 0.5])
        .map((m) =>
          [-0.07, 0, 0.07]
            .map((du) =>
              line(downAt(on, m + du, 108, 160), LINEN.deep, 0.9, 0.8),
            )
            .join(""),
        )
        .join("");
      return (
        tucks +
        line(on.level(153.6), LINEN.deep, 1, 0.8) +
        (dir === "up"
          ? line(on.level(124), LINEN.deep, 1.4, 0.8)
          : seam(on.down(u, 110, 160), LINEN, 1.3) +
            [134, 142, 150]
              .map((v) => {
                const { x, y } = on.spot(u + 0.05, v);
                return (
                  dot(x, y, 1.8, 1.8, "#8a5a34") +
                  dot(x - 0.3, y - 0.4, 0.7, 0.7, "#ffe6c0")
                );
              })
              .join(""))
      );
    },
  });

// ------------------------------------------------------------- The marimba
/** Bars of rosewood on a frame, longest first, a sound box under each. */
const BARS = 8;
const marimba = (k: Kit) => {
  const left = -27,
    step = 54 / BARS;
  const bars = Array.from({ length: BARS }, (_, i) => {
    const x = left + i * step,
      tall = 19 - i * 1.1,
      y = -tall / 2;
    return (
      path(
        `M${x + 0.5} ${y}H${x + step - 0.5}V${y + tall}H${x + 0.5}Z`,
        i % 2 ? "#c9652c" : "#e08a44",
        ' stroke-width="1.5"',
      ) +
      line(`M${x + 1.8} ${y + 2}V${y + tall - 2}`, "#ffd09a", 1, 0.8) +
      dot(x + step / 2, y + 3.4, 0.7, 0.7, INK) +
      dot(x + step / 2, y + tall - 3.4, 0.7, 0.7, INK)
    );
  }).join("");
  const boxes = Array.from({ length: BARS }, (_, i) => {
    const x = left + i * step,
      long = 15 - i * 1.2;
    return path(
      `M${x + 0.8} 5H${x + step - 0.8}V${5 + long}L${x + step / 2} ${8 + long}L${x + 0.8} ${5 + long}Z`,
      "#8a4a22",
      ' stroke-width="1.4"',
    );
  }).join("");
  return (
    boxes +
    k.form(
      "M-31 -4L31 -3V5L-31 7Z",
      k.linear(
        "frame",
        [0, -4, 0, 7],
        [
          [0, "#a85a28"],
          [1, "#5a2c12"],
        ],
      ),
      "",
    ) +
    bars
  );
};
const PLACE: Record<
  RedesignView,
  { at: string; straps: readonly (readonly Pt[])[] }
> = {
  down: {
    at: "translate(100 151)",
    straps: [
      [
        [80, 112],
        [74, 130],
        [71, 148],
      ],
      [
        [120, 112],
        [126, 130],
        [129, 148],
      ],
    ],
  },
  left: {
    at: "translate(78 151) rotate(-3) scale(.62 1)",
    straps: [
      [
        [92, 112],
        [92, 130],
        [94, 148],
      ],
    ],
  },
  up: {
    at: "",
    straps: [
      [
        [82, 112],
        [98, 134],
        [130, 148],
      ],
      [
        [118, 112],
        [102, 134],
        [70, 148],
      ],
    ],
  },
};
const straps = (dir: RedesignView) =>
  PLACE[dir].straps
    .map((run) => {
      const d = smooth(run, false);
      return line(d, INK, 5) + line(d, RED.base, 3) + line(d, "#ffd98a", 0.9);
    })
    .join("");

// ------------------------------------------------------------- The mallets
/** One in the curl of each arm, its head over the bars. */
const mallet = (from: Pt, to: Pt, ball: string) => {
  const d = `M${from.join(" ")}L${to.join(" ")}`;
  return slungProp(
    "mallet",
    line(d, INK, 4.4) +
      line(d, "#f2cf96", 2.4) +
      dot(...to, 5, 5, INK) +
      dot(...to, 3.7, 3.7, ball) +
      dot(to[0] - 1, to[1] - 1.2, 1, 1, "#ffffff", 0.9),
  );
};
const mallets = (dir: RedesignView): TailoredLayers =>
  dir === "up"
    ? {}
    : dir === "left"
      ? { armR: { over: () => mallet([92, 122], [70, 141], RED.base) } }
      : {
          armR: { over: () => mallet([142, 118], [118, 140], RED.base) },
          armL: { over: () => mallet([58, 118], [82, 140], "#2f9a8a") },
        };
/** Tall in the crown, as its head is, and narrow in the brim. */
const HAT: StrawHat = {
  head: "shadopus",
  straw: STRAW,
  y: 63,
  brim: 18,
  crown: 28,
  cut: [0.6, 0.9],
  dome: 5,
  band: { cloth: BLACK, wide: 6 },
};

/**
 * Shadopus "Marimba": a player of the south, whose eight arms are just enough
 * for the bars of rosewood.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: SHIRT_HEM },
  armholes: LINEN.base,
  dress: ({ dir }) => ({
    ...mallets(dir),
    body: {
      over: (k) =>
        guayabera(k, dir) +
        straps(dir) +
        neckKerchief(k, dir, RED) +
        (dir === "up"
          ? ""
          : slungProp("marimba", group(marimba(k), PLACE[dir].at))),
    },
    flame: { over: (k) => strawHat(k, dir, HAT) },
  }),
};
