import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { fabric } from "../../fabric";
import { stitches } from "../../folds";
import {
  roundGoggles,
  type RoundGoggles,
} from "../../grand-prix/props/round-goggles";
import { strip } from "../../grand-prix/props/panel";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { flapOverTail } from "../../over-tail/flap";
import { belt } from "../../stars-stripes/props/belt";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { gloved } from "../props/gloves";
import { beltCoil } from "./coil";

const INK = "#10141c";
const RUBBER = fabric("hemp", "#4a3a34", { light: "#c79a7c", deep: "#231816" }),
  SHIRT_CLOTH = fabric("cotton", "#f3ead8", {
    light: "#ffffff",
    deep: "#a99a92",
  }),
  GLOVE = fabric("hemp", "#e08a34", { light: "#ffd9a0", deep: "#97481a" }),
  TWEED = fabric("cotton", "#5c6478", { light: "#a2aec6", deep: "#333a4c" }),
  BELT = fabric("cotton", "#7a4a2c", { light: "#d49a66", deep: "#40241a" });

const { front, left, side, far } = ARM_POSES.coilemur;
/** Shirt sleeves to the elbow, long rubber gloves drawn up over them. */
const LONG = 0.66;
const ARMS = {
  front: endingAt(front, LONG),
  left: endingAt(left, LONG),
  near: endingAt(side, LONG),
  far: endingAt(far, LONG),
};
const sleeves = pairOfSleeves(
  {
    fabric: SHIRT_CLOTH,
    ink: INK,
    ease: [3, 3.8, 2.4],
    cuff: { fabric: GLOVE, share: 0.52, line: GLOVE.deep },
  },
  ARMS,
);
/** A rubber apron, its bib up to the chest, its hem at the knee. */
const apron = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  if (dir === "up") {
    // Two straps crossed, and the bow that ties it.
    const cross = [
      [-0.62, 0.34],
      [0.62, -0.34],
    ]
      .map(([a, b]) => {
        const p = [0, 0.5, 1].map((t) => {
          const { x, y } = on.spot(a! + (b! - a!) * t, 110 + 36 * t);
          return `${x.toFixed(1)} ${y.toFixed(1)}`;
        });
        return `M${p.join("L")}`;
      })
      .join("");
    return (
      line(cross, INK, 8) +
      line(cross, RUBBER.base, 5) +
      line(cross, RUBBER.light, 1, 0.6)
    );
  }
  const wide = dir === "left" ? 0.5 : 0.62,
    edge = (u: number) => smooth(on.down(u, 118, 164), false);
  const straps = [-0.4, 0.4]
    .map((u) =>
      smooth(on.down(c + u * (dir === "left" ? 0.7 : 1), 104, 122), false),
    )
    .join("");
  const shape = strip(on, [Math.max(-1, c - wide), c + wide], [119, 160]);
  return (
    line(straps, INK, 8) +
    line(straps, RUBBER.base, 5) +
    k.form(
      shape,
      k.linear(
        "apron",
        [72, 120, 126, 156],
        [
          [0, RUBBER.base],
          [0.3, RUBBER.light],
          [0.42, RUBBER.base],
          [1, RUBBER.deep],
        ],
      ),
      line(on.level(120.6, c - wide, c + wide), RUBBER.light, 2, 0.8) +
        stitches(
          edge(c + wide - 0.07) + edge(c - wide + 0.07),
          RUBBER.light,
          0.9,
        ),
    ) +
    [-0.4, 0.4]
      .map((u) => {
        const { x, y } = on.spot(c + u * (dir === "left" ? 0.7 : 1), 122);
        return dot(x, y, 2.7, 2.7, INK) + dot(x, y, 1.8, 1.8, "#f0c060");
      })
      .join("")
  );
};
const waistBelt = (dir: RedesignView) =>
  belt(SHIRT.on[sideOf(dir)], dir, {
    v: 147,
    wide: 4.6,
    leather: BELT,
    ink: INK,
    buckle:
      dir === "left"
        ? ""
        : path("M-4.6 -4.4H4.6V4.4H-4.6Z", "#f0c060", ' stroke-width="1.6"') +
          flat("M-2 -2H2V2H-2Z", BELT.deep),
  });
/** A rubber pad on the belt: no sparks from the coil on its tail. */
const OVER_TAIL = flapOverTail({
  top: 147,
  foot: 165.4,
  wide: [14.6, 18.4],
  cut: "round",
  cloth: RUBBER,
  worn: (_, on, edge) =>
    line(edge, BELT.base, 7) +
    line(edge, BELT.light, 1, 0.7) +
    stitches(edge, "#f0c060", 1) +
    [156.4, 160.6]
      .map((v) => line(on.level(v, -0.5, 0.5), RUBBER.light, 1.3, 0.7))
      .join(""),
  belt: { art: () => waistBelt("up"), at: [149.6, 155.8] },
});
const clothes = (k: Kit, dir: RedesignView) => {
  return (
    seat(k, dir, TWEED) +
    garment(k, dir, { cut: SHIRT, cloth: SHIRT_CLOTH, ink: INK }) +
    apron(k, dir) +
    waistBelt(dir)
  );
};
/** Its pack on the belt, the coil standing on it: on one hip, or behind. */
const PACK: Record<RedesignView, string> = {
  down: "translate(126 150) scale(.86)",
  left: "translate(122 150)",
  up: "translate(76 150)",
};
const pack = (k: Kit, dir: RedesignView) => group(beltCoil(k), PACK[dir]);

/** Like the coil: copper, not brass. */
const COPPER = { lit: "#ffe0b4", mid: "#d8823a", deep: "#7c3d18" };
const GOGGLES: RoundGoggles = {
  ring: { head: "coilemur", brow: 65, nape: 76, tall: 5.4, thick: 0.6 },
  keeps: { front: [100, 0.97], side: [100, 0.94] },
  strap: BELT,
  rim: COPPER,
  glass: ["#2c4a5c", "#a9d6de"],
  ink: INK,
  y: 59,
  apart: 13,
  size: 0.92,
  side: {
    near: { at: [77.4, 62], size: [6.8, 9.2], out: [-5, -2.2], lean: 22 },
    far: { at: [67, 63.4], size: [4.8, 8.2], out: [-4.2, -2], lean: 24 },
    metal: COPPER.mid,
  },
};

/** Coilemur "Tesla Coil": it only wanted a brighter reading lamp. */
export const TESLA_COIL: TailoredCostume = {
  overTail: OVER_TAIL,
  whole: true,
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, TWEED),
      ...gloved(sleeves(view), view, { cloth: GLOVE, ...ARMS }),
      body: { over: (k) => clothes(k, dir) + pack(k, dir) },
      head: { over: (k) => roundGoggles(k, dir, GOGGLES) },
      flame: { keep: "" },
    };
  },
};
