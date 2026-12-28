// What the plug and the socket are made of: clear jelly with lightning in it,
// brass, porcelain and copper.
import type { Rgb } from "../kit/color";
import { tones } from "../kit/solid";
import type { Pre } from "../twins/shape";
import type { Tone } from "./light";

/** Their temper, chapter by chapter: calm, charged with it, a storm. */
export const MOODS = ["calm", "cross", "storm"] as const;
export type Mood = (typeof MOODS)[number];
/** A material with the light in it turned this color (0 to 1 each). */
const charged =
  (tone: Tone, [r, g, b]: Rgb): Tone =>
  (light) => {
    const c = tone(light);
    return [c[0] * r, c[1] * g, c[2] * b];
  };

export interface EyeInks {
  /** The iris from its dark top to its bright foot, calm and ablaze. */
  iris: [string, string, string];
  blaze: [string, string, string];
  pupil: string;
  lid: string;
  /** The lid's light upper edge. */
  crease: string;
}
export interface TwinInks {
  line: Record<Mood, string>;
  jelly: Record<Mood, Tone>;
  /** The lightning in its jelly. */
  spark: Rgb;
  eyes: EyeInks;
  blush: string;
  /** The inside of its mouth, deep and at the lips, and its tongue. */
  mouth: [deep: string, lips: string, tongue: string];
}
const HONEY = tones([
    "#a34a08",
    "#dd8412",
    "#ffb524",
    "#ffd84a",
    "#fff09a",
    "#fffce0",
  ]),
  DEEP_SEA = tones([
    "#1d3684",
    "#2c5cc0",
    "#4a8cec",
    "#7dbaff",
    "#bce2ff",
    "#effaff",
  ]);
export const INKS: Record<Pre, TwinInks> = {
  fz: {
    line: { calm: "#4a2206", cross: "#4a2206", storm: "#431405" },
    jelly: {
      calm: HONEY,
      cross: charged(HONEY, [1, 0.83, 0.56]),
      storm: tones([
        "#7c2503",
        "#bd4a08",
        "#f07a12",
        "#ffa928",
        "#ffd873",
        "#fff6cf",
      ]),
    },
    spark: [255, 255, 240],
    eyes: {
      iris: ["#6b2f00", "#e07a00", "#ffe35a"],
      blaze: ["#c22a00", "#ff7a14", "#fff08a"],
      pupil: "#2e1200",
      lid: "#f0a01c",
      crease: "#ffe27a",
    },
    blush: "#ff6a3a",
    mouth: ["#4a0b1e", "#8a1f38", "#ff8f98"],
  },
  ck: {
    line: { calm: "#141f4d", cross: "#141f4d", storm: "#0d1238" },
    jelly: {
      calm: DEEP_SEA,
      cross: charged(DEEP_SEA, [0.66, 0.76, 1]),
      storm: tones([
        "#151a5e",
        "#273494",
        "#3f58cc",
        "#6288f0",
        "#a2c4ff",
        "#e6f2ff",
      ]),
    },
    spark: [226, 246, 255],
    eyes: {
      iris: ["#14307e", "#2f7be0", "#9ae6ff"],
      blaze: ["#2a4cf0", "#5cc0ff", "#e8fdff"],
      pupil: "#0a1230",
      lid: "#3f7fe0",
      crease: "#a8d8ff",
    },
    blush: "#8a7aff",
    mouth: ["#0c1440", "#243c96", "#8fb0ff"],
  },
};
export const BRASS = tones([
  "#5a2a08",
  "#a4600f",
  "#e2a02a",
  "#ffd766",
  "#fff6cc",
]);
export const COPPER = tones([
  "#4e1a0c",
  "#96401c",
  "#d8703a",
  "#ffaa72",
  "#ffe6cc",
]);
export const IVORY = tones([
  "#6a5a78",
  "#a99bb4",
  "#ddd3dc",
  "#f8f1ea",
  "#fffdf6",
]);
/** What a gilded one's metal is: yellower and brighter than brass. */
export const GOLD = tones([
  "#7a3d08",
  "#c47a16",
  "#f7b91f",
  "#ffe26a",
  "#fffbe2",
]);
export const GOLD_LINE = "#5c2a06";
export const SLOT: Rgb = [34, 24, 52];
