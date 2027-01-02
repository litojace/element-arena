/**
 * The premiere's last picture: the seven lights gone dull, the story's name
 * and its buttons. Told for the first time, gold starts chapter 1; the other
 * goes back to the Lobby and takes nothing away, so it isn't red. Watched
 * again from the story's map, there is only the way back to it.
 */
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import {
  KEEPER_LIGHTS,
  lightBox,
  lightPicture,
} from "../comic/scenery/hum-lights";
import { pictureUrl } from "../comic/scenery/pictures";
import { chapterTitle } from "../world/region-words";

export type PremiereChoice = "start" | "back";
/** Told for the first time, on the Lobby, or watched again from the map. */
export type PremiereTelling = "first" | "again";

/** The pictures the title shows, to have ready before it does. */
export const TITLE_PICTURES = [
  "hum-sky",
  ...Array.from({ length: KEEPER_LIGHTS }, (_, i) => lightPicture(i, false)),
];

/** The lights hung as the comic hangs them, so the thread runs from one to
 *  the next: each box as a share of the whole string's width. */
function lights() {
  const first = lightBox(0),
    last = lightBox(KEEPER_LIGHTS - 1);
  const wide = last.x + last.w - first.x;
  const share = (n: number) => `${((n / wide) * 100).toFixed(3)}%`;
  /** The lights' pictures are taller than the string: this much is sky. */
  const SKY_OVER = 60;
  return Array.from({ length: KEEPER_LIGHTS }, (_, i) => {
    const { x, y, w } = lightBox(i);
    return `<img src="${pictureUrl(lightPicture(i, false))}" alt="" style="left:${share(x - first.x)};width:${share(w)};margin-top:${share(y - first.y - SKY_OVER)}">`;
  }).join("");
}

const button = (choice: PremiereChoice, className: string, label: string) =>
  `<button type="button" class="ui-btn ${className}" data-premiere="${choice}"><span>${esc(label)}</span></button>`;

/** What is said under the name, and what to press. */
const ENDINGS: Record<PremiereTelling, () => string> = {
  first: () =>
    `<p>${esc(t("storyintro.first", { title: chapterTitle(1) }))}</p><div class="sp-acts">${button("back", "sp-later", t("storyintro.lobby"))}${button("start", "is-primary", t("storyintro.start"))}</div>`,
  again: () =>
    `<div class="sp-acts">${button("back", "is-primary", t("storymap.toMap"))}</div>`,
};
const KICKERS = {
  first: "storyintro.kicker",
  again: "storymap.kicker",
} as const;

export const titleMarkup = (telling: PremiereTelling) =>
  `<img class="sp-sky" src="${pictureUrl("hum-sky")}" alt=""><div class="sp-words"><span class="sp-lights" aria-hidden="true">${lights()}</span><span class="sp-kicker">${esc(t(KICKERS[telling]))}</span><h2 id="sp-title">${esc(t("storymap.title"))}</h2>${ENDINGS[telling]()}</div>`;
