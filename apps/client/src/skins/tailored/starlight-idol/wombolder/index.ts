import { dot, group, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { stickInPaw } from "../../alma-mexicana/held";
import type { Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { stitches } from "../../folds";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { belt } from "../../stars-stripes/props/belt";
import { openVest } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { headband } from "../props/headband";
import { lapels, type OnFront } from "../props/lapels";
import { softGlow } from "../props/soft-glow";

const INK = "#070a13";
const DENIM = fabric("cotton", "#2f3448", {
    light: "#98a4cc",
    deep: "#12141f",
  }),
  TEE = fabric("cotton", "#e9e6ee", { light: "#ffffff", deep: "#8f8ba6" }),
  JEANS = fabric("cotton", "#4a5574", { light: "#a9b8e0", deep: "#222a42" }),
  RED = fabric("cotton", "#d8263a", { light: "#ff9a94", deep: "#7a0f26" });
const STEEL = "#e8edf4",
  CRYSTAL = "#8fe8d8";
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#a4c0db", mid: "#5c75b1", deep: "#30437b", ink: INK },
};
const { front, side } = ARM_POSES.wombolder;
const ROLLED = 0.62;
/** Pushed up over the wrists, out of the way of the beat. */
const sleeves = sleevesPawOut(
  {
    fabric: TEE,
    ink: INK,
    ease: [2.6, 3.2, 3],
    cuff: { fabric: TEE, share: 0.18, line: RED.base },
  },
  { front, side, long: ROLLED },
);

// ---------------------------------------------------------- The drumsticks
/** One stick from its butt at (0, 0): pale wood, a crystal for its bead. */
const drumstick = (k: Kit, name: string, long: number) =>
  line(`M0 0V${-long + 8}`, INK, 6.6) +
  line(`M0 0V${-long + 8}`, "#e3b078", 4.2) +
  line(`M-1 -1V${-long + 9}`, "#ffe3b4", 1.2) +
  line("M0 0V-9", RED.base, 4.2) +
  softGlow(
    k,
    { name: `${name}glow`, at: [0, -long], r: 13, color: "#b8fff4" },
    k.form(
      `M0 ${-long - 6}L5 ${-long + 1}L3.4 ${-long + 9}H-3.4L-5 ${-long + 1}Z`,
      k.linear(
        name,
        [-5, -long - 6, 5, -long + 9],
        [
          [0, "#ffffff"],
          [0.45, CRYSTAL],
          [1, "#2f9f9a"],
        ],
      ),
      line(
        `M0 ${-long - 6}L-1 ${-long + 9}M-5 ${-long + 1}L-.6 ${-long + 3}L5 ${-long + 1}`,
        "#ffffff",
        1,
        0.85,
      ),
    ),
  );
/** Both in one fist, crossing where it closes. */
const pair = (k: Kit, long: number) => {
  const grip = -long * 0.24;
  const turned = (name: string, turn: number) =>
    group(drumstick(k, name, long), `rotate(${turn} 0 ${grip.toFixed(1)})`);
  return turned("beada", 15) + turned("beadb", -11);
};
const sticks = stickInPaw("drumsticks", PAW, pair, {
  down: {
    foot: [64.5, 159.9],
    top: [44.5, 106.9],
    at: [59.5, 146.9],
    wrist: [68.5, 135.9],
  },
  left: {
    foot: [71.7, 157.6],
    top: [42.7, 109.6],
    at: [64.7, 146],
    wrist: [71.8, 136],
  },
  up: {
    foot: [135.5, 159.9],
    top: [155.5, 106.9],
    at: [140.5, 146.9],
    wrist: [131.5, 135.9],
  },
});

// ---------------------------------------------------------------- The vest
const HEM = 149;
const LAPEL: readonly OnFront[] = [
  [0.3, 105],
  [0.32, 127],
  [0.62, 119],
  [0.52, 115.6],
  [0.66, 111],
  [0.56, 105],
];
const studs = (
  on: Drape,
  v: number,
  from: number,
  to: number,
  step: number,
) => {
  let row = "";
  for (let u = from; u <= to; u += step) {
    const { x, y, narrow } = on.spot(u, v);
    row +=
      dot(x, y, 2.2 * narrow, 2.2, INK) +
      dot(x - 0.2, y - 0.3, 1.5 * narrow, 1.5, STEEL);
  }
  return row;
};
const vest = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: TEE,
      ink: INK,
      sewnOn: () =>
        belt(on, dir, {
          v: 152,
          wide: 4.6,
          leather: RED,
          ink: INK,
          below: { fill: JEANS.base, to: 170 },
          buckle: path(
            "M-4.4 -3.4H4.4V3.4H-4.4Z",
            STEEL,
            ` stroke="${INK}" stroke-width="1.6"`,
          ),
        }),
    }) +
    openVest(k, dir, on, {
      cloth: DENIM,
      hem: HEM,
      gap: [0.28, 0.42],
      edge: DENIM.light,
      sewnOn: () =>
        stitches(on.level(124), DENIM.light, 0.9) +
        studs(on, HEM - 4, -0.92, 0.94, 0.155),
    }) +
    lapels(k, dir, on, DENIM, LAPEL, (at) => {
      const [x, y] = at([0.52, 111]).split(" ").map(Number);
      return dot(x, y, 1.4, 1.4, STEEL);
    })
  );
};

// ------------------------------------------------------------- The bandana
const RING = {
  head: "wombolder",
  brow: 67,
  nape: 75,
  tall: 8,
  thick: 1.2,
} as const;
/** The knot and its two ends, at the back of the head. */
const knot = (k: Kit, dir: RedesignView) => {
  if (dir === "down") return "";
  const [x, y] = dir === "left" ? [140, 72] : [100, 78];
  const ends =
    dir === "left"
      ? ["M0 0Q8 4 9 17L2 15Q0 8 -2 2Z", "M0 0Q13 0 18 10L12 13Q7 5 -1 3Z"]
      : ["M0 0Q-9 5 -10 18L-3 16Q-1 8 1 2Z", "M0 0Q9 5 11 16L4 17Q1 8 -1 2Z"];
  return group(
    ends
      .map((d, i) => path(d, clothFill(k, `end${i}`, RED, [-6, 0, 12, 16])))
      .join("") +
      dot(0, 0, 4.6, 4, INK) +
      dot(0, 0, 3.2, 2.7, RED.base),
    `translate(${x} ${y})`,
  );
};
const bandana = (k: Kit, dir: RedesignView) =>
  headband(
    k,
    dir,
    RING,
    RED,
    (run) =>
      `<path d="${run(0.56)}" fill="none" stroke="#fff4ec" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0 6.4" stroke-dashoffset="-3"/>` +
      line(run(0.9), RED.deep, 1.2, 0.8),
  ) + knot(k, dir);

/**
 * Wombolder "Bedrock Drummer": the beat under every song, in a studded denim
 * vest, a crystal on the tip of each drumstick.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, JEANS),
      ...holding(sleeves(view), sticks(view)),
      body: { over: (k) => seat(k, dir, JEANS) + vest(k, dir) },
      // On the head, so the ears stand out past it.
      head: { over: (k) => bandana(k, dir) },
      flame: { keep: "" },
    };
  },
};
