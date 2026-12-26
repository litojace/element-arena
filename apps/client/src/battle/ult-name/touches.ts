import type { CharacterId } from "../../../../../packages/shared/src/index";

/**
 * What each champion's element does to its ultimate's name
 * (docs/ultimate-moment.md, "The name's lettering"): the line where the
 * letters' lit cream meets their coloured foot (`cut`), and the ornament
 * that grows off the name's ends. Data only: ult-name/lettering.ts draws
 * every one the same way, so a new element is one more entry here.
 */
export type TouchId =
  | "bolt"
  | "flame"
  | "wave"
  | "frost"
  | "prism"
  | "sunray"
  | "spiral"
  | "moon"
  | "rock"
  | "shreds"
  | "tentacle"
  | "leaf";

/** A tone of the champion's colour (ult-name/palette.ts). */
export type Tone = "side" | "foot" | "light";

/** One piece of an ornament, in its 40 × 44 field, standing on (20, 42). */
export interface OrnamentPiece {
  d: string;
  tone: Tone;
  /** Drawn as a line this wide; filled when it is left out. */
  line?: number;
}

/** From where the last step ended: a corner (x, y), or a curve
 * (x1, y1, x2, y2, x, y). x runs along the name, y is up from the cut. */
export type CutStep = readonly number[];

export interface Touch {
  /** The cut's pattern, repeated along the name every `period` px. */
  cut: { period: number; steps: readonly CutStep[] };
  ornament: readonly OrnamentPiece[];
}

export const TOUCHES: Record<TouchId, Touch> = {
  bolt: {
    cut: {
      period: 16,
      steps: [
        [7, 10],
        [7, 3],
        [16, 0],
      ],
    },
    ornament: [
      { d: "M25 0L6 25L17 25L11 43L35 17L23 18L32 0Z", tone: "side" },
      { d: "M23 1L7 23L19 23L14 38L31 18L19 19L28 1Z", tone: "foot" },
      { d: "M23 1L7 23L12 23L26 1Z", tone: "light" },
    ],
  },
  flame: {
    cut: {
      period: 17,
      steps: [
        [3, 1, 3, 9, 7, 13],
        [7, 7, 11, 8, 11, 3],
        [13, 4, 13, 7, 14, 8],
        [15, 4, 17, 3, 17, 0],
      ],
    },
    ornament: [
      {
        d: "M20 42C8 42 5 32 9 23C10 28 12 29 14 28C10 18 17 11 18 1C26 8 25 15 27 20C29 18 29 15 28 11C35 20 36 42 20 42Z",
        tone: "side",
      },
      {
        d: "M20 42C11 42 8 34 10 28C12 32 15 32 16 29C14 21 19 16 20 8C25 15 23 20 26 26C28 25 29 23 29 20C32 30 31 42 20 42Z",
        tone: "foot",
      },
      {
        d: "M20 42C14 42 13 36 16 31C17 34 19 33 19 27C24 31 27 42 20 42Z",
        tone: "light",
      },
    ],
  },
  wave: {
    cut: {
      period: 20,
      steps: [
        [6, 0, 8, 10, 15, 9],
        [12, 5, 14, 0, 20, 0],
      ],
    },
    ornament: [
      {
        d: "M4 42C-1 22 9 5 25 5C36 5 41 14 37 22C35 16 29 14 25 18C19 24 25 34 37 42Z",
        tone: "side",
      },
      {
        d: "M4 42C0 24 10 8 25 8C32 8 36 11 37 16C32 11 25 12 21 17C15 25 20 36 27 42Z",
        tone: "foot",
      },
      {
        d: "M8 35C6 22 14 11 25 10C18 14 12 22 13 38Z",
        tone: "light",
      },
      { d: "M35 1a3.4 3.4 0 1 0 .1 0Z", tone: "light" },
    ],
  },
  frost: {
    cut: {
      period: 15,
      steps: [
        [3, 7],
        [5, 3],
        [9, 12],
        [12, 2],
        [15, 0],
      ],
    },
    ornament: [
      { d: "M20 42L11 33L13 12L19 0L26 11L29 33Z", tone: "side" },
      { d: "M20 42L11 33L13 12L19 0L20 14Z", tone: "light" },
      { d: "M19 0L26 11L20 14Z", tone: "foot" },
      { d: "M7 42L1 35L4 23L9 20L12 30L12 38Z", tone: "foot" },
      { d: "M7 42L1 35L4 23L6 27Z", tone: "light" },
      { d: "M33 42L28 36L31 25L36 22L39 32Z", tone: "side" },
      { d: "M33 42L28 36L31 25L33 29Z", tone: "foot" },
    ],
  },
  prism: {
    cut: {
      period: 22,
      steps: [
        [11, 12],
        [22, 0],
      ],
    },
    ornament: [
      { d: "M20 0L35 16L20 43L5 16Z", tone: "side" },
      { d: "M20 0L5 16L14 17Z", tone: "light" },
      { d: "M20 0L14 17L26 17L35 16Z", tone: "foot" },
      { d: "M5 16L14 17L20 43Z", tone: "foot" },
      { d: "M20 0L26 17L14 17Z", tone: "light" },
    ],
  },
  sunray: {
    cut: {
      period: 12,
      steps: [
        [4, 3],
        [6, 13],
        [8, 3],
        [12, 0],
      ],
    },
    ornament: [
      {
        d: "M20 1L24 12L34 6L30 17L41 21L30 25L34 36L24 31L20 42L16 31L6 36L10 25L-1 21L10 17L6 6L16 12Z",
        tone: "side",
      },
      { d: "M20 9a12 12 0 1 0 .1 0Z", tone: "foot" },
      { d: "M19 11a9 9 0 0 0 -8 12a12 12 0 0 1 8 -12Z", tone: "light" },
    ],
  },
  spiral: {
    cut: {
      period: 24,
      steps: [
        [6, 0, 6, 10, 12, 10],
        [18, 10, 18, 0, 24, 0],
      ],
    },
    ornament: [
      {
        d: "M21 24C19 20 24 18 26 22C29 28 21 33 15 29C7 23 11 10 22 9C35 8 41 22 34 32C31 37 26 40 20 41",
        tone: "side",
        line: 8,
      },
      {
        d: "M21 24C19 20 24 18 26 22C29 28 21 33 15 29C7 23 11 10 22 9C35 8 41 22 34 32C31 37 26 40 20 41",
        tone: "foot",
        line: 5,
      },
      { d: "M12 22C11 15 16 10 23 9", tone: "light", line: 2.4 },
    ],
  },
  moon: {
    cut: { period: 18, steps: [[3, 9, 15, 9, 18, 0]] },
    ornament: [
      {
        d: "M25 2C12 2 3 11 3 22C3 34 13 43 25 41C31 40 35 37 37 33C24 36 16 29 16 20C16 12 19 6 25 2Z",
        tone: "side",
      },
      {
        d: "M22 3C11 4 4 12 4 22C4 32 12 39 21 39C27 39 30 38 33 35C21 36 13 29 13 20C13 12 17 6 22 3Z",
        tone: "foot",
      },
      { d: "M14 8C7 13 5 21 8 29C8 20 9 14 14 8Z", tone: "light" },
      {
        d: "M31 9L33 15L39 17L33 19L31 25L29 19L23 17L29 15Z",
        tone: "light",
      },
    ],
  },
  rock: {
    cut: {
      period: 21,
      steps: [
        [4, 6],
        [10, 7],
        [12, 2],
        [17, 4],
        [21, 0],
      ],
    },
    ornament: [
      { d: "M4 42L2 30L9 18L20 12L32 19L38 32L35 42Z", tone: "side" },
      { d: "M2 30L9 18L20 12L24 22L14 27L11 37Z", tone: "light" },
      { d: "M24 22L20 12L32 19L34 27Z", tone: "foot" },
      { d: "M14 27L24 22L26 34L18 42L11 37Z", tone: "foot" },
    ],
  },
  // Torn cloth, all corners: a curve here reads as a violet flame.
  shreds: {
    cut: {
      period: 23,
      steps: [
        [2, 8],
        [4, 4],
        [7, 14],
        [10, 3],
        [13, 6],
        [16, 1],
        [18, 9],
        [23, 0],
      ],
    },
    ornament: [
      // A strip of cloak blowing off the name, holed, its end in tatters.
      {
        d: "M5 43C11 31 1 24 10 14C18 6 26 14 39 1L37 9L45 8L38 14L43 21L34 19C28 20 27 25 26 30L22 27C20 33 23 37 18 44L14 37L10 44ZM21 17L27 15L23 22Z",
        tone: "side",
      },
      {
        d: "M8 38C12 29 5 23 13 15C20 9 28 15 36 6L34 13C29 17 24 13 19 16C13 20 18 26 14 34Z",
        tone: "foot",
      },
      { d: "M10 24C8 19 13 12 20 13C14 15 12 19 12 27Z", tone: "light" },
    ],
  },
  tentacle: {
    cut: { period: 13, steps: [[0, 11, 13, 11, 13, 0]] },
    ornament: [
      {
        d: "M9 40C4 25 9 9 22 7C34 5 40 16 33 22C28 26 22 21 26 16",
        tone: "side",
        line: 11,
      },
      {
        d: "M8 40C3 25 8 8 21 6C32 4 38 14 32 20",
        tone: "foot",
        line: 6,
      },
      {
        d: "M14 34L14 34.1M12.5 26L12.5 26.1M14 18.5L14 18.6M19.5 13L19.5 13.1M26 12L26 12.1",
        tone: "light",
        line: 4,
      },
    ],
  },
  leaf: {
    cut: {
      period: 20,
      steps: [
        [3, 6, 5, 9, 11, 12],
        [14, 8, 15, 4, 20, 0],
      ],
    },
    ornament: [
      { d: "M19 42C5 34 7 12 27 0C38 16 34 35 19 42Z", tone: "side" },
      { d: "M19 42C5 34 7 12 27 0C26 14 24 29 19 42Z", tone: "foot" },
      { d: "M19 42C20 30 22 15 27 4", tone: "light", line: 2 },
      { d: "M17 42C6 42 0 36 -1 26C10 27 17 32 17 42Z", tone: "foot" },
      { d: "M17 42C13 35 7 30 1 28", tone: "light", line: 1.6 },
    ],
  },
};

/** Each champion's own: its element's, or its move's where that says more
 * (Whiteout is ice, Full Moon a moon, Kraken Grasp a kraken's arm). */
export const ULT_TOUCH: Record<CharacterId, TouchId> = {
  voltkit: "bolt",
  coilemur: "bolt",
  cindrake: "flame",
  pyranda: "flame",
  tidefin: "wave",
  glacelle: "frost",
  auralynx: "prism",
  halcyra: "prism",
  lumoth: "sunray",
  sunbara: "sunray",
  mystowl: "spiral",
  astrabun: "moon",
  terradon: "rock",
  wombolder: "rock",
  duskveil: "shreds",
  shadopus: "tentacle",
  pangrove: "leaf",
  mossloth: "leaf",
};
