import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { bagSleeves } from "../../bag-sleeves";
import { holding } from "../../holding";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { BROWN, INK, SHADE, SUN, WHITE } from "./cloth";
import { dress } from "./dress";
import { softGlow } from "../props/soft-glow";

/** White eyelet at the mouth of each sleeve. */
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, WHITE.deep, 8.6, 0.6) +
    line(d, WHITE.base, 6.6) +
    `<path d="${d}" fill="none" stroke="${SUN.deep}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="0 3.4"/>`
  );
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: SUN,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: WHITE, share: 0.16, line: SUN.base },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});

const petals = (count: number, r: number, wide: number, turn = 0) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((i + turn) * 2 * Math.PI) / count,
      at = (d: number, off: number) =>
        `${(Math.cos(a + off) * d).toFixed(1)} ${(Math.sin(a + off) * d).toFixed(1)}`;
    return `M0 0L${at(r * 0.62, -wide)}Q${at(r * 0.94, -wide * 0.5)} ${at(r, 0)}Q${at(r * 0.94, wide * 0.5)} ${at(r * 0.62, wide)}Z`;
  }).join("");
const HOOP = 17.4;
/** A tambourine, face on: jingles round its hoop, a sunflower for its head. */
const tambourine = (k: Kit) => {
  const jingles = Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 4;
    return group(
      dot(0, 0, 3.4, 2.2, INK) +
        dot(0, 0, 2.5, 1.4, "#ffe9a0") +
        line("M-1.4 0H1.4", "#b07a1c", 0.8),
      `translate(${(Math.cos(a) * HOOP).toFixed(1)} ${(Math.sin(a) * HOOP).toFixed(1)}) rotate(${(i + 0.5) * 45 + 90})`,
    );
  }).join("");
  return (
    dot(0, 0, HOOP + 2.7, HOOP + 2.7, INK) +
    dot(
      0,
      0,
      HOOP + 1,
      HOOP + 1,
      k.linear(
        "hoop",
        [-14, -14, 14, 14],
        [
          [0, "#f3b36a"],
          [0.5, "#c9793a"],
          [1, "#7f431c"],
        ],
      ),
    ) +
    jingles +
    dot(0, 0, HOOP - 2.6, HOOP - 2.6, INK) +
    dot(0, 0, HOOP - 4, HOOP - 4, "#fff6e0") +
    path(petals(11, 13, 0.27, 0.5), "#f0a020", ' stroke-width="1.1"') +
    path(petals(11, 12.4, 0.25), SUN.base, ' stroke-width="1.1"') +
    dot(0, 0, 5.8, 5.8, INK) +
    dot(0, 0, 4.7, 4.7, BROWN) +
    flat(
      [
        [-2, -1.4],
        [0, -2.6],
        [2, -1.2],
        [-1, 0.8],
        [1.2, 1],
        [0, 2.8],
      ]
        .map(
          ([x, y]) => `M${x - 0.6} ${y}a.6 .6 0 1 0 1.2 0a.6 .6 0 1 0 -1.2 0`,
        )
        .join(""),
      "#d99a4a",
    )
  );
};
const drum = (x: number, y: number, seen: number) => (k: Kit) =>
  slungProp(
    "tambourine",
    group(
      softGlow(k, { r: 29, color: "#fffbd0" }, tambourine(k)),
      `translate(${x} ${y}) scale(${seen} 1)`,
    ),
  );
/** Between its folded paws; in profile the far one is behind the dress. */
const played = ({ dir, arms }: TailorView): TailoredLayers =>
  dir === "down" && arms === "rest"
    ? { armL: { under: drum(100, 141, 1) } }
    : {};

/**
 * Sunbara "Sunflower Sweetheart": the voice of every summer fair, in a yellow
 * folk dress, a sunflower painted on the head of its tambourine.
 */
export const SUNBARA: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(sleeves(view), played(view)),
      body: {
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) =>
          dress(k, dir) + (dir === "left" ? drum(70, 143, 0.72)(k) : ""),
      },
    };
  },
};
