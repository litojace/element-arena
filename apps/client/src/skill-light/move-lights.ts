import type { LightSource } from "./tones";

/** A short, brighter moment: at the cast, or at the hit. */
export interface Flash {
  /** Half its width on the floor (px), or a share of the move's own radius. */
  r?: number;
  share?: number;
  ms: number;
  power: number;
  /** The light runs out from the middle, as what gives it does. */
  runs?: boolean;
  /** Light stands behind it this high (px): a bolt from the sky. */
  tall?: number;
}
/** What a move gives, by when it gives it. All sizes in world units. */
export interface MoveLight {
  source: LightSource;
  cast?: Flash;
  /** Carried by a shot: half its width on the floor, and how bright. */
  flight?: { r: number; power: number };
  impact?: Flash;
  /** All the while a zone is there. `falls`: it comes down, `line`: along it. */
  zone?: {
    share?: number;
    r?: number;
    power: number;
    falls?: boolean;
    line?: boolean;
    /** How much it breathes, 0 to 1. */
    breathes?: number;
  };
  /** When a zone strikes (`tickDelay`). */
  strike?: Flash;
  /** Ice: glints caught all over it (at most), and the size of each. */
  glints?: { count: number; size: number; from?: number; to?: number };
}

/**
 * The light of each move, by ability id. Only what gives light in life has any
 * of its own; ice catches a glint and lets a little cool light through.
 */
export const MOVE_LIGHTS: Readonly<Record<string, MoveLight>> = {
  // Voltkit: lightning.
  "spark-dart": {
    source: "lightning",
    cast: { r: 44, ms: 180, power: 0.5 },
    flight: { r: 62, power: 0.62 },
    impact: { r: 78, ms: 300, power: 0.8 },
  },
  "static-lance": {
    source: "lightning",
    cast: { r: 66, ms: 260, power: 0.75 },
    flight: { r: 88, power: 0.75 },
    impact: { r: 122, ms: 520, power: 0.85 },
  },
  "lightning-rod": {
    source: "lightning",
    cast: { r: 44, ms: 180, power: 0.5 },
    zone: { r: 62, power: 0.5, breathes: 0.25 },
  },
  "static-glide": {
    source: "lightning",
    cast: { r: 150, ms: 520, power: 0.8, runs: true },
  },
  thunderstorm: {
    source: "lightning",
    cast: { r: 110, ms: 420, power: 0.9, tall: 150 },
    strike: { share: 1.15, ms: 560, power: 1, tall: 210 },
  },
  // Pyranda: coals and burning chestnuts.
  "ember-lob": {
    source: "coals",
    cast: { r: 48, ms: 260, power: 0.5 },
    flight: { r: 66, power: 0.62 },
    impact: { r: 84, ms: 380, power: 0.85 },
  },
  "chestnut-mortar": {
    source: "coals",
    cast: { r: 54, ms: 280, power: 0.6 },
    zone: { share: 0.75, power: 0.55, falls: true },
    strike: { share: 1.75, ms: 620, power: 0.95 },
  },
  "hot-coals": {
    source: "coals",
    cast: { r: 54, ms: 280, power: 0.6 },
    zone: { share: 1.45, power: 0.7, breathes: 0.3 },
  },
  "ember-curtain": {
    source: "coals",
    cast: { r: 54, ms: 280, power: 0.6 },
    zone: { r: 88, power: 1, line: true, breathes: 0.3 },
  },
  "chestnut-storm": {
    source: "coals",
    cast: { r: 84, ms: 420, power: 0.8 },
    zone: { share: 0.6, power: 0.5, falls: true },
    strike: { share: 1.25, ms: 640, power: 0.9 },
  },
  // Glacelle: ice gives none, it catches.
  "rime-shard": {
    source: "ice",
    flight: { r: 40, power: 0.3 },
    glints: { count: 1, size: 13 },
    impact: { r: 46, ms: 260, power: 0.35 },
  },
  "black-ice": {
    source: "ice",
    glints: { count: 5, size: 15, from: 0.2, to: 0.85 },
  },
  "frost-bloom": {
    source: "ice",
    glints: { count: 5, size: 14, from: 0.55, to: 0.9 },
    strike: { share: 1.4, ms: 480, power: 0.6 },
  },
  "frost-breath": {
    source: "ice",
    glints: { count: 5, size: 11, from: 0.35, to: 0.9 },
  },
  whiteout: {
    source: "ice",
    glints: { count: 8, size: 16, from: 0.75, to: 0.95 },
    strike: { share: 1.25, ms: 560, power: 0.55 },
  },
};
