import { dressTitle } from "../achievement-drafts/titles";
import "../achievement-drafts/titles.css";
import "./draft.css";
import { windowList } from "./list-window";
import { pageTitles } from "./titles-data";
import { listPieces, pageA } from "./view-a";
import { pageB } from "./view-b";
import type { PageView } from "./parts";

/** Puts a draft into the real Profile panel. */
const GAP = 4;
/** A title's scale in a box this wide, once measured: a row that scrolls back
 *  into sight is not measured again. */
const fitted = new Map<string, number>();
/** Dress each title, then make the longest ones fit their box. Every title is
 *  written before any is read, so a batch costs one layout, not one a row. */
function dress(roots: readonly ParentNode[]) {
  const todo: {
    title: HTMLElement;
    box: HTMLElement;
    row: string;
    fit: number;
  }[] = [];
  for (const root of roots)
    for (const tag of root.querySelectorAll<HTMLElement>(
      ".title-tag:not([data-dressed])",
    )) {
      const words = tag.textContent;
      // False for a Founder title, which keeps its own look and is fitted too.
      dressTitle(tag, 1);
      // Letters and icons scale together.
      const title = tag.closest<HTMLElement>(".tl-title");
      const box = tag.closest<HTMLElement>(".tl-name, .tl-big, .tl-scene");
      if (!box || !title) continue;
      // Only rows come back; a place's own size differs from page to page.
      const row = box.matches(".tl-name") ? `${innerWidth} ${words}` : "";
      const known = fitted.get(row);
      if (known) title.style.setProperty("--fit", String(known));
      else todo.push({ title, box, row, fit: 1 });
    }
  // Letter sizes round off, so a few rounds.
  for (let round = 0; round < 4 && todo.length; round++) {
    const sizes = todo.map(({ title, box }) => ({
      room:
        box.getBoundingClientRect().width - (box.matches(".tl-scene") ? 14 : 2),
      wide: title.getBoundingClientRect().width,
    }));
    for (let i = todo.length - 1; i >= 0; i--) {
      const one = todo[i],
        { room, wide } = sizes[i];
      if (wide > room) {
        one.fit = Math.max(0.5, (one.fit * room) / wide);
        one.title.style.setProperty("--fit", one.fit.toFixed(3));
      } else {
        if (one.row) fitted.set(one.row, one.fit);
        todo.splice(i, 1);
      }
    }
  }
}
export function mount(
  direction: "A" | "B",
  asked: Omit<PageView, "titles"> & {
    scroll?: number;
    /** For list-cost.spec.ts: this many rows, and all of them drawn. */
    rows?: number;
    drawAll?: boolean;
  },
) {
  const v: PageView = {
    ...asked,
    titles: pageTitles(asked.lang, asked.newcomer),
  };
  const body = document.querySelector<HTMLElement>(
    ".profile-panel > .ui-panel-body",
  )!;
  body.classList.add("is-wide");
  body.innerHTML = `<div class="pf-main" data-profile-main role="tabpanel" data-tab="titles">${direction === "A" ? pageA(v) : pageB(v)}</div>`;
  const list = body.querySelector<HTMLElement>(".tl-list");
  if (direction === "A" && list) {
    let pieces = listPieces(v);
    while (asked.rows && pieces.length < asked.rows)
      pieces = pieces.concat(pieces).slice(0, asked.rows);
    windowList(list, pieces, GAP, dress, asked.drawAll);
  }
  dress([body]);
  body
    .querySelector('.tl-rail [aria-pressed="true"]')
    ?.scrollIntoView({ block: "nearest" });
  if (list && asked.scroll) list.scrollTop = asked.scroll;
}
