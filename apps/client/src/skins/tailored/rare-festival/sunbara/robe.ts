import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { bagSleeves, loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { CREAM, INK, SHADE, TERRY } from "./cloth";

const ROUND: Record<"front" | "side", Drape> = {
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
/** Its loops: short tufts in rows, each row set between the last one's. */
const loops = (on: Drape) =>
  [134, 141, 148, 155]
    .map(
      (v, i) =>
        `<path d="${on.level(v)}" fill="none" stroke="${i % 2 ? TERRY.light : TERRY.deep}" stroke-width="1.7" stroke-dasharray=".2 ${i % 2 ? 6.4 : 7}" stroke-linecap="round" opacity=".6"/>`,
    )
    .join("");
/** A thick rolled edge: cream terry, round as a cord. */
const roll = (d: string, wide: number, cloth: Fabric = CREAM) =>
  line(d, INK, wide + 3.8) +
  line(d, cloth.base, wide) +
  `<g transform="translate(0 ${(wide * 0.26).toFixed(1)})">${line(d, cloth.deep, wide * 0.34, 0.6)}</g>` +
  `<g transform="translate(0 ${(-wide * 0.24).toFixed(1)})">${line(d, cloth.light, wide * 0.24, 0.9)}</g>`;
/** The shawl collar, from the nape down to where it crosses at the belt. */
const COLLAR: Record<TailorView["facing"], readonly (readonly Pt[])[]> = {
  // Its left front lies over its right, as the living wear a robe.
  down: [
    [
      [76, 111],
      [84, 123],
      [97, 137],
    ],
    [
      [124, 111],
      [116, 123],
      [104, 136],
      [96, 143],
    ],
  ],
  left: [
    [
      [112, 110],
      [98, 122],
      [82, 134],
      [74, 143],
    ],
  ],
  // Drawn facing left: the near front is its right one, under the other.
  right: [
    [
      [112, 110],
      [102, 120],
      [91, 130],
    ],
    [
      [78, 112],
      [82, 122],
      [90, 134],
      [101, 143],
    ],
  ],
  up: [
    [
      [72, 112],
      [86, 119],
      [100, 121],
      [114, 119],
      [128, 112],
    ],
  ],
};
export const robe = (k: Kit, { dir, facing }: TailorView) => {
  const side = dir === "left" ? "side" : "front",
    cut = CUT[side],
    on = ROUND[side];
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  return (
    k.form(
      cut,
      clothFill(k, "robe", TERRY, [48, 128, 152, 152]),
      loops(on) +
        [-0.6, 0.3, 0.7]
          .map((u, i) =>
            fold(k, `r${i}`, on.down(u, 140, 172), 9, TERRY, { depth: 0.6 }),
          )
          .join("") +
        (dir === "down" ? loafShoulders(k, TERRY) : "") +
        fading(k, "far", on.down(0.99, 120, 170), 14, TERRY.deep, 0.6, true) +
        line(on.level(163.4), CREAM.deep, 6) +
        line(on.level(164), CREAM.base, 4.8) +
        headShade(k, TERRY, SHADE) +
        line(on.level(147), INK, 9) +
        line(on.level(147), CREAM.base, 6) +
        line(on.level(148.8), CREAM.deep, 1.3, 0.8),
      { outline },
    ) +
    ends +
    COLLAR[facing].map((run) => roll(smooth(run, false), 8)).join("")
  );
};
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return line(d, CREAM.deep, 9, 0.7) + line(d, CREAM.base, 7);
};
export const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: TERRY,
    ink: INK,
    ease: [2.6, 4.6, 7],
    cuff: { fabric: CREAM, share: 0.2, line: CREAM.deep },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
