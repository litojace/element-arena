/**
 * The colors the Keepers' notes are painted with: each note's own, from light
 * to shade, and what they all share: the bronze (Earth's) and the night
 * (Shadow's), as the keys have them (themes/poster/star-orbs.css).
 */
import { ELEMENT_TONES } from "../../../../../packages/shared/src/element-tones";
import {
  keeperNote,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { mixHex } from "../../champion-markings";

/** The Plaza's warm brown pen (INK_WARM, plaza/paint/brush.ts). */
export const NOTE_PEN = "#342014";
/** Poster's cream and ink (`--paper`, `--ink`). */
export const PAPER = "#fff6e0";
const INK = "#15111d";

const bronze = mixHex(ELEMENT_TONES.Earth, INK, 0.1);
export const BRONZE = {
  lit: mixHex(bronze, PAPER, 0.7),
  mid: bronze,
  low: mixHex(bronze, INK, 0.52),
} as const;
export const NIGHT = {
  far: mixHex(ELEMENT_TONES.Shadow, INK, 0.84),
  near: mixHex(ELEMENT_TONES.Shadow, INK, 0.55),
} as const;

const channels = (color: string) =>
  [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16));
/** How pale a color is, 0..1: from a mid tone up to nearly cream. */
const paleness = (color: string) =>
  Math.min(1, Math.max(0, (Math.min(...channels(color)) - 128) / 40));
/** Laid over itself, as a second wash: deeper, in its own hue. */
const twice = (color: string) =>
  `#${channels(color)
    .map((v) => Math.round((v * v) / 255))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
/**
 * A note's color on the side the light doesn't reach, `depth` (0..1) of the
 * pen in it. A pale one (SOL's, Light) deepens in its own hue first, or it
 * would be lost on the Plaza's pale paving and pass for plain water.
 */
export const shadeOf = (color: string, depth: number) =>
  mixHex(mixHex(color, twice(color), paleness(color)), NOTE_PEN, depth);

/** A ringing note's crystal, from where the light falls to its rim. */
export function crystalTones(id: KeeperNoteId) {
  const { color } = keeperNote(id);
  return {
    shine: mixHex(color, "#ffffff", 0.72),
    lit: mixHex(color, "#ffffff", 0.38),
    body: mixHex(color, "#ffffff", 0.16),
    own: color,
    deep: shadeOf(color, 0.3),
    dark: mixHex(shadeOf(color, 0.55), NIGHT.far, 0.3),
  };
}
/** A note that doesn't ring: clouded crystal, the same for all. */
const pale = mixHex(ELEMENT_TONES.Shadow, "#ffffff", 0.62);
export const MIST = {
  lit: mixHex(pale, "#ffffff", 0.7),
  own: pale,
  deep: mixHex(pale, NIGHT.near, 0.4),
  picture: mixHex(pale, NIGHT.near, 0.24),
  line: mixHex(pale, NIGHT.near, 0.78),
  edge: NIGHT.near,
} as const;
