import { flat, group, line } from "../../../../champion-redesign/kit";
import { nicks, opening, plate, rivets } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { scabbards } from "./ears";
import { KEYHOLE, STEEL } from "./steel";

/**
 * A morion, the open helm of those who settle things one to one: a round cap,
 * a tall comb, and a brim that sweeps up before and behind like a young moon.
 * A rift has cut the comb, and its light holds the two halves together.
 */
const CAP = {
  front:
    "M54.6 97Q52 72 66 59.6Q80 49 100 49Q120 49 134 59.6Q148 72 145.4 97L143 109Q136.6 105 137 95Q137 84 131 78.6Q116 72 100 72Q84 72 69 78.6Q63 84 63 95Q63.4 105 57 109Z",
  side: "M57 83Q59 66 72 56.6Q84 49 100 49Q124 49.4 135.4 66Q143 78 141.6 94Q141.6 106 146 113Q136 121 123 120L112 117.4Q115.6 106 110.6 97Q105 88 97 81Q80 74.6 57 83Z",
  up: "M54.6 95Q52 73 65 60.6Q79 49 100 49Q121 49 135 60.6Q148 73 145.4 95Q145.4 106 140 111Q120 119 100 119Q80 119 60 111Q54.6 106 54.6 95Z",
};
/** The brim: from the front its peak stands up in the middle of the brow. */
const BRIM = {
  front:
    "M45 88Q42 78 52 75Q76 70 88 58Q95 50 100 41Q105 50 112 58Q124 70 148 75Q158 78 155 88Q132 87 116 75Q107 68 100 65Q93 68 84 75Q68 87 45 88Z",
  side: "M40 54Q46 70 64 75.6Q92 82 118 77Q142 71 158 52Q159 68 147 80Q130 93 102 91.6Q76 90.6 58 80Q42 69 40 54Z",
};
const COMB = {
  front: "M94.6 54Q95.6 36 100 24Q104.4 36 105.4 54Z",
  /** Its two halves, before the cut and behind it. */
  side: [
    "M66 61Q70 40 90 31L97 30.6L88.6 51.4Q76 54 66 61Z",
    "M101.4 30Q125 31 136.6 53L137.6 69Q121 51.6 93 50.6Z",
  ],
};
const comb = (k: Kit, side: boolean) =>
  side
    ? line("M97.8 33L90 54", STEEL.rune, 6) +
      line("M97.8 33L90 54", STEEL.hot, 2.6) +
      COMB.side
        .map((d, i) =>
          plate(k, `comb${i}`, d, STEEL, {
            span: [70, 32, 134, 60],
            rim: 1.4,
          }),
        )
        .join("")
    : plate(k, "comb", COMB.front, STEEL, {
        span: [94, 26, 106, 50],
        rim: 1.2,
      });
/** Its own moon, cut through the peak with the light behind it. */
const MOON = "M4 -11Q-9 -8 -8.6 1Q-7.6 10.4 5.6 11Q-0.6 6 -0.4 0Q0 -7 4 -11Z";
const moon = (k: Kit, transform: string) =>
  group(opening(k, "moon", STEEL, MOON, [-3, 0, 12]), transform);
const brim = (k: Kit, cut: keyof typeof BRIM) =>
  plate(k, "brim", BRIM[cut], STEEL, {
    span: cut === "side" ? [50, 60, 146, 84] : [52, 56, 148, 84],
    rim: 1.8,
    inner: nicks(
      STEEL,
      cut === "side" ? "M120 86l5 -2M125 87l3 -1" : "M130 80l4 2M134 79l3 1",
    ),
  }) +
  rivets(
    STEEL,
    cut === "side"
      ? [
          [66, 80],
          [84, 84.6],
          [104, 85.6],
          [124, 82],
          [140, 73.6],
        ]
      : [
          [56, 82],
          [70, 79.4],
          [130, 79.4],
          [144, 82],
        ],
    1.4,
  );
const NECK = [
  "M57 111Q100 130 143 111L147 118.6Q100 138 53 118.6Z",
  "M58 104.6Q100 123 142 104.6L144.6 113Q100 132 55.4 113Z",
];
/** From behind the brim's other peak rises over the nape. */
const BRIM_BACK =
  "M45 86Q42 76 52 74Q76 72 88 63Q95 57 100 49Q105 57 112 63Q124 72 148 74Q158 76 155 86Q132 90 114 83Q106 79 100 78Q94 79 86 83Q68 90 45 86Z";
const helm = (dir: TailorView["dir"]) => (k: Kit) => {
  const cap = (cut: keyof typeof CAP, inner = "") =>
    plate(k, "cap", CAP[cut], STEEL, {
      span: cut === "side" ? [66, 54, 138, 112] : [62, 54, 138, 106],
      inner,
    });
  if (dir === "left")
    return (
      comb(k, true) +
      cap("side") +
      rivets(STEEL, [
        [121, 113],
        [135, 110],
      ]) +
      brim(k, "side")
    );
  if (dir === "up")
    return (
      NECK.map((d, i) =>
        plate(k, `neck${i}`, d, STEEL, {
          span: [60, 106, 134, 128],
          rim: 1.3,
        }),
      ).join("") +
      comb(k, false) +
      cap("up", line("M58 88Q100 100 142 88", STEEL.deep, 2.4)) +
      group(
        opening(k, "keyhole", STEEL, KEYHOLE, [0, 0, 12]),
        "translate(100 98) scale(.86)",
      ) +
      plate(k, "brim", BRIM_BACK, STEEL, {
        span: [52, 56, 148, 86],
        rim: 1.8,
      }) +
      rivets(STEEL, [
        [56, 80],
        [72, 79],
        [128, 79],
        [144, 80],
      ])
    );
  return (
    comb(k, false) +
    cap("front") +
    brim(k, "front") +
    moon(k, "translate(100.6 58) scale(.66)")
  );
};
/** The shade the brim throws on the fur. */
const shade = (dir: "down" | "left") =>
  flat(
    dir === "left"
      ? "M57 82Q78 92 104 90L107 96Q80 97 56.4 88Z"
      : "M60 88Q84 88 100 68Q116 88 140 88Q138 94 130 92Q112 90 100 76Q88 90 70 92Q62 94 60 88Z",
    STEEL.deep,
    0.3,
  );
export const headgear = (view: TailorView): TailoredLayers => {
  const { dir } = view;
  return {
    earFar: scabbards(view),
    head: {
      ...(dir === "up" && { keep: "" }),
      over: (k) => (dir === "up" ? "" : shade(dir)) + helm(dir)(k),
    },
    flame: { keep: "" },
  };
};
