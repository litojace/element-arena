/**
 * The courts story stages are fought on that aren't the Spire's: a painted
 * floor and the world round it, in place of the zone's platform and its
 * sky. What stands there and stops fighters is still the Spire's
 * (spire-court.ts): a look changes what is seen, never the fight.
 *
 * A new one is a row of STORY_COURTS and its stages in STAGE_COURT; its
 * pictures are painted by scripts/story-paint, never in the game.
 */
import {
  COURT_STONES,
  ROOTS_COURT_EDGE,
  ROOTS_WORLD_DENSITY,
  STONE_SHEET,
  type CourtStone,
} from "../comic/scenery/roots-court-frame";
import {
  COURT_LIGHTS,
  LIGHT_SHEET,
  type CourtLight,
} from "../comic/scenery/roots-court-lights-frame";

/** A picture of several things: its size, and where each is and goes. */
interface CourtSheet<Place> {
  sheet: string;
  size: { w: number; h: number };
  places: readonly Place[];
}

export interface StoryCourt {
  /** Its painted pictures' names (story/comic/scenery/painted/). */
  floor: string;
  world: string;
  /** Its standing stones, where the stage has cover (not on an open floor). */
  stones: CourtSheet<CourtStone>;
  /** The light each sung note leaves on it (court-lights.ts). */
  lights: CourtSheet<CourtLight>;
  /** The world picture's canvas pixels per world px. */
  worldDensity: number;
  /** The camera's background past the world's picture. */
  edge: string;
  /** Plain ground, when a picture didn't load: never the court before. */
  ground: string;
}

export const STORY_COURTS = {
  /** Under the Coliseum: the Roots' hall (the finale, from "Shh" on). */
  roots: {
    floor: "roots-court-floor",
    world: "roots-court-world",
    stones: {
      sheet: "roots-court-stones",
      size: STONE_SHEET,
      places: COURT_STONES,
    },
    lights: {
      sheet: "roots-court-lights",
      size: LIGHT_SHEET,
      places: COURT_LIGHTS,
    },
    worldDensity: ROOTS_WORLD_DENSITY,
    edge: `rgb(${ROOTS_COURT_EDGE.join(",")})`,
    ground: "#6b4f3c",
  },
} satisfies Record<string, StoryCourt>;
export type StoryCourtId = keyof typeof STORY_COURTS;

const STAGE_COURT: Partial<Record<string, StoryCourtId>> = {
  "finale-t3": "roots",
  "finale-t4": "roots",
  "finale-t5": "roots",
};

/** The court a story stage is fought on, or undefined: the Spire's own. */
export const storyCourtOf = (stageId: string | undefined) =>
  stageId ? STAGE_COURT[stageId] : undefined;

/** Its floor's id among the arena's floors ("story-roots"), and back. */
const FLOOR = "story-";
export const storyFloorId = (court: StoryCourtId) => `${FLOOR}${court}`;
export function storyCourtOfFloor(id: string): StoryCourtId | undefined {
  const court = id.startsWith(FLOOR) ? id.slice(FLOOR.length) : "";
  return Object.hasOwn(STORY_COURTS, court)
    ? (court as StoryCourtId)
    : undefined;
}
