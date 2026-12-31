/** A briefing as markup, in either design; its pictures are scene.ts's. */
import { readyButton } from "../briefing-ready";
import { t } from "../i18n";
import { button, esc, price, shardPrice } from "../ui/components";
import type { BriefingWords } from "./words";
import type { BriefingDesign } from "./panels";

const star = (won: boolean) =>
  `<i class="wm-star${won ? " is-lit" : ""}" aria-hidden="true"></i>`;
/** Each wave as so many violet marks, one an Echo. */
const waves = (sizes: number[]) =>
  sizes.length
    ? `<ol class="bf-waves">${sizes.map((n, i) => `<li><b aria-label="${esc(t("spire.plan.wave", { n: i + 1 }))}">${i + 1}</b><span role="img" aria-label="${n} Echo">${'<i class="bf-echo" aria-hidden="true"></i>'.repeat(n)}</span></li>`).join("")}</ol>`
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

export function briefingPage(w: BriefingWords, design: BriefingDesign) {
  const ready = readyButton(t("spire.brief.ready"), t("spire.brief.ready"));
  const more = w.more ? button(w.more, { attrs: { id: "briefing-more" } }) : "";
  const head = `<header class="bf-head"><span class="bf-kicker">${esc(w.kicker)}</span><h2 class="bf-title">${esc(w.title)}</h2>${design === "a" ? tell(w) : ""}</header>`;
  const body = `<div class="bf-goal"><p class="bf-aim${w.told ? " is-told" : ""}">${esc(w.aim)}</p>${waves(w.waves)}${stars(w.stars)}${reward(w.reward)}</div>`;
  const foot = `<footer class="bf-foot">${more}${ready}</footer>`;
  return `<div class="ui bf is-${design}" role="dialog" aria-label="${esc(w.title)}"><div class="bf-scene"></div>${design === "a" ? `${head}${body}${foot}` : `${head}<div class="bf-words">${tell(w)}${body}</div>${foot}`}</div>`;
}
