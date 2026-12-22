/**
 * A place a small Keeper lives in (docs/den-keepers.md, "Where they live"),
 * in the den's drawing units. Data only: spots/<den>.ts gives each den's,
 * place.ts draws a Keeper there, paint/furniture-<den>.ts paints what it
 * sits on or in.
 */
import type { RaidBossId } from "../../../../../../packages/shared/src/raid-roster";

/** A painted piece of furniture (paint/furniture.ts lists them all). */
export type FurnitureId =
  | "oak"
  | "walnut"
  | "bamboo"
  | "steel"
  | "hull"
  | "swing"
  | "longSwing"
  | "contact"
  | "club-lamp-cord"
  | "club-twins-cords"
  | "club-sill"
  | "club-cushion"
  | "club-crate"
  | "cabin-lamp-cord"
  | "cabin-pegs"
  | "cabin-stockings"
  | "cabin-log"
  | "cabin-basket"
  | "cabin-basket-front"
  | "cabin-blanket"
  | "cabin-sill"
  | "space-lamp-tether"
  | "space-water"
  | "space-water-front"
  | "space-dock";

export interface KeeperPlace {
  /** The point its feet are on. */
  x: number;
  y: number;
  /** Turned about its feet (degrees): on a slope, a rim, upside down. */
  turn?: number;
  /** Hung from a string this far above its feet: it swings about it. */
  hang?: number;
  /** Weightless: it drifts slowly, and what it is in drifts with it. */
  drift?: true;
  /** It keeps bobbing by itself (a Keeper that floats); else it sits. */
  floats?: true;
  /** Without the tub or the cloud it brings: the room gives it a seat. */
  bare?: true;
  /** The CSS shape it is seen through, round its feet: what it is in hides the rest. */
  cutBelow?: string;
  /** What it sits on or hangs from, back to front, drawn behind it. */
  behind?: readonly FurnitureId[];
  /** What covers a part of it. */
  front?: readonly FurnitureId[];
}
export type KeeperPlaces = Record<RaidBossId, KeeperPlace>;

/**
 * The stage's shape decides what of the room is in view: a long phone sees
 * far to the sides, a tablet cuts them off and covers the left with its menu.
 */
export type StageShape = "long" | "phone" | "tablet";

/**
 * Where Keepers live by how many fighters stand on the stage: a place holds
 * from that many up, until a larger number gives another (friends would
 * stand in front of it).
 */
export type PlacesFrom = Partial<
  Record<1 | 2 | 3 | 4, Partial<Record<RaidBossId, KeeperPlace>>>
>;

/** A den's places, and the ones that differ on a long phone or a tablet. */
export interface DenPlaces {
  every: PlacesFrom & { 1: KeeperPlaces };
  long?: PlacesFrom;
  tablet?: PlacesFrom;
}
