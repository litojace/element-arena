import {
  dot,
  flat,
  line,
  mirrored,
  ribbon,
  alongSpine,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { nicks, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { CHITIN, INK, spikes, type Spike } from "./chitin";

/**
 * A shell for a hood, over the bandit's own mask: three bands that slide over
 * one another like a crab's joints, thorns along its crest, and two feelers.
 */
type Band = readonly [name: string, d: string];
/** The one furthest from the viewer first. */
const BANDS: Record<TailorView["dir"], readonly Band[]> = {
  down: [
    ["b3", "M58 76Q57 30 100 25Q143 30 142 76Q122 52 100 52Q78 52 58 76Z"],
    ["b2", "M55 86Q53 46 100 39Q147 46 145 86Q124 60 100 60Q76 60 55 86Z"],
    [
      "b1",
      "M52 101Q47 60 100 53Q153 60 148 101L140 94Q137 82 122 78.4Q100 74 78 78.4Q63 82 60 94Z",
    ],
  ],
  left: [
    ["b3", "M102 82Q102 42 114 31Q153 40 151 82Q151 90 146 96Q128 84 102 82Z"],
    ["b2", "M84 78Q78 38 100 27Q131 30 132 60Q132 76 124 86Q104 78 84 78Z"],
    [
      "b1",
      "M54 91Q49 52 84 33Q107 32 111 54Q113 72 106 84Q82 74 64 82Q58 85 54 91Z",
    ],
  ],
  up: [
    ["b3", "M53 90Q52 46 100 40Q148 46 147 90Q124 100 100 100Q76 100 53 90Z"],
    ["b2", "M55 80Q54 34 100 28Q146 34 145 80Q122 88 100 88Q78 88 55 80Z"],
    ["b1", "M60 64Q62 28 100 24Q138 28 140 64Q120 73 100 73Q80 73 60 64Z"],
  ],
};
/** Rune light in the joint between the first two bands. */
const JOINT = {
  down: "M64 72Q80 59 100 58Q120 59 136 72",
  left: "M97 33.6Q115 40 115.6 58Q115.6 70 111.6 79",
  up: "M61 87Q80 94 100 94Q120 94 139 87",
};
const CREST: Record<TailorView["dir"], readonly Spike[]> = {
  down: [
    { at: [80, 32], tall: 18, half: 5.4, turn: -24 },
    { at: [120, 32], tall: 18, half: 5.4, turn: 24 },
    { at: [100, 27], tall: 19, half: 6, turn: 0 },
  ],
  left: [
    { at: [138, 46], tall: 18, half: 5.6, turn: 44 },
    { at: [118, 33], tall: 20, half: 6, turn: 16 },
    { at: [93, 31], tall: 20, half: 6, turn: -10 },
  ],
  up: [
    { at: [80, 32], tall: 18, half: 5.4, turn: -24 },
    { at: [120, 32], tall: 18, half: 5.4, turn: 24 },
    { at: [100, 27], tall: 19, half: 6, turn: 0 },
  ],
};
/** Out of its temples from Stage II on. */
const TEMPLE: Record<TailorView["dir"], readonly Spike[]> = {
  down: [
    { at: [146, 78], tall: 17, half: 5.6, turn: 66 },
    { at: [54, 78], tall: 17, half: 5.6, turn: -66 },
  ],
  left: [{ at: [148, 72], tall: 17, half: 5.6, turn: 76 }],
  up: [
    { at: [145, 76], tall: 17, half: 5.6, turn: 66 },
    { at: [55, 76], tall: 17, half: 5.6, turn: -66 },
  ],
};
/** The horn over its brow, as on a prawn. */
const BROW: Partial<Record<TailorView["dir"], Spike>> = {
  down: { at: [100, 68], tall: 24, half: 7, turn: 0 },
  left: { at: [65, 56], tall: 24, half: 7, turn: -46 },
};
const FEELER = {
  round: [
    [122, 46, 4.2],
    [130, 27, 3.8],
    [142, 14, 3.4],
    [155, 14, 2.9],
    [162, 25, 2.4],
    [160, 38, 1.8],
  ],
  left: [
    [82, 44, 4.2],
    [75, 26, 3.8],
    [64, 13, 3.4],
    [51, 13, 2.9],
    [42, 20, 2.4],
    [38, 30, 1.8],
  ],
} as const satisfies Record<string, Spine>;
const feeler = (k: Kit, name: string, cut: keyof typeof FEELER) => {
  const spine: Spine = FEELER[cut],
    [x, y] = spine[spine.length - 1]!;
  return (
    plate(k, name, ribbon(spine), CHITIN, {
      span: cut === "left" ? [44, 14, 82, 46] : [122, 14, 162, 46],
      rim: 0.9,
      inner: line(
        alongSpine(spine, 9, [0.12, 0.92])
          .map(
            ({ x, y, dx, dy, half }) =>
              `M${(x - dy * half).toFixed(1)} ${(y + dx * half).toFixed(1)}L${(x + dy * half).toFixed(1)} ${(y - dx * half).toFixed(1)}`,
          )
          .join(""),
        INK,
        1.7,
      ),
    }) +
    dot(x, y + 1, 5, 5, INK) +
    dot(x, y + 1, 3.6, 3.6, CHITIN.rune) +
    dot(x - 0.8, y, 1.7, 1.7, CHITIN.hot)
  );
};
/** The spots that glow in the dark, on the bands behind the brow: over the eyes they
 * would look like more of them. */
const SPOTS: Record<
  TailorView["dir"],
  readonly (readonly [number, number, number])[]
> = {
  down: [
    [84, 46, 1.7],
    [100, 44, 2.2],
    [116, 46, 1.7],
  ],
  left: [
    [123, 56, 1.7],
    [122, 67, 2.2],
    [140, 60, 2],
    [142, 72, 2.4],
  ],
  up: [
    [72, 60, 1.8],
    [86, 64, 2.3],
    [100, 65, 1.8],
    [114, 64, 2.3],
    [128, 60, 1.8],
    [88, 42, 1.7],
    [100, 40, 2.2],
    [112, 42, 1.7],
  ],
};
const spots = (dir: TailorView["dir"]) =>
  SPOTS[dir]
    .map(
      ([x, y, r]) =>
        dot(x, y, r + 1.5, r + 1.5, CHITIN.deep) +
        dot(x, y, r, r, CHITIN.rune) +
        dot(x - r * 0.25, y - r * 0.3, r * 0.45, r * 0.45, CHITIN.hot),
    )
    .join("");
const HINGE = {
  down: [
    [57, 88],
    [143, 88],
  ],
  left: [
    [112, 78],
    [134, 84],
  ],
  up: [
    [64, 78],
    [136, 78],
  ],
} as const;
const shell = (dir: TailorView["dir"]) => (k: Kit) => {
  const [rear, middle, front] = BANDS[dir].map(([name, d], i) =>
    plate(k, name, d, CHITIN, {
      span: dir === "left" ? [62, 36, 146, 84] : [62, 34, 138, 86],
      rim: 1.6,
      inner:
        i === 2
          ? nicks(CHITIN, dir === "left" ? "M76 62l5 -2" : "M118 66l5 2")
          : "",
    }),
  );
  const brow = BROW[dir];
  return (
    rear! +
    middle! +
    rune(CHITIN, JOINT[dir], 1.3) +
    front! +
    spots(dir) +
    (brow ? spikes(k, "brow", [brow]) : "") +
    rivets(CHITIN, HINGE[dir], 2)
  );
};
/** What the hood shades of its mask. */
const SHADE = {
  down: "M60 92Q63 80 78 76Q100 72 122 76Q137 80 140 92Q134 86 122 84Q100 80 78 84Q66 86 60 92Z",
  left: "M56 90Q62 80 76 77Q92 74 108 82Q130 82 146 94Q126 92 108 88Q80 80 56 90Z",
};
export const headgear = ({ dir, stage }: TailorView): TailoredLayers => ({
  head: {
    under: (k) =>
      dir === "left"
        ? feeler(k, "fn", "left")
        : feeler(k, "fr", "round") + mirrored(feeler(k, "fl", "round")),
    over: (k) =>
      (dir === "up" ? "" : flat(SHADE[dir], CHITIN.deep, 0.42)) +
      (stage < 2 ? "" : spikes(k, "temple", TEMPLE[dir])) +
      spikes(k, "crest", CREST[dir]) +
      shell(dir)(k),
  },
  flame: { keep: "" },
});
