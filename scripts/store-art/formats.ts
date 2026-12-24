/**
 * The App Store's placements for key art: sizes and art safe areas are
 * Apple's (developer.apple.com, "Creative assets specifications", read 8 and
 * 24 Dec 2026).
 */
export type Rect = { x: number; y: number; w: number; h: number };
export type Format = {
  name: string;
  width: number;
  height: number;
  /** Apple's art safe area for this placement, in pixels. */
  safe: Rect;
};

export const FORMATS: Format[] = [
  {
    // Header and search results in one (tick "Use header asset in search
    // results"). The safe area sits above the middle, as Apple gives it.
    name: "universal",
    width: 5244,
    height: 2950,
    safe: { x: 1921, y: 660, w: 1402, h: 962 },
  },
  {
    name: "header",
    width: 3840,
    height: 1646,
    safe: { x: 1097, y: 493, w: 1646, h: 661 },
  },
  {
    // The largest search size Apple takes (min 1920 x 1280).
    name: "search",
    width: 3840,
    height: 2560,
    safe: { x: 836, y: 765, w: 2168, h: 1030 },
  },
];
