import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { stickInPaw, type HeldStick } from "../../alma-mexicana/held";
import { clothFill, fabric } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf, openVest } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { lapels, type OnFront } from "../props/lapels";
import { softGlow } from "../props/soft-glow";

const INK = "#331343";
const CRIMSON = fabric("silk", "#b3202e", {
    light: "#ff8a7a",
    deep: "#5c0a22",
  }),
  GILT = fabric("silk", "#f2c14e", { light: "#fff3b8", deep: "#a8641a" }),
  SHIRTING = fabric("cotton", "#fff4e2", { light: "#ffffff", deep: "#bd97a8" }),
  DARK = fabric("cotton", "#3a2440", { light: "#8d6fa0", deep: "#1c0f22" });
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#dbb2ed", mid: "#c17de0", deep: "#924cb2", ink: INK },
};
const LONG = 0.72;
const { front, left, side, far } = ARM_POSES.cindrake;
const sleeves = pairOfSleeves(
  {
    fabric: CRIMSON,
    ink: INK,
    ease: [2.8, 3, 3.6],
    cuff: { fabric: GILT, share: 0.18, line: GILT.light },
  },
  {
    front: endingAt(front, LONG),
    left: endingAt(left, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** A stage microphone, its grille at the top. */
const microphone = (k: Kit, long: number) => {
  const top = -long;
  return (
    k.form(
      `M-3 0L-4.6 ${top + 9}H4.6L3 0Q0 1.6 -3 0Z`,
      clothFill(k, "handle", GILT, [-4, 0, 5, 0]),
      line(`M-5 ${top + 13}H5`, GILT.deep, 1.4),
    ) +
    dot(0, top + 2, 9.4, 9.4, INK) +
    dot(
      0,
      top + 2,
      7.8,
      7.8,
      k.radial(
        "grille",
        [-3, top - 1, 12],
        [
          [0, "#ffffff"],
          [0.5, "#c9c3d8"],
          [1, "#6b6088"],
        ],
      ),
    ) +
    line(
      `M-6.6 ${top - 1.6}Q0 ${top + 1} 6.6 ${top - 1.6}M-7 ${top + 3}Q0 ${top + 6} 7 ${top + 3}M-3 ${top - 5}Q-5 ${top + 2} -2.6 ${top + 9}M3 ${top - 5}Q5 ${top + 2} 2.6 ${top + 9}`,
      "#574c74",
      0.9,
      0.8,
    ) +
    line(`M-6.6 ${top + 8.6}Q0 ${top + 11.4} 6.6 ${top + 8.6}`, INK, 5) +
    line(`M-6.2 ${top + 8.6}Q0 ${top + 11} 6.2 ${top + 8.6}`, GILT.base, 2.8)
  );
};
const MIC: Record<RedesignView, HeldStick> = {
  down: { foot: [59, 165], top: [42, 121], at: [54, 152], wrist: [63, 141] },
  left: { foot: [66, 162], top: [42, 124], at: [58.6, 150], wrist: [70, 140] },
  up: { foot: [141, 165], top: [158, 121], at: [146, 152], wrist: [137, 141] },
};
const mic = stickInPaw("microphone", PAW, microphone, MIC);

/** Turned back like flames: three tongues licking outward from each edge. */
const FLAMES: readonly OnFront[] = [
  [0.2, 105],
  [0.26, 142],
  [0.42, 133],
  [0.4, 137],
  [0.62, 125],
  [0.56, 129],
  [0.74, 113],
  [0.56, 105],
];
const HEM = 148;
const coat = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  return (
    garment(k, dir, {
      cut: SHIRT,
      cloth: SHIRTING,
      ink: INK,
      sewnOn: () =>
        dir === "up"
          ? ""
          : seam(on.down(c, 122, 150), SHIRTING, 1.2) +
            [131, 138, 145]
              .map((v) => {
                const { x, y } = on.spot(c, v);
                return dot(x, y, 2, 2, INK) + dot(x, y, 1.3, 1.3, GILT.base);
              })
              .join("") +
            flat(on.band(151, 170), DARK.base) +
            line(on.level(150.6), GILT.deep, 5.4) +
            line(on.level(150.6), GILT.base, 3.6),
    }) +
    openVest(k, dir, on, {
      cloth: CRIMSON,
      hem: dir === "up" ? 157 : HEM,
      gap: [0.2, 0.4],
      edge: GILT.base,
      sewnOn: () =>
        dir === "up"
          ? seam(on.down(0, 110, 142), CRIMSON, 1.3) +
            [-0.2, 0.2]
              .map((u) => {
                const { x, y } = on.spot(u, 141);
                return (
                  dot(x, y, 2.7, 2.7, INK) + dot(x, y, 1.8, 1.8, GILT.base)
                );
              })
              .join("")
          : "",
    }) +
    lapels(k, dir, on, GILT, FLAMES, (at) =>
      line(
        `M${at([0.3, 134])}Q${at([0.36, 126])} ${at([0.58, 126])}M${at([0.32, 122])}Q${at([0.4, 116])} ${at([0.64, 115])}`,
        GILT.deep,
        1.3,
        0.8,
      ),
    ) +
    (dir === "up" ? "" : cravat(k, dir))
  );
};
const cravat = (k: Kit, dir: RedesignView) => {
  const x = dir === "left" ? 84 : 100,
    half = dir === "left" ? 0.72 : 1;
  const at = (dx: number, y: number) => `${x + dx * half} ${y}`;
  return (
    path(
      `M${at(-6, 114)}H${x + 6 * half}L${at(8, 132)}Q${at(4, 130)} ${at(2, 135)}Q${at(-1, 131)} ${at(-4, 134)}Q${at(-5, 130)} ${at(-8, 131)}Z`,
      SHIRTING.base,
      ' stroke-width="1.8"',
    ) +
    line(
      `M${at(-2, 124)}L${at(-3, 131)}M${at(2, 124)}L${at(3, 131)}`,
      SHIRTING.deep,
      1.1,
    ) +
    // The fire opal that holds it.
    softGlow(
      k,
      { at: [x, 124], r: 11, color: "#ffb03c" },
      dot(x, 124, 4.2 * half, 4.2, INK) +
        dot(x, 124, 3 * half, 3, "#ff7a3c") +
        dot(x - 0.8 * half, 123, 1.1, 1.1, "#fff0c0"),
    )
  );
};
/** The coat's two tails, behind the legs from the front. */
const TAILS: Record<RedesignView, readonly string[]> = {
  down: ["M69 146L61 169L77 170L86 152Z", "M131 146L139 169L123 170L114 152Z"],
  left: ["M108 146L118 169L133 170L141 161L133 146Z"],
  up: [],
};
/** From behind they fall from the waist, parted. */
const BACK = [
  "M70 150Q66 162 68 168L84 171L99 152Z",
  "M130 150Q134 162 132 168L116 171L101 152Z",
];
const tails = (k: Kit, cuts: readonly string[]) =>
  cuts
    .map((d, i) =>
      k.form(
        d,
        clothFill(k, `tail${i}`, CRIMSON, [70, 146, 132, 168]),
        line(d, GILT.base, 4),
      ),
    )
    .join("");

/**
 * Cindrake "Pyro Headliner": the last act of the night in a crimson tailcoat,
 * its gold lapels cut like flames, the microphone in its fist.
 */
export const CINDRAKE: TailoredCostume = {
  bareWrists: true,
  dress: (view) => {
    const { dir } = view,
      legs = trousersOf(dir, DARK);
    return {
      ...legs,
      legL: { ...legs.legL, under: (k) => tails(k, TAILS[dir]) },
      ...holding(sleeves(view), mic(view)),
      body: {
        over: (k) =>
          seat(k, dir, DARK) +
          (dir === "up" ? tails(k, BACK) : "") +
          coat(k, dir),
      },
    };
  },
};
