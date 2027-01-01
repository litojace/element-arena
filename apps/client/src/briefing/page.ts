/** A briefing as markup; its pictures are scene.ts's. */
import { t } from "../i18n";
import { button, esc, iconButton, price, shardPrice } from "../ui/components";
import type { BriefingWords } from "./words";

const star = (won: boolean) =>
  `<i class="wm-star${won ? " is-lit" : ""}" aria-hidden="true"></i>`;
/** Each wave as so many violet marks, one an Echo. */
const waves = (sizes: number[]) =>
  sizes.length
    ? `<ol class="bf-waves">${sizes.map((n, i) => `<li><b aria-label="${esc(t("spire.plan.wave", { n: i + 1 }))}">${i + 1}</b><span role="img" aria-label="${esc(t(n === 1 ? "story.hud.echoes.one" : "story.hud.echoes.other", { n }))}">${'<i class="bf-echo" aria-hidden="true"></i>'.repeat(n)}</span></li>`).join("")}</ol>`
    : "";
const stars = (list: BriefingWords["stars"]) =>
  list.length
    ? `<ul class="bf-stars">${list.map((g) => `<li>${star(g.won)}<span>${esc(g.line)}</span></li>`).join("")}</ul>`
    : "";
const reward = (r: BriefingWords["reward"]) =>
  r
    ? `<p class="bf-reward"><span>${esc(t("storymap.reward"))}</span>${r.coins ? price(r.coins) : ""}${r.shards ? shardPrice(r.shards) : ""}</p>`
    : "";

const tell = (w: BriefingWords) =>
  w.why ? `<p class="bf-why">${esc(w.why)}</p>` : "";

/** What today's cards say in full: how to fight it, and what a loss costs. */
export interface BriefingDetail {
  /** The steps and rules, a tap away; none where the page says it all. */
  guide: string;
  /** What to know before saying ready: who fights, a clock, no revives. */
  note: string;
  /** The room's ready button. */
  ready: string;
}
const guideSheet = (guide: string) =>
  `<section class="bf-guide" id="briefing-guide" aria-label="${esc(t("spire.how.title"))}" hidden><header class="bf-guide-head"><h2 class="bf-title">${esc(t("spire.how.title"))}</h2>${iconButton("cancel", t("lobby.ui.back"), { id: "briefing-guide-close", class: "ui-close" })}</header>${guide}</section>`;

const guideOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("#briefing-guide");
/** Whether the player has the guide open. */
export const guideOpen = (root: HTMLElement) => guideOf(root)?.hidden === false;
/** Opens the guide over the page, or closes it back to the page. */
export function showGuide(root: HTMLElement, on: boolean) {
  const guide = guideOf(root);
  const more = root.querySelector<HTMLElement>("#briefing-more");
  if (!guide || !more) return;
  guide.hidden = !on;
  more.setAttribute("aria-expanded", String(on));
  const next = on
    ? guide.querySelector<HTMLElement>("#briefing-guide-close")
    : more;
  next?.focus({ preventScroll: true });
}
export function bindGuide(root: HTMLElement) {
  const guide = guideOf(root);
  const more = root.querySelector<HTMLElement>("#briefing-more");
  const close = root.querySelector<HTMLElement>("#briefing-guide-close");
  if (!guide || !more || !close) return;
  more.onclick = () => showGuide(root, true);
  close.onclick = () => showGuide(root, false);
  guide.onkeydown = (e) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    showGuide(root, false);
  };
}

export function briefingPage(
  w: BriefingWords,
  { guide, note, ready }: BriefingDetail,
) {
  const more = guide
    ? button(t("spire.how.title"), {
        attrs: {
          id: "briefing-more",
          "aria-expanded": "false",
          "aria-controls": "briefing-guide",
        },
      })
    : "";
  const head = `<header class="bf-head${w.told ? " is-told" : ""}"><span class="bf-kicker">${esc(w.kicker)}</span><h2 class="bf-title">${esc(w.title)}</h2>${tell(w)}</header>`;
  const body = `<div class="bf-goal"><p class="bf-aim${w.told ? " is-told" : ""}">${esc(w.aim)}</p>${waves(w.waves)}${w.notes.map((n) => `<p class="bf-note">${esc(n)}</p>`).join("")}${stars(w.stars)}${reward(w.reward)}${note && `<div class="bf-meta">${note}</div>`}</div>`;
  const foot = `<footer class="bf-foot">${more}${ready}</footer>`;
  return `<div class="ui bf" role="dialog" aria-label="${esc(w.title)}"><div class="bf-scene"></div>${head}${body}${foot}${guide && guideSheet(guide)}</div>`;
}
