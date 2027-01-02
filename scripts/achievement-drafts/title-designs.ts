import type { OrnamentId } from "./title-ornaments";

/**
 * Titles with a design of their own: data only, one row each. The letters
 * take one hue of the title's own and it has its own icon; what says its tier
 * is the same on all of them: the letters' font and the icon's body.
 */
export interface TitleDesign {
  /** Why this title has one. */
  why: string;
  /** The letters, top to bottom: one hue, light to deep (owner, 2 Jan: no
   *  mix of colors). */
  paint: readonly [light: string, middle: string, deep: string];
  /** The enamel behind its sign on the badge, so the sign stands out. */
  field: string;
  left: OrnamentId;
  /** The right end's piece; the left one mirrored without it. */
  right?: OrnamentId;
}
export const TITLE_DESIGNS: Readonly<Record<string, TitleDesign>> = {
  // The five hardest things in the game.
  "Stormbreaker of the Spire": {
    why: "The Spire's summit, floor 70",
    paint: ["#f4f9ff", "#b4d0ff", "#7ea6f2"],
    field: "#3a2f7a",
    left: "storm",
  },
  Legend: {
    why: "The top of the rank road",
    paint: ["#fff4dc", "#ffc987", "#f79645"],
    field: "#54307f",
    left: "comet",
  },
  Undisputed: {
    why: "Every Battle medal, the top rank among them",
    paint: ["#fff6d6", "#ffd86f", "#eda62b"],
    field: "#8e1f3a",
    left: "glove",
  },
  "Above the Clouds": {
    why: "Every Spire medal",
    paint: ["#ffffff", "#d5e7ff", "#9dc2f7"],
    field: "#2f6fc4",
    left: "sunrise",
  },
  "Nothing Left to Prove": {
    why: "205 medals, the last gift of the tab",
    paint: ["#fff4fb", "#ffb9e7", "#f27fce"],
    field: "#4a2b86",
    left: "trophy",
  },
  // Each boss beaten alone without going down: its own sign.
  "Lone Mountain": {
    why: "Cragmuff alone, never down",
    paint: ["#ffffff", "#f3eadb", "#d6c3a8"],
    field: "#2f5d4a",
    left: "crag",
  },
  "Lone Current": {
    why: "Crabalot alone, never down",
    paint: ["#fff1ea", "#ffb99d", "#f78258"],
    field: "#14606e",
    left: "claw",
  },
  "Lone Lantern": {
    why: "Inkpurr alone, never down",
    paint: ["#fffbd6", "#ffe982", "#f0c63a"],
    field: "#3b2f63",
    left: "lantern",
    right: "ink",
  },
  "Lone Dreamer": {
    why: "Snoozaku alone, never down",
    paint: ["#f5f7ff", "#c6d2ff", "#9aaef6"],
    field: "#27386e",
    left: "moon",
  },
  "Lone Sun": {
    why: "Prismell alone, never down",
    paint: ["#fff5d4", "#ffd571", "#f5ad35"],
    field: "#3a2a66",
    left: "prism",
  },
  "Lone Wick": {
    why: "Lumiwick alone, never down",
    paint: ["#fff1de", "#ffb67c", "#f28449"],
    field: "#5a2340",
    left: "candle",
  },
  "Lone Conductor": {
    why: "The Storm Twins alone, never down",
    paint: ["#f0f9ff", "#aedfff", "#6dbcf8"],
    field: "#27386e",
    left: "plus",
    right: "minus",
  },
  // The long hauls.
  "Legend of the Pond": {
    why: "All 52 fish in the Fish book",
    paint: ["#effffc", "#a8ece2", "#62c9c8"],
    field: "#14606e",
    left: "fish",
  },
  "The Bosses' Boss": {
    why: "Every Raid medal",
    paint: ["#fffaf0", "#f1dfb8", "#d4ae70"],
    field: "#6e1f2a",
    left: "horn",
  },
  "Knows It by Heart": {
    why: "Every Story medal",
    paint: ["#fff4f9", "#ffc9e0", "#f09abf"],
    field: "#7a2d5c",
    left: "book",
    right: "note",
  },
  "The Whole Crew": {
    why: "Every Champions medal",
    paint: ["#fff4de", "#ffd09a", "#e9a453"],
    field: "#24604a",
    left: "paw",
  },
  "Mayor of the Plaza": {
    why: "Every Plaza medal: the key to the city",
    paint: ["#f6ffec", "#c9ee9f", "#86c963"],
    field: "#1f5a8a",
    left: "key",
  },
  "Heart of the Party": {
    why: "Every Friends medal",
    paint: ["#fff1fd", "#f8baf2", "#df8ae2"],
    field: "#2b2f6b",
    left: "popper",
  },
  "Main Character": {
    why: "150 medals",
    paint: ["#ffffff", "#e6eaf2", "#bac3d4"],
    field: "#a3283f",
    left: "clapper",
  },
  // The one pair two friends earn together.
  Salt: {
    why: "25 wins with one friend: one wears Salt",
    paint: ["#ffffff", "#e8f0fa", "#c0d1e6"],
    field: "#3f2a80",
    left: "salt",
  },
  Pepper: {
    why: "and the other wears Pepper",
    paint: ["#f8f4fa", "#cfc5d5", "#a99db2"],
    field: "#d9b8ff",
    left: "pepper",
  },
};
