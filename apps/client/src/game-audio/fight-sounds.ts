import type { SoundPart, SoundSheet } from "../skill-audio/kit";
import { FIGHT_SHEET } from "../sounds/game/fight";
import { GAME_LEVEL } from "./levels";

/** What every fight plays besides the skills. */
export type FightSoundId =
  | "land-light"
  | "land-heavy"
  | "taken"
  | "others"
  | "miss"
  | "combo"
  | "ambush"
  | "ko-yours"
  | "ko-you"
  | "ko-other"
  | "dash"
  | "jump"
  | "land"
  | "count"
  | "go"
  | "ult-ready"
  | "ex-armed"
  | "open"
  | "down-you"
  | "down-mate"
  | "reviving"
  | "revived";

const four = (name: string) => [1, 2, 3, 4].map((n) => `${name}-${n}`);
const three = (name: string) => [1, 2, 3].map((n) => `${name}-${n}`);

export const FIGHT_SOUNDS: {
  sheet: SoundSheet;
  parts: Record<FightSoundId, SoundPart>;
} = {
  sheet: FIGHT_SHEET,
  parts: {
    "land-light": { clips: four("land-light"), db: GAME_LEVEL.dealt },
    "land-heavy": { clips: four("land-heavy"), db: GAME_LEVEL.dealtHeavy },
    taken: { clips: four("taken"), db: GAME_LEVEL.taken },
    others: { clips: three("others"), db: GAME_LEVEL.others },
    miss: { clips: ["miss-1", "miss-2"], db: -21 },
    // Accents over the hit they come with.
    combo: { clips: ["combo"], db: -18.5 },
    ambush: { clips: ["ambush"], db: -17.5 },
    "ko-yours": { clips: ["ko-yours"], db: GAME_LEVEL.moment + 0.5 },
    "ko-you": { clips: ["ko-you"], db: GAME_LEVEL.fallen },
    "ko-other": { clips: ["ko-other"], db: GAME_LEVEL.dealtHeavy },
    dash: { clips: three("dash"), db: GAME_LEVEL.move + 1.5 },
    jump: { clips: three("jump"), db: GAME_LEVEL.move - 1 },
    land: { clips: three("land"), db: GAME_LEVEL.step },
    count: { clips: ["count"], db: -20 },
    go: { clips: ["go"], db: GAME_LEVEL.moment - 0.5 },
    "ult-ready": { clips: ["ult-ready"], db: GAME_LEVEL.moment - 0.5 },
    "ex-armed": { clips: ["ex-armed"], db: -22 },
    // A raid's party.
    open: { clips: ["open"], db: GAME_LEVEL.moment + 0.5 },
    "down-you": { clips: ["down-you"], db: GAME_LEVEL.fallen },
    "down-mate": { clips: ["down-mate"], db: -18 },
    reviving: { clips: three("reviving"), db: -21, pick: "nth" },
    revived: { clips: ["revived"], db: -17.5 },
  },
};
