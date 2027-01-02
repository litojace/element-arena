import { menuIcon } from "../../apps/client/src/menu-icons";
import { rarityName } from "../../apps/client/src/ui/components";
import {
  actions,
  badgeBox,
  bar,
  heading,
  letters,
  lobbyPlate,
  newMark,
  pickedOf,
  PLACES,
  rail,
  rowNote,
  scene,
  sentence,
  signs,
  tryPage,
  wornMark,
  type PageView,
} from "./parts";
import { groupsOf, type PageTitle } from "./titles-data";
import { UI } from "./words";

/** Direction A: kinds, the list, and the chosen title worn beside it. */
const row = (v: PageView) => (x: PageTitle) =>
  `<button type="button" class="tl-row" data-owned="${x.owned}" aria-pressed="${x.name === v.picked}" style="--r:var(--r-${x.tier})">${badgeBox(x)}<span class="tl-what"><span class="tl-name">${letters(x)}</span>${rowNote(x, v)}</span>${wornMark(x, v)}${newMark(x)}</button>`;

/** The list as pieces with their heights, for list-window.ts. */
export const ROW = 48,
  HEAD = 26;
export const listPieces = (v: PageView) =>
  groupsOf(v.titles, v.kind).flatMap((g) => [
    ...(g.head ? [{ height: HEAD, html: () => heading(g, v) }] : []),
    ...g.titles.map((x) => ({ height: ROW, html: () => row(v)(x) })),
  ]);

/** A phone has room for the fight (a tap on it opens the try-on page) and a
 *  strip of the Lobby's corner; a bigger screen shows the Plaza too. */
export function stage(v: PageView) {
  const x = pickedOf(v);
  const places = v.roomy
    ? `<div class="tl-scenes">${PLACES.filter((p) => p !== "lobby")
        .map((p) => scene(x, p, v))
        .join("")}</div><div class="tl-big">${letters(x)}</div>`
    : `${scene(x, "fight", v, "button").replace("</button>", `<span class="tl-open">${menuIcon("fullscreen")}</span></button>`)}`;
  return `<aside class="tl-stage" data-owned="${x.owned}">${places}<div class="tl-about">${badgeBox(x)}<div><small class="tl-tier"${x.secret ? "" : ` style="--r:var(--r-${x.tier})"`}>${x.secret ? UI.hidden[v.lang] : rarityName(x.tier)}${signs(x, v)}</small><p>${sentence(x, v)}</p>${bar(x)}</div></div>${x.secret ? "" : `<div class="tl-strip"><small>${UI.lobby[v.lang]}</small>${lobbyPlate(x)}</div>`}${actions(x, v)}</aside>`;
}
export function pageA(v: PageView) {
  if (v.trying) return tryPage(v);
  const first = v.newcomer
    ? `<div class="tl-first"><h3>${UI.firstHead[v.lang]}</h3><p>${UI.firstNote[v.lang]}</p></div>`
    : "";
  return `<div class="tl-a">${rail(v)}<div class="tl-col">${first}<div class="tl-list" data-list></div></div>${stage(v)}</div>`;
}
