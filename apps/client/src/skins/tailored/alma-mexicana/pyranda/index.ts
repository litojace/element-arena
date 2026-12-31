import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { fabric } from "../../fabric";
import { foldedSleeves } from "../../folded-sleeves";
import { flapOverTail } from "../../over-tail/flap";
import { seatOf, trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { downAt, garment, SHIRT, sideOf } from "../garment";
import { neckKerchief } from "../props/paliacate";
import { STRAW, strawHat, type StrawHat } from "../props/straw-hat";

const INK = "#4a260c";
const SHIRTING = fabric("cotton", "#fff3e0", {
    light: "#ffffff",
    deep: "#c08d7c",
  }),
  JEANS = fabric("cotton", "#3d63b4", { light: "#9fc4ff", deep: "#1c2e68" }),
  APRON = fabric("cotton", "#ffffff", { light: "#ffffff", deep: "#a99bb4" }),
  RED = fabric("cotton", "#dc2f45", { light: "#ff9a8c", deep: "#7c0f27" }),
  GREEN = fabric("cotton", "#2f9a5c", { light: "#a2ec9c", deep: "#125038" });

/** Red checks: bands across and down, darker where they cross. */
const checks = (on: Drape) =>
  [112, 121, 130, 139, 148, 157]
    .map((v) => line(on.level(v), RED.base, 3, 0.62))
    .join("") +
  [-0.88, -0.6, -0.3, 0, 0.3, 0.6, 0.88]
    .map((u) => line(downAt(on, u, 104, 164), RED.base, 3, 0.62))
    .join("");
/** Where the apron is tied. */
const V = 143;
/** Its bow behind, with two broad ends, a red band along each. */
const OVER_TAIL = flapOverTail({
  top: 142,
  foot: 165,
  wide: [8, 18.4],
  cloth: APRON,
  worn: (_, on) =>
    line(on.level(161.4), RED.base, 2.4) + line(on.level(158), RED.base, 1.1),
  hungBy: (k) =>
    k.form(
      `M100 ${V}Q90 ${V - 9} 84 ${V - 4}Q84 ${V + 5} 100 ${V}Q116 ${V + 5} 116 ${V - 4}Q110 ${V - 9} 100 ${V}Z`,
      APRON.base,
      "",
    ) +
    dot(100, V, 3.4, 3.4, INK) +
    dot(100, V, 2.2, 2.2, APRON.base),
});
/** An apron to the waist, its strings tied in a bow behind. */
const apron = (k: Kit, on: Drape, dir: RedesignView) => {
  if (dir === "up")
    return line(on.level(V), INK, 4.6) + line(on.level(V), APRON.base, 2.8);
  const [from, to] = dir === "left" ? [-0.98, 0.16] : [-0.7, 0.7];
  const a = on.spot(from, V),
    c = on.spot(to, 160);
  const shape = `${smooth(on.along(V, from, to), false)}${smooth(on.down(to, V, 160), false).replace("M", "L")}${smooth([...on.along(160, from, to)].reverse(), false).replace("M", "L")}${smooth(on.down(from, V, 160).reverse(), false).replace("M", "L")}Z`;
  const [p, q] = [
    on.spot((from + to) / 2 - 0.26, 151),
    on.spot((from + to) / 2 + 0.26, 151),
  ];
  return (
    line(on.level(V), INK, 4.6) +
    line(on.level(V), APRON.base, 2.8) +
    k.form(
      shape,
      k.linear(
        "apron",
        [a.x, V, c.x, 162],
        [
          [0, "#ffffff"],
          [0.6, "#fbf3f0"],
          [1, "#d4c5d2"],
        ],
      ),
      line(on.level(157, from, to), RED.base, 1.6) +
        line(
          `M${p.x} ${p.y}Q${(p.x + q.x) / 2} ${p.y + 2} ${q.x} ${q.y}`,
          APRON.deep,
          1.3,
        ),
    )
  );
};
const KERNELS = [-4.6, 0, 4.6];
/** An elote: the cob on its stick, crema, crumbled cheese and red chile on it. */
const elote = () => {
  const cob =
    "M-8.6 -2Q-10 -20 -5.6 -30Q0 -37.4 5.6 -30Q10 -20 8.6 -2Q0 3 -8.6 -2Z";
  const rows = Array.from({ length: 5 }, (_, r) =>
    KERNELS.map((x) =>
      dot(x + (r % 2 ? 1.2 : -1), -3.4 - r * 4.6, 2.3, 2.1, "#fff0a0"),
    ).join(""),
  ).join("");
  return (
    line("M0 -2V16", INK, 5.6) +
    line("M0 -2V16", "#e0b06a", 3.4) +
    path(cob, "#f2a51e") +
    rows +
    path(
      "M-8 -21Q-8 -30 -4.6 -31.6Q0 -37 4.6 -31.6Q8.6 -29 8.4 -20Q6 -16 4 -20Q2 -12.6 -1 -19Q-4 -14 -8 -21Z",
      "#fff9ea",
      ' stroke-width="1.1"',
    ) +
    [
      [-4, -27],
      [1, -31],
      [4.6, -25],
      [0, -23],
      [-1.4, -28],
    ]
      .map(([x, y]) => dot(x, y, 1, 1, "#e2342a"))
      .join("") +
    // The husk folded down round the stick.
    path(
      "M0 3Q-13 2 -13.6 -9Q-6.6 -6.6 -3 -.6Q0 -6 3 -.6Q6.6 -6.6 13.6 -9Q13 2 0 3Z",
      GREEN.base,
      ' stroke-width="1.8"',
    ) +
    line("M-10.6 -5.6Q-7 0 -2 1M10.6 -5.6Q7 0 2 1", GREEN.light, 1.2)
  );
};
const HELD: Record<RedesignView, string> = {
  down: "translate(100 149) rotate(10) scale(.92)",
  left: "translate(74 149) rotate(-16) scale(.92)",
  up: "",
};
const HAT: StrawHat = {
  head: "pyranda",
  straw: STRAW,
  y: 60,
  brim: 12,
  crown: 19,
  cut: [0.62, 0.88],
  dome: 7,
  band: { cloth: GREEN, wide: 5 },
};
const sleeves = foldedSleeves({
  cut: {
    fabric: SHIRTING,
    ink: INK,
    ease: [2.6, 2.6, 3],
    // The same checks, across the arm and along it.
    worn: (spots) =>
      [1, 3, 5, 7]
        .map((i) => {
          const { x, y, half, dx, dy } = spots[i],
            w = half + 4;
          return line(
            `M${x - dy * w} ${y + dx * w}L${x + dy * w} ${y - dx * w}`,
            RED.base,
            2.8,
            0.62,
          );
        })
        .join("") +
      line(
        smooth(
          spots.map(({ x, y }): Pt => [x, y]),
          false,
        ),
        RED.base,
        2.8,
        0.62,
      ),
    cuff: { fabric: RED, share: 0.16, line: RED.light },
  },
  wrist: 0.66,
  span: [70, 122, 132, 148],
  shade: [112, 130],
});

/**
 * Pyranda "Elotero": the corn seller of the evening square, an elote ready on
 * its stick.
 */
export const PYRANDA: TailoredCostume = {
  overTail: OVER_TAIL,
  earThrough: false,
  dress: (view) => {
    const { dir } = view;
    const on = SHIRT.on[sideOf(dir)];
    return {
      ...trousersOf(dir, JEANS),
      ...sleeves(view),
      body: {
        over: (k) =>
          seatOf(k, dir, JEANS) +
          garment(k, dir, {
            cut: SHIRT,
            cloth: SHIRTING,
            ink: INK,
            sewnOn: () => checks(on),
          }) +
          apron(k, on, dir) +
          neckKerchief(k, dir, RED) +
          (dir === "up" ? "" : group(elote(), HELD[dir])),
      },
      flame: { over: (k) => strawHat(k, dir, HAT) },
    };
  },
};
