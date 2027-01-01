/** Keeps one briefing's pictures while its page is up. */
import type { Fighter, Snapshot } from "@arena/shared";
import { briefingCast } from "./cast";
import { bindGuide, briefingPage, type BriefingDetail } from "./page";
import { BriefingScene } from "./scene";
import { briefingWords } from "./words";

let shown: { key: string; scene: BriefingScene } | undefined;

export function briefingMarkup(
  s: Snapshot,
  me: Fighter,
  detail: BriefingDetail,
) {
  return briefingPage(briefingWords(s, me), detail);
}
/**
 * Puts the pictures in the page, made once for this cast and screen; the cast
 * breathes once the arena isn't `loading`.
 */
export function showBriefingScene(
  root: HTMLElement,
  s: Snapshot,
  me: Fighter,
  loading: boolean,
) {
  const slot = root.querySelector<HTMLElement>(".bf-scene");
  if (!slot) return;
  bindGuide(root);
  const cast = briefingCast(s, me);
  const key = JSON.stringify([s.code, cast, innerWidth, innerHeight]);
  if (shown?.key !== key) {
    shown?.scene.close();
    shown = { key, scene: new BriefingScene(s, cast) };
    slot.replaceChildren(shown.scene.element);
    void shown.scene.draw();
  } else if (shown.scene.element.parentElement !== slot)
    slot.replaceChildren(shown.scene.element);
  if (!loading) shown.scene.wake();
}
/** Whether its pictures are done (or none are up): the ready button waits. */
export const briefingDrawn = () => !shown || shown.scene.settled;

/** How long the page takes to fade off (briefing.css, .bf-leaving). */
const LEAVE_MS = 240;
/** The briefing is over: its page fades off what the overlay shows next. */
export function closeBriefingScene() {
  if (!shown) return;
  const { scene } = shown;
  shown = undefined;
  const page = scene.element.closest(".bf");
  if (!page) return scene.close();
  const leaving = document.createElement("div");
  leaving.className = "bf-leaving";
  leaving.setAttribute("aria-hidden", "true");
  leaving.inert = true;
  leaving.append(page);
  document.body.append(leaving);
  setTimeout(() => {
    scene.close();
    leaving.remove();
  }, LEAVE_MS);
}
