import type { OrnamentId } from "./title-ornaments";

/**
 * Titles with a design of their own: data only, one row each. The letters
 * take the title's own material; what says its tier is the same on all of
 * them: the lip under the letters in the tier's color, and the crown on a
 * Mythical one.
 */
export interface TitleDesign {
  /** Why this title has one. */
  why: string;
  /** The letters, top to bottom: [color, percent]. */
  paint: readonly (readonly [string, number])[];
  /** Small marks over the paint (fish scales, comic dots, stars). */
  pattern?: "scales" | "dots" | "stars";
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
    paint: [
      ["#ffffff", 18],
      ["#cfe3ff", 42],
      ["#6f9be8", 54],
      ["#ffe27a", 60],
      ["#fff6cf", 88],
    ],
    field: "#3a2f7a",
    left: "storm",
  },
  Legend: {
    why: "The top of the rank road",
    paint: [
      ["#fffbe0", 16],
      ["#ffd23f", 40],
      ["#ff8a3c", 58],
      ["#ffc0a0", 84],
    ],
    field: "#54307f",
    left: "comet",
  },
  Undisputed: {
    why: "Every Battle medal, the top rank among them",
    paint: [
      ["#ffffff", 18],
      ["#ffe9a8", 44],
      ["#e39a17", 54],
      ["#ffe08a", 86],
    ],
    field: "#8e1f3a",
    left: "glove",
  },
  "Above the Clouds": {
    why: "Every Spire medal",
    paint: [
      ["#ffffff", 30],
      ["#dfeaff", 52],
      ["#ffd9a0", 70],
      ["#ffb98a", 90],
    ],
    field: "#2f6fc4",
    left: "sunrise",
  },
  "Nothing Left to Prove": {
    why: "205 medals, the last gift of the tab",
    paint: [
      ["#ffffff", 16],
      ["#ffd0f2", 38],
      ["#c79bff", 54],
      ["#a9dcff", 70],
      ["#ffffff", 92],
    ],
    field: "#4a2b86",
    left: "trophy",
  },
  // Each boss beaten alone without going down: its own sign.
  "Lone Mountain": {
    why: "Cragmuff alone, never down",
    paint: [
      ["#ffffff", 22],
      ["#e9dfcd", 42],
      ["#a5937a", 54],
      ["#dccbb0", 86],
    ],
    field: "#2f5d4a",
    left: "crag",
  },
  "Lone Current": {
    why: "Crabalot alone, never down",
    paint: [
      ["#fff1e8", 18],
      ["#ffb597", 44],
      ["#f2683a", 56],
      ["#ffc7ad", 86],
    ],
    field: "#14606e",
    left: "claw",
  },
  "Lone Lantern": {
    why: "Inkpurr alone, never down",
    paint: [
      ["#fff3c4", 20],
      ["#ffc24d", 46],
      ["#a892f0", 58],
      ["#d9ccff", 86],
    ],
    field: "#3b2f63",
    left: "lantern",
    right: "ink",
  },
  "Lone Dreamer": {
    why: "Snoozaku alone, never down",
    paint: [
      ["#ffffff", 16],
      ["#c9dcff", 48],
      ["#8fa9f2", 64],
      ["#dbe6ff", 88],
    ],
    pattern: "stars",
    field: "#27386e",
    left: "moon",
  },
  "Lone Sun": {
    why: "Prismell alone, never down",
    paint: [
      ["#ffffff", 16],
      ["#a5e4ff", 36],
      ["#ffe27a", 58],
      ["#ffa9e2", 84],
    ],
    field: "#3a2a66",
    left: "prism",
  },
  "Lone Wick": {
    why: "Lumiwick alone, never down",
    paint: [
      ["#fff8d6", 20],
      ["#ffd36b", 46],
      ["#ff9136", 60],
      ["#ffd9ac", 88],
    ],
    field: "#5a2340",
    left: "candle",
  },
  "Lone Conductor": {
    why: "The Storm Twins alone, never down",
    paint: [
      ["#ffe3f0", 18],
      ["#ff9ac6", 46],
      ["#6cbcff", 56],
      ["#d3edff", 86],
    ],
    field: "#27386e",
    left: "plus",
    right: "minus",
  },
  // The long hauls.
  "Legend of the Pond": {
    why: "All 52 fish in the Fish book",
    paint: [
      ["#eafffb", 18],
      ["#8fe6dc", 48],
      ["#4cb6c4", 66],
      ["#c3f5ee", 90],
    ],
    pattern: "scales",
    field: "#14606e",
    left: "fish",
  },
  "The Bosses' Boss": {
    why: "Every Raid medal",
    paint: [
      ["#fffaf0", 20],
      ["#f2deb4", 46],
      ["#c99f5c", 58],
      ["#ffe9bd", 88],
    ],
    field: "#6e1f2a",
    left: "horn",
  },
  "Knows It by Heart": {
    why: "Every Story medal",
    paint: [
      ["#ffffff", 24],
      ["#ffe9b5", 60],
      ["#ffcf7a", 90],
    ],
    pattern: "dots",
    field: "#7a2d5c",
    left: "book",
    right: "note",
  },
  "The Whole Crew": {
    why: "Every Champions medal",
    paint: [
      ["#fff8dd", 18],
      ["#ffd873", 46],
      ["#e59a25", 56],
      ["#ffe6a1", 86],
    ],
    field: "#24604a",
    left: "paw",
  },
  "Mayor of the Plaza": {
    why: "Every Plaza medal: the key to the city",
    paint: [
      ["#f3ffe9", 20],
      ["#b9e88b", 46],
      ["#6cb552", 58],
      ["#dcf7bf", 86],
    ],
    field: "#1f5a8a",
    left: "key",
  },
  "Heart of the Party": {
    why: "Every Friends medal",
    paint: [
      ["#ffffff", 16],
      ["#ffc4e4", 42],
      ["#c98bff", 60],
      ["#a8e6ff", 88],
    ],
    field: "#2b2f6b",
    left: "popper",
  },
  "Main Character": {
    why: "150 medals",
    paint: [
      ["#ffffff", 26],
      ["#eef0f6", 48],
      ["#aab1c2", 56],
      ["#ffffff", 84],
    ],
    field: "#a3283f",
    left: "clapper",
  },
  // The one pair two friends earn together.
  Salt: {
    why: "25 wins with one friend: one wears Salt",
    paint: [
      ["#ffffff", 30],
      ["#dbe9fb", 56],
      ["#a9c6ea", 86],
    ],
    field: "#3f2a80",
    left: "salt",
  },
  Pepper: {
    why: "and the other wears Pepper",
    paint: [
      ["#f4eef6", 20],
      ["#b9adc0", 54],
      ["#8f8499", 70],
      ["#d8cfdd", 90],
    ],
    field: "#d9b8ff",
    left: "pepper",
  },
};
/** One tile of each pattern, laid over the letters' paint. */
export const PATTERNS: Record<NonNullable<TitleDesign["pattern"]>, string> = {
  scales:
    '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 8 8"><path d="M0 0a4 4 0 0 0 8 0M-4 4a4 4 0 0 0 8 0M4 4a4 4 0 0 0 8 0" fill="none" stroke="#126a7a" stroke-width="1.100"/></svg>',
  dots: '<svg xmlns="http://www.w3.org/2000/svg" width="6" height="6" viewBox="0 0 6 6"><g fill="#f0963a"><circle cx="1.500" cy="1.500" r=".95"/><circle cx="4.500" cy="4.500" r=".95"/></g></svg>',
  stars:
    '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="9" viewBox="0 0 12 9"><path d="M3 1 3.600 2.400 5 3 3.600 3.600 3 5 2.400 3.600 1 3 2.400 2.400ZM9 5l.5 1.100 1.100.5-1.100.5L9 8.200l-.5-1.100-1.100-.5 1.100-.5Z" fill="#fff"/></svg>',
};
