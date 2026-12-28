/**
 * The fishing guide itself: four cards, each a picture of the game with its
 * buttons and gauge live over it and a line or two beside it, gone through
 * with Back and Next. It is one view in two places, the popup of a player's
 * first time (guide-popup.ts) and a tab of the Fish book
 * (plaza-fish-book.ts). Styled in themes/poster/fishing-guide.css.
 */
import { t } from "../../i18n";
import { button } from "../../ui/components";
import { ROD_ICON, todayCount } from "../fish-hud-parts";
import { guideCards, type GuideCard, type GuideCardId } from "./cards";
import { coloredWords } from "./colored-words";
import { createGaugeDemo } from "./gauge-demo";
import { CARD_ICONS, countsForIcons } from "./guide-icons";
import { guidePicture } from "./guide-pictures";

/** The round button of the fishing screen, as it looks at this moment. */
const actButton = (kind: "cast" | "bite" | "fight", label: string) =>
  `<span class="pz-fish-act" data-kind="${kind}">${ROD_ICON}<b>${label}</b></span>`;

/** What lies live over each card's picture. It only shows what the words
 * say, so a screen reader skips it. */
const OVER: Record<GuideCardId, () => string> = {
  cast: () => actButton("cast", t("plaza.fish.btn.cast")),
  bite: () => actButton("bite", t("plaza.fish.btn.bite")),
  fight: () =>
    `<canvas></canvas><i class="tight">${t("plaza.fish.guide.fight.tight")}</i><i class="green">${t("plaza.fish.guide.fight.green")}</i><i class="loose">${t("plaza.fish.guide.fight.loose")}</i>${actButton("fight", t("plaza.fish.btn.hold"))}`,
  day: () =>
    `<div class="pz-guide-day"><span class="pz-round pz-fish-today">${todayCount(1)}</span></div>`,
};

const cardHtml = (c: GuideCard) =>
  `<article class="pz-guide-card" data-guide-card="${c.id}"><div class="pz-guide-pic"><img src="${guidePicture(c.picture)}" alt="" draggable="false"><div class="pz-guide-over" aria-hidden="true">${OVER[c.id]()}</div></div><div class="pz-guide-words"><h3><span class="ic" aria-hidden="true">${CARD_ICONS[c.id]()}</span><span>${coloredWords(c.title)}</span></h3><p>${coloredWords(c.text)}</p>${c.id === "day" ? `<div class="pz-guide-for" aria-hidden="true">${countsForIcons()}</div>` : ""}</div></article>`;

export interface GuideViewOptions {
  /** On the last card, a gold button in Next's place; none in the book. */
  start?: { label: string; press(): void };
}
export interface GuideView {
  /** On screen, from its first card. */
  open(): void;
  /** Off screen: nothing in it moves. */
  close(): void;
  /** The next card (1) or the one before (-1); at an end, nothing. */
  turn(by: 1 | -1): void;
  /** What the player most likely wants now: Next, or start at the end. */
  forward(): void;
}

export function createGuideView(
  root: HTMLElement,
  options: GuideViewOptions = {},
): GuideView {
  const cards = guideCards(),
    last = cards.length - 1;
  root.innerHTML = `<div class="pz-guide-cards">${cards.map(cardHtml).join("")}</div><div class="pz-guide-foot">${button(t("plaza.fish.guide.back"), { attrs: { "data-guide": "back" } })}<span class="pz-guide-step" aria-live="polite"></span>${button(t("plaza.fish.guide.next"), { attrs: { "data-guide": "next" } })}${options.start ? button(options.start.label, { kind: "primary", attrs: { "data-guide": "start" } }) : ""}</div>`;
  const part = <T extends Element = HTMLElement>(sel: string): T => {
    const el = root.querySelector<T>(sel);
    if (!el) throw new Error(`the fishing guide has no ${sel} in its markup`);
    return el;
  };
  const back = part('[data-guide="back"]'),
    next = part('[data-guide="next"]'),
    start = options.start && part('[data-guide="start"]'),
    step = part(".pz-guide-step"),
    demo = createGaugeDemo(
      part<HTMLCanvasElement>(".pz-guide-over canvas"),
      part('[data-guide-card="fight"] .pz-fish-act'),
    );
  let at = 0;

  function show(index: number) {
    const focused = root.contains(document.activeElement);
    at = index;
    root.querySelectorAll<HTMLElement>(".pz-guide-card").forEach((el, i) => {
      el.classList.toggle("on", i === at);
      el.inert = i !== at;
    });
    root.dataset.card = cards[at].id;
    step.innerHTML = `<b>${at + 1}</b>/${cards.length}`;
    step.setAttribute(
      "aria-label",
      t("plaza.fish.guide.step", { n: at + 1, max: cards.length }),
    );
    // They keep their room, so nothing in the row moves from card to card.
    back.classList.toggle("off", at === 0);
    next.classList.toggle("off", at === last);
    start?.classList.toggle("off", at !== last);
    if (cards[at].id === "fight") demo.start();
    else demo.stop();
    // The button just pressed may be gone: the way on has the focus.
    if (focused && document.activeElement?.classList.contains("off"))
      (at === last ? (start ?? back) : next).focus();
  }
  const turn = (by: 1 | -1) => {
    const to = at + by;
    if (to >= 0 && to <= last) show(to);
  };
  const forward = () => (at < last ? turn(1) : options.start?.press());
  root.addEventListener("click", (e) => {
    const what = (e.target as Element)
      .closest("[data-guide]")
      ?.getAttribute("data-guide");
    if (what === "back") turn(-1);
    else if (what === "next") turn(1);
    else if (what === "start") options.start?.press();
  });
  return {
    open: () => show(0),
    close: () => demo.stop(),
    turn,
    forward,
  };
}
