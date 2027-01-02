import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENT_SECTION_GIFTS,
  ACHIEVEMENTS,
} from "../../packages/shared/src/achievements/catalogue";
import type {
  AchievementCard,
  AchievementGift,
  AchievementSection,
  AchievementStep,
  TodaysGrant,
} from "../../packages/shared/src/achievements/types";
import {
  MEDALS_IN_ALL,
  medalsDone,
  stepsDone,
} from "../../packages/shared/src/achievements/tally";
import { tierRank } from "../../packages/shared/src/cosmetic-tier";
import { titleTier } from "../../packages/shared/src/title-tier";
import { RANK_TIERS } from "../../packages/shared/src/accounts";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import {
  button,
  esc,
  segmented,
  tag,
} from "../../apps/client/src/ui/components";
import { coinIcon, menuIcon } from "../../apps/client/src/menu-icons";
import { titleColorOf } from "../../apps/client/src/title-colors";
import { titleName } from "../../apps/client/src/cosmetic-names";
import { titleTag } from "../../apps/client/src/title-tag";
import { aboutOf, FAMILIES, familyOf, type Family } from "./families";
import { TITLES_HELD, titlesPage, type TitleSort } from "./titles-page";
import { medal, sectionSign } from "./medals";
import { COUNTS, WAITING } from "./player";
import {
  GIFT_ITEMS,
  cardWords,
  SECRET_HINTS,
  SECTIONS,
  UI,
  type DraftLang,
} from "./words";

/** The Achievements tab, drafted twice: markup only. */
export interface DraftView {
  lang: DraftLang;
  section: AchievementSection | "all" | "gifts" | "secrets" | "titles";
  sort: "near" | "easy" | "todo";
  /** Everything claimed already. */
  claimed?: boolean;
  /** The card open in the foot (direction B). */
  picked?: string;
  /** The Titles page: by tier or by where a title comes from. */
  titles?: TitleSort;
  /** The family shown open ("signature"). */
  family?: string;
  /** A phone's height: the sort shares the foot's line, so the list gets
   *  another row. */
  phone?: boolean;
  /** Boss faces for the raid cards. */
  faces: readonly string[];
}
/** None found yet: a found one shows whole, as the server sends it. */
const SECRETS_FOUND = 0;
/** A title's own color comes from the server; here, its rarity's. */
const TIER_HEX = {
  common: "#a7b3c6",
  rare: "#4fa8ff",
  epic: "#b56bff",
  legendary: "#ffbf3c",
  mythic: "#ff9be0",
};
type State = "waiting" | "going" | "done";
interface Line {
  card: AchievementCard;
  state: State;
  /** The step shown: one waiting to be claimed, else the next, else the last. */
  step: AchievementStep;
  index: number;
  count: number;
  done: number;
}

const waitingAt = (c: AchievementCard, v: DraftView) =>
  v.claimed ? -1 : c.steps.findIndex((s) => WAITING.has(`${c.id} ${s.at}`));
function lineOf(card: AchievementCard, v: DraftView): Line {
  const done = stepsDone(card, COUNTS),
    waits = waitingAt(card, v),
    index = waits >= 0 ? waits : Math.min(done, card.steps.length - 1);
  return {
    card,
    done,
    index,
    step: card.steps[index],
    count: COUNTS[card.metric] ?? 0,
    state:
      waits >= 0 ? "waiting" : done === card.steps.length ? "done" : "going",
  };
}
const ORDER: Record<State, number> = { waiting: 0, going: 1, done: 2 };
const nearness = (l: Line) => Math.min(1, l.count / l.step.at);
/** What can be claimed first, then the chosen order, finished cards last. */
export function linesOf(v: DraftView): Line[] {
  const all = ACHIEVEMENTS.filter(
    (c) => v.section === "all" || c.section === v.section,
  ).map((c) => lineOf(c, v));
  return all
    .filter((l) => v.sort !== "todo" || l.state !== "done")
    .sort(
      (a, b) =>
        ORDER[a.state] - ORDER[b.state] ||
        (v.sort === "easy"
          ? tierRank(a.step.tier) - tierRank(b.step.tier)
          : nearness(b) - nearness(a)),
    );
}

const fill = (s: string, step: AchievementStep) =>
  s
    .replace("{n}", String(step.at))
    .replace("{rank}", RANK_TIERS[step.at]?.name ?? "");
const words = (l: Line, v: DraftView) => ({
  name: cardWords(l.card, v.lang)[0],
  goal: fill(cardWords(l.card, v.lang)[1], l.step),
});
const coins = (n: number) =>
  `<span class="ac-coins">${coinIcon()}<b class="ui-num">${n}</b></span>`;
/** What the step gives: its coins (new, or the part of the game's own), then
 *  the title or look it comes with. */
function reward(l: Line, v: DraftView, full = false) {
  // A step gives what the game gives today, or a new gift, never both.
  const g: TodaysGrant | AchievementGift | undefined =
      l.step.today ?? l.step.gift,
    pays = l.step.coins || l.step.today?.coins || 0,
    title = g?.titles?.length === 1 ? g.titles[0] : null,
    more = title
      ? full && l.state !== "waiting"
        ? titleTag(title, titleColorOf(title) ?? TIER_HEX[titleTier(title)], {
            still: true,
            wrap: true,
          })
        : `<span class="ac-plus">+ ${UI.title[v.lang]}</span>`
      : g?.titles?.length || g?.items?.length
        ? `<span class="ac-plus">+ ${(g.titles?.length ? UI.title : UI.look)[v.lang]}</span>`
        : "";
  return `<span class="ac-pay">${pays ? coins(pays) : ""}${more}</span>`;
}
/** One mark a step, in its tier's color: filled when done. */
const pips = (l: Line) =>
  l.card.steps.length < 2
    ? ""
    : `<span class="ac-pips" aria-hidden="true">${l.card.steps
        .map(
          (s, i) =>
            `<i style="--r:var(--r-${s.tier})" class="${i < l.done ? "is-done" : i === l.index ? "is-now" : ""}"></i>`,
        )
        .join("")}</span>`;
const bar = (l: Line) =>
  `<span class="ac-bar" style="--r:var(--r-${l.step.tier})"><i style="width:${(nearness(l) * 100).toFixed(1)}%"></i></span>`;
const countOf = (l: Line) => `${Math.min(l.count, l.step.at)}/${l.step.at}`;
const check = `<span class="ac-check">${menuIcon("check")}</span>`;
/** Raid cards that count bosses show which: lit when done. */
const BOSS_CARDS = new Set([
  "bosses-beaten",
  "bosses-thrice",
  "bosses-ten",
  "boss-jobs",
  "boss-feats",
  "no-downs",
  "boss-speed",
  "boss-solo",
]);
const bossRow = (l: Line, v: DraftView) =>
  BOSS_CARDS.has(l.card.id)
    ? `<span class="ac-bosses" aria-hidden="true">${RAID_BOSS_ORDER.map(
        (_, i) =>
          `<img src="${v.faces[i]}" alt="" class="${i < l.count ? "is-on" : ""}">`,
      ).join("")}</span>`
    : "";

const waitingLines = (v: DraftView) =>
  linesOf({ ...v, section: "all", sort: "near" }).filter(
    (l) => l.state === "waiting",
  );
const waitingCoins = (v: DraftView) =>
  waitingLines(v).reduce((n, l) => n + l.step.coins, 0);
const medalsNow = (v: DraftView) =>
  medalsDone(COUNTS) - (v.claimed ? 0 : waitingLines(v).length);

/** The five gifts on their shelf: reached, next, or still ahead. */
function track(v: DraftView) {
  const now = medalsNow(v),
    next = ACHIEVEMENT_MILESTONES.find((m) => now < m.medals);
  return `<div class="ac-track"><div class="ac-track-count"><b class="ui-num">${now}</b><small>/ ${MEDALS_IN_ALL} ${UI.medals[v.lang]}</small></div><ol style="--at:${trackAt(now)}%;--gifts:${ACHIEVEMENT_MILESTONES.length}">${ACHIEVEMENT_MILESTONES.map(
    (m) =>
      `<li class="${now >= m.medals ? "is-done" : m === next ? "is-next" : ""}" style="--r:var(--r-${m.tier})"><span class="ac-gift">${giftBox(m.tier)}${now >= m.medals ? check : ""}</span><b class="ui-num">${m.medals}</b></li>`,
  ).join("")}</ol></div>`;
}
/** What each gift holds: its title, its thing to wear and its coins. */
function giftList(v: DraftView) {
  const now = medalsNow(v);
  return `<ul class="ac-list">${ACHIEVEMENT_MILESTONES.map((m) => {
    const got = now >= m.medals,
      item = m.item ? GIFT_ITEMS[m.item.id][v.lang] : "";
    return `<li class="ac-row" data-state="${got ? "done" : "going"}" style="--r:var(--r-${m.tier})"><span class="ac-medal ac-gift-big">${giftBox(m.tier)}</span><div class="ac-what">${newTitle(m.title, m.tier, v)}<small>${esc([UI.title[v.lang], item].filter(Boolean).join(" + "))}</small>${m.needs ? `<small class="ac-needs">${UI.lastNeeds[v.lang]}</small>` : ""}</div><div class="ac-side">${coins(m.coins)}${got ? check : `<b class="ui-num">${now}/${m.medals}</b>`}</div></li>`;
  }).join("")}</ul>`;
}
/** How far along the shelf a count is: gifts stand evenly spaced. */
function trackAt(now: number) {
  const stops = [0, ...ACHIEVEMENT_MILESTONES.map((m) => m.medals)];
  const i = stops.findIndex((s, k) => now < (stops[k + 1] ?? Infinity));
  const part = stops[i + 1] ? (now - stops[i]) / (stops[i + 1] - stops[i]) : 0;
  return Math.min(100, ((i + part) / ACHIEVEMENT_MILESTONES.length) * 100);
}
/** A gift box in the milestone's rarity: lid, bow, a lit and a shaded side. */
function giftBox(tier: string) {
  const c = `var(--r-${tier})`,
    dark = `color-mix(in srgb, ${c} 55%, #0d0d0f)`,
    light = `color-mix(in srgb, ${c} 45%, #fff)`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 17h28v19H6Z" fill="${c}" stroke="#0d0d0f" stroke-width="2" stroke-linejoin="round"/><path d="M26 18h7v17h-7Z" fill="${dark}"/><path d="M7 18h19v3.500H7Z" fill="${dark}"/><path d="M17 17h6v19h-6Z" fill="#f4ead5"/><path d="M21 17h2v19h-2Z" fill="#bfae8b"/><path d="M4 11h32v7H4Z" fill="${c}" stroke="#0d0d0f" stroke-width="2" stroke-linejoin="round"/><path d="M5 12h30v2H5Z" fill="${light}"/><path d="M16.500 11h7v7h-7Z" fill="#f4ead5"/><path d="M20 11C14 11 9 9.500 9.500 6S17 3 20 11Zm0 0c6 0 11-1.500 10.500-5S23 3 20 11Z" fill="#f4ead5" stroke="#0d0d0f" stroke-width="1.800" stroke-linejoin="round"/><path d="M17.500 9c-2.500 0-5-1-5-2.500M22.500 9c2.500 0 5-1 5-2.500" stroke="#bfae8b" stroke-width="1.300" fill="none"/></svg>`;
}

/** The foot: what waits and Claim all, or the next gift. */
function foot(v: DraftView) {
  const waits = waitingLines(v),
    next = ACHIEVEMENT_MILESTONES.find((m) => medalsNow(v) < m.medals)!;
  const info = waits.length
    ? `${v.phone && v.section !== "gifts" ? "" : `<b class="ui-h">${UI.waiting[v.lang].replace("{n}", String(waits.length))}</b>`}${coins(waitingCoins(v))}`
    : `<b class="ui-h">${UI.nothing[v.lang].replace("{n}", String(next.medals))}</b>${newTitle(next.title, next.tier, v)}`;
  return `<footer class="ui-panel-foot ac-foot"><span class="ac-foot-gift" aria-hidden="true">${giftBox(next.tier)}</span><div class="ui-foot-info">${info}</div>${v.phone && !["gifts", "secrets", "titles"].includes(v.section) ? sortRow(v) : ""}${waits.length ? button(UI.claimAll[v.lang], { kind: "primary" }) : ""}</footer>`;
}
/** A milestone's title, not in the game yet: drawn as its tier is today. */
export const newTitle = (name: string, tier: string, v: DraftView) => {
  const shown = titleName(name);
  const star =
    tier === "legendary" || tier === "mythic"
      ? '<i aria-hidden="true">✦</i>'
      : "";
  return `<span class="title-tag is-still" data-tier="${tier}" style="--title:var(--r-${tier});color:var(--r-${tier})">${star}<span>${esc(shown)}</span>${star}</span>`;
};

const claimButton = (v: DraftView) =>
  button(UI.claim[v.lang], { kind: "primary" });
const sortRow = (v: DraftView) =>
  segmented(
    (["near", "easy", "todo"] as const).map((id) => ({
      id,
      label: UI[id][v.lang],
      selected: v.sort === id,
    })),
    UI.sort[v.lang],
    "acsort",
  );
const sections = Object.keys(SECTIONS) as AchievementSection[];
const tally = (s: AchievementSection, v: DraftView) => {
  const cards = ACHIEVEMENTS.filter((c) => c.section === s);
  return {
    done: cards.reduce((n, c) => n + stepsDone(c, COUNTS), 0),
    of: cards.reduce((n, c) => n + c.steps.length, 0),
    waits: cards.filter((c) => waitingAt(c, v) >= 0).length,
  };
};

/** A family as one row: every face, lit when its card is finished; open, a
 *  tile for each card. */
function familyRow(f: Family, v: DraftView) {
  const cards = ACHIEVEMENTS.filter((c) => familyOf(c) === f),
    done = cards.reduce((n, c) => n + stepsDone(c, COUNTS), 0),
    of = cards.reduce((n, c) => n + c.steps.length, 0),
    open = v.family === f.id;
  const faces = cards
    .map(
      (c) =>
        `<i class="${stepsDone(c, COUNTS) === c.steps.length ? "is-on" : ""}">${f.face(aboutOf(c, f))}</i>`,
    )
    .join("");
  const tiles = cards
    .map((c) => {
      const l = lineOf(c, v),
        w = words(l, v);
      return `<li data-state="${l.state}" style="--r:var(--r-${l.step.tier})"><i>${f.face(aboutOf(c, f))}</i><b>${esc(w.name)}</b><small>${esc(w.goal)}</small><span class="ac-line">${bar(l)}<em class="ui-num">${countOf(l)}</em></span></li>`;
    })
    .join("");
  return `<li class="ac-row ac-family" aria-expanded="${open}"><span class="ac-medal">${medal(cards[0].steps.at(-1)!.tier, f.section, done === of ? "done" : "open")}</span><div class="ac-what"><b class="ac-name">${esc(f.name[v.lang])}</b><small>${esc(f.goal[v.lang])}</small>${open ? "" : `<span class="ac-faces" style="--faces:${cards.length}" aria-hidden="true">${faces}</span>`}</div><div class="ac-side"><b class="ui-num">${done}/${of}</b>${button((open ? UI.fold : UI.unfold)[v.lang])}</div>${open ? `<ul class="ac-tiles">${tiles}</ul>` : ""}</li>`;
}
/** A section's own gift, at its top: what finishing it gives. */
function sectionGift(v: DraftView) {
  const g = ACHIEVEMENT_SECTION_GIFTS.find((x) => x.section === v.section);
  if (!g) return "";
  const c = tally(g.section, v);
  return `<div class="ac-prize" style="--r:var(--r-${g.tier})"><span class="ac-gift">${giftBox(g.tier)}</span><small>${UI.finish[v.lang]}</small><div>${newTitle(g.titles![0], g.tier, v)}<small>+ ${esc(GIFT_ITEMS[g.items![0]][v.lang])}</small></div><b class="ui-num">${c.done}/${c.of}</b></div>`;
}
const titlesSign = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M2 8h20v8H2ZM6 12h12M12 2v2.500M8 3l.8 2M16 3l-.8 2"/></svg>`;
const secretSign = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M7.500 9a4.500 4.500 0 1 1 6.500 4c-1.500.8-2 1.600-2 3"/><path d="M12 20.500v.1"/></svg>`;
/** Secret medals: a hint each, never the deed (the server keeps those). */
const secretList = (v: DraftView) =>
  `<p class="ac-secret-note">${UI.secretNote[v.lang]}</p><ul class="ac-secrets">${SECRET_HINTS.map(
    (hint) =>
      `<li><span class="ac-medal">${medal("common", "first-steps", "open")}<b aria-hidden="true">?</b></span><b class="ac-name">???</b><small>${esc(hint[v.lang])}</small></li>`,
  ).join("")}</ul>`;

/* ---------------------------------------- direction A: a list with a rail */
export function listDraft(v: DraftView) {
  const item = (
    id: string,
    icon: string,
    label: string,
    count: string,
    waits: number,
  ) =>
    `<button type="button" class="ac-rail-item" aria-pressed="${v.section === id}">${icon}<span>${label}</span><small class="ui-num">${waits ? `<em class="lobby-badge is-count ac-count">${waits > 9 ? "9+" : waits}</em>` : ""}${count}</small></button>`;
  const rail = `<nav class="ac-rail">${item("all", menuIcon("leaderboard"), UI.all[v.lang], String(medalsNow(v)), waitingLines(v).length)}${item("gifts", menuIcon("gift"), UI.gifts[v.lang], `${ACHIEVEMENT_MILESTONES.filter((m) => medalsNow(v) >= m.medals).length}/${ACHIEVEMENT_MILESTONES.length}`, 0)}${item("titles", titlesSign, UI.titles[v.lang], TITLES_HELD, 0)}${sections
    .map((s) => {
      const c = tally(s, v);
      return item(
        s,
        sectionSign(s),
        SECTIONS[s][v.lang],
        `${c.done}/${c.of}`,
        c.waits,
      );
    })
    .join(
      "",
    )}${item("secrets", secretSign, UI.secrets[v.lang], `${SECRETS_FOUND}/${SECRET_HINTS.length}`, 0)}</nav>`;
  const row = (l: Line) => {
    const w = words(l, v);
    return `<li class="ac-row" data-state="${l.state}" style="--r:var(--r-${l.step.tier})"><span class="ac-medal">${medal(l.step.tier, l.card.section, l.state === "going" ? "open" : "done")}</span><div class="ac-what"><b class="ac-name">${esc(w.name)}${pips(l)}</b><small>${esc(w.goal)}</small>${bossRow(l, v) || `<span class="ac-line">${bar(l)}<b class="ui-num">${countOf(l)}</b></span>`}</div><div class="ac-side">${reward(l, v, true)}${l.state === "waiting" ? claimButton(v) : l.state === "done" ? check : ""}</div></li>`;
  };
  const lines = linesOf(v),
    // What waits to be claimed stands on its own; the rest of a family folds.
    alone = lines.filter((l) => l.state === "waiting" || !familyOf(l.card)),
    rows = [
      ...alone.filter((l) => l.state === "waiting").map(row),
      ...FAMILIES.filter((f) => f.section === v.section).map((f) =>
        familyRow(f, v),
      ),
      ...alone.filter((l) => l.state !== "waiting").map(row),
    ].join("");
  if (v.section === "titles") {
    const sort = segmented(
      (["tier", "kind"] as const).map((id) => ({
        id,
        label: UI[id][v.lang],
        selected: (v.titles ?? "tier") === id,
      })),
      UI.sort[v.lang],
      "titles",
    );
    return {
      body: `<div class="ac-a">${rail}<div class="ac-main">${sort}${titlesPage(v.titles ?? "tier", v.lang)}</div></div>`,
      foot: foot(v),
    };
  }
  if (v.section === "secrets")
    return {
      body: `<div class="ac-a">${rail}<div class="ac-main">${secretList(v)}</div></div>`,
      foot: foot(v),
    };
  if (v.section === "gifts")
    return {
      body: `<div class="ac-a">${rail}<div class="ac-main">${track(v)}${giftList(v)}</div></div>`,
      foot: foot(v),
    };
  return {
    body: `<div class="ac-a">${rail}<div class="ac-main" data-list>${v.section === "all" ? track(v) : sectionGift(v)}${v.phone ? "" : sortRow(v)}<ul class="ac-list">${rows}</ul></div></div>`,
    foot: foot(v),
  };
}

/* ------------------------------------- direction B: medals on their shelves */
export function shelfDraft(v: DraftView) {
  const shelf = (s: AchievementSection) => {
    const c = tally(s, v);
    const things = linesOf({ ...v, section: s })
      .map((l) => {
        const w = words(l, v);
        return `<button type="button" class="ac-thing" data-state="${l.state}" aria-pressed="${v.picked === l.card.id}" style="--r:var(--r-${l.step.tier})"><span class="ac-medal">${medal(l.step.tier, s, l.state === "going" ? "open" : "done")}${l.state === "done" ? check : ""}</span><b>${esc(w.name)}</b>${l.state === "waiting" ? `<span class="ac-now">${UI.claim[v.lang]}</span>` : l.state === "done" ? `<span class="ac-ok">${UI.done[v.lang]}</span>` : `<span class="ac-line">${bar(l)}<em class="ui-num">${countOf(l)}</em></span>`}</button>`;
      })
      .join("");
    return `<section class="ac-shelf"><h3>${sectionSign(s)}<span>${SECTIONS[s][v.lang]}</span><small class="ui-num">${c.done}/${c.of}</small></h3><div class="ac-things">${things}</div></section>`;
  };
  const list = (
    v.section === "all" ||
    v.section === "gifts" ||
    v.section === "secrets" ||
    v.section === "titles"
      ? sections
      : [v.section]
  )
    .map((s) => ({ s, w: tally(s, v).waits }))
    .sort((a, b) => b.w - a.w)
    .map((x) => shelf(x.s))
    .join("");
  const picked = linesOf({ ...v, section: "all" }).find(
    (l) => l.card.id === v.picked,
  );
  let bottom = foot(v);
  if (picked) {
    const w = words(picked, v);
    bottom = `<footer class="ui-panel-foot ac-foot"><span class="ac-foot-gift" aria-hidden="true">${medal(picked.step.tier, picked.card.section)}</span><div class="ui-foot-info"><b class="ui-h">${esc(w.name)}</b><small>${esc(w.goal)}</small></div>${reward(picked, v, true)}${picked.state === "waiting" ? claimButton(v) : ""}</footer>`;
  }
  return {
    body: `<div class="ac-b">${track(v)}${v.phone ? "" : sortRow(v)}${list}</div>`,
    foot: bottom,
  };
}
export const tabWord = (v: DraftView) => UI.tab[v.lang];
export const countTag = (v: DraftView) => {
  const n = waitingLines(v).length;
  return n ? tag(String(n), "new") : "";
};
/** What the Profile keeps of its list: the count, and the way to the tab. */
export function profileLink(lang: DraftLang) {
  const v: DraftView = { lang, section: "all", sort: "near", faces: [] };
  return `<div class="ac-link">${menuIcon("leaderboard")}<b>${tabWord(v)}</b><span class="ui-num">${medalsNow(v)}/${MEDALS_IN_ALL}</span>${button(UI.open[lang])}</div>`;
}
