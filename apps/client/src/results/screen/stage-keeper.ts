/**
 * Keeps the one results stage of the battle under way: made while a match
 * loads, brought up to date between rounds and floors, shown at the end and
 * gone when the battle is left. The stage itself comes with the battle kit.
 */
import type { Snapshot } from "@arena/shared";
import { identityOf, skinOf } from "../../app/identity";
import { myId, onStateChange, state } from "../../app/app-state";
import { comingIn } from "../../overlay";
import { kit, phaser } from "../../phaser-runtime";
import { viewportSize } from "../../viewport-size";
import type { Cast } from "../end/view";
import type { ResultsStage } from "../stage/stage";
import { stagePlan, type Dress } from "./stage-plan";

let stage: ResultsStage | undefined;
let asked = "";
/** The end on show: for whom, and the match it ends. */
let ended: { s: Snapshot; you: string } | undefined;

const dress: Dress = (p) => ({
  skin: skinOf(p, p.character),
  look: identityOf(p).raidLook ?? {},
});
/**
 * Asks for the stage `s` may end on; a match on the same one keeps it. In the
 * fight itself one that is made is left alone: a raid's HUD asks with every
 * snapshot, and each answer took script time, made the browser lay the page
 * out for the window's size, and could have painted a new ground in the
 * middle of it. The next countdown and the end ask again.
 */
export function prepareStage(s: Snapshot, you: string) {
  if (!phaser() || s.practice || (stage && s.phase === "playing")) return;
  const plan = stagePlan(s, you, dress),
    key = JSON.stringify([plan, kit.groundKey(s), viewportSize()]);
  if (stage && key === asked) return;
  asked = key;
  stage ??= new kit.ResultsStage();
  stage.prepare(plan, s);
}
/** It is made (or there is nothing to make): the fight may start. */
export const stageReady = () => stage?.ready() ?? true;
export const stageMark = () => stage?.mark() ?? "";
/** The results hide the whole court, so the fight under them can rest. */
export const stageCovers = () =>
  state?.phase === "finished" &&
  !!stage?.covers(performance.now()) &&
  !comingIn(stage.element.closest("#arena-overlay"));

export function showStage(
  s: Snapshot,
  you: string,
  cast: Cast,
  into: Element,
  after?: number,
) {
  // Late to the match, or its people changed: made now, as fast as it goes.
  ended = { s, you };
  prepareStage(s, you);
  stage?.show(cast, into, after);
}
/** When its winner has celebrated (performance.now); 0 with no stage. */
export const stageRestsAt = () => stage?.restsAt ?? 0;
/** The screen has another size: the ground is painted again for it. */
export function refitStage() {
  if (ended) prepareStage(ended.s, ended.you);
}

/** A tap on the results: whoever celebrates alone joins the others. */
export const finishStage = () => stage?.finish();

onStateChange((s) => {
  if (!s) {
    stage?.dispose();
    stage = undefined;
    asked = "";
    ended = undefined;
    return;
  }
  // Another match is on: off the overlay before that is written again.
  if (s.phase !== "finished") {
    ended = undefined;
    stage?.hide();
  }
  // Between rounds: Roulette's new fighters, and whoever joined mid-match.
  if (s.phase === "countdown") prepareStage(s, myId);
});
