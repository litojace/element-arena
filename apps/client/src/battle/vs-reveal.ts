import { type Snapshot } from "../../../../packages/shared/src/index";
import { reducedMotion, state } from "../app/app-state";
import { renderBattle } from "./battle-hud";

/*
 * The briefing's Reveal cards turning over (docs/code-health-plan.md,
 * step D4): when the reveal started, each card's flip, and drawing the
 * Reveal again once the last has turned. Moved out of main.ts as it was.
 */

/**
 * The briefing's reveal: when it started, for the match on show. Each
 * card's flip has a fixed delay (its turn in the row), and the overlay's
 * markup stays the same while the cards turn. When it is set again anyway
 * (someone is ready), syncRevealFlip sets the new cards' animations to the
 * reveal's own clock, so a card drawn again goes on from exactly where it
 * was. (Delays used to move in 200 ms steps, redrawing the cards five
 * times a second and setting each back by up to 200 ms: a face half turned
 * vanished and came back, a blink, 1 Dec 2026.) Once all have turned, no
 * flip. While the arena loads, or the fighters' pictures decode, the cards
 * wait face down ("wait"): the reveal starts when every face is ready to
 * paint and the phone is free to animate.
 */
let vsRevealKey = "";
let vsRevealAt = 0;
const VS_FLIP_FIRST = 450,
  VS_FLIP_STEP = 380,
  VS_FLIP_MS = 700;
export function vsReveal(
  s: Snapshot,
  loading: boolean,
): ((i: number) => number | "wait") | undefined {
  if (s.raid || s.practice || reducedMotion) return undefined;
  const key = `${s.code}:${s.players.map((p) => `${p.id}=${p.character}`).join(",")}`;
  if (key !== vsRevealKey && loading) return () => "wait";
  if (key !== vsRevealKey) {
    vsRevealKey = key;
    vsRevealAt = performance.now();
  }
  const elapsed = performance.now() - vsRevealAt;
  // A frame's grace past the last card's end, so it lands before the cards
  // are drawn without their flips.
  const last =
    VS_FLIP_FIRST + (s.players.length - 1) * VS_FLIP_STEP + VS_FLIP_MS + 100;
  if (elapsed > last) return undefined;
  return (i: number) => VS_FLIP_FIRST + i * VS_FLIP_STEP;
}
/** New Reveal cards take up their flips at the reveal's own time. */
export function syncRevealFlip(root: HTMLElement) {
  if (!root.querySelector(".vs-flip:not(.is-waiting)")) return;
  const now = performance.now() - vsRevealAt;
  for (const a of root.getAnimations({ subtree: true }))
    if (
      a instanceof CSSAnimation &&
      (a.animationName === "vs-front-in" || a.animationName === "vs-back-out")
    )
      a.currentTime = now;
}
/** Reveal pictures still decoding, each redrawing the Reveal once ready. */
export const revealArtWaiting = new Set<string>();
/**
 * Draw the Reveal again just after its last card has turned over, so
 * "I'm ready" lights up then even if no snapshot arrives at that moment.
 */
let vsRevealTimer: ReturnType<typeof setTimeout> | undefined;
export function scheduleRevealEnd(players: number) {
  if (vsRevealTimer !== undefined) return;
  const last = VS_FLIP_FIRST + (players - 1) * VS_FLIP_STEP + VS_FLIP_MS;
  const wait = Math.max(0, vsRevealAt + last + 220 - performance.now());
  vsRevealTimer = setTimeout(() => {
    vsRevealTimer = undefined;
    if (state?.phase === "briefing" && !state.raid) renderBattle();
  }, wait);
}
