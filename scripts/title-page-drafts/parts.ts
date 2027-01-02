import { creatureSvg } from "../../apps/client/src/creature-design";
import { menuIcon } from "../../apps/client/src/menu-icons";
import { newTag } from "../../apps/client/src/new-marks/marks";
import { titleTag } from "../../apps/client/src/title-tag";
import { button, esc, rarityName } from "../../apps/client/src/ui/components";
import { sectionSign } from "../achievement-drafts/medals";
import { titleBadge } from "./badge";
import { tally, type Group, type PageTitle } from "./titles-data";
import { KINDS, UI, type DraftLang, type Kind } from "./words";

/** What both directions are made of: markup only. */
export interface PageView {
  lang: DraftLang;
  kind: Kind;
  /** The title chosen, by its English name. */
  picked: string;
  /** The try-on page is open: every place it shows, large. */
  trying?: boolean;
  /** A new player with no title. */
  newcomer?: boolean;
  /** Room for every place at once (not a phone). */
  roomy?: boolean;
  titles: readonly PageTitle[];
}

/** A tier's color for a Common title, whose own comes from the server. */
const COMMON = "#a7b3c6";
/** The title's letters in its tier's look (achievement-drafts/titles.ts
 *  dresses the tag once it is on the page: mount.ts). */
const letters = (x: PageTitle, scene: boolean) =>
  x.secret
    ? `<span class="tl-secret">???</span>`
    : titleTag(x.name, x.tier === "common" ? COMMON : undefined, {
        still: true,
        scene,
      });
/** A title as it is worn everywhere: its letters between its two icons. */
export const wornTitle = (x: PageTitle, scene = false) =>
  `<span class="tl-title">${badgeBox(x)}${letters(x, scene)}${badgeBox(x)}</span>`;
/** The icon alone: a small cell, or a closer look at it. */
export const badgeBox = (x: PageTitle) =>
  `<span class="tl-badge" aria-hidden="true">${titleBadge(x)}</span>`;
export const bar = (x: PageTitle) =>
  x.owned || x.secret || x.limited
    ? ""
    : `<span class="tl-progress" style="--r:var(--r-${x.tier})"><span class="tl-bar"><i style="width:${((100 * x.have) / x.need).toFixed(1)}%"></i></span><b class="ui-num">${num(x.have)}/${num(x.need)}</b></span>`;
const num = (n: number) => n.toLocaleString("en-US");
/** What a title says of itself beside its name: a badge of its own, or that
 *  it can't be won any more. */
export const signs = (x: PageTitle, v: PageView) =>
  `${x.ownBadge ? `<span class="tl-own">${menuIcon("star")}<span>${UI.ownBadge[v.lang]}</span></span>` : ""}${x.limited ? `<span class="tl-limited">${UI.limited[v.lang]}</span>` : ""}`;
/** A row's second line: its signs and how far it is; the bar is the row's
 *  own lower edge. */
export const rowNote = (x: PageTitle, v: PageView) => {
  const count =
    x.owned || x.secret || x.limited
      ? ""
      : `<b class="ui-num">${num(x.have)}/${num(x.need)}</b><i class="tl-edge" style="width:${((100 * x.have) / x.need).toFixed(1)}%"></i>`;
  const all = signs(x, v) + count;
  return all ? `<span class="tl-note">${all}</span>` : "";
};
export const newMark = (x: PageTitle) => (x.fresh ? newTag() : "");
export const wornMark = (x: PageTitle, v: PageView) =>
  x.worn
    ? `<span class="tl-worn">${menuIcon("check")}<span class="sr-only">${UI.worn[v.lang]}</span></span>`
    : "";

/** The goal in one sentence, or the kind word for what has ended. */
export const sentence = (x: PageTitle, v: PageView) =>
  x.limited && !x.owned
    ? UI.ended[v.lang]
    : x.secret
      ? `${UI.hint[v.lang]}: ${x.goal}`
      : x.goal;

const ICON: Record<Kind, string> = {
  mine: menuIcon("user"),
  near: menuIcon("target"),
  all: menuIcon("leaderboard"),
  badges: menuIcon("star"),
  arena: sectionSign("battle"),
  raid: sectionSign("raids"),
  spire: sectionSign("spire"),
  story: sectionSign("story"),
  plaza: sectionSign("plaza"),
  champions: sectionSign("champions"),
  friends: sectionSign("friends"),
  collection: menuIcon("book"),
  events: menuIcon("gift"),
  secret: menuIcon("lock"),
};
export function rail(v: PageView) {
  const item = (kind: Kind) => {
    const c = tally(v.titles, kind),
      count =
        kind === "near" || kind === "secret"
          ? ""
          : kind === "mine"
            ? String(c.owned)
            : `${c.owned}/${c.total}`,
      fresh = v.titles.some(
        (x) => x.fresh && (kind === "mine" || x.kind === kind),
      );
    return `<button type="button" class="tl-rail-item" aria-pressed="${v.kind === kind}">${ICON[kind]}<span>${KINDS[kind][v.lang]}</span><small class="ui-num">${count}</small>${fresh ? '<i class="lobby-badge is-new way-new is-still"></i>' : ""}</button>`;
  };
  return `<nav class="tl-rail">${(Object.keys(KINDS) as Kind[]).map(item).join("")}</nav>`;
}
/** A tier's heading, with how many of it you have. */
export function heading(g: Group, v: PageView) {
  if (!g.head) return "";
  const own = g.titles.filter((x) => x.owned).length;
  return g.head === "ended"
    ? `<h3 class="tl-head">${UI.endedHead[v.lang]}</h3>`
    : `<h3 class="tl-head" style="--r:var(--r-${g.head})"><span>${esc(rarityName(g.head))}</span><small class="ui-num">${v.kind === "mine" ? own : `${own}/${g.titles.length}`}</small></h3>`;
}

/** Where a title not won yet is won: one way there, in the button's place. */
const WAY: Partial<Record<Kind, keyof typeof UI>> = {
  raid: "raid",
  spire: "spire",
  plaza: "pond",
  story: "story",
};
export function actions(x: PageTitle, v: PageView) {
  if (x.worn)
    return `<div class="tl-acts"><span class="tl-wearing">${menuIcon("check")}<span>${UI.worn[v.lang]}</span></span><button type="button" class="tl-off">${UI.off[v.lang]}</button></div>`;
  if (x.owned)
    return `<div class="tl-acts">${button(UI.wear[v.lang], { kind: "primary" })}</div>`;
  if (x.limited || x.secret) return "";
  const way = WAY[x.kind] ?? (x.medal ? "medal" : "play");
  return `<div class="tl-acts">${button(UI[way][v.lang])}</div>`;
}

const fighter = () => creatureSvg("voltkit", "down");
export type Place = "fight" | "plaza" | "lobby";
const nameplate = (x: PageTitle, place: "fight" | "plaza") => {
  const title = `<span class="player-title">${wornTitle(x, true)}</span>`,
    name = `<strong class="player-name">tester</strong>`;
  return place === "fight"
    ? `<div class="player-nameplate battle-nameplate is-mine tl-plate">${title}${name}<span class="fighter-health" data-team="self" style="--health-step:14.2%"><i></i></span></div>`
    : `<div class="player-nameplate tl-plate tl-plate-plaza">${title}${name}</div>`;
};
/** The Lobby: the title stands under the name, at the fighter's feet. */
const lobbyPlate = (x: PageTitle) =>
  `<div class="tl-lobby"><b class="tl-lobby-name">tester</b>${wornTitle(x, true)}</div>`;
/** The player's own fighter with the title on, at the size a fight and the
 *  Plaza really draw them, on those places' own floors. */
export function scene(x: PageTitle, place: Place, v: PageView, tag = "div") {
  const body = `<span class="tl-body">${fighter()}</span>`,
    inside =
      place === "lobby"
        ? `<div class="tl-figure">${body}</div>${lobbyPlate(x)}`
        : `<div class="tl-figure">${nameplate(x, place)}${body}</div>`;
  return `<${tag} class="tl-scene" data-place="${place}"${x.owned ? "" : ' data-dim="1"'}><span class="tl-scene-name">${UI[place][v.lang]}</span>${inside}</${tag}>`;
}
export const PLACES: readonly Place[] = ["fight", "plaza", "lobby"];
/** Every place at once, large: a phone opens it from the stage. */
export function tryPage(v: PageView) {
  const x = pickedOf(v);
  return `<div class="tl-try" data-owned="${x.owned}"><button type="button" class="tl-back">${menuIcon("back")}<span>${UI.back[v.lang]}</span></button><small class="tl-shown">${UI.shownIn[v.lang]}</small><div class="tl-scenes">${PLACES.map((p) => scene(x, p, v)).join("")}</div><div class="tl-try-foot"><div class="tl-try-what"><div class="tl-big">${wornTitle(x)}</div><p>${sentence(x, v)}</p>${bar(x)}</div>${actions(x, v)}</div></div>`;
}
export const pickedOf = (v: PageView) =>
  v.titles.find((x) => x.name === v.picked)!;
