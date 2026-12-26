import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bagSleeves, loafShoulders } from "../../bag-sleeves";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import type { Kit, TailoredCostume } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { CUT } from "../../wa-no-kokoro/sunbara/yukata";
import { EDGE, INK, VELVET } from "../kit/cloth";
import { constellation, type Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { bound } from "../kit/trim";

type Side = "front" | "side";
const SHADE = [114, 134] as const;
/** Round a loaf of a body, down to the floor. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [165, 47.4, 152.6, 6],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [165, 61.8, 156, 6],
  ]),
};
/** What is worn of it: two fronts hung open, or the whole back. */
const PARTS: Record<RedesignView, readonly { shape: string; edge: string }[]> =
  {
    down: [
      {
        shape:
          "M72 111H92Q86 138 84 169Q64 168 47.4 165Q49 153 53.4 138Q60 122 72 111Z",
        edge: "M92 111Q86 138 84 169Q64 168 47.4 165",
      },
      {
        shape:
          "M128 111H108Q114 138 116 169Q136 168 152.6 165Q151 153 146.6 138Q140 122 128 111Z",
        edge: "M108 111Q114 138 116 169Q136 168 152.6 165",
      },
    ],
    left: [
      {
        shape:
          "M90 111H121Q140 122 149 136Q154 151 156 165Q128 171.4 92 170Q86 140 90 111Z",
        edge: "M90 111Q86 140 92 170Q128 171.4 156 165",
      },
    ],
    up: [
      {
        shape:
          "M72 111L128 111Q140 122 146.6 138Q151 153 152.6 165Q126 171 100 171Q74 171 47.4 165Q49 153 53.4 138Q60 122 72 111Z",
        edge: "M152.6 165Q126 171 100 171Q74 171 47.4 165",
      },
    ],
  };
/** A low rise over a level line. */
const DAWN: Constellation = {
  dots: [
    [-9, 3, 1.6],
    [-5, -1, 1.3],
    [0, -3, 1.9],
    [5, -1, 1.3],
    [9, 3, 1.6],
  ],
  runs: [[4, 0, 1, 2, 3, 4]],
};
const DIADEM: Diadem = {
  head: "sunbara",
  brow: 71,
  nape: 76,
  dip: -3,
  crystals: [
    { round: 0, tall: 13, wide: 14, cut: "round" },
    { round: -20, tall: 10.4, wide: 12, cut: "round" },
    { round: 20, tall: 10.4, wide: 12, cut: "round" },
    { round: -38, tall: 8, wide: 10, cut: "round" },
    { round: 38, tall: 8, wide: 10, cut: "round" },
  ],
};
const FOLDS: Record<RedesignView, readonly number[]> = {
  down: [-0.72, -0.44, 0.44, 0.72],
  left: [0.1, 0.46, 0.76],
  up: [-0.72, -0.3, 0.3, 0.72],
};
const mantle = (k: Kit, dir: RedesignView) => {
  const on = ROUND[dir === "left" ? "side" : "front"];
  return PARTS[dir]
    .map(({ shape, edge }, i) =>
      k.form(
        shape,
        clothFill(k, `mantle${i}`, VELVET, [48, 128, 152, 152]),
        FOLDS[dir]
          .map((u, n) =>
            fold(k, `m${i}${n}`, on.down(u, 138, 172), 8, VELVET, {
              depth: 0.7,
            }),
          )
          .join("") +
          (dir === "down" ? loafShoulders(k, VELVET) : "") +
          fading(
            k,
            `far${i}`,
            on.down(0.99, 120, 170),
            12,
            VELVET.deep,
            0.5,
            true,
          ) +
          bound(edge, 2.8) +
          (dir === "up" || (dir === "down" && i === 0)
            ? ""
            : constellation(
                on,
                DAWN,
                [dir === "left" ? 0.36 : 0.5, 158.4],
                0.95,
              )) +
          headShade(k, VELVET, SHADE),
      ),
    )
    .join("");
};
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, VELVET.deep, 7.4, 0.6) +
    line(d, EDGE.base, 4.4) +
    line(d, EDGE.light, 1.4)
  );
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: VELVET,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: EDGE, share: 0.1, line: EDGE.light },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
/** The dark of the lining, seen past the open fronts behind its paws. */
const lining = (dir: RedesignView) =>
  dir === "down"
    ? flat("M84 106H116V121Q100 127 84 121Z", VELVET.deep, 0.35)
    : "";

/** Sunbara "Dawn Consul": a floor-long mantle worn open, a low rise sewn on it. */
export const SUNBARA: TailoredCostume = {
  ownCrest: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        // The tufts of fur at its hips stay under the mantle.
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) => lining(dir) + mantle(k, dir),
      },
      // The near half of the ring is in front of the fruit on its head.
      flame: { over: (k) => diadem(k, dir, DIADEM) },
    };
  },
};
