import {
  group,
  line,
  mirrored,
  ribbon,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { lames } from "../../armor/limbs";
import { plate, rivets, rune } from "../../armor/steel";
import { clothFill } from "../../fabric";
import type { Kit, Piece, TailoredLayer, TailorView } from "../../types";
import { barnacles } from "./growth";
import { IRON, IVORY, KELP } from "./iron";

/** A frond of kelp hanging on its back: its rib, its ruffled edges. */
const FROND =
  "M-5 0Q-10 8 -6 14Q-12 21 -7 28Q-12 36 -6 43Q-8 51 0 59Q8 51 6 43Q12 36 7 28Q12 21 6 14Q10 8 5 0Z";
const frond = (k: Kit, name: string, [x, y]: Pt, turn: number, long: number) =>
  group(
    k.form(
      FROND,
      clothFill(k, name, KELP, [-8, 0, 8, 56]),
      line("M0 0Q-1.6 30 0 57", KELP.deep, 2, 0.8) +
        line("M-3.4 6Q-5 26 -3 42", KELP.light, 1.8, 0.6),
    ),
    `translate(${x} ${y}) rotate(${turn}) scale(1 ${long})`,
  );
/** The kelp cloak, from Stage II. */
const kelp = (k: Kit) =>
  frond(k, "k1", [121, 120], -24, 0.86) +
  mirrored(frond(k, "l1", [121, 120], -24, 0.86)) +
  frond(k, "k2", [113, 121], -11, 0.84) +
  mirrored(frond(k, "l2", [113, 121], -11, 0.84)) +
  frond(k, "k3", [100, 121], 0, 0.84);
/** In profile it streams behind. */
const kelpStreaming = (k: Kit) =>
  frond(k, "k1", [128, 121], -30, 0.86) +
  frond(k, "k2", [122, 122], -16, 0.88) +
  frond(k, "k3", [117, 122], -5, 0.86);

/**
 * Stage III: the jaws of the leviathan it took, worn on its back. Two
 * jawbones as tall as it is, the teeth turned in, cold light in their roots.
 */
const JAW: Record<"round" | "left", Spine> = {
  round: [
    [116, 136, 5],
    [154, 140, 9],
    [187, 117, 9.6],
    [198, 78, 8],
    [190, 40, 5],
    [176, 25, 1.4],
  ],
  left: [
    [118, 134, 5],
    [152, 138, 9],
    [184, 114, 9.6],
    [191, 78, 7.6],
    [182, 42, 4.8],
    [169, 26, 1.4],
  ],
};
/** Each tooth: where its root sits, which way it points, how long. */
const TEETH: Record<"round" | "left", readonly [...Pt, number, number][]> = {
  round: [
    [183, 117, -46, 1.1],
    [191, 99, -68, 1.2],
    [194, 79, -90, 1.2],
    [191, 60, -106, 1],
    [186, 44, -120, 0.76],
  ],
  left: [
    [177, 116, -46, 1],
    [186, 98, -68, 1.1],
    [188, 79, -90, 1.1],
    [185, 61, -106, 0.9],
    [180, 47, -118, 0.7],
  ],
};
const TOOTH = "M-5.6 2Q-3.4 -12 1.6 -20Q4 -10 5.6 2Q0 4.6 -5.6 2Z";
const jaw = (k: Kit, name: string, view: "round" | "left") => {
  const d = ribbon(JAW[view]);
  return (
    TEETH[view]
      .map(([x, y, turn, size], i) =>
        group(
          k.form(
            TOOTH,
            k.linear(
              `${name}t${i}`,
              [0, 2, 0, -19],
              [
                [0, IRON.rune],
                [0.34, IVORY.mid],
                [1, IVORY.light],
              ],
            ),
            line("M-2 0Q-1 -9 1 -15", "#ffffff", 1.3, 0.8),
          ),
          `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
        ),
      )
      .join("") +
    k.form(
      d,
      k.linear(
        `${name}bone`,
        [150, 40, 192, 120],
        [
          [0, IVORY.light],
          [0.5, IVORY.mid],
          [1, IVORY.deep],
        ],
      ),
      line(
        view === "left"
          ? "M154 142Q182 136 194 98M191 62L197 66M186 50L192 53"
          : "M156 144Q188 138 201 98M198 62L204 66M193 49L199 52",
        IVORY.deep,
        1.8,
        0.75,
      ),
    ) +
    plate(
      k,
      `${name}clamp`,
      "M126 126Q138 124 149 127L150 149Q137 152 125 146Z",
      IRON,
      { span: [126, 122, 150, 144], rim: 1.3 },
    ) +
    rivets(
      IRON,
      [
        [131, 128],
        [144, 129],
        [131, 138],
        [144, 139],
      ],
      1.5,
    ) +
    barnacles(k, `${name}b`, [
      view === "left" ? [186, 118, 1.1] : [194, 118, 1.16],
      view === "left" ? [190, 108, 0.7] : [198, 107, 0.74],
    ])
  );
};
/** What binds them, seen from behind. */
const yoke = (k: Kit) =>
  plate(k, "yoke", "M72 125Q100 133 128 125L129 142Q100 150 71 142Z", IRON, {
    span: [72, 126, 128, 146],
    rim: 1.4,
  }) + rune(IRON, "M80 134Q100 141 120 134", 1.6);

/**
 * Seen from behind it is in the body's own picture, over the armor: one
 * texture less. From the front the arms hide it.
 */
export const kelpBehind = (k: Kit, { dir, stage }: TailorView) =>
  dir === "up" && stage > 1 ? kelp(k) : "";
/** What is on its back in a picture of its own. */
export const back = ({ dir, stage }: TailorView): Piece | undefined => {
  if (dir === "left")
    return stage < 2
      ? undefined
      : (k) => (stage < 3 ? "" : jaw(k, "j", "left")) + kelpStreaming(k);
  if (stage < 3) return undefined;
  return (k) =>
    jaw(k, "j", "round") +
    mirrored(jaw(k, "i", "round")) +
    (dir === "up" ? yoke(k) : "");
};

/** Plates along the tail, one more at each stage. */
const TAIL: Spine = [
  [108, 158, 7],
  [124, 159, 7.4],
  [138, 154, 6.6],
  [146, 149, 5.4],
];
export const tailGuard = ({ stage }: TailorView): TailoredLayer => ({
  over: (k) =>
    lames(
      k,
      "tl",
      TAIL,
      [
        { from: 0.28, to: 0.52, ease: [1.6, 2.4] as const },
        { from: 0.48, to: 0.72, ease: [1.6, 2.4] as const, rivet: true },
        { from: 0.68, to: 0.94, ease: [1.6, 2.6] as const },
      ].slice(0, stage),
      IRON,
    ),
});
