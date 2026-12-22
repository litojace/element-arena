import type { SoundPart, SoundSheet } from "../skill-audio/kit";
import { MATCH_SHEET } from "../sounds/game/match";
import { GAME_LEVEL } from "./levels";

/** What a match says besides its blows. */
export type MatchSoundId =
  | "round-won"
  | "round-lost"
  | "round-drawn"
  // Something to fetch, and fetched.
  | "orb"
  | "orb-energy"
  | "gem"
  | "heal"
  | "energy"
  | "gem-pickup"
  | "gem-bank"
  // A raid's party.
  | "step"
  | "chosen"
  | "ping"
  | "enrage"
  // The Spire.
  | "echo-soon"
  | "echo-beaten"
  | "wave-cleared"
  | "floor-cleared"
  | "escorts";

const three = (name: string) => [1, 2, 3].map((n) => `${name}-${n}`);

export const MATCH_SOUNDS: {
  sheet: SoundSheet;
  parts: Record<MatchSoundId, SoundPart>;
} = {
  sheet: MATCH_SHEET,
  parts: {
    "round-won": { clips: ["round-won"], db: GAME_LEVEL.moment },
    "round-lost": { clips: ["round-lost"], db: GAME_LEVEL.moment - 1.5 },
    "round-drawn": { clips: ["round-drawn"], db: GAME_LEVEL.moment - 1.5 },
    // Often, so under any hit you land.
    orb: { clips: ["orb"], db: -21 },
    "orb-energy": { clips: ["orb-energy"], db: -21 },
    gem: { clips: ["gem"], db: -21 },
    heal: { clips: three("heal"), db: -22 },
    energy: { clips: ["energy"], db: -22 },
    "gem-pickup": { clips: ["gem-pickup"], db: -22 },
    "gem-bank": { clips: ["gem-bank"], db: -20 },
    step: { clips: ["step"], db: -22 },
    chosen: { clips: ["chosen"], db: -19 },
    ping: { clips: ["ping"], db: -19 },
    enrage: { clips: ["enrage"], db: GAME_LEVEL.moment },
    "echo-soon": { clips: ["echo-soon"], db: -20.5 },
    "echo-beaten": { clips: three("echo-beaten"), db: -18.5 },
    "wave-cleared": { clips: ["wave-cleared"], db: -18.5 },
    "floor-cleared": { clips: ["floor-cleared"], db: GAME_LEVEL.moment },
    escorts: { clips: ["escorts"], db: GAME_LEVEL.moment - 0.5 },
  },
};
