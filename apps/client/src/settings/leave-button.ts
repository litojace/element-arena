import { myId, state } from "../app/app-state";
import { buttonIcon, iconLabel } from "../menu-icons";
import { t } from "../i18n";
import { isRaider } from "../../../../packages/shared/src/raid";

/*
 * Settings' leave button (docs/code-health-plan.md, step D6), moved out of
 * main.ts as it was.
 */

/**
 * The Settings leave button. Outlined red normally; bolder, with what it
 * costs, while a match is actually under way.
 */
export function leaveButton() {
  if (state?.practice) return "";
  const live =
    !!state &&
    !state.practice &&
    // Leaving the training costs nothing: it waits at the step reached.
    !state.training &&
    ["briefing", "countdown", "playing", "intermission", "paused"].includes(
      state.phase,
    );
  if (!live)
    return `<button id="exit-room" class="secondary btn-secondary leave-button">${iconLabel("leave", t("settings.leave.room"))}</button>`;
  if (state!.raid) {
    const others = state!.players.filter(
      (p) => isRaider(p) && !p.out && p.id !== myId,
    ).length;
    return `<button id="exit-room" class="secondary btn-secondary leave-button is-costly"><span>${buttonIcon("leave")}${t("settings.leave.raid")}</span><small>${others ? t("settings.leave.raidTeam") : t("settings.leave.raidEnds")}</small></button>`;
  }
  return `<button id="exit-room" class="secondary btn-secondary leave-button is-costly"><span>${buttonIcon("leave")}${t("settings.leave.match")}</span><small>${t("settings.leave.matchCost")}</small></button>`;
}
