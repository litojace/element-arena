// The two umbrellas in color: Fizz a yellow that can't sit still, Crackle a
// blue that would rather be left alone; both on gold wires.
import type { Ramp, Rgb } from "../kit/color";
import type { EyeColors } from "../kit/eye";
import type { Pre } from "../twins/shape";

/** Their temper, chapter by chapter: calm, charged with it, a storm. */
export const MOODS = ["calm", "cross", "storm"] as const;
export type Mood = (typeof MOODS)[number];

export interface Colors {
  /** The cloth in each temper, and soaked. */
  cloth: Record<Mood | "wet", Ramp>;
  /** The sky along the cloth's edge. */
  sky: string;
  /** What its crook is carved from. */
  wood: Ramp;
  ink: Rgb;
  /** Its pen as a color: brows, lips. */
  pen: string;
  blush: string;
  /** The light that runs down its cloth. */
  bolt: string;
  /** What it is mended with. */
  patch: string;
  /** The iris, and the same lit up in a rage. */
  iris: Ramp;
  blaze: Ramp;
  dark: string;
  /** Inside its mouth. */
  mouth: { dark: string; deep: string; tongue: string; shine: string };
}
export const COLORS: Record<Pre, Colors> = {
  fz: {
    cloth: {
      calm: ["#a4561c", "#eda326", "#ffd540", "#ffee92", "#fffce4"],
      cross: ["#8a3c14", "#d8811c", "#f8b62e", "#ffdc70", "#fff6cc"],
      storm: ["#5c200e", "#ac4c14", "#e4841a", "#ffbe38", "#fff0b0"],
      wet: ["#8c4e1c", "#cc8a2c", "#ecb842", "#f8de8c", "#fffbe6"],
    },
    sky: "#fff6cc",
    wood: ["#5a2410", "#a8501e", "#e08838", "#ffc880", "#fff0d0"],
    ink: [98, 46, 14],
    pen: "#5c2a10",
    blush: "#ff7a4a",
    bolt: "#fffbd8",
    patch: "#ff8a5c",
    iris: ["#6a2408", "#d4601a", "#ffab30", "#ffe9a0"],
    blaze: ["#b01c10", "#ff5a1c", "#ffd23c", "#fffbd0"],
    dark: "#40180c",
    mouth: {
      dark: "#2a0c24",
      deep: "#5c1534",
      tongue: "#f0607c",
      shine: "#ffa3b4",
    },
  },
  ck: {
    cloth: {
      calm: ["#17205a", "#2c4793", "#4c78cc", "#8bb4ec", "#e0edff"],
      cross: ["#101644", "#22367c", "#3c5cb0", "#7094dc", "#ccdcfc"],
      storm: ["#0a0d30", "#182358", "#2c3f8c", "#5674c4", "#b0c8f8"],
      wet: ["#182250", "#2c4278", "#4c6ca4", "#8cacd4", "#e8f4ff"],
    },
    sky: "#cfe2ff",
    wood: ["#1c1430", "#40305c", "#6c5890", "#a898cc", "#e8e0ff"],
    ink: [18, 22, 62],
    pen: "#151a48",
    blush: "#7a6af0",
    bolt: "#a4f0ff",
    patch: "#8a78f4",
    iris: ["#0c2a5c", "#2c7cc8", "#6cd0f4", "#dcfaff"],
    blaze: ["#0c6ca8", "#28c4f4", "#a4f4ff", "#ffffff"],
    dark: "#10143c",
    // No red in him: it would be lipstick.
    mouth: {
      dark: "#0b0f2c",
      deep: "#1b2248",
      tongue: "#5f739c",
      shine: "#8fa3c8",
    },
  },
};
/** A temper that isn't painted for a way of holding it: the calm cloth, in these. */
export const TINTS: Record<Pre, Record<Mood, number>> = {
  fz: { calm: 0xffffff, cross: 0xf8dcbc, storm: 0xeeaa66 },
  ck: { calm: 0xffffff, cross: 0xcccce3, storm: 0x9994c2 },
};
/** Its wires, their knobs and its rod. */
export const GOLD: Ramp = [
  "#7a3d08",
  "#c47a16",
  "#f4b52c",
  "#ffe07c",
  "#fffbe2",
];
export const GOLD_INK: Rgb = [96, 48, 20];

/** An eye's colors: its lid is cut from the cloth it is on. */
export const eyeColors = (pre: Pre, mood: Mood): EyeColors => ({
  skin: COLORS[pre].cloth[mood],
  iris: mood === "calm" ? COLORS[pre].iris : COLORS[pre].blaze,
  gleam: "#ffffff",
  dark: COLORS[pre].dark,
  sky: "#cfeaff",
});
