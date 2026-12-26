import {
  ARENAS,
  courtPool,
  REDESIGNED_COURTS,
  type ArenaId,
  type CourtLayout,
  type Vec,
} from "../../../packages/shared/src/index.js";

/*
 * Where solo practice is played: the calmest court in the game (owner,
 * 25 Dec 2026: "map đơn giản hơn trong game ... loại ít có chướng ngại vật").
 * Lily Marsh has the fewest blocks of the PvP courts, four, and a clear lane
 * across its middle. Its two ponds are left out of the layout: practice runs
 * no hazards, and a client paints its ponds from the layout the server sends,
 * so what looks like water is never water that does nothing.
 */
export interface PracticeCourt {
  arena: ArenaId;
  /** What the room plays and sends (the client draws and predicts from it). */
  layout: CourtLayout;
  /** Where you and the target start, and come back to. */
  spots: readonly [you: Vec, target: Vec];
}
const MARSH: PracticeCourt = {
  arena: "tide-pools",
  layout: { obstacles: ARENAS["tide-pools"].obstacles, hazards: [] },
  // On the clear lane between the two logs, the target's name off the log.
  spots: [
    { x: 590, y: 450 },
    { x: 890, y: 450 },
  ],
};
/** For a build that can't read a court from the state: the court it draws on
 * its own, as practice was before. */
const DOJO: PracticeCourt = {
  arena: "classic",
  layout: ARENAS.classic,
  spots: [
    { x: 650, y: 180 },
    { x: 950, y: 180 },
  ],
};
/** The practice court for a client that knows court data `version`. */
export const practiceCourtFor = (version: number): PracticeCourt =>
  version >= REDESIGNED_COURTS && courtPool(version).includes(MARSH.arena)
    ? MARSH
    : DOJO;
