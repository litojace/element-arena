import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { fabric } from "../../fabric";
import { foldedSleeves } from "../../folded-sleeves";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seatOf, trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";

const INK = "#3e1a10";
const WOOL = fabric("cotton", "#f6e2c4", { light: "#fffaf0", deep: "#b98d68" }),
  RUST = fabric("cotton", "#a63f24", { light: "#f0916a", deep: "#66200f" }),
  CORD = fabric("cotton", "#7a4a34", { light: "#c4906e", deep: "#4a2a1c" });

/** A cable down the wool: two strands that cross and cross again. */
const cable = (on: Drape, u: number, from: number, to: number, wide = 3) => {
  const strand = (way: 1 | -1) =>
    smooth(
      on
        .down(u, from, to, 13)
        .map(([x, y], i): Pt => [
          x + way * wide * Math.sin((i * Math.PI) / 2.4),
          y,
        ]),
      false,
    );
  return [1, -1]
    .map((way) => {
      const d = strand(way as 1 | -1);
      return line(d, WOOL.deep, 4.6) + line(d, WOOL.light, 2.7);
    })
    .join("");
};
const ribbed = (on: Drape, from: number, to: number) =>
  Array.from({ length: 17 }, (_, i) =>
    smooth(on.down(-0.96 + i * 0.12, from, to), false),
  ).join("");
const sweater = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: WOOL,
      ink: INK,
      folds: [],
      sewnOn: () =>
        (dir === "left" ? [c, 0.1, 0.66] : [-0.62, 0, 0.62])
          .map((u) => cable(on, u, 114, 148))
          .join("") +
        flat(on.band(150, 164), RUST.base) +
        line(on.level(150), INK, 1.6) +
        line(ribbed(on, 151, 164), RUST.deep, 1.4),
    }) + rollNeck(k, dir)
  );
};
const NECK: Record<RedesignView, string> = {
  down: "M75 107Q100 120 125 107L128 117Q100 134 72 117Z",
  left: "M77 108Q99 120 122 106L125 116Q99 133 74 118Z",
  up: "M75 110Q100 120 125 110L128 120Q100 131 72 120Z",
};
const rollNeck = (k: Kit, dir: RedesignView) =>
  k.form(
    NECK[dir],
    k.linear(
      "neck",
      [74, 110, 126, 126],
      [
        [0, RUST.light],
        [0.4, RUST.base],
        [1, RUST.deep],
      ],
    ),
    line(
      Array.from({ length: 11 }, (_, i) => `M${76 + i * 4.8} 108V130`).join(""),
      RUST.deep,
      1.3,
      0.8,
    ),
  );
const sleeves = foldedSleeves({
  cut: {
    fabric: WOOL,
    ink: INK,
    ease: [2.6, 2.8, 3],
    cuff: { fabric: RUST, share: 0.2, line: RUST.deep },
  },
  wrist: 0.6,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});

/** A bobble hat, its cuff turned up; the ears come out at its sides. */
const HAT: CloseCap = {
  head: "pyranda",
  cloth: RUST,
  brow: 64,
  nape: 71,
  top: 41,
  past: 1,
  full: 0.56,
  worn: (_, on) => {
    const cuff = smooth(
      on.edge.map(([x, y]): Pt => [x, y - 4]),
      false,
    );
    const ribs = Array.from({ length: 19 }, (_, i) => {
      const [x, y] = on.rib(-0.94 + i * 0.104).at(-1)!;
      return `M${x.toFixed(1)} ${(y - 7.6).toFixed(1)}V${y.toFixed(1)}`;
    }).join("");
    return (
      [-0.5, 0, 0.5]
        .map((u) => line(smooth(on.rib(u), false), RUST.deep, 2, 0.75))
        .join("") +
      line(cuff, INK, 12.4) +
      line(cuff, WOOL.base, 9.4) +
      line(ribs, WOOL.deep, 1.3, 0.9)
    );
  },
};
const bobble = (x: number) => {
  const tufts = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return [x + Math.cos(a) * 5.4, 37 + Math.sin(a) * 5] as const;
  });
  return (
    tufts.map(([a, b]) => dot(a, b, 4.6, 4.6, INK)).join("") +
    tufts.map(([a, b]) => dot(a, b, 3, 3, WOOL.deep)).join("") +
    dot(x, 36.6, 6.4, 6, WOOL.base) +
    dot(x - 1.8, 34.4, 2.6, 2.2, "#ffffff", 0.9)
  );
};
const hat = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, HAT) + bobble(dir === "left" ? 97 : 100);

/** A stout enamel mug, its cocoa to the brim and two marshmallows in it; its middle at (0, 0). Its handle is turned to us, between the paws. */
/** Two curls off the cocoa, short of its chin. */
const STEAM = "M5 -14Q2.6 -16.4 5 -18.6T5 -23M10 -13Q8 -15 10 -17T10 -20.6";
const EAR = "M1 -3.4Q2 2.6 1 8.4";
const mug = (k: Kit) =>
  k.form(
    "M-14.6 -10Q-17 3 -11 12.6Q0 16 11 12.6Q17 3 14.6 -10Z",
    k.linear(
      "mug",
      [-15, 0, 15, 0],
      [
        [0, "#ff9a74"],
        [0.32, "#c94a2c"],
        [1, "#7a2412"],
      ],
    ),
    line("M-16 1Q0 6.4 16 1", "#fff0dc", 3.6) +
      flat(
        "M-11.6 -6Q-12.6 1 -9.8 7L-7.4 6.6Q-9.6 0 -8.8 -5.6Z",
        "#ffffff",
        0.5,
      ),
  ) +
  line(EAR, INK, 6.6) +
  line(EAR, "#e06a48", 3.6) +
  dot(0, -10, 15.8, 5.4, INK) +
  dot(0, -10.2, 14.2, 4.2, "#fff0dc") +
  dot(0, -9.8, 12.2, 3.2, "#7a3b1e") +
  // Steam, and no light: the flame on its tail is the one it has.
  line(STEAM, "#ffffff", 2.2, 0.75) +
  path(
    "M-6.4 -13Q-6 -14.6 -4 -14.6L1.4 -14Q3 -13.6 2.8 -12L2.4 -9.6Q2 -8.4 .4 -8.6L-5 -9.4Q-6.6 -9.8 -6.4 -11.4Z",
    "#fffaf0",
    ` stroke="${INK}" stroke-width="1.3"`,
  ) +
  line("M-5.4 -12.2L1.8 -11.4", "#d9b795", 1);
const HELD: Record<"down" | "left", string> = {
  down: "translate(100 137)",
  left: "translate(76 137) scale(.88 1)",
};
const cocoa = (dir: "down" | "left") => (k: Kit) =>
  heldUp(slungProp("mug", group(mug(k), HELD[dir])));

/** Pyranda "Fireside Knit": three cups in, and it still says it isn't cold. */
export const FIRESIDE_KNIT: TailoredCostume = {
  overTail: { hem: [157, 160], longer: 8 },
  whole: true,
  heldOff: true,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...trousersOf(dir, CORD),
      ...worn,
      ...(dir !== "up" && {
        armR: {
          ...worn.armR,
          under: (k: Kit) => cocoa(dir)(k) + (worn.armR?.under?.(k) ?? ""),
        },
      }),
      body: { over: (k) => seatOf(k, dir, CORD) + sweater(k, dir) },
      flame: { over: (k) => hat(k, dir) },
    };
  },
};
