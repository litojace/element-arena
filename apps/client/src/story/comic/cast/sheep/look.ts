/** The sheep's colours and what its fleece and eyes are like (sheep-art.ts). */
export interface SheepLook {
  /** The outline: its own colour, dark (docs/art-line-weight.md). */
  ink: string;
  wool: {
    light: string;
    mid: string;
    shade: string;
    curl: string;
    /** The belly's warm shade, and the light from above. */
    under: string;
    /** A lock's size, units, and how it is made. */
    lock: number;
    made: "curls" | "tufts";
  };
  skin: { light: string; mid: string; dark: string; far: string };
  muzzle: { light: string; dark: string };
  nose: { light: string; dark: string };
  inner: { light: string; dark: string };
  hoof: { light: string; dark: string };
  blush: string;
  eye: {
    dark: string;
    iris: string;
    glow: string;
  };
  wears: "bell" | "flower";
}

/** A: cream curls, a honey face, hazel eyes and a brass bell. */
export const CREAM: SheepLook = {
  ink: "#54363a",
  wool: {
    light: "#fffdf4",
    mid: "#fff9ec",
    shade: "#f6e8d6",
    curl: "#dcc0aa",
    under: "#b98b80",
    lock: 7.6,
    made: "curls",
  },
  skin: { light: "#f0c9a2", mid: "#dba67d", dark: "#b67a5c", far: "#a87158" },
  muzzle: { light: "#fff3e2", dark: "#eccbab" },
  nose: { light: "#d98a80", dark: "#9c504e" },
  inner: { light: "#f7bcae", dark: "#cf7f76" },
  hoof: { light: "#9a7268", dark: "#6c4a49" },
  blush: "#f47f74",
  eye: { dark: "#33202c", iris: "#9c6a24", glow: "#f2c04e" },
  wears: "bell",
};
/** B: a big snowy fleece in tufts, a cocoa face, eyes of green, a daisy. */
export const SNOWY: SheepLook = {
  ink: "#3d2f45",
  wool: {
    light: "#ffffff",
    mid: "#f5f0f4",
    shade: "#d6c9dc",
    curl: "#b3a2c0",
    under: "#8c7aa6",
    lock: 9,
    made: "tufts",
  },
  skin: { light: "#a88680", mid: "#846463", dark: "#5f474e", far: "#584249" },
  muzzle: { light: "#f9e6da", dark: "#d5b3a6" },
  nose: { light: "#c98088", dark: "#7c414f" },
  inner: { light: "#eeb0ac", dark: "#b97479" },
  hoof: { light: "#7d6677", dark: "#54424f" },
  blush: "#ff8f8f",
  eye: { dark: "#1d1430", iris: "#2f9a6a", glow: "#8df0ae" },
  wears: "flower",
};
