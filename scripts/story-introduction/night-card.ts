/** The Lobby's night card with the chapter's champion peeking over its edge
 *  ("C + tướng"), for the owner to compare: the page side. */
import { fighterArt, svgPicture } from "../../apps/client/src/fighter-art";
import { myStoryNow } from "../../apps/client/src/story/intro/my-moment";
import "./night-card.css";

export async function withChampion(on: boolean) {
  const card = document.querySelector<HTMLElement>(".story-card")!;
  card.classList.toggle("has-champion", on);
  card.querySelector(".nc-lead")?.remove();
  if (!on) return;
  const { leads } = myStoryNow()!.chapter,
    id = leads[1] ?? leads[0];
  const lead = document.createElement("span");
  lead.className = "nc-lead";
  lead.innerHTML = svgPicture(`story-window ${id}`, () => fighterArt(id), id);
  card.querySelector(".story-lamps")!.before(lead);
  await lead.querySelector("img")?.decode();
}

/** Hold the breathing lamp `ms` in. */
export function lampAt(ms: number) {
  for (const a of document.getAnimations()) {
    const on = (a.effect as KeyframeEffect).target;
    if (!on?.closest(".story-lamps")) continue;
    a.pause();
    a.currentTime = ms;
  }
}
