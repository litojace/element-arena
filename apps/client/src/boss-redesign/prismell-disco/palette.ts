// The materials of the Prismell that shines too much: pearl skin, the
// broken mirrors of its hall, gold, and very pink sunglasses.

export const LINE = "#33175c";
export const PEARL = ["#7a5cb4", "#a78bd9", "#d3bff0", "#f1e6fb", "#fffaff"];
/** Its skin with its light gone. */
export const ASH = ["#3b364a", "#5d566e", "#857e97", "#aca6bb", "#cdc8d6"];
export const SKIN_ROSE = "#ffb0d0";
export const SKIN_SKY = "#b0d6ff";
export const BLUSH = "#ff7fb0";
export const GOLD = ["#6a3206", "#b56c10", "#eda726", "#ffd95e", "#fff7c8"];
export const LEAD = ["#2f2a3c", "#565067", "#827b92", "#b0aabd", "#d5d1dd"];

/** What a mirror can see: the hall's floor, its walls, the glass roof. */
export const ROOMS = {
  calm: ["#5a3f86", "#8a6cc0", "#c9a9d8", "#f3d3b4", "#fff1cf", "#ffffff"],
  /** The same hall with its lights turned hot. */
  blazing: ["#6a1470", "#c22a94", "#ff62a8", "#ff9f6a", "#ffe07a", "#ffffff"],
  gilded: ["#6e3a08", "#b8720f", "#e9a72c", "#ffd561", "#fff0b0", "#ffffff"],
  dim: ["#322d3f", "#4a4459", "#676077", "#8a8399", "#aaa4b6", "#c4bfcd"],
  /** Colorless, to take one color whole. */
  clear: ["#8f8f9c", "#b4b4be", "#d6d6de", "#ececf1", "#f8f8fb", "#ffffff"],
} as const;
export type Mood = keyof typeof ROOMS;
/** The colors a mirror catches now and then. */
export const FLASHES: Record<Mood, readonly string[]> = {
  calm: ["#ff8fc4", "#ffd257", "#7fe9c4", "#7fd0ff", "#b79bff"],
  blazing: ["#ff2f8e", "#ffd12e", "#38e8ff", "#a84bff", "#ff7a2e"],
  gilded: ["#ffcf8a", "#fff3c0", "#f0a060", "#ffe07a", "#e8b070"],
  dim: [],
  clear: [],
};

export const EYES = {
  line: LINE,
  iris: ["#4b1f9c", "#8a4be0", "#ff9be0"] as [string, string, string],
  /** Beside itself. */
  hot: ["#8a0a5c", "#ff3f9a", "#ffd257"] as [string, string, string],
  pupil: "#200a45",
  lid: "#b99ae6",
  crease: "#ecdcff",
};
/** For the shared eyes that are shut, squeezed or dizzy (kit/eye.ts). */
export const EYE_INK = {
  skin: PEARL,
  iris: ["#1c0a48", "#45209a", "#7b4bdc", "#ad86ff", "#ead9ff"],
  gleam: "#ffffff",
  dark: LINE,
  sky: "#a99cff",
};
export const MOUTH = {
  mouth: "#7a1b3c",
  tongue: "#ff8f98",
  tooth: "#fffdf6",
  gleam: "#fffaff",
  dark: "#40091f",
  cream: ["#a58cc0", "#d8c6e8", "#f3e8f8", "#fffafc"],
};
export const SHADES = {
  frame: ["#ffb3d6", "#ff5fa2", "#c42a74"],
  edge: "#7a1650",
  lens: ["#2a1250", "#6a2f9e", "#ffa25e"],
  /** What they show once it is beside itself: the hall on fire. */
  hotLens: ["#4a0a3a", "#ff2f6e", "#ffe35a"],
} as const;
export const SHADE = "#1a1030";
