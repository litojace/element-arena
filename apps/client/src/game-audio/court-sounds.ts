import type { SoundPart, SoundSheet } from "../skill-audio/kit";
import { COURTS_SHEET } from "../sounds/game/courts";
import { GAME_LEVEL } from "./levels";

/**
 * What a PvP court's hazards play: a warning for who may be caught, then the
 * strike. Each is one short sound for one danger: a court has no background
 * sound (tests/unit/no-court-ambience.test.ts).
 */
export type HazardId = "vent" | "pool" | "rail" | "wind" | "wall";
export type CourtSoundId = HazardId | `${HazardId}-warn` | "wall-sinks";

const some = (name: string, n: number) =>
  Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);

/** Played at 0.8 where you stand (battle-sounds.ts), less from further off. */
const strike = GAME_LEVEL.moment + 3.5;
export const COURT_SOUNDS: {
  sheet: SoundSheet;
  parts: Record<CourtSoundId, SoundPart>;
} = {
  sheet: COURTS_SHEET,
  parts: {
    // Sweet Kitchen's burners.
    "vent-warn": { clips: ["burner-warn"], db: GAME_LEVEL.hazard },
    vent: { clips: some("burner", 3), db: strike },
    // Lily Marsh's ponds.
    "pool-warn": { clips: ["pond-warn"], db: GAME_LEVEL.hazard },
    pool: { clips: some("pond", 3), db: strike },
    // Neon Rooftop's rails.
    "rail-warn": { clips: ["rails-warn"], db: GAME_LEVEL.hazard },
    rail: { clips: some("rails", 3), db: strike },
    // Sandstorm Canyon's bands: the gust as it starts, not all it blows.
    "wind-warn": { clips: ["gust-warn"], db: GAME_LEVEL.hazard },
    wind: { clips: some("gust", 2), db: strike - 1 },
    // Toy Box's block.
    "wall-warn": { clips: ["block-warn"], db: GAME_LEVEL.hazard },
    wall: { clips: ["block-up"], db: strike },
    "wall-sinks": { clips: ["block-down"], db: strike - 5 },
  },
};
