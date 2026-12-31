/**
 * What a champion sounds like while its recordings (skill-audio/) can't be
 * had: a failed download, or a browser without AAC, as CI's is. Every
 * champion's own cast sounds (docs/music.md, "Skill sounds"): one
 * synthesized recipe per skill, by ability id, written for what the skill
 * does and who casts it. sfx-recipes.ts plays these first; a skill without
 * one (a new champion) falls back to its element and kind's sound.
 */
import type { CharacterId } from "@arena/shared";
import type { SfxRecipe } from "../sfx";
import { ASTRABUN } from "./astrabun";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { COILEMUR } from "./coilemur";
import { DUSKVEIL } from "./duskveil";
import { GLACELLE } from "./glacelle";
import { HALCYRA } from "./halcyra";
import { LUMOTH } from "./lumoth";
import { MOSSLOTH } from "./mossloth";
import { MYSTOWL } from "./mystowl";
import { PANGROVE } from "./pangrove";
import { PYRANDA } from "./pyranda";
import { SHADOPUS } from "./shadopus";
import { SUNBARA } from "./sunbara";
import { TERRADON } from "./terradon";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";
import { WOMBOLDER } from "./wombolder";

/** One champion's sounds: its basic, three skills and ultimate, by ability id. */
export type SkillSheet = Record<string, SfxRecipe>;

/**
 * Each champion's sheet, in roster order. A champion missing here (a new
 * one) sounds by the shared recipe until it gets its own.
 */
export const SKILL_SHEETS: Partial<Record<CharacterId, SkillSheet>> = {
  voltkit: VOLTKIT,
  cindrake: CINDRAKE,
  tidefin: TIDEFIN,
  auralynx: AURALYNX,
  lumoth: LUMOTH,
  mystowl: MYSTOWL,
  terradon: TERRADON,
  duskveil: DUSKVEIL,
  coilemur: COILEMUR,
  pyranda: PYRANDA,
  glacelle: GLACELLE,
  halcyra: HALCYRA,
  sunbara: SUNBARA,
  astrabun: ASTRABUN,
  wombolder: WOMBOLDER,
  shadopus: SHADOPUS,
  pangrove: PANGROVE,
  mossloth: MOSSLOTH,
};

/** Every skill's own sound, by ability id. */
export const SKILL_SOUNDS: Readonly<Record<string, SfxRecipe>> = Object.assign(
  {},
  ...Object.values(SKILL_SHEETS),
);
