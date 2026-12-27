/**
 * The colors a Common gives one mark of its champion, where its five palette
 * colors can't reach it cleanly. A Common is the champion in other colors,
 * nothing worn (docs/fashion-collections.md, "The rarity ladder"), and most
 * need only their palette (skin-art.ts, birthstone-art.ts). A few marks have a
 * color the palette doesn't name (Mystowl's iris), or are laid half clear over
 * a coat they were never mixed for: gold over blue turns gray.
 *
 * A mark left out here keeps the champion's own color. These only recolor the
 * drawing: skills and effects read the palette, never this table.
 */
export interface CommonMarks {
  /**
   * Mystowl's iris, which keeps one color whatever the palette, and the ring
   * inside it: dark as its lines unless the skin fills the eye with its color.
   */
  iris?: { color: string; ring?: string };
  /** Sunbara's fruit, the sun behind it, and its light on the fur. */
  sun?: SunMarks;
  /** Coilemur's eye patches, which a true mask spreads wider. */
  mask?: string;
  /** The shaded side of Tidefin's gills and blade: pink's own shade is a red. */
  gillShade?: string;
  /** What Terradon's hide and shell are made of. */
  stone?: "speckled" | "layered";
  /** The skin inside the ears. */
  innerEar?: string;
  /** Duskveil's stitched moon and stars. */
  thread?: string;
}
export interface SunMarks {
  /** The fruit: where the light lands, its peel, its shaded side. */
  fruit?: readonly [lit: string, peel: string, shade: string];
  /** The pores in the peel. */
  pores?: string;
  rays?: string;
  /** Light on the fur, laid solid: at the crown, and at the tips of its locks. */
  fringe: readonly [crown: string, tips: string];
}

const COMMON_MARKS: Readonly<Record<string, CommonMarks>> = {
  // Lapis: blue stone, and the gold in it.
  "sunbara-birthstone": {
    sun: {
      fruit: ["#b9ccff", "#4a72e6", "#2743ad"],
      pores: "#ffd65b",
      rays: "#ffc93c",
      fringe: ["#fff0b0", "#f7c548"],
    },
  },
  "sunbara-cocoa": { sun: { fringe: ["#fff0b8", "#d99a55"] } },
  "sunbara-milk-tea": {
    sun: {
      fruit: ["#fff0c4", "#f5b45c", "#dc8434"],
      pores: "#b8622a",
      rays: "#ffd98c",
      fringe: ["#fffaf0", "#fbe3b4"],
    },
  },
  "tidefin-birthstone": { gillShade: "#e39a22" },
  "tidefin-abyss": { gillShade: "#1c9a9c" },
  "tidefin-sandbar": { gillShade: "#23907c" },
  "mystowl-birthstone": { iris: { color: "#ffb53d", ring: "#c9741a" } },
  "mystowl-snowy": { iris: { color: "#ffc83d", ring: "#d9941f" } },
  "mystowl-barn": { iris: { color: "#d98a3d" } },
  "mystowl-midnight": { iris: { color: "#d5e0f5", ring: "#8fa0c4" } },
  "coilemur-sifaka": { mask: "#7d4c33" },
  "terradon-granite": { stone: "speckled" },
  "terradon-sandstone": { stone: "layered" },
  "pyranda-birthstone": { innerEar: "#3a9fb4" },
  "wombolder-birthstone": { innerEar: "#7fd9ab" },
  "duskveil-ember": { thread: "#ff9a3d" },
};
/** The skins with a mark of their own (a test holds them to be Commons). */
export const COMMON_MARK_SKINS = Object.keys(COMMON_MARKS);

const NONE: CommonMarks = {};
/** The marks of the skin worn; none for the champion's own look. */
export const commonMarks = (skin: string | null): CommonMarks =>
  (skin && COMMON_MARKS[skin]) || NONE;
