/**
 * A story wave or elite stage's cards before its fight: the briefing's button
 * and the countdown. The Spire's own
 * (spire-ui.ts) talk of floors, blessings and a saved climb, which a stage
 * has none of. Undefined for a climb, and in the phases a stage shares.
 */
import type { Fighter, Snapshot } from "@arena/shared";
import { readyButton } from "../briefing-ready";
import { t } from "../i18n";
import { LIVE_COUNTDOWN } from "../overlay";
import { actions, esc } from "../ui/components";
import { briefingKicker } from "./stage-label";
import { stageWin } from "./stage-win";
import { storyCaptainName, storyFloor, storyFloorAim } from "./story-floor";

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
  return {
    kicker,
    title: heading,
    // Its page says all there is (briefing/words.ts).
    body: "",
    note: "",
    actions: actions(
      readyButton(t("spire.brief.ready"), t("spire.brief.ready")),
    ),
  };
}
