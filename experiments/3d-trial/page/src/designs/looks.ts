import { type Look, linear } from "../hero/look";

const lids: Look["face"] = {
  rows: 3,
  lid: [linear(1, 0.6, 0.1), linear(1, 0.68, 0.16)],
  line: linear(0.127, 0.056, 0.011),
  cel: false,
};

/** How each Voltkit to choose from is lit and outlined. */
export const DESIGN_LOOKS = {
  mochi: {
    files: "design_mochi",
    cel: false,
    rim: 0.6,
    ink: { width: 0.0014, tint: linear(0.24, 0.15, 0.11) },
    face: lids,
    swings: [],
    velvet: 0,
  },
  anime: {
    files: "design_anime",
    cel: true,
    rim: 0.5,
    ink: { width: 0.0013, tint: linear(0.36, 0.17, 0.14) },
    face: { ...lids, cel: true },
    swings: [],
    velvet: 0,
  },
  plush: {
    files: "design_plush",
    cel: false,
    rim: 0.45,
    ink: { width: 0, tint: linear(0.2, 0.14, 0.12) },
    face: lids,
    swings: [],
    velvet: 16,
  },
  pilot: {
    files: "design_pilot",
    cel: false,
    rim: 0.65,
    ink: { width: 0.0014, tint: linear(0.24, 0.15, 0.11) },
    face: lids,
    swings: [],
    velvet: 26,
  },
} satisfies Record<string, Look & { /** Layers of standing hair. */ velvet: number }>;

export type DesignName = keyof typeof DESIGN_LOOKS;
export const DESIGN_NAMES = Object.keys(DESIGN_LOOKS) as DesignName[];
