import { flat, group, line, dot } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { braid, GOLD } from "../kit/gold";
import { INK, NAVY, SKY, WHITE } from "./cloth";

/** A tassel hung from a corner, its cord at (0, 0). */
const tassel = (long = 11) => {
  const cords = [-2.6, 0, 2.6]
    .map((x) => `M${x * 0.5} 3Q${x} 6 ${x * 1.2} ${long}`)
    .join("");
  return (
    line(cords, INK, 4.8) +
    line(cords, GOLD.mid, 2.5) +
    line("M-.8 4V9.4", GOLD.lit, 0.9) +
    dot(0, 2, 3.6, 3.2, INK) +
    dot(0, 2, 2.3, 2, GOLD.lit)
  );
};
/** A cockade of sky silk, a gold loop over it. */
const cockade =
  dot(0, 0, 9.4, 9.4, INK) +
  dot(0, 0, 7.8, 7.8, SKY.base) +
  dot(0, 0, 5.2, 5.2, WHITE.base) +
  dot(0, 0, 2.8, 2.8, SKY.deep) +
  line("M0 -13V1", INK, 5.2) +
  line("M0 -13V1", GOLD.mid, 2.8) +
  dot(0, 1.4, 2.8, 2.8, INK) +
  dot(0, 1.4, 1.7, 1.7, GOLD.lit);
/** Its one long flap from the front, and from behind. */
const BROAD =
  "M43 63Q50 41 74 32Q88 27 100 27Q112 27 126 32Q150 41 157 63Q150 68.6 138 66.4Q118 72 100 72Q82 72 62 66.4Q50 68.6 43 63Z";
const BROAD_TOP = "M43 63Q50 41 74 32Q88 27 100 27Q112 27 126 32Q150 41 157 63";
const broad = (k: Kit) =>
  k.form(
    BROAD,
    clothFill(k, "flap", NAVY, [50, 40, 150, 66]),
    line("M60 60Q80 53 100 53Q120 53 140 60", NAVY.light, 1.6, 0.35) +
      line(
        "M40 66Q50 70 62 66.4Q82 72 100 72Q118 72 138 66.4Q150 70 160 66",
        NAVY.deep,
        8,
        0.6,
      ) +
      line("M56 50Q66 40 80 36", NAVY.light, 2.6, 0.6),
  );
/** Down feathers laid along its edge. */
const down = (d: string) =>
  [
    [INK, 10.4],
    [WHITE.deep, 7.4],
    [WHITE.base, 6.2],
  ]
    .map(
      ([color, wide]) =>
        `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="round" stroke-dasharray="0 5.4"/>`,
    )
    .join("") + line(d, WHITE.base, 4.6);
/**
 * An admiral's bicorne worn athwart, its corners over the shoulders. In
 * profile one corner points at the viewer: the two flaps open upward from it,
 * the crown between them.
 */
const FLAPS = [
  {
    brim: "M61 66Q62 42 83 27Q96 40 101 76Q78 74 61 66Z",
    edge: "M83 27Q96 40 101 76",
  },
  {
    brim: "M138 72Q139 44 118 27Q105 42 101 76Q122 78 138 72Z",
    edge: "M118 27Q105 42 101 76",
  },
] as const;
const profile = (k: Kit) =>
  k.form(
    "M80 40Q88 33 101 33Q114 33 122 40V72L104 77.6H98L80 72Z",
    clothFill(k, "crown", NAVY, [80, 34, 122, 60]),
    flat("M78 46Q101 52 124 46V76H78Z", NAVY.deep, 0.6),
  ) +
  FLAPS.map(
    ({ brim, edge }, i) =>
      k.form(
        brim,
        clothFill(
          k,
          `flap${i}`,
          NAVY,
          i ? [104, 40, 138, 66] : [61, 44, 100, 66],
        ),
        i
          ? line("M124 42Q131 52 132 66", NAVY.light, 1.8, 0.4)
          : line("M69 58Q71 45 81 36", NAVY.light, 2.6, 0.6),
      ) +
      down(edge.replace(" 101 76", i ? " 103 60" : " 98.6 60")) +
      braid(edge, 2.6),
  ).join("");
export const bicorne = (k: Kit, dir: RedesignView) =>
  `<g data-hat="worn">${
    dir === "left"
      ? profile(k) +
        group(tassel(12), "translate(101 75)") +
        group(cockade, "translate(72 53) rotate(-14) scale(.5 .9)")
      : down(
          BROAD_TOP.replace("M43 63Q50 41 74 32", "M53 47Q61 37 74 32").replace(
            "Q150 41 157 63",
            "Q139 37 147 47",
          ),
        ) +
        broad(k) +
        braid(BROAD_TOP, 3.4) +
        group(tassel(), "translate(45 63)") +
        group(tassel(), "translate(155 63)") +
        (dir === "down" ? group(cockade, "translate(100 53)") : "")
  }</g>`;
