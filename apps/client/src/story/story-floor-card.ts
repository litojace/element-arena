/**
 * A story wave or elite stage's cards before its fight: the briefing (what
 * comes, and the stage's three stars) and the countdown. The Spire's own
 * (spire-ui.ts) talk of floors, blessings and a saved climb, which a stage
 * has none of. Undefined for a climb, and in the phases a stage shares.
 */
import type { Fighter, Snapshot } from "@arena/shared";
import { readyButton } from "../briefing-ready";
import { t } from "../i18n";
import { LIVE_COUNTDOWN } from "../overlay";
import { spireMechanicBorrowed, spireMechanicHint } from "../spire-words";
import { actions, esc } from "../ui/components";
import { briefingKicker } from "./stage-label";
import { stageStars } from "./stage-stars";
import { stageWhy } from "./stage-why";
import { stageWin } from "./stage-win";
import {
  storyCaptainName,
  storyFloor,
  storyFloorAim,
  type StoryFloor,
} from "./story-floor";
import { stageRuleLines } from "./story-rules";

/** What comes: the captain and its borrowed move, or how many waves, if any. */
function lead(floor: StoryFloor, name: string | undefined) {
  if (floor.captain && name)
    return t("spire.plan.captainLine", {
      captain: name,
      borrowed: spireMechanicBorrowed(floor.captain.borrows),
      hint: spireMechanicHint(floor.captain.borrows),
    });
  const n = floor.waves.length;
  if (!n) return undefined;
  return t(n === 1 ? "story.brief.waves.one" : "story.brief.waves.other", {
    n,
  });
}

/** A card as spireOverlay gives it (no whole-screen one). */
interface FloorCard {
  kicker: string;
  title: string;
  body: string;
  note: string;
  actions: string;
  screen?: undefined;
}

export function storyFloorCard(
  state: Snapshot,
  me: Fighter,
): FloorCard | undefined {
  const floor = storyFloor(state);
  if (!floor) return undefined;
  const kicker = briefingKicker(state.story!.stageId, state.story!.encore);
  const name = storyCaptainName(floor, me.character);
  const heading = esc(
    name ?? (stageWin(floor.stage.id) || storyFloorAim(floor)),
  );
  if (state.phase === "countdown")
    return {
      kicker,
      title: LIVE_COUNTDOWN,
      body: `<p>${heading}</p>`,
      note: "",
      actions: "",
    };
  if (state.phase !== "briefing") return undefined;
  const said = [lead(floor, name), ...stageRuleLines(floor.stage)]
    .filter((line) => line !== undefined)
    .map((line) => `<p class="spire-lead">${esc(line)}</p>`)
    .join("");
  return {
    kicker,
    title: heading,
    body: `<div class="rc-body spire-briefing" tabindex="0" role="region" aria-label="${esc(t("story.brief.label"))}">${stageWhy(floor.stage.id)}${said}<span class="ui-kicker">${esc(t("storymap.goals"))}</span>${stageStars(floor.stage, "spire-rules")}</div>`,
    note: "",
    actions: actions(
      readyButton(t("spire.brief.ready"), t("spire.brief.ready")),
    ),
  };
}
