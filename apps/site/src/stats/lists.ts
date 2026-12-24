// The stats page's two lists (pages, sources) and the bar that splits the
// sources by kind.
import { count, fmt } from "./format";
import { icon, type IconName } from "./icons";
import type { Named, Share } from "./names";

const COLUMNS = { visitors: "Visitors", views: "Views" } as const;
type Measure = keyof typeof COLUMNS;

const make = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text = "",
): HTMLElementTagNameMap[K] => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
};
const iconBox = (name: IconName) => {
  const box = make("span", "st-icon");
  box.append(icon(name));
  return box;
};

/** One line a row, its bar as long as its share of the biggest `lead`. */
export function table(
  el: HTMLTableElement,
  rows: Named[],
  { heading, lead }: { heading: string; lead: Measure },
) {
  el.replaceChildren();
  el.dataset.lead = lead;
  const head = el.createTHead().insertRow();
  const measures = Object.keys(COLUMNS) as Measure[];
  for (const text of [heading, ...measures.map((m) => COLUMNS[m])]) {
    const th = make("th", text === heading ? "" : "num", text);
    th.scope = "col";
    if (text === COLUMNS[lead]) th.classList.add("is-lead");
    head.append(th);
  }
  const body = el.createTBody();
  if (!rows.length) {
    const td = body.insertRow().insertCell();
    td.colSpan = measures.length + 1;
    td.className = "stats-empty";
    td.textContent = "No visits yet.";
    return;
  }
  const most = Math.max(1, ...rows.map((r) => r[lead]));
  for (const r of rows) {
    const tr = body.insertRow();
    tr.dataset.kind = r.kind;
    const th = make("th");
    th.scope = "row";
    th.title = r.raw.join(", ");
    const line = make("div", "st-line");
    const track = make("span", "st-track");
    const fill = make("span", "st-fill");
    fill.style.width = `${(r[lead] / most) * 100}%`;
    if (r[lead]) track.append(fill);
    line.append(iconBox(r.icon), make("span", "st-name", r.label), track);
    th.append(line);
    tr.append(th);
    for (const m of measures) {
      const td = tr.insertCell();
      td.className = m === lead ? "num is-lead" : "num";
      td.textContent = fmt(r[m]);
    }
  }
}

/** The sources by kind: one bar, and a legend with each kind's share. */
export function split(el: HTMLElement, shares: Share[]) {
  el.replaceChildren();
  el.hidden = !shares.length;
  if (!shares.length) return;
  const bar = make("div", "st-split-bar");
  bar.setAttribute("aria-hidden", "true");
  const legend = make("ul", "st-legend");
  for (const s of shares) {
    const part = make("span", "st-part");
    part.dataset.kind = s.kind;
    part.style.flexGrow = String(s.visitors);
    part.title = `${s.label}: ${count(s.visitors, "visitor")}`;
    bar.append(part);
    const item = make("li");
    item.dataset.kind = s.kind;
    const percent = s.share < 0.01 ? "<1%" : `${Math.round(s.share * 100)}%`;
    item.append(
      iconBox(s.icon),
      make("span", "", s.label),
      make("b", "", percent),
    );
    legend.append(item);
  }
  el.append(bar, legend);
}
