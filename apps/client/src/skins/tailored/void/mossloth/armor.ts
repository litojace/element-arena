import { group, mirrored, ribbon } from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { harness, type BreastCut } from "../../armor/harness";
import { opening, plate } from "../../armor/steel";
import type { Kit, Piece, TailorView } from "../../types";
import { BARK, bracket, FELT, grain, mushroom } from "./deadwood";

/** A slab of bark for a breastplate, torn along its foot. */
const BREAST: BreastCut = {
  front:
    "M78 111Q100 121 122 111Q131 121 131.6 133Q131 145 126 154L118 149L111 159L102 151L93 158L86 150L77 154Q69 145 68.4 133Q69 121 78 111Z",
  side: "M80 112Q98 120 113 112Q116 124 115 137L113 153L106 149L98 158L90 151L82 156L75 149Q69 143 69.6 133Q71 121 80 112Z",
  sideBack:
    "M109 112Q121 114 126.4 127Q130.4 138 128.4 149L121 146L114 152Q107 132 109 112Z",
};
/** The rings of the tree, and in the middle a hollow with its light. */
const knothole = (k: Kit) =>
  grain("M-17 0Q-16 -13 0 -13Q17 -13 17 1Q16 13 1 13Q-11 13 -12 2") +
  opening(
    k,
    "hole",
    BARK,
    "M-7 0Q-6 -8 0 -8Q7 -8 7.6 0Q7 8 0 8Q-7 8 -7 0Z",
    [0, 0, 9],
  );
/** Roots that hang from its belt. */
const HANGING: readonly Spine[] = [
  [
    [76, 150, 6],
    [72, 160, 5],
    [75, 170, 2.6],
  ],
  [
    [124, 150, 6],
    [128, 160, 5],
    [125, 170, 2.6],
  ],
  [
    [90, 152, 6],
    [89, 164, 5],
    [93, 174, 2.6],
  ],
  [
    [110, 152, 6],
    [112, 163, 5],
    [108, 172, 2.6],
  ],
];
const roots = (k: Kit, dir: TailorView["dir"]) =>
  (dir === "left" ? HANGING.slice(1) : HANGING)
    .map((spine, i) => {
      const [x, y] = spine[0]!,
        [, end] = spine[2]!;
      return plate(k, `hang${i}`, ribbon(spine), BARK, {
        span: [x - 5, y, x + 6, end],
        rim: 1.1,
      });
    })
    .join("");
export const armor =
  (view: TailorView): Piece =>
  (k) =>
    harness(k, { steel: BARK, quilt: FELT }, view, {
      breast: BREAST,
      emblem: (k, side) =>
        group(
          knothole(k),
          side ? "translate(86 135) scale(.64 1)" : "translate(100 135)",
        ),
      hung: roots,
    });

/** Shelves of fungus for pauldrons, one more on top at each stage. */
const SHELVES = [
  { x: 131, y: 126, turn: 14, size: 1.12 },
  { x: 136, y: 113, turn: 20, size: 0.9 },
  { x: 140, y: 102, turn: 24, size: 0.7 },
] as const;
const pauldron = (k: Kit, name: string, stage: number) =>
  SHELVES.slice(0, stage)
    .map(({ x, y, turn, size }, i) =>
      group(
        bracket(k, `${name}${i}`),
        `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
      ),
    )
    .join("");
export const shoulders =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(bracket(k, "pn"), "translate(108 126) scale(.98 1)") +
        (stage < 2
          ? ""
          : group(
              mushroom(k, "pm"),
              "translate(127 123) rotate(44) scale(.58)",
            ))
      : pauldron(k, "pr", stage) + mirrored(pauldron(k, "pl", stage));
