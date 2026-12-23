import type { Fighter } from "../../../../packages/shared/src/index";
import { state } from "../app/app-state";
import { t } from "../i18n";
import { seatTeam } from "./pick-room-data";

/*
 * The room's teams and mode (docs/code-health-plan.md, step D1), read from
 * the latest snapshot. Moved out of main.ts as they were.
 */

/** Blue = 0, Red = 1. Older snapshots without teams fall back to seat order. */
export const teamOf = (p: Fighter) => seatTeam(state, p);
/** A team's name ("Blue team"), and the line when it takes a round. */
export const teamName = (team: number) =>
  team === 1 ? t("hub.room.team.red") : t("hub.room.team.blue");
export const teamTakesRound = (team: number) =>
  team === 1 ? t("match.round.red") : t("match.round.blue");
export const isTeams = () => state?.mode === "teams";
/** Free-for-all: three or four fighters, everyone for themselves. */
export const isFfa = () => state?.mode === "ffa";
