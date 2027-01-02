/**
 * What the Octave's camera keeps in view with you: the Keeper whose note it
 * is, with the line over its head, clear of the touch controls and the HUD
 * (raid-camera.ts, as a raid's boss is). Between the last note and the end,
 * while the chord hangs, it is Cragmuff at the top of the floor, so the row
 * of notes doesn't lie over its crown.
 */
import type { Snapshot } from "../../../../../packages/shared/src/index";
import type { CourtSpan, RaidCameraBoss } from "../../raid-camera";
import { KEEPER_ROWS } from "./keeper-table";

/**
 * Room for a Keeper's line, half its width and its height: two rows are up to
 * 39 px on screen (world px, at a phone's zoom).
 */
const LINE = { half: 140, high: 88 };

/** Who stands nearest the HUD, and the air over its crown (world px). */
const AT_THE_TOP = 0,
  CROWN_AIR = 14;

/**
 * Where the view shows the whole court (a computer): Cragmuff's head and its
 * line over the court's top edge, and Lumoth over the skill row.
 */
const WHOLE_ROOM: CourtSpan = { above: 125, below: 70 };
export const octaveSpan = (story: Snapshot["story"]) =>
  story?.octave && WHOLE_ROOM;

export function octaveCameraKeeper(
  story: Snapshot["story"],
): RaidCameraBoss | undefined {
  const octave = story?.octave;
  if (!octave) return undefined;
  const speaks = octave.step !== "hang",
    { homes, tall } = KEEPER_ROWS[speaks ? octave.note : AT_THE_TOP];
  // The Storm Twins are two: between them.
  const middle = (axis: "x" | "y") =>
    homes.reduce((sum, home) => sum + home[axis], 0) / homes.length;
  return {
    x: middle("x"),
    y: middle("y"),
    // From there to over the highest head (OctaveKeeper.above), and its line.
    headroom:
      middle("y") -
      Math.min(...homes.map(({ y }) => y)) +
      tall +
      (speaks ? LINE.high : CROWN_AIR),
    room: speaks ? LINE.half : undefined,
  };
}
