/** The sheep's colours (sheep-art.ts). */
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
    /** A lock's size, units. */
    lock: number;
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
}

/** Cream curls, a honey face, hazel eyes. */
export const LOOK: SheepLook = {
  ink: "#54363a",
  wool: {
    light: "#fffdf4",
    mid: "#fff9ec",
    shade: "#f6e8d6",
    curl: "#dcc0aa",
    under: "#b98b80",
    lock: 7.6,
  },
  skin: { light: "#f0c9a2", mid: "#dba67d", dark: "#b67a5c", far: "#a87158" },
  muzzle: { light: "#fff3e2", dark: "#eccbab" },
  nose: { light: "#d98a80", dark: "#9c504e" },
  inner: { light: "#f7bcae", dark: "#cf7f76" },
  hoof: { light: "#9a7268", dark: "#6c4a49" },
  blush: "#f47f74",
  eye: { dark: "#33202c", iris: "#9c6a24", glow: "#f2c04e" },
};
