/**
 * PLAY's mode screen with the story first and widest: the real screen,
 * its small Story tile taken out of the row and a card with the chapter's
 * picture put in front of the four PvP cards.
 */
import { menuIcon } from "../../apps/client/src/menu-icons";
import { esc } from "../../apps/client/src/ui/components";
import { sceneMarkup } from "./scene";
import { momentView, type Moment } from "./story-moments";
import { say } from "./words";

export function storyFirst(moment: Moment) {
  const layer = document.querySelector<HTMLElement>(".play-modes")!;
  const tile = layer.querySelector<HTMLElement>('.pm-tile[data-play="story"]');
  if (!tile) throw new Error("story-introduction: PLAY shows no Story tile");
  const row = tile.parentElement!;
  tile.remove();
  row.style.setProperty("--tiles", String(row.children.length - 1));
  const v = momentView(moment);
  const cards = layer.querySelector<HTMLElement>(".pm-cards")!;
  cards.classList.add("si-first");
  const started = moment !== "before";
  cards.insertAdjacentHTML(
    "afterbegin",
    `<button type="button" class="pm-card is-story" data-play="story" style="--pm:var(--mode-story)"><span class="pm-art">${sceneMarkup(v.chapter)}${v.stars ? `<span class="si-stars">${menuIcon("star")}<b>${v.stars.won}/${v.stars.of}</b></span>` : ""}</span><span class="pm-card-text">${v.isNew ? `<i class="pm-new">${esc(say("hub.modes.new"))}</i>` : ""}<b class="pm-name">${esc(say("storymap.title"))}</b><span class="pm-tags"><i>${esc(say("storymap.kicker"))}</i>${started ? `<i>${esc(v.small)}</i>` : ""}</span><small class="pm-line">${esc(v.line)}</small></span></button>`,
  );
}
