/** Keeps one briefing's pictures while its page is up. */
import type { Fighter, Snapshot } from "@arena/shared";
import { briefingCast } from "./cast";
import { bindGuide, briefingPage, type BriefingDetail } from "./page";
import type { BriefingDesign } from "./panels";
import { BriefingScene } from "./scene";
import { briefingWords } from "./words";

/** Which design is being looked at; none: today's page. */
export const briefingDesign = () =>
  (globalThis.localStorage?.getItem("ea-briefing") ??
    null) as BriefingDesign | null;

let shown: { key: string; scene: BriefingScene } | undefined;

export function briefingMarkup(
  s: Snapshot,
  me: Fighter,
  design: BriefingDesign,
  detail: BriefingDetail,
) {
  return briefingPage(briefingWords(s, me), design, detail);
}
/** Puts the pictures in the page, made once for this cast and screen. */
export function showBriefingScene(
  root: HTMLElement,
  s: Snapshot,
  me: Fighter,
  design: BriefingDesign,
) {
  const slot = root.querySelector<HTMLElement>(".bf-scene");
  if (!slot) return;
  bindGuide(root);
  const cast = briefingCast(s, me);
  const key = JSON.stringify([s.code, design, cast, innerWidth, innerHeight]);
  if (shown?.key !== key) {
    shown?.scene.close();
    shown = { key, scene: new BriefingScene(s, cast, design) };
    slot.replaceChildren(shown.scene.element);
    void shown.scene.draw();
  } else if (shown.scene.element.parentElement !== slot)
    slot.replaceChildren(shown.scene.element);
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
