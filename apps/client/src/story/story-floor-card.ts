/**
 * A story wave or elite stage's cards before its fight: the briefing (what
 * comes, and the stage's three stars) and the countdown. The Spire's own
 * (spire-ui.ts) talk of floors, blessings and a saved climb, which a stage
 * has none of. Undefined for a climb, and in the phases a stage shares.
 */
import type { Fighter, Snapshot } from "@arena/shared";
import { readyButton } from "../briefing-ready";
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import { LIVE_COUNTDOWN } from "../overlay";
import { spireMechanicBorrowed, spireMechanicHint } from "../spire-words";
import { actions, esc } from "../ui/components";
import { stageKicker } from "./stage-label";
import { stageWhy } from "./stage-why";
import { storyCaptainName, storyFloor, type StoryFloor } from "./story-floor";
import { goalText } from "./story-goal-words";
import { stageRuleLines } from "./story-rules";

/** What comes: the captain and its borrowed move, or how many waves. */
function lead(floor: StoryFloor, name: string | undefined) {
  if (floor.captain && name)
    return t("spire.plan.captainLine", {
      captain: name,
      borrowed: spireMechanicBorrowed(floor.captain.borrows),
      hint: spireMechanicHint(floor.captain.borrows),
    });
  const n = floor.waves.length;
  return t(n === 1 ? "story.brief.waves.one" : "story.brief.waves.other", {
    n,
  });
}

/** A card as spireOverlay gives it (no whole-screen one). */
interface FloorCard {
  kicker: string;
  title: string;
  body: string;
  actions: string;
  screen?: undefined;
}

export function storyFloorCard(
  state: Snapshot,
  me: Fighter,
): FloorCard | undefined {
  const floor = storyFloor(state);
  if (!floor) return undefined;
  const kicker = stageKicker(state.story!.stageId, state.story!.encore);
  const name = storyCaptainName(floor, me.character);
  const heading = esc(name ?? t("story.hud.beat"));
  if (state.phase === "countdown")
    return {
      kicker,
      title: LIVE_COUNTDOWN,
      body: `<p>${heading}</p>`,
      actions: "",
    };
  if (state.phase !== "briefing") return undefined;
  const goals = floor.stage.goals
    .map(
      (goal) =>
        `<li>${menuIcon("star")}<span>${esc(goalText(goal, floor.stage))}</span></li>`,
    )
    .join("");
  const said = [lead(floor, name), ...stageRuleLines(floor.stage)]
    .map((line) => `<p class="spire-lead">${esc(line)}</p>`)
    .join("");
  return {
    kicker,
    title: heading,
    body: `<div class="rc-body spire-briefing" tabindex="0" role="region" aria-label="${esc(t("story.brief.label"))}">${stageWhy(floor.stage.id)}${said}<span class="ui-kicker">${esc(t("storymap.goals"))}</span><ul class="spire-rules">${goals}</ul></div>`,
    actions: actions(
      readyButton(t("spire.brief.ready"), t("spire.brief.ready")),
    ),
  };
}
