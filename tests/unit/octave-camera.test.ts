import { describe, expect, it } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";
import { OCTAVE_NOTES, noteSpot } from "../../packages/shared/src/story/octave";
import {
  raidFollowCentre,
  raidFollowZoom,
} from "../../apps/client/src/raid-camera";
import { octaveCameraKeeper } from "../../apps/client/src/story/octave/octave-camera";
import { KEEPER_ROWS } from "../../apps/client/src/story/octave/keeper-table";

/*
 * What a Keeper says stands over its head: the Octave's camera keeps it out
 * from under the HUD, also when the wind has carried you down the floor.
 */
const PHONES = [
  [667, 375],
  [844, 390],
  [852, 393],
] as const;
/** The HUD's line ends here, and two rows of what is said are this high (px). */
const HUD = 55,
  TWO_ROWS = 39;
/** As far as Lumiwick's wind carries you while it speaks (world px). */
const CARRIED = 230;
const LA = OCTAVE_NOTES.findIndex((n) => n.name === "LA");

describe("the Octave's camera", () => {
  it.each(PHONES)(
    "keeps Lumiwick's line clear of the HUD at %d × %d, wherever its wind takes you",
    (width, height) => {
      const keeper = octaveCameraKeeper({
        octave: { note: LA, step: "do" },
      } as unknown as Snapshot["story"])!;
      const zoom = raidFollowZoom(width, height, HUD);
      const spot = noteSpot(LA);
      for (const carried of [-CARRIED, 0, CARRIED]) {
        const view = raidFollowCentre(
          width,
          height,
          HUD,
          zoom,
          { x: spot.x, y: spot.y + carried },
          { x: 0, y: 0 },
          keeper,
        );
        const { homes, tall } = KEEPER_ROWS[LA];
        const head = (homes[0].y - tall - view.y) * zoom + height / 2;
        expect(head - TWO_ROWS, `carried ${carried}`).toBeGreaterThanOrEqual(
          HUD,
        );
      }
    },
  );

  it.each(PHONES)(
    "keeps Cragmuff's crown out from under the notes at %d × %d while the chord hangs",
    (width, height) => {
      const last = OCTAVE_NOTES.length - 1,
        zoom = raidFollowZoom(width, height, HUD),
        { homes, tall } = KEEPER_ROWS[0];
      const view = raidFollowCentre(
        width,
        height,
        HUD,
        zoom,
        noteSpot(last),
        { x: 0, y: 0 },
        octaveCameraKeeper({
          octave: { note: last, step: "hang" },
        } as unknown as Snapshot["story"]),
      );
      const crown = (homes[0].y - tall - view.y) * zoom + height / 2;
      expect(crown).toBeGreaterThanOrEqual(HUD);
    },
  );
});
