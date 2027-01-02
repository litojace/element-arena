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
/** Dress each title, then make the longest ones fit their box. */
function dress(root: ParentNode) {
  root
    .querySelectorAll<HTMLElement>(".title-tag:not([data-dressed])")
    .forEach((tag) => {
      if (!dressTitle(tag, 1)) return;
      const box = tag.closest<HTMLElement>(".tl-name, .tl-big, .tl-scene");
      if (!box) return;
      // The ornaments don't shrink in step with the letters: twice is exact.
      let fit = 1;
      for (let i = 0; i < 3; i++) {
        const room = box.clientWidth - 4,
          wide = tag.offsetWidth;
        if (wide <= room) break;
        fit = Math.max(0.6, (fit * room) / wide);
        tag.style.setProperty("--fit", fit.toFixed(3));
      }
    });
}
export function mount(
  direction: "A" | "B",
  asked: Omit<PageView, "titles"> & { scroll?: number },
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
  if (direction === "A" && list) windowList(list, listPieces(v), GAP, dress);
  dress(body);
  body
    .querySelector('.tl-rail [aria-pressed="true"]')
    ?.scrollIntoView({ block: "nearest" });
  if (list && asked.scroll) list.scrollTop = asked.scroll;
}
