import { avatarImage } from "../../apps/client/src/portraits";
import { titleName } from "../../apps/client/src/cosmetic-names";
import { esc, segmented, tag } from "../../apps/client/src/ui/components";
import { menuIcon } from "../../apps/client/src/menu-icons";
import { badge } from "./badges";
import {
  LADDERS,
  rankAfter,
  rankAt,
  type LadderId,
  type LadderRank,
} from "./ladders";
import { MINE, type Person } from "./player";
import { NEW_NAMES, UI, UNITS, type DraftLang } from "./words";

/** Pieces both directions are built from: markup only. */
export const tell = (
  words: Record<DraftLang, string>,
  lang: DraftLang,
  o: Record<string, string | number> = {},
) =>
  Object.entries(o).reduce(
    (s, [k, v]) => s.replace(`{${k}}`, String(v)),
    words[lang],
  );
/** A rank in the player's language: a new name, or the game's own title. */
export const rankName = (name: string, lang: DraftLang) =>
  NEW_NAMES[name]?.[lang] ?? titleName(name);
export const clock = (s: number) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export const check = `<span class="rd-check">${menuIcon("check")}</span>`;
export const bar = (value: number, color: string) =>
  `<span class="rd-bar" style="--r:${color}"><i style="width:${Math.min(100, value * 100).toFixed(1)}%"></i></span>`;
export const star = (on: boolean) =>
  `<svg class="rd-star${on ? " is-on" : ""}" viewBox="-12 -12 24 24" aria-hidden="true"><path d="m0-9.500 2.800 5.900 6.400.9-4.700 4.500 1.200 6.500L0 5.200l-5.700 3.100 1.200-6.500-4.700-4.500 6.400-.9Z"/></svg>`;

/** Where the player stands on a ladder, ready to draw. */
export function standing(id: LadderId) {
  const n = MINE[id],
    now = rankAt(id, n),
    next = rankAfter(id, n),
    shown = now ?? LADDERS[id][0];
  return { n, now, next, shown, part: next ? n / next.at : 1 };
}
export const nextLine = (id: LadderId, lang: DraftLang) => {
  const s = standing(id);
  return s.next
    ? tell(UI.next, lang, {
        n: s.next.at - s.n,
        rank: rankName(s.next.name, lang),
      })
    : UI.top[lang];
};

/** One player on a board; `place` is null where no place is said. */
export function personRow(
  p: Person,
  o: {
    lang: DraftLang;
    badge: string;
    place: number | null;
    value: string;
    sub: string;
  },
) {
  const place =
    o.place === null
      ? ""
      : o.place <= 3
        ? `<i class="rk-medal is-${o.place}">${o.place}</i>`
        : o.place;
  return `<li class="rd-person${p.me ? " is-me" : ""}"><span class="rd-place ui-num">${place}</span><span class="rk-avatar rd-avatar">${avatarImage(p.avatar)}</span><span class="rd-who"><span><b>${esc(p.name)}</b>${p.me ? tag(UI.you[o.lang], "mark") : ""}</span>${o.sub ? `<small>${esc(o.sub)}</small>` : ""}</span><span class="rd-mini">${o.badge}</span><b class="rd-value ui-num">${esc(o.value)}</b></li>`;
}
/** Places on a list already in order: equal counts share one. */
export const placesOf = (rows: readonly Person[], lower = false) =>
  rows.map(
    (p) => 1 + rows.filter((q) => (lower ? q.n < p.n : q.n > p.n)).length,
  );

/** A rank of a ladder: its badge, name, goal and what it gives. */
export function rankRow(id: LadderId, r: LadderRank, lang: DraftLang) {
  const got = MINE[id] >= r.at,
    now = rankAt(id, MINE[id]) === r;
  const gives = [
    UI.badge[lang],
    r.title || r.today === "title" ? UI.titleWord[lang] : "",
  ]
    .filter(Boolean)
    .join(" + ");
  return `<li class="rd-rank${now ? " is-now" : ""}" style="--r:var(--r-${r.tier})"><span class="rd-badge">${badge(id, r.tier, got ? "done" : "open")}</span><span class="rd-who"><span><b class="rd-name">${esc(rankName(r.name, lang))}</b>${now ? tag(UI.you[lang], "mark") : ""}</span><small>${esc(tell(UNITS[id], lang, { n: r.at }))} · ${esc(gives)}</small></span>${got ? check : `<span class="rd-left ui-num">${MINE[id]}/${r.at}</span>`}</li>`;
}

/** The same rank standing beside its neighbors. */
export function roadStep(id: LadderId, r: LadderRank, lang: DraftLang) {
  const got = MINE[id] >= r.at;
  return `<li class="${rankAt(id, MINE[id]) === r ? "is-now" : ""}" style="--r:var(--r-${r.tier})"><span>${badge(id, r.tier, got ? "done" : "open")}</span><b>${esc(rankName(r.name, lang))}</b><small class="ui-num">${got ? r.at : `${MINE[id]}/${r.at}`}</small></li>`;
}

export type Scope = "ladder" | "bosses" | "friends" | "everyone" | "race";
export const scopes = (list: readonly Scope[], on: Scope, lang: DraftLang) =>
  segmented(
    list.map((id) => ({ id, label: UI[id][lang], selected: id === on })),
    UI.title[lang],
    "rdscope",
  );
