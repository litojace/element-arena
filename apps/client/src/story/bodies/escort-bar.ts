/**
 * The health of whoever you look after (docs/story/finale.md, "Fawnfare in
 * Shh"): a small bar under its feet, in the party list's colours
 * (screens/raid-party.css). In "Shh" it comes once the two of you are
 * together: nothing is at stake before that.
 */
import { RULES, type Snapshot } from "@arena/shared";
import { LOW_HEALTH } from "../../raid-party";
import { ramp } from "../fawnfare/step-line";
import type { BodyFrame } from "./body-drawing";

/** Its size and how far under the body's middle it is (world px). */
const BAR = { width: 50, height: 6, under: 42, rim: 2 };
const INK = 0x0d0d0f;
const FINE = 0x6fdc9a;
const LOW = 0xffa64d;
/** How long it takes to come up (s). */
const FADE_IN = 0.35;

/** How much of its health it has (0–1), and how much of the bar shows. */
export function escortBar(state: Snapshot, bodyId: string, time: number) {
  const { escort, shy } = state.story ?? {};
  const body = state.players.find((p) => p.id === bodyId);
  if (!body || escort?.id !== bodyId) return undefined;
  const since = shy ? (shy.togetherAt ?? Infinity) : -Infinity;
  const alpha = ramp((time - since) / FADE_IN);
  return {
    share: Math.max(0, Math.min(1, body.hp / escort.health)),
    alpha,
  };
}

export function drawEscortBar({ state, body, x, y, time, layerAt }: BodyFrame) {
  const bar = escortBar(state, body.id, time);
  if (!bar?.alpha) return;
  const { width, height, under, rim } = BAR;
  const left = x - width / 2,
    top = y + under;
  // Over everyone and every stone, as a name plate is.
  layerAt("escort-bar", RULES.height)
    .fillStyle(INK, 0.85 * bar.alpha)
    .fillRect(left - rim, top - rim, width + rim * 2, height + rim * 2)
    .fillStyle(bar.share <= LOW_HEALTH ? LOW : FINE, bar.alpha)
    .fillRect(left, top, width * bar.share, height);
}
