import {
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
} from "../../../../champion-redesign/kit";
import { DRESS_SLEEVES } from "../../../../champion-redesign/duskveil-dress";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sideOf, type Side } from "../../alma-mexicana/garment";
import { strawHat, type StrawHat } from "../../alma-mexicana/props/straw-hat";
import { fadedOut } from "../../armhole";
import { shoulderCloth } from "../../bodice";
import { softBow } from "../../bow";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill, fabric } from "../../fabric";
import { fold, headShade, seam } from "../../folds";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { lapels, onFront } from "../props/lapels";
import { softGlow } from "../props/soft-glow";

const INK = "#372612";
const BLACK = fabric("cotton", "#2a2736", {
    light: "#8a86a6",
    deep: "#0d0b14",
  }),
  SATIN = fabric("silk", "#3a364c", { light: "#c4c0e0", deep: "#12101c" }),
  WHITE = fabric("cotton", "#fbf6ee", { light: "#ffffff", deep: "#b3a4b4" }),
  RED = fabric("silk", "#d8263a", { light: "#ff9a94", deep: "#7a0f26" });

// ------------------------------------------------------------- The tail coat
/** As wide as the wraith's own skirts, down to the floor of its hem. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [106, 80, 120, 4],
    [121, 73, 127, 5],
    [140, 69, 131, 5.6],
    [165, 56.4, 143.6, 5.6],
  ]),
  side: drape([
    [106, 83, 116, 4],
    [121, 77.6, 122.6, 5],
    [140, 73, 129.6, 5.6],
    [165, 66.6, 143, 5.6],
  ]),
};
const HEM = 164;
/** Its red lining, where the skirts part below the button. */
const parting = (on: Drape, dir: RedesignView) => {
  const l = onFront(on, dir, -1),
    r = onFront(on, dir, 1);
  const cut = (half: number) =>
    `M${l([0, 144])}L${l([half, HEM + 6])}L${r([half, HEM + 6])}Z`;
  return (
    flat(cut(0.36), RED.base) +
    flat(cut(0.26), BLACK.deep) +
    line(
      `M${l([0, 144])}L${l([0.36, HEM + 6])}M${r([0, 144])}L${r([0.36, HEM + 6])}`,
      INK,
      1.8,
    )
  );
};
/** A pleated dickey with two studs of jet. */
const dickey = (on: Drape, dir: RedesignView) => {
  const l = onFront(on, dir, -1),
    r = onFront(on, dir, 1),
    c = frontOf(dir);
  return (
    flat(`M${l([0.5, 104])}L${l([0, 146])}L${r([0.5, 104])}Z`, WHITE.base) +
    line(
      [0.12, 0.24]
        .map(
          (out) =>
            `M${l([out, 116])}L${l([out, 134])}M${r([out, 116])}L${r([out, 134])}`,
        )
        .join(""),
      WHITE.deep,
      1,
      0.8,
    ) +
    [131.4, 137.4]
      .map((v) => {
        const { x, y } = on.spot(c, v);
        return dot(x, y, 1.7, 1.7, SATIN.deep);
      })
      .join("")
  );
};
const button = (on: Drape, dir: RedesignView) => {
  const { x, y } = on.spot(frontOf(dir), 143.4);
  return (
    dot(x, y, 2.8, 2.8, INK) + dot(x - 0.3, y - 0.4, 1.7, 1.7, SATIN.light)
  );
};
const coat = (k: Kit, dir: RedesignView) => {
  const on = ROUND[sideOf(dir)];
  return (
    k.form(
      on.band(105, HEM),
      clothFill(k, "coat", BLACK, [62, 116, 138, 160]),
      [-0.76, -0.46, 0.46, 0.76]
        .map((u, i) =>
          fold(k, `c${i}`, on.down(u, 138, HEM + 4), 7, BLACK, { depth: 0.8 }),
        )
        .join("") +
        (dir === "up"
          ? seam(on.down(0, 112, 146), BLACK, 1.4) +
            flat(
              `M${on.spot(0, 146).x} ${on.spot(0, 146).y}L92 176H108Z`,
              RED.base,
            )
          : parting(on, dir) + dickey(on, dir)) +
        headShade(k, BLACK, [110, 126]),
    ) +
    (dir === "up"
      ? k.form(
          "M72 106Q100 114 128 106L131 115Q116 124 100 124Q84 124 69 115Z",
          clothFill(k, "collar", SATIN, [72, 108, 128, 122]),
          "",
        )
      : lapels(k, dir, on, SATIN, [
          [0.5, 105],
          [0.02, 145],
          [0.42, 135],
          [0.86, 118],
          [0.72, 105],
        ]) +
        button(on, dir) +
        softBow(k, {
          cloth: RED,
          edge: RED.light,
          at: [dir === "left" ? 84 : 100, 121],
          size: dir === "left" ? 0.6 : 0.78,
          loops: dir === "left" ? [0.7, 0.95] : [1, 1],
        }))
  );
};

// --------------------------------------------------------------- The sleeves
/** The wraith's own wide sleeves, with a white cuff showing. */
const sleeve = (
  k: Kit,
  name: string,
  { cloth, edge, ends, cuff, folds, light }: (typeof DRESS_SLEEVES)["front"],
) =>
  k.form(
    cloth,
    clothFill(k, name, BLACK, light),
    shoulderCloth(k, BLACK) +
      line(folds, BLACK.deep, 1.4, 0.8) +
      flat(cuff, WHITE.base) +
      line(cuff, WHITE.deep, 1.1) +
      headShade(k, BLACK, [110, 126]),
    { outline: edge },
  ) + (ends?.map((run) => fadedOut(run, INK)).join("") ?? "");
const sleeves = ({ dir }: TailorView): TailoredLayers => {
  const { front, side } = DRESS_SLEEVES;
  return dir === "left"
    ? { armR: { keep: side.paw, over: (k) => sleeve(k, "near", side) } }
    : {
        armR: { keep: front.paw, over: (k) => sleeve(k, "r", front) },
        armL: {
          keep: "M100 153.6L20 153.6L20 200L100 200Z",
          over: (k) => mirrored(sleeve(k, "l", front)),
        },
      };
};

// ------------------------------------------------------------------- The hat
/** One red rose, seen a little from the side, two leaves under it. */
const rose =
  path("M-1 4Q-13 7 -16 -1Q-7 -5 0 2Z", "#3f8a55", ' stroke-width="1.7"') +
  path("M2 4Q12 9 16 2Q9 -3 1 2Z", "#3f8a55", ' stroke-width="1.7"') +
  path(
    "M-9 -4Q-10 -12 -3 -13Q2 -16.6 7 -12Q12 -8 9 -1Q8 6 0 6.4Q-8 6 -9 -4Z",
    RED.base,
  ) +
  flat("M-9 -4Q-8 5 0 6.4Q8 6 9 -1Q5 3.4 0 3Q-6 2.4 -9 -4Z", RED.deep, 0.75) +
  line(
    "M-5.6 -7Q-1 -12.6 4.6 -8.6Q7 -4 2 -2Q-3.4 -1.4 -3 -5.4Q-1 -8.4 1.8 -6.4",
    RED.deep,
    1.7,
  ) +
  line("M-6 -9.6Q-2.6 -12.6 1 -12.6", RED.light, 1.5, 0.95);
const HAT: StrawHat = {
  head: "duskveil",
  straw: SATIN,
  y: 61,
  brim: 12,
  crown: 32,
  cut: [0.96, 0.88],
  dome: 1.4,
  tipInside: true,
  plaited: false,
  band: { cloth: RED, wide: 6.4 },
  worn: (k, on, dir) =>
    dir === "up"
      ? ""
      : sewn(
          group(
            softGlow(k, { at: [0, -4], r: 19, color: "#ff8a72" }, rose),
            "translate(0 2)",
          ),
          on.spot(dir === "left" ? -0.1 : 0.5, 55),
          1.08,
        ),
};
/** The hood from the hat down: its tip is folded up in the crown. */
const UNDER_HAT = "M-40 58H240V260H-40Z";

/**
 * Duskveil "Phantom Crooner": a voice from the empty box, in a black dress
 * coat and a red bow tie, one rose in the band of its top hat.
 */
export const DUSKVEIL: TailoredCostume = {
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => coat(k, view.dir) },
    head: { keep: UNDER_HAT },
    flame: { over: (k) => strawHat(k, view.dir, HAT) },
  }),
};
