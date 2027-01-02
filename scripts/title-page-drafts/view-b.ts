import { esc } from "../../apps/client/src/ui/components";
import { titleName } from "../../apps/client/src/cosmetic-names";
import { groupsOf, type PageTitle } from "./titles-data";
import {
  actions,
  badgeBox,
  bar,
  heading,
  letters,
  signs,
  tryPage,
  newMark,
  pickedOf,
  rail,
  sentence,
  wornMark,
  type PageView,
} from "./parts";
import { UI } from "./words";

/** Direction B: a wall of badges, the chosen one in the foot, and a page of
 *  its own to try it on. */
const tile = (v: PageView) => (x: PageTitle) =>
  `<button type="button" class="tl-tile" data-owned="${x.owned}" aria-pressed="${x.name === v.picked}" style="--r:var(--r-${x.tier})">${badgeBox(x)}<b>${x.secret ? "???" : esc(titleName(x.name))}</b>${x.ownBadge ? `<span class="tl-own">${UI.ownBadge[v.lang]}</span>` : ""}${wornMark(x, v)}${newMark(x)}</button>`;

export function pageB(v: PageView) {
  const x = pickedOf(v);
  if (v.trying) return tryPage(v);
  const wall = groupsOf(v.titles, v.kind)
    .map(
      (g) =>
        `${heading(g, v)}<div class="tl-wall">${g.titles.map(tile(v)).join("")}</div>`,
    )
    .join("");
  return `<div class="tl-b">${rail(v)}<div class="tl-col"><div class="tl-list">${wall}</div><div class="tl-pick" data-owned="${x.owned}">${badgeBox(x)}<div class="tl-try-what"><div class="tl-big">${letters(x)}</div><p class="tl-pick-note">${signs(x, v)}<span>${sentence(x, v)}</span></p>${bar(x)}</div><button type="button" class="tl-off">${UI.tryOn[v.lang]}</button>${actions(x, v)}</div></div></div>`;
}
