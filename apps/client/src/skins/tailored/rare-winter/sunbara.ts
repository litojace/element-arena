import { line, path, smooth, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { sideOf } from "../alma-mexicana/garment";
import { CUT, ROUND } from "../alma-mexicana/sunbara/jacket";
import { bagSleeves, loafShoulders } from "../bag-sleeves";
import { openShoulders } from "../bodice";
import { sewn, type Drape } from "../drape";
import { clothFill, fabric } from "../fabric";
import { fading, fold, headShade, seam } from "../folds";
import type { Kit, TailoredCostume } from "../types";
import { SHORT_BAGS } from "../wa-no-kokoro/sunbara/sleeves";
import { RED } from "./kit/cloth";
import { scarfEnd, scarfLoop, type Yarn } from "./kit/scarf";

const INK = "#4a3a2e",
  SHADE = [112, 132] as const;
const CAMEL = fabric("cotton", "#c9935a", {
    light: "#f6d8a6",
    deep: "#754a26",
  }),
  WOOD = fabric("cotton", "#7c4a26", { light: "#d39a62", deep: "#432310" });
const ROPE = "#f4e4c4";
/** A wooden toggle in its loop of cord, each cord sewn down under a tab. */
const toggle =
  line("M-9 -.6Q-4 -2.4 0 0Q4 2.4 9 .6", INK, 4.4) +
  line("M-9 -.6Q-4 -2.4 0 0Q4 2.4 9 .6", ROPE, 2.2) +
  [-10.4, 10.4]
    .map((x) =>
      path(
        `M${x - 3} -3.6H${x + 3}V3.6H${x - 3}Z`,
        CAMEL.deep,
        ` stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`,
      ),
    )
    .join("") +
  line("M-3.2 -1.4L3.2 1.4", INK, 6.6) +
  line("M-3.2 -1.4L3.2 1.4", WOOD.base, 4) +
  line("M-3 -2.2L2.6 .2", WOOD.light, 1.1);
/** A patch pocket under its flap. */
const pocket =
  path(
    "M-9.6 -3H9.6V7Q0 10.4 -9.6 7Z",
    CAMEL.base,
    ` stroke="${CAMEL.deep}" stroke-width="1.8" stroke-linejoin="round"`,
  ) +
  path(
    "M-10.4 -5H10.4V.4Q0 3.8 -10.4 .4Z",
    "#d7a56c",
    ` stroke="${CAMEL.deep}" stroke-width="1.8" stroke-linejoin="round"`,
  );
/** The hood, lying folded down its back. */
const hood = (k: Kit) =>
  k.form(
    "M69 113Q100 107 131 113Q137 124 124 134Q112 144 100 145Q88 144 76 134Q63 124 69 113Z",
    clothFill(k, "hood", CAMEL, [70, 112, 130, 142]),
    fold(k, "h0", hoodFold(-1), 6, CAMEL, { depth: 0.6 }) +
      fold(k, "h1", hoodFold(1), 6, CAMEL, { depth: 0.6 }) +
      line("M73 124Q86 137 100 138Q114 137 127 124", CAMEL.light, 1.6, 0.6),
  );
const hoodFold = (way: 1 | -1): Pt[] => [
  [100 + way * 26, 116],
  [100 + way * 17, 127],
  [100 + way * 5, 134],
];
const yoke = (on: Drape) => seam(on.along(131), CAMEL, 1.6);
const coat = (k: Kit, dir: RedesignView) => {
  const side = sideOf(dir),
    cut = CUT[side],
    on = ROUND[side],
    middle = dir === "left" ? -0.6 : 0;
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  const closing =
    dir === "up"
      ? seam(on.down(0, 144, 170), CAMEL, 1.6)
      : line(smooth(on.down(middle + 0.07, 114, 172), false), CAMEL.deep, 2.2) +
        (dir === "down" ? [-0.6, 0.6] : [0.42])
          .map((u) => sewn(pocket, on.spot(u, 153)))
          .join("") +
        [133, 156].map((v) => sewn(toggle, on.spot(middle, v))).join("");
  return (
    k.form(
      cut,
      clothFill(k, "coat", CAMEL, [48, 128, 152, 152]),
      [-0.76, 0.34, 0.74]
        .map((u, i) =>
          fold(k, `d${i}`, on.down(u, 142, 172), 8, CAMEL, { depth: 0.55 }),
        )
        .join("") +
        yoke(on) +
        (dir === "down" ? loafShoulders(k, CAMEL) : "") +
        fading(k, "far", on.down(0.99, 120, 170), 14, CAMEL.deep, 0.6, true) +
        line(on.level(162.6), CAMEL.deep, 1.5, 0.7) +
        closing +
        headShade(k, CAMEL, SHADE),
      { outline },
    ) +
    ends +
    (dir === "up" ? hood(k) : "")
  );
};
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return line(d, CAMEL.deep, 8.4, 0.8) + line(d, "#d7a56c", 6);
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: CAMEL,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: CAMEL, share: 0.18, line: CAMEL.deep },
    crush: 0.6,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});

const YARN: Yarn = { cloth: RED, ink: INK, ribs: 5, fringe: 3.4 };
/** Wide, and wound once, its two ends lying flat over each other. */
const scarf = (k: Kit, dir: RedesignView) =>
  (dir === "up"
    ? ""
    : dir === "down"
      ? scarfEnd(k, "enda", { at: [79, 120], long: 17, wide: 17 }, YARN)
      : scarfEnd(k, "enda", { at: [82, 121], long: 15, wide: 14 }, YARN)) +
  scarfLoop(dir, YARN, 15, { low: 2.6, past: 4, rib: [1.1, 2.3] });

/** Sunbara "Snow Day": a camel duffel coat, and a wide red scarf wound once. */
export const SUNBARA: TailoredCostume = {
  takesOff: ["scarf"],
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        // The tufts of fur at its hips stay under the coat.
        keep: CUT[sideOf(dir)],
        over: (k) => coat(k, dir) + (dir === "up" ? scarf(k, dir) : ""),
      },
      // Over the sleeves, as the coat went on first.
      ...(dir !== "up" && { shoulder: { over: (k: Kit) => scarf(k, dir) } }),
    };
  },
};
