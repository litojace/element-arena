import type { Snapshot } from "@arena/shared";
import {
  isRaider,
  raidSoloRevive,
  type RaidBossId,
  type RaidVariant,
} from "../../../packages/shared/src/raid";
import { t } from "./i18n";

/**
 * Solo raiders get one self-revive, except against ★★★ bosses and Ascendant
 * forms: there one knockout ends the run (the boss tier table,
 * `raidSoloRevive`, which the server uses too). Every screen that offers or
 * starts a solo raid says so before the fight.
 */
export const soloRevives = (boss: RaidBossId, variant?: RaidVariant) =>
  !!raidSoloRevive(boss, variant);
export const SOLO_NO_REVIVE = t("raid.solo.noRevive");

/** A match's raid and who is in it. */
type Room = Pick<Snapshot, "raid" | "players">;
/**
 * Whether nobody in the room can get you up. Not the same as `partySize` 1,
 * which is how many people the boss is tuned for: a story stage's allies
 * are raiders too, beside one person.
 */
export const foughtAlone = ({ raid, players }: Room) =>
  raid?.partySize === 1 && players.filter(isRaider).length === 1;

/**
 * What a raid's briefing says of a knockout: who can get you up again
 * (`meta`), and whether to warn that nobody can (`warn`). A story Keeper's
 * told players with two allies beside them that one knockout ended the run
 * (24 Dec 2026).
 */
export function knockoutNote(state: Room) {
  if (!state.raid || !foughtAlone(state))
    return { meta: "raid.brief.meta.team", warn: false } as const;
  return soloRevives(state.raid.boss, state.raid.variant)
    ? ({ meta: "raid.brief.meta.soloRevive", warn: false } as const)
    : ({ meta: "raid.brief.meta.solo", warn: true } as const);
}
