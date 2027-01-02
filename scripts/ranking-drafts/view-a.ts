import {
  MASTERY_TIERS,
  masteryTier,
  rankColor,
} from "../../packages/shared/src/accounts";
import type { CosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { CHARACTERS, FIGHTER_IDS } from "../../packages/shared/src/index";
import { bossName } from "../../apps/client/src/raid-words";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { portraitAvatar } from "../../apps/client/src/portraits";
import { roadMarkup } from "../../apps/client/src/screens/ranks-view";
import { button, esc, segmented } from "../../apps/client/src/ui/components";
import { menuIcon } from "../../apps/client/src/menu-icons";
import { badge } from "./badges";
import { LADDERS, rankAt, type LadderId } from "./ladders";
import {
  bar,
  clock,
  nextLine,
  personRow,
  placesOf,
  rankName,
  rankRow,
  roadStep,
  scopes,
  standing,
  star,
  tell,
  type Scope,
} from "./parts";
import {
  BEST_WEEK,
  EVERYONE_TOP,
  FRIENDS_WEEK,
  MINE,
  PLAYED,
  RACE,
  RAID_STARS,
  WEEK_DAYS,
  type Person,
} from "./player";
import {
  DAY_STARS,
  PAGES,
  UI,
  UNITS,
  type DraftLang,
  type PageId,
} from "./words";

/** The Ranks screen, drafted: markup only. */
export interface DraftView {
  lang: DraftLang;
  page: PageId;
  scope: Scope;
  /** Fewer players than a board for everyone needs. */
  quiet?: boolean;
  /** Boss faces, in the Raid hall's order. */
  faces: readonly string[];
}
export const RATING = {
  rating: 1110,
  matches: 62,
  peak: 1140,
  rank: "Flare III",
  placementLeft: 0,
  next: { name: "Flare II", at: 1140 },
};
/** The rank's own color, as on the road and in the Lobby. */
const RANK_COLOR = rankColor(RATING.rank);
const masteryWord: Record<string, Record<DraftLang, string>> = {
  Bronze: { en: "Bronze", vi: "Đồng", es: "Bronce" },
  Silver: { en: "Silver", vi: "Bạc", es: "Plata" },
  Gold: { en: "Gold", vi: "Vàng", es: "Oro" },
  Crystal: { en: "Crystal", vi: "Pha lê", es: "Cristal" },
};
/** A champion's face in its mastery's ring. */
export function championBadge(id: string) {
  const [matches] = PLAYED[id] ?? [0];
  const tier = masteryTier(matches)?.name;
  return `<span class="rd-champ" style="--ring:${MASTERY_TIERS.find((t) => t.name === tier)?.color ?? "var(--ink-3)"}">${portraitAvatar({ character: id } as never, `rd-${id}`, true)}</span>`;
}

interface Tile {
  page: PageId;
  art: string;
  name: string;
  note: string;
  part: number;
  /** Its color: its rarity's, or the PvP rank's own. */
  color: string;
}
const rarity = (tier: CosmeticTier) => `var(--r-${tier})`;
/** Every ranking in one line each: its badge, your rank, the next step. */
export function tiles(lang: DraftLang): Tile[] {
  const ladder = (id: LadderId & PageId): Tile => {
    const s = standing(id);
    return {
      page: id,
      art: badge(id, s.shown.tier, s.now ? "done" : "open"),
      name: s.now ? rankName(s.now.name, lang) : UI.none[lang],
      note: s.next ? `${s.n}/${s.next.at}` : `${s.n}`,
      part: s.part,
      color: rarity(s.shown.tier),
    };
  };
  const [matches] = PLAYED.voltkit;
  return [
    ladder("week"),
    {
      page: "pvp",
      art: badge("pvp", "rare", "done", RANK_COLOR),
      name: RATING.rank,
      note: "1,110",
      part: 5 / 35,
      color: RANK_COLOR,
    },
    ladder("collector"),
    {
      page: "champions",
      art: championBadge("voltkit"),
      name: `Voltkit · ${masteryWord.Gold[lang]}`,
      note: `${matches}/60`,
      part: matches / 60,
      color: rarity("legendary"),
    },
    ladder("raids"),
    ladder("spire"),
    ladder("fishing"),
    ladder("friends"),
  ];
}
export const tile = (t: Tile, lang: DraftLang, foot = "") =>
  `<button type="button" class="rd-tile" style="--r:${t.color}"><span class="rd-tile-art">${t.art}</span><span class="rd-tile-text"><span class="rd-tile-top"><small>${PAGES[t.page][lang]}</small><small class="rd-note ui-num">${esc(t.note)}</small></span><b class="rd-name">${esc(t.name)}</b>${bar(t.part, t.color)}${foot}</span></button>`;

/** The head of a ranking's page: your badge, rank, count and next step. */
function head(
  art: string,
  name: string,
  count: string,
  part: number,
  color: string,
  note: string,
) {
  return `<header class="rd-head"><span class="rd-head-art">${art}</span><span class="rd-head-text"><span><b class="rd-name">${esc(name)}</b><b class="rd-count ui-num">${esc(count)}</b></span>${bar(part, color)}<small>${esc(note)}</small></span></header>`;
}
const ladderHead = (
  id: LadderId,
  lang: DraftLang,
  note = nextLine(id, lang),
) => {
  const s = standing(id);
  return head(
    badge(id, s.shown.tier, s.now ? "done" : "open"),
    s.now ? rankName(s.now.name, lang) : UI.none[lang],
    tell(UNITS[id], lang, { n: s.n }),
    s.part,
    rarity(s.shown.tier),
    note,
  );
};
const list = (rows: string) => `<ol class="rd-list" data-list>${rows}</ol>`;

/** A board in order. Your own row sticks to the edge when it scrolls out,
 *  and says what the next step takes; places are said in the upper half. */
export function board(
  rows: readonly Person[],
  id: LadderId,
  lang: DraftLang,
  race = false,
) {
  const places = placesOf(rows, race);
  const row = (p: Person, i: number) => {
    const rank = (race ? undefined : rankAt(id, p.n)) ?? LADDERS[id][0],
      above = rows.slice(0, i).findLast((q) => q.n !== p.n);
    return personRow(p, {
      lang,
      // A race has no ranks: its rows carry no badge.
      badge: race ? "" : badge(id, rank.tier),
      place: places[i] <= Math.ceil(rows.length / 2) ? places[i] : null,
      value: race ? clock(p.n) : String(p.n),
      sub:
        p.me && above
          ? tell(UI.catch, lang, {
              n: race ? `${p.n - above.n}s` : above.n - p.n,
              name: above.name,
            })
          : race
            ? ""
            : rankName(rank.name, lang),
    });
  };
  return list(rows.map(row).join(""));
}
const closed = (lang: DraftLang) =>
  `<div class="rd-closed"><span>${badge("friends", "rare")}</span><b class="rd-name">${UI.closed[lang]}</b><small>${UI.closedNote[lang]}</small>${button(UI.seeFriends[lang], { icon: "friends" })}</div>`;

/** This week's seven days and the five things today's stars come from. */
function weekStrip(lang: DraftLang) {
  const letters = { en: "MTWTFSS", vi: "", es: "LMXJVSD" }[lang];
  const day = (i: number) =>
    lang === "vi" ? (i === 6 ? "CN" : `T${i + 2}`) : letters[i];
  const days = WEEK_DAYS.map(
    (n, i) =>
      `<li class="${n === null ? "is-ahead" : i === 4 ? "is-today" : ""}"><small>${day(i)}</small><b class="ui-num">${n ?? "–"}</b>${n === null ? "" : star(!!n)}</li>`,
  ).join("");
  const today = DAY_STARS.map(
    (d, i) => `<li>${star(i < 4)}<span>${d[lang]}</span></li>`,
  ).join("");
  return `<ol class="rd-days">${days}</ol><ul class="rd-today">${today}</ul>`;
}
/** A ladder's ranks side by side. */
const road = (id: LadderId, lang: DraftLang) =>
  `<ol class="rd-road">${LADDERS[id].map((r) => roadStep(id, r, lang)).join("")}</ol>`;
function weekPage(v: DraftView) {
  const { lang, scope } = v;
  const note =
    scope === "ladder"
      ? nextLine("week", lang)
      : `${UI.ends[lang]} · ${tell(UI.best, lang, { n: BEST_WEEK })}`;
  const top = ladderHead("week", lang, note);
  if (scope === "friends") return top + board(FRIENDS_WEEK, "week", lang);
  if (scope === "everyone")
    return top + (v.quiet ? closed(lang) : board(EVERYONE_TOP, "week", lang));
  return `${top}<div class="rd-week" data-list>${weekStrip(lang)}${road("week", lang)}</div>`;
}
function raidPage(v: DraftView) {
  const { lang } = v;
  const stars = (n: number, time: number | undefined) =>
    `<span class="rd-stars">${[0, 1, 2].map((i) => star(i < n)).join("")}<b class="ui-num">${time ? clock(time) : "–"}</b></span>`;
  const rows = RAID_BOSS_ORDER.map((id, i) => {
    const s = RAID_STARS[i];
    return `<li class="rd-boss${s.solo + s.party ? "" : " is-open"}"><img src="${v.faces[i]}" alt=""><b class="rd-name">${esc(bossName(id))}</b>${stars(s.solo, s.soloTime)}${stars(s.party, s.partyTime)}</li>`;
  }).join("");
  const key = `<div class="rd-key"><span>${UI.starKey[lang]}</span><span>${UI.solo[lang]}</span><span>${UI.party[lang]}</span></div>`;
  return `${ladderHead("raids", lang)}${key}<div class="rd-list" data-list><ol>${rows}</ol>${road("raids", lang)}</div>`;
}
function championPage(v: DraftView) {
  const { lang } = v;
  const order = [...FIGHTER_IDS].sort(
    (a, b) => (PLAYED[b]?.[0] ?? 0) - (PLAYED[a]?.[0] ?? 0),
  );
  const cards = order
    .map((id) => {
      const [matches, wins] = PLAYED[id] ?? [0, 0],
        tier = masteryTier(matches);
      return `<button type="button" class="rd-champ-card${matches ? "" : " is-open"}">${championBadge(id)}<b>${esc(CHARACTERS[id].name)}</b><small style="color:${tier?.color ?? "inherit"}">${tier ? masteryWord[tier.name][lang] : UI.none[lang]}</small><small class="ui-num">${matches ? tell(UNITS.wins, lang, { n: wins }) : "–"}</small></button>`;
    })
    .join("");
  return (
    head(
      championBadge("voltkit"),
      `Voltkit · ${masteryWord.Gold[lang]}`,
      tell(UNITS.wins, lang, { n: PLAYED.voltkit[1] }),
      PLAYED.voltkit[0] / 60,
      rarity("legendary"),
      tell(UI.next, lang, { n: 19, rank: masteryWord.Crystal[lang] }),
    ) + `<div class="rd-champs" data-list>${cards}</div>`
  );
}
function togetherPage(v: DraftView) {
  const { lang } = v;
  const part = (id: "friends" | "kindness", title: string, note = "") =>
    `<section><h3>${title}<b class="ui-num">${tell(UNITS[id], lang, { n: MINE[id] })}</b></h3>${note ? `<p>${note}</p>` : ""}${road(id, lang)}</section>`;
  return `<div class="rd-together" data-list>${part("friends", UI.days[lang])}${part("kindness", UI.kind[lang], UI.kindNote[lang])}</div>`;
}
function page(v: DraftView) {
  const { lang } = v;
  switch (v.page) {
    case "mine":
      return `<div class="rd-tiles" data-list>${tiles(lang)
        .map((t) => tile(t, lang))
        .join("")}</div>`;
    case "week":
      return weekPage(v);
    case "raids":
      return raidPage(v);
    case "champions":
      return championPage(v);
    case "friends":
      return togetherPage(v);
    case "pvp":
      return (
        head(
          badge("pvp", "rare", "done", RANK_COLOR),
          RATING.rank,
          "1,110",
          5 / 35,
          RANK_COLOR,
          tell(UI.next, lang, { n: 30, rank: "Flare II" }),
        ) + roadMarkup(RATING as never, ["Sprout", "Spark", "Flare"])
      );
    default: {
      const id = v.page,
        top = ladderHead(id, lang);
      if (v.scope === "race") return top + board(RACE, id, lang, true);
      return (
        top +
        list(
          LADDERS[id]
            .toReversed()
            .map((r) => rankRow(id, r, lang))
            .join(""),
        )
      );
    }
  }
}
/** PvP keeps the five views it has today. */
const PVP_VIEWS: Record<DraftLang, readonly string[]> = {
  en: ["Road", "Everyone", "Friends", "Season", "Cup"],
  vi: ["Thang", "Mọi người", "Bạn bè", "Mùa", "Cúp"],
  es: ["Camino", "Todos", "Amigos", "Mes", "Copa"],
};
/** The views of the page, for the panel's masthead. */
export function draftTabs(v: DraftView) {
  const { lang } = v;
  if (v.page === "mine" || v.page === "champions") return "";
  if (v.page === "pvp")
    return segmented(
      PVP_VIEWS[lang].map((label, i) => ({
        id: String(i),
        label,
        selected: i === 0,
      })),
      PAGES.pvp[lang],
      "rdpvp",
    );
  const first: Scope = v.page === "raids" ? "bosses" : "ladder";
  const race: Scope[] = v.page === "spire" ? ["race"] : [];
  return scopes([first, ...race, "friends", "everyone"], v.scope, lang);
}
/** Direction A: the kinds on the left, the board on the right. */
export function railDraft(v: DraftView) {
  const mine = new Map(tiles(v.lang).map((t) => [t.page, t]));
  const rail = (Object.keys(PAGES) as PageId[])
    .map((id) => {
      const art = id === "mine" ? menuIcon("user") : mine.get(id)!.art;
      return `<button type="button" class="rd-rail-item" aria-pressed="${v.page === id}"><span class="rd-rail-art">${art}</span><span>${PAGES[id][v.lang]}</span></button>`;
    })
    .join("");
  return `<div class="rd-a"><nav class="rd-rail">${rail}</nav><div class="rd-main" data-page="${v.page}" data-scope="${v.scope}">${page(v)}</div></div>`;
}
