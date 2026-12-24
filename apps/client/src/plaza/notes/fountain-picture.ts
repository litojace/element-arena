/**
 * All the Keepers' notes draw at the Plaza's fountain, in the one order that
 * keeps every note and its name whole (docs/keeper-notes.md, "What you see";
 * the owner, 22 Dec 2026: the notes stand over everything the water does):
 *
 * 1. the water: every jet with its light, foam and drops, and the splash;
 * 2. the notes round the rim;
 * 3. the notes the jets carry.
 *
 * Returns the ringing notes it drew: a bird that flies over the fountain
 * passes behind them (birds-behind.ts).
 */
import type { KeeperNoteId } from "../../../../../packages/shared/src/keeper-notes";
import { drawJets, drawSplash, spoutsOf, type Jet } from "./note-jets";
import type { Basin } from "./note-places";
import { drawRiders } from "./note-riders";
import {
  drawRinging,
  type NoteLook,
  type NoteMark,
  type Ringing,
} from "./notes-art";
import type { RimNames } from "./rim-names";

/** What there is to draw now. */
export interface FountainNow {
  ringing: ReadonlyMap<KeeperNoteId, Ringing>;
  /** How strongly the missing notes' marks show (0..1). */
  marks: number;
  jets: readonly Jet[];
  /** Seconds since the last chord, once the whole scale was played. */
  splash?: number;
  /** How plainly the names on the rim show; all of them unless said. */
  names?: RimNames;
}

export function drawFountainNotes(
  g: CanvasRenderingContext2D,
  F: Basin,
  { ringing, marks, jets, splash, names }: FountainNow,
  now: number,
  look: NoteLook,
): NoteMark[] {
  const spouts = spoutsOf(F, jets);
  drawJets(g, spouts, now, look);
  if (splash !== undefined) drawSplash(g, F, splash, look);
  return [
    ...drawRinging(g, F, ringing, marks, now, look, names),
    ...drawRiders(g, F, spouts, now, look),
  ];
}
