/**
 * The Spire's data in the player's language (i18n/areas/spire/): zone and
 * floor names, the Ascendants, elite captains, roles, blessings and what a
 * captain borrows. The English stays packages/shared/src/spire.ts's own.
 *
 * A line is used only while its English is still the data's: a zone or
 * floor whose words changed (or a test catalogue's made-up one) shows its
 * own English until the translations catch up
 * (tests/unit/i18n-spire.test.ts says when they must).
 */
import { shownBossWords } from "../../../packages/shared/src/boss-shown-names";
import { CHARACTERS } from "@arena/shared";
import { ENGLISH, t, translated } from "./i18n";
import {
  SPIRE_BLESSINGS,
  SPIRE_ELITE_MECHANICS,
  SPIRE_ROLES,
  SPIRE_ZONES,
  spireBorrowed,
  spirePossessive,
  type SpireBlessingId,
  type SpireEliteMechanic,
  type SpireFloor,
  type SpireRole,
  type SpireZone,
} from "../../../packages/shared/src/spire";
import {
  pairOf,
  type SpirePairId,
} from "../../../packages/shared/src/spire-rares";

type Params = Readonly<Record<string, string | number>>;
/** The key's line if its English is the data's `line`, else `line` itself. */
const word = (key: string, line: string, params?: Params) => {
  // The data keeps a renamed boss's old name, for the server and apps 1.x.
  const english = shownBossWords(line);
  return translated(
    (ENGLISH as Readonly<Record<string, string>>)[key] === english ? key : "",
    english,
    params,
  );
};

export const spireZoneName = (z: SpireZone) =>
  word(`spire.zone.${z.id}.name`, z.name);
/** "Ascendant Cragmuff": the zone's boss floor and its boss. */
export const spireAscendantName = (z: SpireZone) =>
  word(`spire.zone.${z.id}.ascendant`, z.ascendant);
export const spireBossLead = (z: SpireZone) =>
  word(`spire.zone.${z.id}.bossLead`, z.bossLead);
export const spireBossReads = (z: SpireZone) =>
  word(`spire.zone.${z.id}.bossReads`, z.bossReads);
/** A name at the start of a sentence ("the Storm Twins" → "The Storm Twins"). */
const sentence = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
/** The English of a zone's raid guide heading ("Cragmuff's raid, step by step"). */
export const spireGuideEnglish = (z: SpireZone) =>
  `${spirePossessive(sentence(z.bossName))} raid, step by step`;
export const spireGuideTitle = (z: SpireZone) =>
  word(`spire.zone.${z.id}.guide`, spireGuideEnglish(z));

/**
 * A floor's name: a boss floor is its zone's Ascendant; the others their
 * own (`zone`: the floor's zone, for the boss floor's name).
 */
export function spireFloorName(f: SpireFloor, zone?: SpireZone) {
  if (f.kind === "boss" && zone && f.name === zone.ascendant)
    return spireAscendantName(zone);
  return word(`spire.floor.${f.floor}.name`, f.name);
}
export const spireFloorDescription = (f: SpireFloor) =>
  f.description === undefined
    ? undefined
    : word(`spire.floor.${f.floor}.description`, f.description);

/** "Echo Captain Wombolder": an elite floor's captain. */
export function spireEliteName(elite: NonNullable<SpireFloor["elite"]>) {
  const fighter = CHARACTERS[elite.captain.character]?.name;
  return fighter && elite.name === `Echo Captain ${fighter}`
    ? word("spire.eliteName", "Echo Captain {fighter}", { fighter })
    : elite.name;
}

export const spireRoleName = (role: SpireRole) =>
  word(`spire.role.${role}`, SPIRE_ROLES[role].name);

export const spireBlessingName = (id: SpireBlessingId) =>
  word(`spire.blessing.${id}.name`, SPIRE_BLESSINGS[id].name);
export const spireBlessingTag = (id: SpireBlessingId) =>
  word(`spire.blessing.${id}.tag`, SPIRE_BLESSINGS[id].tag);
/** A blessing's value as it reads ("18%", "4"). */
export const spireBlessingAmount = (id: SpireBlessingId, value: number) =>
  SPIRE_BLESSINGS[id].unit === "percent"
    ? `${Math.round(value * 100)}%`
    : String(value);
/** The card text with the value it would have after one more stack. */
export function spireBlessingLine(id: SpireBlessingId, stacks = 0) {
  const b = SPIRE_BLESSINGS[id];
  const v = b.values[Math.min(b.values.length - 1, stacks)];
  return word(`spire.blessing.${id}.text`, b.text, {
    v: spireBlessingAmount(id, v),
  });
}

/** Two blessings that belong together: their name, and what they add. */
export const spirePairName = (id: SpirePairId) =>
  word(`spire.pair.${id}.name`, pairOf(id).name);
export const spirePairText = (id: SpirePairId) =>
  word(`spire.pair.${id}.text`, pairOf(id).text);

/** "Cragmuff's eruptions": what an elite captain borrowed. */
export const spireMechanicBorrowed = (id: SpireEliteMechanic) =>
  word(
    `spire.mechanic.${id}.borrowed`,
    spireBorrowed(SPIRE_ELITE_MECHANICS[id]),
  );
export const spireMechanicHint = (id: SpireEliteMechanic) =>
  word(`spire.mechanic.${id}.hint`, SPIRE_ELITE_MECHANICS[id].hint);
export const spireMechanicCue = (id: SpireEliteMechanic) =>
  word(`spire.mechanic.${id}.cue`, SPIRE_ELITE_MECHANICS[id].cue);

/**
 * The tip under a climb's results, in the player's language. The server
 * writes it in English (finishMessage in apps/server/src/spire.ts), so each
 * kind is recognised by its words; any other line shows as sent.
 */
export function spireFinishTip(message: string) {
  let m = /^The Echoes held floor (\d+)\. Climb again from floor (\d+)\.$/.exec(
    message,
  );
  if (m) return t("spire.tip.echoesHeld", { floor: m[1], from: m[2] });
  m = /^(.+) (stands?) unbroken\. Climb again from floor (\d+)\.$/.exec(
    message,
  );
  if (m) {
    const zone = Object.values(SPIRE_ZONES).find((z) => z.ascendant === m![1]);
    return t(
      m[2] === "stands" ? "spire.tip.bossHeld.one" : "spire.tip.bossHeld.other",
      {
        boss: zone ? spireAscendantName(zone) : shownBossWords(m[1]),
        from: m[3],
      },
    );
  }
  m = /^Floor (\d+) cleared — the top of your climb for now\.$/.exec(message);
  if (m) return t("spire.tip.top", { floor: m[1] });
  return shownBossWords(message);
}
