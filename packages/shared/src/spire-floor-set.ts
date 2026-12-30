/**
 * A floor set: a short run of the Spire that isn't a climb. It is a list of
 * the climb's own floors (names, waves and numbers come with them), fought in
 * the list's order, with one rule for all of them and a difficulty.
 *
 * The room plays one through `playFloorSet` (apps/server/src/spire.ts). Its
 * floors never count as climb progress: they aren't saved as cleared floors
 * and pay none of the climb's rewards.
 */
import { SPIRE_FLOORS, type SpireFloor } from "./spire.js";

export type SpireSetDifficulty = "normal" | "hard";
export interface SpireFloorSet {
  /** What its clears are saved under (a week's date, for one). */
  id: string;
  /**
   * The climb's floors, in the order they are fought, each once. Wave floors
   * may come from any zone; an elite or a boss only from the room's own (its
   * attacks are that zone's raid's).
   */
  floors: readonly number[];
  /** Which rule holds on every floor (its words and effects are the caller's). */
  rule?: string;
  difficulty: SpireSetDifficulty;
  /**
   * What the difficulty does to each floor's own numbers: Echoes' damage, and
   * how much of a raider's damage gets through. Left out: the floor's own.
   */
  scale?: { power: number; armour: number };
}
/** What the players' screens are told of the set being played. */
export interface SpireSetState {
  id: string;
  floors: number[];
  rule?: string;
  difficulty: SpireSetDifficulty;
  /** How many of its floors are cleared. */
  cleared: number;
}
/** A cleared floor of a set, waiting for the server to save it. */
export interface SpireSetReceipt {
  runId: string;
  setId: string;
  difficulty: SpireSetDifficulty;
  /** Its place in the set, from 1. */
  place: number;
  partySize: number;
  seconds: number;
  /** The raiders' fighter ids (the server knows whose accounts they are). */
  players: string[];
}

/** Why a room of this zone can't play the set (none: it can). */
export function floorSetProblem(
  set: SpireFloorSet,
  zone: number,
): string | undefined {
  if (!set.floors.length) return `Floor set ${set.id} has no floors.`;
  if (new Set(set.floors).size !== set.floors.length)
    return `Floor set ${set.id} has a floor twice.`;
  for (const floor of set.floors) {
    const def = SPIRE_FLOORS[floor];
    if (!def) return `Floor set ${set.id}: there is no floor ${floor}.`;
    if (def.kind !== "wave" && def.zone !== zone)
      return `Floor set ${set.id}: floor ${floor} (${def.kind}) needs a room of zone ${def.zone}, not ${zone}.`;
  }
  return undefined;
}
export const setFloors = (set: SpireFloorSet): SpireFloor[] =>
  set.floors.map((f) => SPIRE_FLOORS[f]);
/** The floor after this one: the set's next (none after its last), or the climb's next number. */
export const floorAfter = (
  set: SpireFloorSet | undefined,
  floor: number,
): number | undefined =>
  set ? set.floors[set.floors.indexOf(floor) + 1] : floor + 1;
/** The floor fought just before this place in the run (none: it is the first). */
export const floorBeforePlace = (
  set: SpireFloorSet | undefined,
  place: number,
): number | undefined => (set ? set.floors[place - 2] : place - 1);
/** A floor's place in its run: from 1 in a set, its own number in a climb. */
export const floorPlace = (set: SpireFloorSet | undefined, floor: number) =>
  set ? set.floors.indexOf(floor) + 1 : floor;
