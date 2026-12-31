import type { LightSource } from "./tones";

/** Glints caught on what shines without a light of its own. */
export interface Glints {
  /** At most, at a time, and how big each is (px). */
  count: number;
  size: number;
  /** Between which shares of its size they are caught. */
  from?: number;
  to?: number;
}
/** How big a light lies on the floor: half its width (px), or as a share of
 * the move's own radius. */
interface Size {
  r?: number;
  share?: number;
}
/** A short, brighter moment: at the cast, or at the hit. */
export interface Flash extends Size {
  ms: number;
  power: number;
  /** How far along the aim its middle is (px): where a blow lands. */
  ahead?: number;
  /** The light runs out from the middle, as what gives it does. */
  runs?: boolean;
  /** Light stands behind it this high (px): a bolt from the sky. */
  tall?: number;
  glints?: Glints;
}
/** A light that stays while something does. */
export interface Steady extends Size {
  power: number;
  /** How much it breathes, 0 to 1. */
  breathes?: number;
}
/** What a move gives, by when it gives it. All sizes in world units. */
export interface MoveLight {
  source: LightSource;
  cast?: Flash;
  /** Carried by a shot. */
  flight?: { r: number; power: number; glint?: number };
  impact?: Flash;
  /** Along a beam from end to end; `r` is half the lane's width. */
  beam?: { r: number; ms: number; power: number; glints?: Glints };
  /** While it pours out ahead of its caster. */
  channel?: Partial<Steady> & { glints?: Glints };
  /** While it lasts on its caster, on the double it left, or between both. */
  lasting?: Partial<Steady> & {
    on: "caster" | "double" | "line";
    glints?: Glints;
  };
  /** All the while a zone is there. `falls`: it comes down, `line`: along it. */
  zone?: Steady & { falls?: boolean; line?: boolean };
  /** When a zone strikes (`tickDelay`). */
  strike?: Flash;
  /** On a zone; `across`: along a wave's front, not all round. */
  glints?: Glints & { across?: boolean };
}
export type MoveLights = Readonly<Record<string, MoveLight>>;
