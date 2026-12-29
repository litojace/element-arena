/**
 * A story wave or elite stage fights at the tuning of its zone's first floor
 * or elite floor (packages/shared/src/story/spire-floor.ts). The climb is
 * tuned on the other floors, so retuning it never moves a story stage: a
 * change to one of these numbers is a change to the story, made on purpose.
 */
import { describe, expect, it } from "vitest";
import {
  SPIRE_FLOORS,
  SPIRE_TUNING,
  spireZoneStart,
} from "../../packages/shared/src/spire.js";

const ZONES = [1, 2, 3, 4, 5, 6, 7];
const eliteOf = (zone: number) =>
  Object.values(SPIRE_FLOORS).find(
    (f) => f.zone === zone && f.kind === "elite",
  )!.floor;

/** What the stages were written and measured at (2.0). */
const STORY_TUNING = {
  "1": { difficulty: "easy", power: 0.4, armour: 1.5, limit: 180 },
  "5": { difficulty: "normal", power: 0.4, armour: 0.7, limit: 240 },
  "11": { difficulty: "normal", power: 0.44, armour: 1.46, limit: 180 },
  "15": { difficulty: "normal", power: 0.55, armour: 0.58, limit: 240 },
  "21": { difficulty: "normal", power: 0.48, armour: 1.4, limit: 180 },
  "25": { difficulty: "normal", power: 0.58, armour: 0.56, limit: 240 },
  "31": { difficulty: "normal", power: 0.56, armour: 1.5, limit: 180 },
  "35": { difficulty: "normal", power: 0.62, armour: 0.57, limit: 240 },
  "41": { difficulty: "normal", power: 0.58, armour: 3.05, limit: 180 },
  "45": { difficulty: "normal", power: 0.64, armour: 0.8, limit: 240 },
  "51": { difficulty: "normal", power: 0.6, armour: 3.27, limit: 180 },
  "55": { difficulty: "normal", power: 0.66, armour: 0.71, limit: 240 },
  "61": { difficulty: "normal", power: 0.66, armour: 4, limit: 180 },
  "65": { difficulty: "normal", power: 0.7, armour: 0.7, limit: 240 },
};

describe("the floors the story fights at", () => {
  it("keep their tuning", () => {
    const floors = ZONES.flatMap((zone) => [
      spireZoneStart(zone),
      eliteOf(zone),
    ]);
    expect(
      Object.fromEntries(floors.map((floor) => [floor, SPIRE_TUNING[floor]])),
    ).toEqual(STORY_TUNING);
  });
});
