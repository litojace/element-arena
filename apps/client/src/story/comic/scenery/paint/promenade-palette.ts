/**
 * Prism Promenade's colors (docs/story/chapter-5.md on claude/story-design,
 * section 2): cream marble with gold seams, crystal, palms, glass; the Sun
 * Atrium court's own colors (world-art/sun-atrium-parts.ts) at comic size.
 * Art, not interface: the color rules for buttons and words don't reach
 * into a painting (docs/ui-themes.md).
 */
import { hex, type RGB } from "./brush";

export const PROM = {
  marbleLit: hex("#fdf6e8"),
  marble: hex("#ecdfc6"),
  marbleMid: hex("#d6c3a0"),
  marbleShade: hex("#a98f70"),
  marbleDeep: hex("#6d553f"),
  vein: hex("#a89178"),
  veinBlue: hex("#a3adb0"),
  rose: hex("#dcae95"),
  roseDeep: hex("#b27f68"),
  gold: hex("#d9ab4f"),
  goldLit: hex("#f8e2a2"),
  goldShade: hex("#8f6528"),
  bronze: hex("#a8763f"),
  bronzeDeep: hex("#57351f"),
  glass: hex("#cfe6e4"),
  glassDeep: hex("#7fa9b0"),
  leaf: hex("#5b8f4a"),
  leafLit: hex("#a5c66c"),
  leafDeep: hex("#2f5a37"),
  /** A palm's leaf on the side that has faced the Glare for weeks. */
  leafTan: hex("#b08a4a"),
  hedge: hex("#5d8a4b"),
  hedgeLit: hex("#a9c46f"),
  hedgeDeep: hex("#2c5133"),
  bark: hex("#8c6a48"),
  barkDeep: hex("#4e3828"),
  terra: hex("#c87b56"),
  terraDeep: hex("#8a472b"),
  water: hex("#8fd0d6"),
  waterDeep: hex("#3f8c9c"),
  waterLit: hex("#e9fbf7"),
  wood: hex("#a67a4e"),
  woodDeep: hex("#5c3d26"),
  soil: hex("#6b4a34"),
  petals: [hex("#e99ab0"), hex("#fff0dc"), hex("#ffd25a"), hex("#c7a6ea")],
  curtains: [
    hex("#e3a48c"),
    hex("#e8c878"),
    hex("#9cc4b4"),
    hex("#b9a6d8"),
    hex("#e7b7bf"),
    hex("#a9bfdc"),
  ],
  /** Light split by crystal, pale. */
  prism: [
    hex("#ffa8b4"),
    hex("#ffd496"),
    hex("#c4ecac"),
    hex("#a0d6ee"),
    hex("#b8b2fa"),
    hex("#e8b0ee"),
  ],
  white: hex("#fffdf4"),
  // The midnight sky the Glare has washed out, and what hides in it.
  glareSky: hex("#aebfda"),
  glareSkyLow: hex("#fdf3d6"),
  glareHaze: hex("#fff4d8"),
  // The first real evening in weeks.
  duskHigh: hex("#2f3569"),
  duskMid: hex("#8a5f94"),
  duskLow: hex("#f39a72"),
  duskSun: hex("#ffd58a"),
  // Night over the terrace.
  nightHigh: hex("#121a3c"),
  nightLow: hex("#3d4a7c"),
  peak: hex("#232c55"),
  peakFar: hex("#3a4676"),
} satisfies Record<string, RGB | RGB[]>;

/** Prismell's gray rainbow: pearl, silver, slate, pewter, smoke, dove, stone. */
export const GRAYS: readonly RGB[] = [
  hex("#eeecea"),
  hex("#c9ccd0"),
  hex("#7d858f"),
  hex("#9a9b9a"),
  hex("#686669"),
  hex("#b7b1ac"),
  hex("#8b857d"),
];
