import type { CharacterId } from "@arena/shared";
import type { ChampionSounds } from "../kit";
import { CINDRAKE_SOUNDS } from "./cindrake";
import { COILEMUR_SOUNDS } from "./coilemur";
import { GLACELLE_SOUNDS } from "./glacelle";
import { MOSSLOTH_SOUNDS } from "./mossloth";
import { PYRANDA_SOUNDS } from "./pyranda";
import { TIDEFIN_SOUNDS } from "./tidefin";
import { VOLTKIT_SOUNDS } from "./voltkit";

/**
 * The champions with recorded skill sounds. The others keep their
 * synthesized casts (skill-sounds/) until theirs are made.
 */
export const CHAMPION_SOUNDS: Partial<Record<CharacterId, ChampionSounds>> = {
  voltkit: VOLTKIT_SOUNDS,
  pyranda: PYRANDA_SOUNDS,
  mossloth: MOSSLOTH_SOUNDS,
  cindrake: CINDRAKE_SOUNDS,
  tidefin: TIDEFIN_SOUNDS,
  coilemur: COILEMUR_SOUNDS,
  glacelle: GLACELLE_SOUNDS,
};
