/**
 * What Details opens: everybody's numbers, the slow rewards, the lines the
 * front has no room for, and the buttons few players press.
 */
import { t } from "../../i18n";
import { coinWords } from "../../ui/coin-words";
import { esc, panelHead } from "../../ui/components";
import type { Cell, EndTable, EndView, TableRow } from "../end/view";
import { num } from "../end/progress";
import { endButton } from "./button-markup";
import { slowProgress } from "./progress-markup";
import { goalsMarkup, keeperNoteMarkup } from "./story-markup";
import { MOMENTS_SHOWN, WHOLE, noteMarkup, type Moved } from "./words-markup";

const cell = (c: Cell) =>
  `<td${c.best ? ' class="is-best"' : ""}>${num(c.value)}${c.share === undefined ? "" : `<small>${c.share}%</small>`}</td>`;
const row = (r: TableRow) =>
  `<tr class="${[r.you ? "is-you" : "", r.startsSide ? "is-side" : ""].join(" ").trim()}"><th scope="row"><b>${esc(r.name)}</b>${r.you ? ` <i>${esc(t("hub.seat.you"))}</i>` : ""}<small><b style="color:${esc(r.color)}">${esc(r.sub)}</b>${r.tags.map((tag) => ` · ${esc(tag)}`).join("")}</small></th>${r.cells.map(cell).join("")}</tr>`;
const table = (d: EndTable) =>
  `<table class="rx-table"><thead><tr><td></td>${d.head.map((h) => `<th scope="col" title="${esc(h.title)}">${esc(h.label)}</th>`).join("")}</tr></thead><tbody>${d.rows.map(row).join("")}</tbody></table>${d.note ? `<p class="rx-small">${esc(d.note)}</p>` : ""}`;

/** Moments the front had no room for, and all a first one brought. */
const moreMoments = (v: EndView) =>
  v.moments
    .slice(MOMENTS_SHOWN)
    .map((m) => [m.title, m.note].filter(Boolean).join(" · "));

/** Whether there is anything to read there. */
export const hasDetails = (v: EndView, moved: Moved = WHOLE) =>
  moved.note ||
  moved.goals ||
  moved.keeperNote ||
  !!v.details.table ||
  [moreMoments(v), v.details.facts, v.details.progress].some((l) => l.length) ||
  [v.details.lines, v.details.buttons].some((l) => l.length);

/** With what the front had no room for. */
export function detailsMarkup(v: EndView, moved: Moved = WHOLE) {
  const d = v.details,
    title = t("results.end.details"),
    facts = d.facts
      .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)
      .join(""),
    lines = [...moreMoments(v), ...d.lines]
      .map((l) => `<p>${coinWords(l)}</p>`)
      .join("");
  return `<section class="ui-panel ui-sheet rx-sheet" role="dialog" aria-label="${esc(title)}">${panelHead(title, "", "", true, t("results.end.close"))}<div class="rx-sheet-body panel-scroll" tabindex="0" role="region" aria-label="${esc(title)}">${moved.goals && v.story ? goalsMarkup(v.story) : ""}${moved.keeperNote && v.story ? keeperNoteMarkup(v.story) : ""}${moved.note ? noteMarkup(v.note) : ""}${d.table ? table(d.table) : ""}${facts ? `<dl class="rx-facts">${facts}</dl>` : ""}${d.progress.length ? `<ul class="rx-slows">${d.progress.map(slowProgress).join("")}</ul>` : ""}${lines ? `<div class="rx-lines">${lines}</div>` : ""}</div>${d.buttons.length ? `<footer class="rx-sheet-foot">${d.buttons.map((b) => endButton(b)).join("")}</footer>` : ""}</section>`;
}
