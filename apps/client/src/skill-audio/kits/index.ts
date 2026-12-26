import type { CharacterId } from "@arena/shared";
import type { ChampionSounds } from "../kit";
import { ASTRABUN_SOUNDS } from "./astrabun";
import { AURALYNX_SOUNDS } from "./auralynx";
import { CINDRAKE_SOUNDS } from "./cindrake";
import { COILEMUR_SOUNDS } from "./coilemur";
import { DUSKVEIL_SOUNDS } from "./duskveil";
import { GLACELLE_SOUNDS } from "./glacelle";
import { HALCYRA_SOUNDS } from "./halcyra";
import { LUMOTH_SOUNDS } from "./lumoth";
import { MOSSLOTH_SOUNDS } from "./mossloth";
import { MYSTOWL_SOUNDS } from "./mystowl";
import { PANGROVE_SOUNDS } from "./pangrove";
import { PYRANDA_SOUNDS } from "./pyranda";
import { SHADOPUS_SOUNDS } from "./shadopus";
import { SUNBARA_SOUNDS } from "./sunbara";
import { TERRADON_SOUNDS } from "./terradon";
import { TIDEFIN_SOUNDS } from "./tidefin";
import { VOLTKIT_SOUNDS } from "./voltkit";
import { WOMBOLDER_SOUNDS } from "./wombolder";

/**
 * Every champion's recorded skill sounds. The synthesized casts
 * (skill-sounds/) play only when a champion's recordings can't be had.
 */
export const CHAMPION_SOUNDS: Readonly<Record<CharacterId, ChampionSounds>> = {
  voltkit: VOLTKIT_SOUNDS,
  pyranda: PYRANDA_SOUNDS,
  mossloth: MOSSLOTH_SOUNDS,
  cindrake: CINDRAKE_SOUNDS,
  tidefin: TIDEFIN_SOUNDS,
  coilemur: COILEMUR_SOUNDS,
  glacelle: GLACELLE_SOUNDS,
  sunbara: SUNBARA_SOUNDS,
  astrabun: ASTRABUN_SOUNDS,
  wombolder: WOMBOLDER_SOUNDS,
  shadopus: SHADOPUS_SOUNDS,
  auralynx: AURALYNX_SOUNDS,
  lumoth: LUMOTH_SOUNDS,
  mystowl: MYSTOWL_SOUNDS,
  terradon: TERRADON_SOUNDS,
  duskveil: DUSKVEIL_SOUNDS,
  halcyra: HALCYRA_SOUNDS,
  pangrove: PANGROVE_SOUNDS,
};
