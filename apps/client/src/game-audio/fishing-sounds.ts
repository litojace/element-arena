import type { SoundPart, SoundSheet } from "../skill-audio/kit";
import { FISHING_SHEET } from "../sounds/game/fishing";

/** What fishing on the Plaza sounds like. Nothing else: no pond of its own. */
export type FishingSoundId =
  | "cast"
  | "plop"
  | "nibble"
  | "bite"
  | "reel"
  | "thrash"
  | "leap"
  | "landed"
  | "lost"
  | "catch-common"
  | "catch-uncommon"
  | "catch-rare"
  | "catch-legendary";

const some = (name: string, n: number) =>
  Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);

/** Each beside a sound the owner approved (docs/audio/game-sounds.md). */
export const FISHING_SOUNDS: {
  sheet: SoundSheet;
  parts: Record<FishingSoundId, SoundPart>;
} = {
  sheet: FISHING_SHEET,
  parts: {
    // What your own hands do: as your moves in a fight.
    cast: { clips: some("cast", 2), db: -22.5 },
    plop: { clips: some("plop", 2), db: -23.5 },
    landed: { clips: some("landed", 2), db: -23.5 },
    // It must not be taken for the bite: as a button's tap.
    nibble: { clips: some("nibble", 3), db: -27.5 },
    // One second to answer it: hardly under a boss's warning.
    bite: { clips: ["bite"], db: -15 },
    // It goes on for as long as you hold: under everything else.
    reel: { clips: ["reel-turn"], db: -28 },
    // As a hit you land.
    thrash: { clips: some("thrash", 3), db: -20.5 },
    leap: { clips: some("leap", 2), db: -18.5 },
    lost: { clips: ["lost"], db: -21 },
    // A step up for each rarity, to a goal's in Orb Ball.
    "catch-common": { clips: ["catch-common"], db: -19 },
    "catch-uncommon": { clips: ["catch-uncommon"], db: -18 },
    "catch-rare": { clips: ["catch-rare"], db: -17 },
    "catch-legendary": { clips: ["catch-legendary"], db: -16 },
  },
};
