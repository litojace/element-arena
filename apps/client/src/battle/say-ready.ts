/**
 * "Ready", from a briefing's button or a start that readies itself: the one
 * place that tells the room, whose clock waits for it. A story stage may
 * have an opening to say first (story/openings/).
 */
import { myId, state } from "../app/app-state";
import { request } from "../net/request";
import { openingDue, openingHeard } from "../story/openings/opening-heard";
import {
  endOpening,
  openingShown,
  sayOpening,
} from "../story/openings/opening-strip";

export async function sayReady() {
  if (openingShown()) return;
  const stageId = state?.story?.stageId;
  const you = state?.players.find((p) => p.id === myId)?.character;
  const opening = stageId ? openingDue(stageId, you) : undefined;
  if (stageId && opening) {
    if (!(await sayOpening(opening))) return;
    openingHeard(stageId);
  }
  const reply = await request("instructions-ready");
  // Not taken: the briefing and its button come back.
  if (!reply.ok) endOpening();
}

/** Each time the battle is drawn: an opening ends with its room's briefing. */
export function syncOpening() {
  if (state?.phase !== "briefing" || !state.story) endOpening();
}
