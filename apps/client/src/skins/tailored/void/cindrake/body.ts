import {
  dot,
  flat,
  group,
  line,
  mirrored,
} from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { harness, type BreastCut } from "../../armor/harness";
import { opening, plate, rivets, rune, steelFill } from "../../armor/steel";
import { flapOverTail, WHOLE } from "../../over-tail/flap";
import type { Kit, TailorView } from "../../types";
import { IRON, LEATHER, QUILT } from "./iron";

/** A breastplate as round as a boiler. */
const BOILER: BreastCut = {
  front:
    "M80 112Q100 121 120 112Q129.6 119 131.6 131Q132.6 143 127.6 149.6Q114 155 100 155Q86 155 72.4 149.6Q67.4 143 68.4 131Q70.4 119 80 112Z",
  side: "M80 113Q98 121 113 113Q115 124 113.6 134Q113 144 115 151Q103 155 92 154.4Q77 153 71.6 146.6Q67.6 137 71 126Q74 118 80 113Z",
  sideBack:
    "M109 112Q122 114 127.6 127Q131.6 138 130 148Q121 152 111 151.8Q107 132 109 112Z",
};
/** The furnace door, round (0, 0): its frame, the fire in it, its grate. */
const FRAME = "M-17 14V-4Q-15 -15 0 -15Q15 -15 17 -4V14Z",
  MOUTH = "M-12 10.6V-3Q-10.6 -10.6 0 -10.6Q10.6 -10.6 12 -3V10.6Z",
  FLAMES =
    "M-11 10.6Q-13 3 -8 -2Q-7 2 -4.6 2.6Q-5 -5 1 -9Q1 -3 4.6 -.6Q7 -2 7.6 -5Q12.6 3 10.6 10.6Z";
const door = (k: Kit) =>
  plate(k, "frame", FRAME, IRON, { span: [-14, -12, 14, 12], rim: 1.6 }) +
  opening(k, "mouth", IRON, MOUTH, [0, 9, 20]) +
  flat(FLAMES, "#fff0b8", 0.85) +
  line("M-5.6 -10V11M0 -11V11M5.6 -10V11", INK_BAR, 3.2) +
  line("M-6.2 -9V10M-.6 -10V10M5 -9V10", IRON.light, 0.9, 0.8) +
  rivets(
    IRON,
    [
      [-14.6, 9],
      [-14.6, -1],
      [14.6, 9],
      [14.6, -1],
    ],
    1.4,
  );
const INK_BAR = "#1a0d0e";

/** A smith's apron of thick leather, its hem burnt through by sparks. */
const APRON = {
  down: "M81 149Q100 154 119 149L122.6 163Q121 170.4 113 170.6L108 167.4L103 171L97 168L90 170.8Q79 170.6 77.4 163Z",
  left: "M73 148.6Q86 153.6 104 151.6L105.6 166Q100 170.6 94 168L88 170.6L80 167.6Q71 166 70.6 159Z",
};
const apron = (k: Kit, dir: TailorView["dir"]) => {
  // From behind, only its strap crosses the back.
  if (dir === "up") return belt(k, 100, 31);
  const side = dir === "left";
  return (
    k.form(
      APRON[dir],
      clothFill(
        k,
        "apron",
        LEATHER,
        side ? [72, 150, 104, 168] : [80, 150, 120, 168],
      ),
      line(
        side
          ? "M75 152L73.6 160Q74 164.4 80 165"
          : "M81 153L80 162Q81 167 88 167.6M119 153L120 162Q119 166 112 167.4",
        LEATHER.light,
        1.2,
        0.8,
      ) +
        (side
          ? dot(92, 160, 2.4, 2, INK_BAR) + dot(92, 160, 1.3, 1, IRON.rune)
          : dot(109, 160, 2.6, 2.2, INK_BAR) +
            dot(109, 160, 1.4, 1.1, IRON.rune) +
            dot(90, 163, 2, 1.7, INK_BAR) +
            dot(90, 163, 1, 0.8, IRON.rune)),
    ) + belt(k, side ? 101 : 100, side ? 29 : 31, side ? 78 : 100)
  );
};
/** A broad belt, with an iron buckle where it closes. */
const belt = (k: Kit, x: number, half: number, buckle?: number) =>
  k.form(
    `M${x - half} 146Q${x} 156 ${x + half} 146L${x + half + 1} 152Q${x} 162.4 ${x - half - 1} 152Z`,
    clothFill(k, "belt", LEATHER, [x - half, 146, x + half, 158]),
    line(`M${x - half} 148Q${x} 158 ${x + half} 148`, LEATHER.light, 1, 0.75),
  ) +
  (buckle === undefined
    ? ""
    : plate(
        k,
        "buckle",
        `M${buckle - 5} 149.6H${buckle + 5}V158.6H${buckle - 5}Z`,
        IRON,
        { span: [buckle - 5, 149, buckle + 5, 158], rim: 1.3 },
      ));

/** The iron skirt's rear plate, over its tail: a crack in it, the melt behind.
 * From Stage II the cape covers the belt, and it hangs from two rivets. */
export const rearPlate = (stage: number) =>
  flapOverTail({
    top: stage < 2 ? 150 : 146,
    foot: 163.6,
    out: WHOLE,
    wide: [19.2, 20.4],
    cut: "point",
    fill: (k) => steelFill(k, "rear", IRON, [82, 150, 118, 168]),
    worn: (_, _on, edge) =>
      line(edge, IRON.deep, 5.4, 0.7) +
      line(edge, IRON.edge, 2.4, 0.75) +
      rune(IRON, "M101.4 159.6L97.8 162.4L102.2 164.4L99.2 167.4", 1.6),
    ...(stage < 2
      ? { tuckedUnder: (k: Kit) => belt(k, 100, 31) }
      : {
          hungBy: () =>
            rivets(
              IRON,
              [
                [86.4, 151],
                [113.6, 151],
              ],
              1.5,
            ),
        }),
  });
export const boiler = (view: TailorView) => (k: Kit) =>
  harness(k, { steel: IRON, quilt: QUILT }, view, {
    breast: BOILER,
    emblem: (k, side) =>
      group(
        door(k),
        side
          ? "translate(82.4 137) scale(.62 .8)"
          : "translate(100 138) scale(.94 .84)",
      ),
    back: (k) =>
      rune(
        IRON,
        "M84 129L92 132M84 135.4L92 138.4M116 129L108 132M116 135.4L108 138.4",
        1.8,
      ),
    hung: apron,
  });

/** Pauldrons, from Stage II: riveted domes; at Stage III, chimneys on them. */
const DOME = [
  "M113 122Q131 118 143 133Q146 141 142 147.6Q131 147 123 140Q115 132 113 122Z",
  "M109 115.6Q124 103.6 139.6 114Q149 122.6 146.6 134Q134 137 121.6 130.4Q111.6 124 109 115.6Z",
];
const pauldron = (k: Kit, name: string) =>
  DOME.map((d, i) =>
    plate(k, `${name}${i}`, d, IRON, { span: [112, 108, 143, 140], rim: 1.5 }),
  ).join("") +
  rune(IRON, "M125 116.6L131 125M132.6 117.6L138 126.6", 1.5) +
  rivets(
    IRON,
    [
      [117, 117.4],
      [142.6, 130],
    ],
    1.5,
  );
/** In profile, the near one lies under the jaw. */
const NEAR = [
  "M91 122Q106 116 121.6 123.6Q124.4 134 120 143Q106 146.6 93.6 141Q89 132 91 122Z",
  "M89 120.4Q106 121 123.6 119.4Q127 123 124 131.6Q106 135.6 91 129Q86 126 89 120.4Z",
];
export const pauldrons =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    if (stage < 2) return "";
    if (dir === "left")
      return NEAR.map((d, i) =>
        plate(k, `near${i}`, d, IRON, {
          span: [91, 108, 122, 138],
          rim: 1.5,
        }),
      ).join("");
    return pauldron(k, "pr") + mirrored(pauldron(k, "pl"));
  };
