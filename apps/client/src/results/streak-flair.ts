import { state } from "../app/app-state";
import { type Fighter } from "../../../../packages/shared/src/index";
import { masteryTier } from "../../../../packages/shared/src/accounts";
import { masteryMatches } from "../fighter-selection";
import { request } from "../net/request";

/*
 * Your win streak and flair, sent to the room once each changes (docs/code-
 * health-plan.md, step D6). Moved out of main.ts as it was.
 */

/** Your win streak's flame on your name (BOUNTY): asked once a room, the
 *  server reads it from the database. */
let streakSent = "";
export function syncStreak() {
  const key = state?.code ?? "";
  if (!key || streakSent === key) return;
  streakSent = key;
  void request("streak", {});
}
/** Wear your best mastery tier for the fighter you've picked (lobby only). */
let flairSent = "";
export function syncFlair(me: Fighter) {
  const tier = masteryTier(masteryMatches(me.character))?.name ?? null;
  const key = `${state?.code}:${me.character}:${tier}`;
  if ((me.flair ?? null) === tier || flairSent === key) return;
  flairSent = key;
  void request("flair", { tier });
}
