import {
  CHARACTERS,
  COMBOS,
  PASSIVES,
  type Ability,
  type Character,
  type CharacterId,
  type Rite,
} from "@arena/shared";
import { t, translated } from "./i18n";

/**
 * Fighters' skills in the player's language (i18n/areas/skills/): names,
 * descriptions, roles, blurbs, combos and passives, by id, each falling
 * back to the data's own English.
 *
 * The English names stay what the code keys on (ability-icons.ts and
 * skill-tiles.ts show a skill by its English name, raid tricks name their
 * skill in English): translate only what is shown, at the moment it is
 * shown, never the name handed to `abilityIcon`.
 */
export const skillName = (a: Pick<Ability, "id" | "name">) =>
  translated(`skills.name.${a.id}`, a.name);
export const skillText = (a: Pick<Ability, "id" | "description">) =>
  translated(`skills.text.${a.id}`, a.description);
export const fighterRole = (c: Pick<Character, "id" | "role">) =>
  translated(`skills.role.${c.id}`, c.role);
export const fighterBio = (c: Pick<Character, "id" | "description">) =>
  translated(`skills.bio.${c.id}`, c.description);
export const comboName = (c: CharacterId) =>
  translated(`skills.combo.${c}`, COMBOS[c].name);
export const comboText = (c: CharacterId) =>
  translated(`skills.combo.${c}.text`, COMBOS[c].text);
export const passiveName = (id: keyof typeof PASSIVES) =>
  translated(`skills.passive.${id}`, PASSIVES[id].name);
export const passiveText = (id: keyof typeof PASSIVES) =>
  translated(`skills.passive.${id}.text`, PASSIVES[id].text);

export const riteName = (r: Pick<Rite, "id" | "name">) =>
  translated(`skills.rite.${r.id}`, r.name);
export const riteText = (r: Pick<Rite, "id" | "text">) =>
  translated(`skills.rite.${r.id}.text`, r.text);

/** "Name: what it does", the HUD's tooltip for a skill. */
export const skillTitle = (a: Pick<Ability, "id" | "name" | "description">) =>
  t("battle.hud.skillTitle", { name: skillName(a), text: skillText(a) });

let byEnglish: Map<string, () => string> | undefined;
/**
 * A skill's shown name from its English one, for code handed only the
 * English (touch-controls.ts, combo callouts): every fighter's abilities,
 * the touch pad's Attack, Dash and Jump and its "Skill 1" stand-ins. A
 * name it doesn't know comes back as it is. The list is built once, on
 * first use; the words are read when asked for.
 */
export function shownSkillName(english: string) {
  if (!byEnglish) {
    byEnglish = new Map<string, () => string>([
      ["Attack", () => t("match.keys.attack")],
      ["Dash", () => t("match.keys.dash")],
      ["Jump", () => t("match.keys.jump")],
    ]);
    for (const n of [1, 2, 3, 4])
      byEnglish.set(`Skill ${n}`, () => t("fighters.skill.slot", { n }));
    for (const c of Object.values(CHARACTERS))
      for (const a of [c.basic, ...c.skills])
        byEnglish.set(a.name, () => skillName(a));
  }
  return byEnglish.get(english)?.() ?? english;
}

/** A combo mark's shown name from the English the server sends. */
export function shownComboName(english: string) {
  for (const id of Object.keys(COMBOS) as CharacterId[])
    if (COMBOS[id].name === english) return comboName(id);
  return english;
}
