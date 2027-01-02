import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { shoulderCloth } from "../../bodice";
import { sewn, type Spot } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade, stitches } from "../../folds";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import {
  WRAITH_CUFF,
  wraithRobe,
  wraithSleeves,
  type WraithSleeve,
} from "../../wraith";
import { jeogori, ROUND, sideOf, type Side } from "../jeogori";
import { goblinClub } from "../props/goblin-club";
import { rope } from "../props/straw";
import { BLUE, INK, PATCHES, PERSIMMON, RAMIE, SHADE } from "./cloth";

/**
 * A goblin that has worn its one suit of clothes for a few hundred years: a
 * torn vest, a robe mended all over, and its club through a belt of straw rope.
 */
type Patch = keyof typeof PATCHES;
const patch = (kind: Patch, at: Spot, size: number, turn: number) => {
  const { base, thread } = PATCHES[kind];
  return sewn(
    group(
      path(
        "M-6 -5Q0 -5.8 6 -4.8L5.8 5Q0 5.8 -5.8 5.2Z",
        base,
        ` stroke="${INK}" stroke-width="1"`,
      ) +
        stitches(
          "M-4.4 -3.4Q0 -4.2 4.4 -3.2L4.2 3.5Q0 4.2 -4.2 3.7Z",
          thread,
          1,
          1.9,
        ),
      `rotate(${turn})`,
    ),
    at,
    size,
  );
};
type Sewn = readonly [
  kind: Patch,
  u: number,
  v: number,
  size: number,
  turn: number,
];
const ON_ROBE: Record<RedesignView, readonly Sewn[]> = {
  down: [
    ["red", 0.34, 157, 1.05, 8],
    ["straw", -0.44, 161, 0.9, -12],
  ],
  left: [
    ["red", -0.06, 158, 1, 8],
    ["straw", 0.76, 160, 0.9, -10],
  ],
  up: [
    ["green", -0.36, 156, 1.1, -8],
    ["red", 0.4, 160, 0.95, 10],
  ],
};
const ON_VEST: Record<RedesignView, readonly Sewn[]> = {
  down: [["green", 0.56, 133, 0.86, -8]],
  left: [["green", 0.5, 132, 0.86, 8]],
  up: [
    ["straw", 0.3, 128, 1, 8],
    ["green", -0.5, 136, 0.86, -10],
  ],
};
const mended = (patches: readonly Sewn[], side: Side) =>
  patches
    .map(([kind, u, v, size, turn]) =>
      patch(kind, ROUND[side].spot(u, v), size, turn),
    )
    .join("");
/** The vest's hem, worn to points. */
const TORN: Record<Side, string> = {
  front:
    "M68.6 146L74 154L79 148.6L85 157L91 151L98 159L104 152L110 157.6L116 150.6L122 156L126 149L131.4 146",
  side: "M71.6 146L77 154L82 149L88 157L95 151.6L102 159L108 152L114 157L120 150.6L125 155L131.4 146",
};
const FOOT = 146;
const vest = jeogori({
  cloth: PERSIMMON,
  collar: RAMIE,
  ink: INK,
  shade: SHADE,
  foot: FOOT,
  hemmed: TORN,
  over: (_, __, { dir }) => mended(ON_VEST[dir], sideOf(dir)),
});
/** The rope round it, its two ends hanging. */
const belt = (dir: RedesignView) => {
  const on = ROUND[sideOf(dir)],
    round = rope(on.along(140), 4.8, INK);
  if (dir === "up") return round;
  const { x, y } = on.spot(dir === "left" ? 0.36 : -0.3, 140);
  const end = (lean: number, long: number) =>
    rope(
      [
        [x, y],
        [x + lean * 0.6, y + long * 0.5],
        [x + lean, y + long],
      ],
      3.4,
      INK,
    ) +
    line(
      `M${x + lean} ${y + long}l-2.4 5M${x + lean} ${y + long}l0.4 5.6M${x + lean} ${y + long}l2.8 4.6`,
      INK,
      2.6,
    ) +
    line(
      `M${x + lean} ${y + long}l-2.4 5M${x + lean} ${y + long}l0.4 5.6M${x + lean} ${y + long}l2.8 4.6`,
      "#e6bd5c",
      1.2,
    );
  return (
    round +
    end(-5, 13) +
    end(4, 17) +
    rope(
      [
        [x - 3, y - 3.4],
        [x + 0.4, y],
        [x + 3, y + 3.6],
      ],
      4.4,
      INK,
    )
  );
};
/** Its club, thrust through the belt behind it. */
const CLUB: Record<RedesignView, readonly [at: Pt, turn: number]> = {
  down: [[80, 147], -58],
  left: [[110, 146], 60],
  up: [[120, 147], 58],
};
const club = (dir: RedesignView): Piece => {
  const [[x, y], turn] = CLUB[dir];
  return (k) =>
    group(goblinClub(k, INK), `translate(${x} ${y}) rotate(${turn})`);
};
export const dress = (view: TailorView) => {
  const { dir } = view,
    worn = (k: Kit) =>
      wraithRobe(k, dir, BLUE, mended(ON_ROBE[dir], sideOf(dir))) +
      vest(view)(k) +
      belt(dir);
  return dir === "up"
    ? { over: (k: Kit) => worn(k) + club(dir)(k) }
    : { under: club(dir), over: worn };
};

/** Wide sleeves of undyed ramie, a patch at the elbow. */
const sleeve: WraithSleeve = (k, cut) =>
  k.form(
    cut.cloth,
    clothFill(k, "sleeve", RAMIE, [116, 120, 150, 156]),
    fold(
      k,
      "sf",
      [
        [122, 122],
        [136, 134],
        [138, 156],
      ],
      9,
      RAMIE,
    ) +
      shoulderCloth(k, RAMIE) +
      headShade(k, RAMIE, SHADE) +
      group(
        path(
          "M-4.4 -4Q0 -4.6 4.4 -3.8L4.2 4Q0 4.6 -4.2 4.2Z",
          PATCHES.red.base,
          ` stroke="${INK}" stroke-width="1"`,
        ) +
          stitches(
            "M-3 -2.6Q0 -3.2 3 -2.4L2.8 2.6Q0 3.2 -2.8 2.8Z",
            PATCHES.red.thread,
            0.9,
            1.6,
          ),
        "translate(141 141) rotate(28)",
      ) +
      flat(WRAITH_CUFF, RAMIE.deep, 0.35) +
      line("M126 148.4Q140 153.4 152 145.6", RAMIE.deep, 1.3, 0.9),
    { outline: cut.edge },
  );
export const sleeves = (view: TailorView): TailoredLayers =>
  wraithSleeves(view, sleeve, INK);
