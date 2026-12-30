/**
 * The raid data's words in the player's language (i18n/areas/raid/): boss
 * attacks, a boss's lines, chapters, fighter tricks, rewards, traits, rites,
 * signals and runes. Each falls back to the data's own English
 * (packages/shared) when a line is missing; tests/unit/i18n-raid.test.ts
 * holds every English line to its data.
 */
import { shownBossWords } from "../../../packages/shared/src/boss-shown-names";
import { t, translated } from "./i18n";
import { shownSkillName } from "./skill-words";
import {
  DREAM_RUNE_NAMES,
  RAID_ATTACKS,
  RAID_BOSSES,
  RAID_REWARDS,
  RAID_RITES,
  RAID_TRAITS,
  raidChapters,
  raidPerksOf,
  raidPingLabel,
  type DreamRune,
  type RaidAttack,
  type RaidBossId,
  type RaidPingKind,
  type RaidReward,
  type RaidRite,
  type RaidState,
  type RaidTrait,
  type RaidVariant,
} from "../../../packages/shared/src/raid";
import type { CharacterId } from "@arena/shared";

export const attackName = (a: RaidAttack) =>
  translated(`raid.attack.${a}`, RAID_ATTACKS[a].name);
export const attackSummary = (a: RaidAttack) =>
  translated(`raid.attack.${a}.summary`, RAID_ATTACKS[a].summary);
export const attackTip = (a: RaidAttack) =>
  translated(`raid.attack.${a}.tip`, RAID_ATTACKS[a].tip);

/** A boss's name as 2.0 shows it (a renamed one's: boss-shown-names.ts). */
export const bossName = (id: RaidBossId) =>
  shownBossWords(RAID_BOSSES[id].name);
export const bossEpithet = (id: RaidBossId) =>
  translated(`raid.info.${id}.epithet`, RAID_BOSSES[id].epithet);
export const bossSignature = (id: RaidBossId) =>
  translated(`raid.info.${id}.signature`, RAID_BOSSES[id].signature);
export const bossBlurb = (id: RaidBossId) =>
  translated(`raid.info.${id}.blurb`, RAID_BOSSES[id].blurb);

/**
 * The boss's name as players see it: a name stays a name, and an Ascendant
 * form (the Spire's) is "Ascendant Cragmuff" in the player's words.
 */
export const raidBossTitle = (
  r: Pick<RaidState, "boss" | "variant" | "name">,
) =>
  r.variant === "ascendant"
    ? t("raid.brief.ascendant", { boss: bossName(r.boss) })
    : r.variant
      ? shownBossWords(r.name)
      : bossName(r.boss);

/** A boss's three chapters, in the player's language. */
export function raidChapterLines(boss: RaidBossId, variant?: RaidVariant) {
  const base =
    variant === "ascendant"
      ? `raid.chapter.ascendant.${boss}`
      : `raid.chapter.${boss}`;
  return raidChapters(boss, variant).map((c, i) => ({
    name: translated(`${base}.${i + 1}`, c.name),
    objective: translated(`${base}.${i + 1}.objective`, c.objective),
    detail: translated(`${base}.${i + 1}.detail`, c.detail),
  }));
}
/** One chapter (1–3) of a raid in progress. */
export const raidChapterLine = (
  r: Pick<RaidState, "boss" | "variant" | "phase">,
) => raidChapterLines(r.boss, r.variant)[r.phase - 1];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
/**
 * A skill named in a raid trick (RAID_BOSS_PERKS), by its English name: the
 * skill button's own word. Only what isn't one skill (an element's nature, a
 * pair of skills) has a line of its own, `raid.skill.*`.
 */
export const perkSkillName = (skill: string) =>
  translated(`raid.skill.${slug(skill)}`, shownSkillName(skill));
/** A fighter's trick against a boss, in the player's language. */
export function raidPerk(boss: RaidBossId, fighter: CharacterId) {
  const perk = raidPerksOf(boss)[fighter];
  if (!perk) return undefined;
  return {
    skill: perkSkillName(perk.skill),
    text: translated(`raid.perk.${boss}.${fighter}`, perk.text),
  };
}

/** A goal most bosses share, as a key and its numbers. */
const SHARED_GOALS: [RegExp, string][] = [
  [/^First clear$/, "raid.goal.first"],
  [/^(?<n>\d+) clears$/, "raid.goal.clears"],
  [/^Clear once$/, "raid.goal.once"],
  [/^Clear (?<n>\d+) times$/, "raid.goal.times"],
  [/^Clear with no downs$/, "raid.goal.noDowns"],
  [/^Clear solo in under (?<time>\d+:\d\d)$/, "raid.goal.soloUnder"],
  [/^Clear solo without going down$/, "raid.goal.soloNoDown"],
];
export const rewardName = (r: RaidReward) =>
  translated(`raid.reward.${r.id}`, r.name);
export const rewardDescription = (r: RaidReward) =>
  r.slot === "title"
    ? t("raid.preview.title")
    : translated(`raid.reward.${r.id}.description`, r.description);
export function rewardGoal(r: RaidReward) {
  for (const [shape, key] of SHARED_GOALS) {
    const m = shape.exec(r.goal);
    if (m) return translated(key, r.goal, m.groups ?? {});
  }
  return translated(`raid.reward.${r.id}.goal`, r.goal);
}
const byName = new Map(RAID_REWARDS.map((r) => [r.name, r]));
/**
 * A raid reward's name (a title, a skin, an aura…) found by its English
 * name, in the player's language; null when no raid reward has that name.
 * For screens that hold only the name (the Wardrobe, titles).
 */
export function raidRewardName(name: string): string | null {
  const r = byName.get(name);
  return r ? rewardName(r) : null;
}
/** A raid reward's description, found by its English name (null if none). */
export function raidRewardDescription(name: string): string | null {
  const r = byName.get(name);
  return r ? rewardDescription(r) : null;
}

export const traitName = (id: RaidTrait) =>
  translated(`raid.trait.${id}`, RAID_TRAITS[id].name);
export const traitText = (id: RaidTrait) =>
  translated(`raid.trait.${id}.text`, RAID_TRAITS[id].text);
export const riteName = (id: RaidRite) =>
  translated(`raid.rite.${id}`, RAID_RITES[id].name);
export const riteText = (id: RaidRite) =>
  translated(`raid.rite.${id}.text`, RAID_RITES[id].text);
/** What it does in one breath, for its card; the details have it in full. */
export const riteShort = (id: RaidRite) =>
  translated(`raid.rites.short.${id}`, RAID_RITES[id].text);

/** A team signal's words (the third one is each boss's own). */
export function raidPing(kind: RaidPingKind, boss: RaidBossId = "grumblecrag") {
  const english = raidPingLabel(kind, boss);
  return kind === "bait" && english !== raidPingLabel("bait")
    ? translated(`raid.ping.bait.${boss}`, english)
    : translated(`raid.ping.${kind}`, english);
}
export const runeName = (rune: DreamRune) =>
  translated(`raid.rune.${rune}`, DREAM_RUNE_NAMES[rune]);
