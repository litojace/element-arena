/**
 * Every champion's own cast sounds (docs/music.md, "Skill sounds"): one
 * synthesized recipe per skill, by ability id, written for what the skill
 * does and who casts it. sfx-recipes.ts plays these first; a skill without
 * one (a new champion) falls back to its element and kind's sound.
 */
import type { CharacterId } from "@arena/shared";
import type { SfxRecipe } from "../sfx";
import { WOMBOLDER } from "./wombolder";
import { ASTRABUN } from "./astrabun";
import { SUNBARA } from "./sunbara";
import { HALCYRA } from "./halcyra";
import { COILEMUR } from "./coilemur";
import { DUSKVEIL } from "./duskveil";
import { AURALYNX } from "./auralynx";
import { CINDRAKE } from "./cindrake";
import { GLACELLE } from "./glacelle";
import { LUMOTH } from "./lumoth";
import { MYSTOWL } from "./mystowl";
import { PYRANDA } from "./pyranda";
import { TERRADON } from "./terradon";
import { TIDEFIN } from "./tidefin";
import { VOLTKIT } from "./voltkit";

/** One champion's sounds: its basic, three skills and ultimate, by ability id. */
export type SkillSheet = Record<string, SfxRecipe>;

/** Each champion's sheet. A champion missing here sounds by the shared recipe. */
export const SKILL_SHEETS: Partial<Record<CharacterId, SkillSheet>> = {
  wombolder: WOMBOLDER,
  astrabun: ASTRABUN,
  sunbara: SUNBARA,
  halcyra: HALCYRA,
  coilemur: COILEMUR,
  duskveil: DUSKVEIL,
  voltkit: VOLTKIT,
  cindrake: CINDRAKE,
  tidefin: TIDEFIN,
  auralynx: AURALYNX,
  lumoth: LUMOTH,
  mystowl: MYSTOWL,
  terradon: TERRADON,
  pyranda: PYRANDA,
  glacelle: GLACELLE,
};

/** Every skill's own sound, by ability id. */
export const SKILL_SOUNDS: Readonly<Record<string, SfxRecipe>> = Object.assign(
  {},
  ...Object.values(SKILL_SHEETS),
);
