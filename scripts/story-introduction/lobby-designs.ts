/**
 * The story's place in the Lobby, two designs in the real Lobby:
 * A, a comic cutting on the stage's free side; B, the PLAY block's second
 * half. Each reads the same moments (story-moments.ts).
 */
import { menuIcon } from "../../apps/client/src/menu-icons";
import { esc, tag } from "../../apps/client/src/ui/components";
import { sceneMarkup } from "./scene";
import { momentView, type Moment, type MomentView } from "./story-moments";
import { say } from "./words";

export type Design = "A" | "B";

const newMark = (v: MomentView) =>
  v.isNew
    ? tag(say("fighters.new"), "new").replace("is-new", "is-new item-new")
    : "";
const stars = ({ stars: s }: MomentView) =>
  s
    ? `<span class="si-stars">${menuIcon("star")}<b>${s.won}/${s.of}</b></span>`
    : "";
const kicker = () =>
  `<span class="si-kicker">${esc(say("storymap.kicker"))}</span>`;
const go = `<span class="si-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4.2 19 12 7 19.8Z"/></svg></span>`;

function cardMarkup(v: MomentView) {
  return `<button type="button" class="si-card is-${v.moment}${v.quiet ? " is-quiet" : ""}" data-story-intro>${newMark(v)}<span class="si-picture">${sceneMarkup(v.chapter)}${kicker()}${stars(v)}</span><span class="si-words"><b class="si-title">${esc(v.title)}</b><b class="si-title is-small">${esc(v.small)}</b><small class="si-line">${esc(v.line)}</small><span class="si-foot">${stars(v)}${go}</span></span></button>`;
}
function halfMarkup(v: MomentView) {
  return `<button type="button" class="si-half is-${v.moment}${v.quiet ? " is-quiet" : ""}" data-story-intro>${newMark(v)}<span class="si-picture"><span class="si-upright">${sceneMarkup(v.chapter)}</span></span><span class="si-words">${kicker()}<b class="si-title">${esc(v.small)}</b>${stars(v)}</span></button>`;
}

/** Put a design in the Lobby at this moment of the story. */
export function showDesign(design: Design | null, moment: Moment) {
  document.querySelectorAll("[data-story-intro]").forEach((n) => n.remove());
  const layer = document.querySelector<HTMLElement>(".lobby-layer")!;
  layer.classList.remove("si-a", "si-b", "si-is-quiet");
  if (!design) return;
  const v = momentView(moment);
  layer.classList.add(design === "A" ? "si-a" : "si-b");
  layer.classList.toggle("si-is-quiet", v.quiet);
  if (design === "A")
    layer
      .querySelector(".lobby-cards")!
      .insertAdjacentHTML("beforeend", cardMarkup(v));
  else
    layer
      .querySelector(".lobby-play")!
      .insertAdjacentHTML("afterbegin", halfMarkup(v));
}
