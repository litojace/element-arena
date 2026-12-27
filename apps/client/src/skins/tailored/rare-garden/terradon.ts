import { group, line, path, smooth } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { sideOf } from "../alma-mexicana/garment";
import { sewn, type Drape } from "../drape";
import { clothFill, fabric } from "../fabric";
import { fold, headShade, stitches } from "../folds";
import { cutTo, FRONT } from "../nova-vanguard/kit/cuts";
import { sides } from "../props/tilted-ring";
import type { Kit, TailoredCostume } from "../types";
import { panel } from "./kit/panel";

const INK = "#3a2614",
  THREAD = "#8a6a3c";
const HEMP = fabric("cotton", "#f3e8c8", { light: "#fffdf0", deep: "#b89a68" }),
  BARK = fabric("cotton", "#8a5a34", { light: "#d9a268", deep: "#4a2a16" });
const ON = cutTo({ hem: 160, wide: [35, 34] }).on;

/** Snips in the pocket, their loops out of it. */
const snips =
  [-2.6, 2.6]
    .map(
      (x) =>
        `<ellipse cx="${x}" cy="-8" rx="2.7" ry="3.8" fill="none" stroke="${INK}" stroke-width="3.8"/><ellipse cx="${x}" cy="-8" rx="2.7" ry="3.8" fill="none" stroke="#b9c4c8" stroke-width="1.8"/>`,
    )
    .join("") + line("M-1.4 -4.6L0 -1L1.4 -4.6", INK, 3);
const pocket =
  snips +
  path(
    "M-9 -3.4H9V6Q0 9.6 -9 6Z",
    HEMP.base,
    ` stroke="${THREAD}" stroke-width="1.6" stroke-linejoin="round"`,
  ) +
  line("M-8 -.8H8", THREAD, 1, 0.8);
const straps = (on: Drape, c: number, far: number) =>
  ([-1, 1] as const)
    .map((way) => {
      const from = on.spot(c + way * 0.36 * (way < 0 ? far : 1), 127),
        to = on.spot(c + way * 0.5 * (way < 0 ? far : 1), 106);
      const d = `M${from.x} ${from.y}L${to.x} ${to.y}`;
      return (
        line(d, INK, 8.6) +
        line(d, BARK.base, 5.6) +
        line(d, BARK.light, 1, 0.6)
      );
    })
    .join("");
const apron = (k: Kit, dir: RedesignView) => {
  const on = ON[sideOf(dir)];
  const tie = line(on.level(142), INK, 7) + line(on.level(142), BARK.base, 4.2);
  // The shell hangs over the rest of it.
  if (dir === "up") return tie;
  const c = FRONT[dir],
    far = dir === "left" ? 0.7 : 1;
  const cloth = panel(on, {
    at: c,
    far,
    half: [
      [125, 0.4],
      [134, 0.43],
      [141, 0.62],
      [150, 0.74],
      [158, 0.76],
    ],
  });
  return (
    straps(on, c, far) +
    tie +
    k.form(
      cloth.shape,
      clothFill(k, "apron", HEMP, [74, 126, 126, 156]),
      fold(k, "a0", on.down(c - 0.42 * far, 143, 164), 5, HEMP, {
        depth: 0.6,
      }) +
        fold(k, "a1", on.down(c + 0.44, 143, 164), 5, HEMP, { depth: 0.6 }) +
        line(cloth.level(141.6, 0.66), HEMP.deep, 3.4, 0.5) +
        stitches(cloth.level(155.4, 0.72), THREAD, 1) +
        stitches(cloth.level(128, 0.36), THREAD, 1) +
        headShade(k, HEMP, [112, 132]),
    ) +
    sewn(pocket, on.spot(c, 148), 0.96)
  );
};

/** One flat cloud of leaves on the little tree. */
const CLOUD =
  "M-13 3Q-16 -3 -10 -5.4Q-7.6 -11 -0.6 -9.4Q6 -11.4 9 -5.8Q15.6 -4 13 3Q0 6.6 -13 3Z";
const cloud = (k: Kit, name: string, x: number, y: number, size: number) =>
  group(
    path(
      CLOUD,
      k.linear(
        name,
        [-6, -10, 6, 5],
        [
          [0, "#b4dc6c"],
          [0.5, "#5f9f3e"],
          [1, "#2f6530"],
        ],
      ),
      ` stroke="${INK}" stroke-width="2"`,
    ) +
      line(
        "M-8 -2Q-6 -5.6 -3 -3.6M-1 -5Q2 -8 4.4 -5M5 -1.4Q8 -3.8 10 -1.6M-4 1Q-1 -1.6 2 .6",
        "#d9f09a",
        1.2,
        0.85,
      ),
    `translate(${x} ${y}) scale(${size})`,
  );
/** An old tree a hand high, rooted in moss on the crown of its head. */
const bonsai = (k: Kit, dir: RedesignView) => {
  const [a, b] = sides("terradon", dir, 60),
    m = (a + b) / 2;
  const trunk = smooth(
      [
        [2, 0],
        [6, -9],
        [-2, -17],
        [1, -27],
      ],
      false,
    ),
    boughs = "M4.6 -11Q11 -13 14 -17M-1.4 -16Q-9 -17 -13 -21",
    roots = "M2 -2Q-5 -1 -9 3M2 -2Q8 -1 12 3";
  const art =
    line(roots + trunk + boughs, INK, 8.4) +
    line(roots + boughs, BARK.base, 4.4) +
    line(trunk, BARK.base, 5.4) +
    line(trunk, BARK.light, 1.5, 0.8) +
    path(
      "M-19 4Q-16 -1.6 -10 0Q-4 -3 1 0Q8 -3 12 0Q18 -1 20 4Q0 10 -19 4Z",
      "#6aa83e",
      ` stroke="${INK}" stroke-width="2"`,
    ) +
    line("M-13 2.4Q-9 .4 -6 2.4M4 2.6Q8 .4 12 2.4", "#c4e67e", 1.3, 0.9) +
    cloud(k, "leafa", -14, -23, 0.72) +
    cloud(k, "leafb", 16, -19, 0.66) +
    cloud(k, "leafc", 2, -31, 0.98);
  return group(art, `translate(${m} 55)${dir === "up" ? " scale(-1 1)" : ""}`);
};

/**
 * Terradon "Bonsai": the tree on its head is older than the apron, and the
 * apron is old: undyed hemp, with its snips in the pocket.
 */
export const TERRADON: TailoredCostume = {
  dress: ({ dir }) => ({
    body: { over: (k) => apron(k, dir) },
    flame: { keep: "", over: (k) => bonsai(k, dir) },
  }),
};
