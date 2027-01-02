import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { harness, type BreastCut } from "../../armor/harness";
import { opening, plate, rivets, rune } from "../../armor/steel";
import type { FlapOverTail } from "../../over-tail";
import type { Kit, Piece, TailorView } from "../../types";
import { CHITIN, spikes, SUIT } from "./chitin";

/** A crab's back worn as a breastplate, its edge toothed at the sides. */
const BREAST: BreastCut = {
  front:
    "M78 111Q100 121 122 111L130 119L128 124L135 129L130 134L134 141L126 144Q116 156 100 156Q84 156 74 144L66 141L70 134L65 129L72 124L70 119Z",
  side: "M80 112Q98 120 113 112Q116 124 115 137L112 151Q100 156 90 155Q78 152 73 145L66 142L70 135L66 129L72 124L72 118Z",
  sideBack:
    "M109 112Q121 114 126.4 125L132 129L128 134L132 141L126 147Q119 151 111 150.4Q107 132 109 112Z",
};
/** The bands of its tail, folded under it: each narrower than the last. */
const APRON = [
  [150, 17, 9],
  [157, 13, 9],
  [164, 8.6, 10],
] as const;
/** From behind it lies over the tail (`APRON_OVER_TAIL`). */
const apron = (k: Kit, dir: TailorView["dir"]) =>
  group(
    [...APRON]
      .map(([y, half, tall], i) =>
        plate(
          k,
          `apron${i}`,
          `M${-half} ${y}Q0 ${y + 5} ${half} ${y}L${half - 1.4} ${y + tall * 0.6}Q0 ${y + tall + 6} ${1.4 - half} ${y + tall * 0.6}Z`,
          CHITIN,
          { span: [-half, y, half, y + tall], rim: 1.2 },
        ),
      )
      .reverse()
      .join(""),
    dir === "left" ? "translate(82 0) scale(.66 1)" : "translate(100 0)",
  );
/** A pearl in the middle of it, and the grooves a crab has on its back. */
const pearl = (k: Kit) =>
  rune(CHITIN, "M-21 -9Q-13 -3 -14 6M21 -9Q13 -3 14 6M-9 13Q0 17 9 13", 1.2) +
  plate(k, "seat", "M0 -10A10 10 0 1 1 0 10A10 10 0 1 1 0 -10Z", CHITIN, {
    span: [-8, -8, 8, 8],
    rim: 1.3,
  }) +
  opening(
    k,
    "pearl",
    CHITIN,
    "M0 -6A6 6 0 1 1 0 6A6 6 0 1 1 0 -6Z",
    [-2, -2, 9],
  );
export const armor =
  (view: TailorView): Piece =>
  (k) =>
    harness(k, { steel: CHITIN, quilt: SUIT }, view, {
      breast: BREAST,
      emblem: (k, side) =>
        group(
          pearl(k),
          side ? "translate(87 135) scale(.7 1)" : "translate(100 134)",
        ),
      back: (k) =>
        rune(CHITIN, "M80 126Q88 131 87 141M120 126Q112 131 113 141", 1.2),
      hung: (k, dir) => (dir === "up" ? "" : apron(k, dir)),
    });

export const APRON_OVER_TAIL: FlapOverTail = {
  // Its root ends at the apron's top.
  clear: "M500 -300H117V151L104 156.4H-300V500H500Z",
  flap: (k) => apron(k, "up"),
};

/**
 * One great claw on the arm it casts with, as a fiddler crab has. It has its
 * joint at (0, 0) and points up.
 */
const claw = (k: Kit) =>
  plate(k, "wrist", "M-8 6Q-10 -6 -5 -13H7Q11 -5 8 6Q0 10 -8 6Z", CHITIN, {
    span: [-8, -4, 8, 0],
    rim: 1.3,
  }) +
  plate(
    k,
    "thumb",
    "M2 -20Q16 -21 20 -33Q22 -45 14 -58Q15 -46 10 -40L11 -35L4 -33Q-2 -28 2 -20Z",
    CHITIN,
    { span: [2, -40, 20, -30], rim: 1.3 },
  ) +
  plate(
    k,
    "palm",
    "M-6 -10Q-20 -20 -18 -38Q-15 -56 4 -66Q0 -56 2 -48L-2 -44L3 -40L-1 -35L5 -31Q14 -26 11 -16Q6 -8 -6 -10Z",
    CHITIN,
    { span: [-18, -40, 8, -24], rim: 1.6 },
  ) +
  rune(CHITIN, "M-11 -26Q-12 -38 -6 -48", 1.4) +
  rivets(CHITIN, [[3, -20]], 2);
const CAP =
  "M109 122Q117 107 133 109Q147 113 151 129Q147 134 141 133Q133 124 113 129Z";
const SPIKES = [
  { at: [142, 117], tall: 15, half: 5, turn: 58 },
  { at: [130, 111], tall: 15, half: 5, turn: 24 },
] as const;
/** In profile its front spike would stand before the jaw. */
const cap = (k: Kit, name: string, side = false) =>
  spikes(k, `${name}s`, side ? SPIKES.slice(0, 1) : SPIKES) +
  plate(k, name, CAP, CHITIN, {
    span: [112, 108, 148, 132],
    rim: 1.5,
    inner: line(
      "M121 111Q127 117 127 127M136 112Q141 119 143 132",
      CHITIN.deep,
      2.2,
    ),
  });
const GREAT = { 1: 0, 2: 1, 3: 1.16 } as const;
export const shoulders =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const size = GREAT[stage as keyof typeof GREAT];
    if (dir === "left")
      return (
        (size
          ? group(claw(k), `translate(127 127) rotate(80) scale(${size})`)
          : "") +
        group(
          cap(k, "cn", true),
          "translate(108 126) scale(.78 .84) translate(-130 -121)",
        )
      );
    const great = size
      ? group(claw(k), `translate(138 121) rotate(50) scale(${size})`)
      : "";
    return (
      (dir === "up" ? mirrored(great) : great) +
      cap(k, "cr") +
      mirrored(cap(k, "cl"))
    );
  };
