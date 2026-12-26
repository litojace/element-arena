import { flat, group, line } from "../../../../champion-redesign/kit";
import { harness, type BreastCut } from "../../armor/harness";
import { plate } from "../../armor/steel";
import { backCloth, type BackCloth } from "../../back-cloth";
import type { Kit, Piece, TailorView } from "../../types";
import { DUSK, INK, NIGHT, QUILT, star } from "./steel";

/** A light breastplate, keeled like a bird's, low under the wings. */
const KEEL: BreastCut = {
  front:
    "M80 112Q100 121 120 112Q129 120 129 133L122 147L110 150L100 160L90 150L78 147L71 133Q71 120 80 112Z",
  side: "M80 113Q98 121 113 113Q115 124 113.6 134L114 148L100 150L88 157L75 148L70 134Q73 119 80 113Z",
  sideBack:
    "M109 112Q122 114 127 127Q130 138 128.6 148Q121 152 111 151.8Q107 132 109 112Z",
};
/** The moon on its breast, a day old. */
const MOON = "M7 -11A13 13 0 1 0 7 11A10 11.6 0 1 1 7 -11Z";
const moon = (at: string) =>
  group(
    line(MOON, INK, 5) +
      flat(MOON, DUSK.hot) +
      line(MOON, DUSK.rune, 1.8) +
      star(5, 0, 3.6),
    at,
  );
/** A strap across the chest, with three small blades to throw. */
const strap = (k: Kit, side: boolean) => {
  const run = side ? "M74 122L112 150" : "M78 118L126 150";
  const spots = side
    ? ([
        [84, 129],
        [94, 137],
        [104, 144],
      ] as const)
    : ([
        [90, 126],
        [103, 135],
        [116, 143],
      ] as const);
  return (
    line(run, INK, 8.6) +
    line(run, NIGHT.base, 5.6) +
    line(run, NIGHT.light, 1.1, 0.7) +
    spots
      .map(([x, y], i) =>
        group(
          plate(k, `dart${i}`, "M-3.4 -8H3.4L4 3L0 12L-4 3Z", DUSK, {
            span: [-3, -8, 4, 8],
            rim: 0.9,
          }) + line("M0 -5V6", DUSK.rune, 1.2),
          `translate(${x} ${y}) rotate(14)`,
        ),
      )
      .join("")
  );
};
/** On its back, the stars it steers by. */
const CHART = [
  [84, 124, 3],
  [97, 130, 2.4],
  [110, 125, 3.4],
  [117, 137, 2.4],
  [104, 146, 3],
] as const;
const chart = () =>
  line(
    `M${CHART.map(([x, y]) => `${x} ${y}`).join("L")}`,
    DUSK.rune,
    1.3,
    0.9,
  ) + CHART.map(([x, y, r]) => star(x, y, r)).join("");

/** From Stage II, a cloak of night sky, its hem cut like flight feathers. */
const CLOAK: BackCloth = {
  cloth: NIGHT,
  cut: {
    up: "M78 116Q100 126 122 116Q131 138 138 160L131 171L124 163L117 174L109 165L100 175L91 165L83 174L76 163L69 171L62 160Q69 138 78 116Z",
    left: "M100 114Q120 112 128 121Q143 138 157 159L150 168L143 160L136 171L128 163L120 172L113 165Q102 142 100 114Z",
  },
  worked: (dir) =>
    dir === "up"
      ? group(chart(), "translate(0 6)") + star(78, 152, 2.4) + star(88, 160, 2)
      : star(128, 134, 3) + star(136, 148, 2.6) + star(124, 152, 2),
};
export const cloak = (k: Kit, dir: "up" | "left") =>
  backCloth(k, "cloak", dir, CLOAK);
export const armor =
  (view: TailorView): Piece =>
  (k) =>
    harness(k, { steel: DUSK, quilt: QUILT }, view, {
      breast: KEEL,
      emblem: (k, side) => strap(k, side),
      back: chart,
    }) + (view.dir === "up" && view.stage > 1 ? cloak(k, "up") : "");
/** At the throat, the moon. */
export const clasp = ({ dir }: TailorView) =>
  dir === "up"
    ? ""
    : moon(
        dir === "left"
          ? "translate(86 126) scale(.46 .6)"
          : "translate(100 126.6) scale(.64)",
      );
