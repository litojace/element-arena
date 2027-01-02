import type { CharacterId } from "@arena/shared";
import type { SkinLook } from "../../creature-design";
import { fighterCardPicture } from "../../fighter-art";
import { t } from "../../i18n";
import { menuIcon, type IconName } from "../../menu-icons";
import { titleItem } from "../../new-marks/item-place";
import { itemMark, wayMark } from "../../new-marks/marks";
import { titleTag } from "../../title-tag";
import { button, esc, rarityName } from "../../ui/components";
import { titleEms } from "./title-fit";
import {
  TITLE_KINDS,
  groupsOf,
  isStart,
  pageTitles,
  pickedOf,
  tally,
  toClaim,
  type PageTitle,
  type TitleGroup,
  type TitleKind,
  type TitleWay,
  type TitlesSource,
} from "./titles-model";

/**
 * The Profile's Titles tab (docs/titles-page-2-0.md): the kinds, the list,
 * and the chosen title worn by your own fighter, with one button. Markup
 * only; titles-control.ts answers the taps.
 */
export const TITLE_PLACES = ["fight", "lobby", "plaza"] as const;
export type TitlePlace = (typeof TITLE_PLACES)[number];

export interface TitlesView {
  kind: TitleKind;
  /** The title tapped last, by its English name (null: the one worn). */
  picked: string | null;
  /** The place the picture shows where there is room for one. */
  place: TitlePlace;
  /** The title being claimed, or claimed just now: it stays shown. */
  claimed: string | null;
  claiming: boolean;
  /** How the last Wear, Take off or Claim went. */
  said: TitleSaid;
}
/** `quiet` is for a screen reader only (the page itself shows it); a refusal
 *  and what a claim paid are shown. */
export interface TitleSaid {
  text: string;
  tone: "quiet" | "refused" | "paid";
}
export const titlesView = (): TitlesView => ({
  kind: "mine",
  picked: null,
  place: "fight",
  claimed: null,
  claiming: false,
  said: { text: "", tone: "quiet" },
});
export interface TitlesData extends TitlesSource {
  name: string;
  fighter: CharacterId;
  looks?: Partial<Record<CharacterId, SkinLook | null>>;
}

const num = (n: number) => n.toLocaleString("en-US");
const tierVar = (x: PageTitle) => `--r:var(--r-${x.tier})`;

/** A title exactly as it is worn; `--em` lets a long one fit its box. */
function worn(x: PageTitle, scene = false) {
  const tag = titleTag(x.name, x.color, { fit: true, still: true, scene }),
    ems = titleEms(x.name, tag.includes('class="title-badge"'));
  return `<span class="tl-title" style="--em:${ems.toFixed(2)}">${tag}</span>`;
}

const count = (x: PageTitle) =>
  x.owned || x.claim || x.ended || x.need < 2
    ? ""
    : `<b class="ui-num">${num(x.have)}/${num(x.need)}</b>`;
const filled = (x: PageTitle) => `${((100 * x.have) / x.need).toFixed(1)}%`;
/** What a title says of itself beside its name. */
const signs = (x: PageTitle) =>
  `${x.limited ? `<span class="tl-limited">${t("titles.limited")}</span>` : ""}${x.claim ? `<span class="tl-ready">${t("titles.ready")}</span>` : ""}`;

/** Something to claim here: gold, as the button that claims it. */
const claimDot = '<i class="tl-dot"></i>';

/* ------------------------------------------------------------ the kinds */
const KIND_ICON: Record<TitleKind, IconName> = {
  mine: "user",
  near: "target",
  all: "leaderboard",
  arena: "battle",
  raid: "bestiary",
  spire: "spire",
  story: "book",
  plaza: "paw",
  champions: "shield",
  friends: "friends",
  collection: "missions",
  events: "gift",
  secret: "lock",
};
function rail(all: readonly PageTitle[], chosen: TitleKind, d: TitlesData) {
  const item = (kind: TitleKind) => {
    const c = tally(all, kind),
      shown =
        kind === "near"
          ? ""
          : kind === "mine" || kind === "secret"
            ? String(c.owned)
            : `${c.owned}/${c.total}`,
      news = new Set(
        all
          .filter((x) => x.fresh && (kind === "mine" || x.kind === kind))
          .map((x) => titleItem(x.id!)),
      );
    return `<button type="button" class="tl-kind" data-title-kind="${kind}" aria-pressed="${kind === chosen}">${menuIcon(KIND_ICON[kind])}<span>${t(`titles.kind.${kind}`)}</span><small class="ui-num">${shown}</small>${kind === "near" && toClaim(all).length ? claimDot : wayMark(d, (id) => news.has(id))}</button>`;
  };
  return `<nav class="tl-rail" data-titles-rail aria-label="${t("titles.kinds")}">${TITLE_KINDS.map(item).join("")}</nav>`;
}

/* ------------------------------------------------------------- the list */
function row(
  x: PageTitle,
  picked: PageTitle | undefined,
  d: TitlesData,
  head: TitleGroup["head"],
) {
  // Under its own heading, "Ready to claim" isn't said again on each row.
  const note = head === "ready" ? "" : signs(x) + count(x);
  return `<button type="button" class="tl-row" data-title-pick="${esc(x.name)}" data-owned="${x.owned}" aria-pressed="${x === picked}" style="${tierVar(x)}"><span class="tl-what"><span class="tl-name">${worn(x)}</span>${note ? `<span class="tl-note">${note}</span>` : ""}</span>${x.id ? itemMark(d, titleItem(x.id)) : ""}${x.worn ? `<span class="tl-worn">${menuIcon("check")}<span class="sr-only">${t("titles.worn")}</span></span>` : ""}${x.claim ? claimDot : ""}${count(x) ? `<i class="tl-edge" style="width:${filled(x)}"></i>` : ""}</button>`;
}
/** The rows, in blocks the list draws one by one (titles-window.ts). */
const BLOCK = 3;
function blocks(rows: readonly string[]) {
  let html = "";
  for (let i = 0; i < rows.length; i += BLOCK) {
    const some = rows.slice(i, i + BLOCK);
    html += `<div class="tl-block" style="--rows:${some.length}">${some.join("")}</div>`;
  }
  return html;
}
/** A group's heading; a tier's with how many of it you have. */
const GROUP_HEAD = {
  ready: () => t("titles.ready"),
  near: () => t("titles.kind.near"),
  ended: () => t("titles.endedHead"),
};
function heading(g: TitleGroup, kind: TitleKind) {
  if (!g.head) return "";
  if (g.head === "ready" || g.head === "near" || g.head === "ended")
    return `<h3 class="tl-head">${GROUP_HEAD[g.head]()}</h3>`;
  const own = g.titles.filter((x) => x.owned).length;
  return `<h3 class="tl-head" style="--r:var(--r-${g.head})"><span>${esc(rarityName(g.head))}</span><small class="ui-num">${kind === "mine" ? own : `${own}/${g.titles.length}`}</small></h3>`;
}
const words = (head: string, text: string) =>
  `<div class="tl-words"><h3>${head}</h3><p>${text}</p></div>`;

/* ------------------------------------------------- the chosen one, worn */
const plate = (x: PageTitle, name: string, place: "fight" | "plaza") =>
  `<span class="player-nameplate tl-plate${place === "fight" ? " battle-nameplate is-mine" : " is-plaza"}"><span class="player-title">${worn(x, true)}</span><strong class="player-name">${esc(name)}</strong>${place === "fight" ? '<span class="fighter-health" data-team="self" style="--health-step:12.5%"><i></i></span>' : ""}</span>`;
function scene(x: PageTitle, d: TitlesData, place: TitlePlace, on: TitlePlace) {
  const body = `<span class="tl-body">${fighterCardPicture(d.fighter, d.looks?.[d.fighter])}</span>`;
  const figure =
    place === "lobby"
      ? `<span class="tl-figure">${body}</span><span class="tl-lobby"><b class="tl-lobby-name">${esc(d.name)}</b>${worn(x, true)}</span>`
      : `<span class="tl-figure">${plate(x, d.name, place)}${body}</span>`;
  return `<div class="tl-scene${place === on ? " is-on" : ""}" data-place="${place}"><span class="tl-scene-name">${t(`titles.place.${place}`)}</span>${figure}</div>`;
}
const scenes = (x: PageTitle, d: TitlesData, view: TitlesView) =>
  `<div class="tl-scenes">${TITLE_PLACES.map((p) => scene(x, d, p, view.place)).join("")}<button type="button" class="tl-switch" data-title-place aria-label="${t("titles.place.next")}">${TITLE_PLACES.map((p) => `<i${p === view.place ? ' class="is-on"' : ""}></i>`).join("")}</button></div>`;

const GO: Record<TitleWay, () => string> = {
  raids: () => t("titles.go.raids"),
  spire: () => t("titles.go.spire"),
  ranks: () => t("titles.go.ranks"),
  journey: () => t("titles.go.journey"),
};
/** One button: claim it, wear it, or the way to win it; worn, a quiet way to
 *  take it off. */
function actions(x: PageTitle, view: TitlesView) {
  if (x.claim)
    return button(t("titles.claim"), {
      kind: "primary",
      disabled: view.claiming,
      attrs: { "data-title-claim": x.claim },
    });
  if (x.worn)
    return `<span class="tl-wearing">${menuIcon("check")}<span>${t("titles.worn")}</span></span><button type="button" class="tl-off" data-profile-title="">${t("titles.off")}</button>`;
  if (x.id)
    return button(t("titles.wear"), {
      kind: "primary",
      attrs: { "data-profile-title": x.id },
    });
  return x.way && !x.ended
    ? button(GO[x.way](), {
        attrs: { "data-title-way": x.way, "data-title-boss": x.boss },
      })
    : "";
}
const progress = (x: PageTitle) =>
  count(x)
    ? `<span class="tl-progress"><span class="tl-bar"><i style="width:${filled(x)}"></i></span>${count(x)}</span>`
    : "";
function stage(x: PageTitle, d: TitlesData, view: TitlesView) {
  const goal = x.ended && !x.owned ? t("titles.ended") : x.goal;
  const { text, tone } = view.said;
  return `<aside class="tl-stage" data-title="${esc(x.name)}" data-owned="${x.owned}" style="${tierVar(x)}">${scenes(x, d, view)}<div class="tl-about"><span class="tl-big">${worn(x)}</span><span class="tl-tier"><b>${esc(rarityName(x.tier))}</b>${signs(x)}</span><p>${esc(goal)}</p>${progress(x)}</div><p class="${tone === "quiet" ? "sr-only" : `tl-said is-${tone}`}" role="status">${esc(text)}</p><div class="tl-acts">${actions(x, view)}</div></aside>`;
}

/* ------------------------------------------------------------- the tab */
export function titlesTab(d: TitlesData, view: TitlesView) {
  const all = pageTitles(d),
    groups = groupsOf(all, view.kind),
    picked = pickedOf(all, groups, view.picked, view.claimed);
  const list = groups
    .map(
      (g) =>
        heading(g, view.kind) +
        blocks(g.titles.map((x) => row(x, picked, d, g.head))),
    )
    .join("");
  const first = isStart(all, view.kind)
    ? words(t("titles.firstHead"), t("titles.firstNote"))
    : "";
  const secret =
    view.kind === "secret"
      ? words(
          `<span aria-label="${t("titles.secretName")}">???</span>`,
          t("titles.secretHint"),
        )
      : "";
  return `<div class="tl">${rail(all, view.kind, d)}<div class="tl-list" data-titles-list role="group" aria-label="${t("titles.list")}">${first}${list}${secret}</div>${picked ? stage(picked, d, view) : ""}</div>`;
}
