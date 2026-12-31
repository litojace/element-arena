/** A room playing the weekly challenge: which rule, which of its floors. */
import type { Snapshot } from "@arena/shared";
import {
  floorPlace,
  type SpireSetDifficulty,
  type SpireSetState,
} from "../../../../../packages/shared/src/spire-floor-set";
import {
  spireWeeklyRule,
  type SpireWeeklyRule,
  type SpireWeeklyRuleDef,
} from "../../../../../packages/shared/src/spire-weekly";
import { t } from "../../i18n";
import { weeklyLevelName, weeklyRuleLine, weeklyRuleName } from "./words";

type Climb = Pick<
  NonNullable<NonNullable<Snapshot["raid"]>["spire"]>,
  "set" | "floor"
>;
export interface Challenge {
  rule: SpireWeeklyRule;
  /** What the rule does. */
  effect: SpireWeeklyRuleDef;
  level: SpireSetDifficulty;
  set: SpireSetState;
  /** The floor being fought, from 1, of how many. */
  place: number;
  of: number;
}
/** The challenge this room plays; none in a climb or a raid. */
export function challengeOf(climb: Climb | undefined): Challenge | undefined {
  const set = climb?.set,
    effect = spireWeeklyRule(set?.rule);
  if (!set || !effect) return undefined;
  return {
    rule: set.rule as SpireWeeklyRule,
    effect,
    level: set.difficulty,
    set,
    place: floorPlace(set, climb.floor),
    of: set.floors.length,
  };
}
/** A floor as players count it: its number in a climb, "2/5" in a challenge. */
export function shownFloor(climb: Climb): number | string {
  const c = challengeOf(climb);
  return c ? `${c.place}/${c.of}` : climb.floor;
}
/** "Weekly challenge · Zoomies". */
export const challengeTitle = (c: Challenge) =>
  t("weekly.room", { rule: weeklyRuleName(c.rule) });
/** What its pick room says in place of the Spire's zone and first floor. Its
 *  top bar has room for one short line: Hard is said beside the rule. */
export const challengeRoom = (c: Challenge) => ({
  kicker: t("weekly.kicker"),
  name: weeklyRuleName(c.rule),
  line:
    c.level === "hard"
      ? `${weeklyLevelName(c.level)} · ${weeklyRuleLine(c.rule)}`
      : weeklyRuleLine(c.rule),
});
/** How big the rule draws the Echoes (the server's hit area grows the same). */
export const echoSize = (climb: Climb | undefined) =>
  spireWeeklyRule(climb?.set?.rule)?.echoes.size ?? 1;
/** What the rule does to the time between a climber's skills. */
export const challengeCooldown = (climb: Climb | undefined) =>
  spireWeeklyRule(climb?.set?.rule)?.climbers.cooldown ?? 1;
