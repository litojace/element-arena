/**
 * Match history (docs/match-history.md): the Matches tab of your player
 * card and of a friend's. Markup and rules only (no DOM); match-history.ts
 * loads the pages and wires the taps.
 *
 * On top, the recent form: the last ten results as chips, the record and
 * win rate over them, and the fighter played most. Below, a row per match,
 * newest first: the result, the fighter, the mode and who it was against,
 * each round won or lost, knock-outs and damage, and the rating it moved.
 * A tap opens the full board of everyone in it, MVP marked. All, Players
 * and Bots filter the list; More loads the next page.
 */
import {
  ARENAS,
  CHARACTERS,
  normalizeCharacterId,
  type ArenaId,
} from "../../../../packages/shared/src/index";
import type {
  MatchHistory,
  MatchHistoryEntry,
  MatchHistoryKind,
  MatchHistoryPlayer,
} from "../../../../packages/shared/src/accounts";
import { fighterPortrait } from "../fighter-art";
import { serverNow } from "../server-clock";
import { avatar, button, emptyState, esc, segmented } from "../ui/components";
import { locale, t, type MessageKey } from "../i18n";

export interface HistoryState {
  kind: MatchHistoryKind;
  /** The matches loaded so far (null before the first page arrives). */
  matches: MatchHistoryEntry[] | null;
  next: MatchHistory["next"];
  totals: MatchHistory["totals"];
  rating: MatchHistory["rating"];
  /** A page is on its way. */
  loading: boolean;
  /** Why the last page didn't load. */
  problem: string;
  /** The match whose board is open. */
  open: string | null;
}
export const historyState = (): HistoryState => ({
  kind: "all",
  matches: null,
  next: null,
  totals: null,
  rating: null,
  loading: false,
  problem: "",
  open: null,
});

const KINDS: MatchHistoryKind[] = ["all", "pvp", "bot"];
type Mode = MatchHistoryEntry["mode"];
type Result = MatchHistoryEntry["result"];
const MODE = (m: Mode) => t(`players.history.mode.${m}`);
const RESULT = (r: Result) => t(`players.history.result.${r}`);
const SHORT = (r: Result) => t(`players.history.short.${r}`);
const num = (n: number) => n.toLocaleString("en-US");
/** "1 knock-out", "3 combos": a count with its word, by `key`.one/.other. */
const count = (n: number, key: "kos" | "kosShort" | "combos") =>
  t(`players.history.${key}.${n === 1 ? "one" : "other"}` as MessageKey, {
    n: num(n),
  });
/** Whose matches: yours (no owner) or a friend's, by name. */
const whose = (
  owner: string | undefined,
  mine: MessageKey,
  theirs: MessageKey,
  params: Record<string, string | number> = {},
) =>
  owner === undefined ? t(mine, params) : t(theirs, { ...params, name: owner });
const fighterName = (id: string) =>
  CHARACTERS[normalizeCharacterId(id) ?? "voltkit"]?.name ?? id;
/** Dates in the player's language (English as the US writes them). */
const dateLocale = () => (locale() === "en" ? "en-US" : locale());
export const arenaName = (id: string) => ARENAS[id as ArenaId]?.name ?? "Arena";

/** "just now", "5m ago", "3h ago", "2d ago", then the date. */
export function playedAgo(at: string, now = serverNow()) {
  const time = Date.parse(at);
  const s = Math.max(0, (now - time) / 1000);
  if (s < 60) return t("players.history.ago.now");
  if (s < 3600) return t("players.history.ago.m", { n: Math.floor(s / 60) });
  if (s < 86_400)
    return t("players.history.ago.h", { n: Math.floor(s / 3600) });
  if (s < 7 * 86_400)
    return t("players.history.ago.d", { n: Math.floor(s / 86_400) });
  return new Date(time).toLocaleDateString(dateLocale(), {
    month: "short",
    day: "numeric",
    year:
      new Date(time).getFullYear() === new Date(now).getFullYear()
        ? undefined
        : "numeric",
  });
}

/** Who the match was against, in a few words. */
export function opponents(m: MatchHistoryEntry) {
  const others = m.players.filter((p) => p.team !== m.team);
  if (m.bot) return t(`players.history.vsBot.${m.bot}`);
  if (!others.length) return "";
  if (others.length === 1)
    return t("players.history.vs", { name: others[0].name });
  return t("players.history.vsMore", {
    name: others[0].name,
    n: others.length - 1,
  });
}

/** The recent form: the last ten results, the record and the favourite. */
export function recentForm(matches: MatchHistoryEntry[]) {
  const last = matches.slice(0, 10);
  const wins = last.filter((m) => m.result === "win").length;
  const losses = last.filter((m) => m.result === "loss").length;
  const count = new Map<string, number>();
  for (const m of last)
    count.set(m.character, (count.get(m.character) ?? 0) + 1);
  let favourite: string | null = null;
  for (const [id, n] of count)
    if (!favourite || n > count.get(favourite)!) favourite = id;
  return {
    last,
    wins,
    losses,
    rate: last.length ? Math.round((100 * wins) / last.length) : 0,
    favourite,
  };
}

/** "+16", "−12" or "±0" for the rating a match moved. */
export function ratingDelta(r: MatchHistoryEntry["rating"]) {
  if (!r) return null;
  const d = r.after - r.before;
  return {
    text: d > 0 ? `+${d}` : d < 0 ? `−${-d}` : "±0",
    cls: d > 0 ? "is-up" : d < 0 ? "is-down" : "",
  };
}

const portrait = (id: string, size: number) => {
  const c = normalizeCharacterId(id);
  return c
    ? avatar(fighterPortrait(c), { element: CHARACTERS[c].element, size })
    : avatar("", { size });
};

function form(s: HistoryState, owner: string | undefined) {
  const list = s.matches ?? [];
  if (!list.length) return "";
  const f = recentForm(list);
  const chips = f.last
    .map(
      (m) =>
        `<i class="mh-chip is-${m.result}" title="${esc(RESULT(m.result))}">${esc(SHORT(m.result))}</i>`,
    )
    .join("");
  const fav = f.favourite
    ? `<span class="mh-fav">${portrait(f.favourite, 28)}<span><small class="ui-note">${t("players.history.mostPlayed")}</small><b>${esc(fighterName(f.favourite))}</b></span></span>`
    : "";
  const label = whose(
    owner,
    "players.history.form.mine",
    "players.history.form.theirs",
    {
      n: f.last.length,
      wins: f.wins,
      losses: f.losses,
    },
  );
  return `<div class="mh-form" aria-label="${esc(label)}"><span class="mh-form-text"><small class="ui-note">${t("players.history.last", { n: f.last.length })}</small><b class="ui-num">${t("players.history.record", { wins: f.wins, losses: f.losses })} <span class="mh-rate">${f.rate}%</span></b></span><span class="mh-chips" aria-hidden="true">${chips}</span>${fav}</div>`;
}

/** "2–1": rounds won and lost, from the owner's side; "" with no rounds. */
export function roundScore(m: MatchHistoryEntry) {
  if (!m.rounds.length) return "";
  const won = m.rounds.filter((r) => r === "win").length;
  const lost = m.rounds.filter((r) => r === "loss").length;
  return `${won}–${lost}`;
}

function rounds(m: MatchHistoryEntry) {
  if (!m.rounds.length) return "";
  const won = m.rounds.filter((r) => r === "win").length;
  const lost = m.rounds.filter((r) => r === "loss").length;
  return `<span class="mh-rounds" aria-label="${esc(t("players.history.roundsTo", { won, lost }))}">${m.rounds
    .map((r) => `<i class="is-${r}"></i>`)
    .join("")}</span>`;
}

/** A board row: the fighter they played (players' own pictures are
 * creatures too, and beside a fighter's name read as that fighter). */
function boardRow(p: MatchHistoryPlayer, canOpen: boolean) {
  const who = portrait(p.character, 26);
  const name =
    canOpen && p.id && !p.owner
      ? `<button type="button" class="mh-name is-link" data-history-player="${esc(p.id)}" data-history-name="${esc(p.name)}">${esc(p.name)}</button>`
      : `<span class="mh-name">${esc(p.name)}</span>`;
  return `<li class="${p.owner ? "is-owner" : ""}">${who}<span class="mh-who">${name}<small class="ui-note">${esc(fighterName(p.character))}</small></span><span class="mh-mvp-slot">${p.mvp ? '<span class="ui-tag mh-mvp">MVP</span>' : ""}</span><span class="mh-cell" aria-label="${esc(count(p.kos, "kos"))}"><b class="ui-num">${num(p.kos)}</b></span><span class="mh-cell" aria-label="${esc(t("players.history.damageN", { n: num(p.dealt) }))}"><b class="ui-num">${num(p.dealt)}</b></span><span class="mh-cell" aria-label="${esc(count(p.combos, "combos"))}"><b class="ui-num">${num(p.combos)}</b></span></li>`;
}
/** The board's column titles, once above both sides. */
const boardHead = () =>
  `<div class="mh-board-head" aria-hidden="true"><span></span><span>${t("players.history.head.player")}</span><span></span><span title="${t("players.history.head.kosTitle")}">${t("players.history.head.kos")}</span><span title="${t("players.history.head.damageTitle")}">${t("players.history.head.damage")}</span><span title="${t("players.history.head.combosTitle")}">${t("players.history.head.combos")}</span></div>`;

/** Everyone in the match, side by side: the owner's side first. */
function board(
  m: MatchHistoryEntry,
  canOpen: (id: string) => boolean,
  owner: string | undefined,
  replay: boolean,
) {
  const teams = [...new Set(m.players.map((p) => p.team))];
  const sides = teams
    .map((team) => {
      const mine = team === m.team;
      const label =
        m.mode === "ffa"
          ? ""
          : `<small class="ui-kicker">${mine ? esc(whose(owner, "players.history.side.mine", "players.history.side.theirs")) : t("players.history.opponents")}</small>`;
      return `${label}<ul class="mh-board">${m.players
        .filter((p) => p.team === team)
        .map((p) => boardRow(p, !!p.id && canOpen(p.id)))
        .join("")}</ul>`;
    })
    .join("");
  const when = new Date(m.playedAt);
  const score = roundScore(m);
  const mvp = m.players.some((p) => p.mvp)
    ? `<p class="ui-note mh-detail-note">${m.result === "draw" ? t("players.history.mvpDraw") : t("players.history.mvpWin")}</p>`
    : "";
  // Your own bot match: play that bot again, same level (the arena is the
  // server's pick, as for any bot match).
  const again =
    replay && m.bot
      ? `<div class="mh-detail-acts">${button(t(`players.history.again.${m.bot}`), { size: "s", icon: "bot", attrs: { "data-history-replay": m.bot } })}</div>`
      : "";
  return `<div class="mh-detail" id="mh-detail-${esc(m.id)}"><p class="ui-note mh-detail-head">${esc(MODE(m.mode))} · ${esc(arenaName(m.arena))}${score ? ` · ${esc(t("players.history.rounds", { score }))}` : ""} · <time datetime="${when.toISOString()}">${esc(when.toLocaleString(dateLocale(), { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))}</time></p>${boardHead()}${sides}${mvp}${again}</div>`;
}

function row(
  m: MatchHistoryEntry,
  open: boolean,
  canOpen: (id: string) => boolean,
  now: number,
  owner: string | undefined,
  replay: boolean,
) {
  const delta = ratingDelta(m.rating);
  const score = roundScore(m);
  const mvp = m.players.some((p) => p.owner && p.mvp);
  const fighter = fighterName(m.character);
  const label = t("players.history.rowLabel", {
    result: `${RESULT(m.result)}${score ? ` ${score}` : ""}`,
    mode: MODE(m.mode),
    against: opponents(m),
    fighter,
    mvp: mvp ? t("players.history.rowMvp") : "",
    damage: num(m.dealt),
    kos: count(m.kos, "kos"),
    rating: delta ? t("players.history.rowRating", { delta: delta.text }) : "",
    when: playedAgo(m.playedAt, now),
  });
  // The rating it moved; nothing at all when it moved none (bots).
  const rating = delta
    ? `<span class="mh-delta ${delta.cls}" title="${t("players.history.ratingChange")}"><b class="ui-num">${esc(delta.text)}</b></span>`
    : `<span class="mh-delta is-none"></span>`;
  return `<li class="mh-row is-${m.result}${open ? " is-open" : ""}"><button type="button" class="mh-sum" data-history-match="${esc(m.id)}" aria-expanded="${open}" aria-controls="mh-detail-${esc(m.id)}" aria-label="${esc(label)}"><span class="mh-result"><b>${esc(RESULT(m.result))}${score ? ` <span class="mh-score ui-num">${esc(score)}</span>` : ""}</b><small>${esc(m.mode === "ffa" ? t("players.history.ffaShort") : MODE(m.mode))}${mvp ? ' · <b class="mh-mvp">MVP</b>' : ""}</small></span>${portrait(m.character, 34)}<span class="mh-main"><b>${esc(opponents(m) || fighter)}</b><small><span class="mh-fighter">${esc(fighter)} · </span><time datetime="${esc(m.playedAt)}">${esc(playedAgo(m.playedAt, now))}</time><span class="mh-arena"> · ${esc(arenaName(m.arena))}</span></small></span>${rounds(m)}<span class="mh-kda"><b class="ui-num">${esc(t("players.history.dmg", { n: num(m.dealt) }))}</b><small class="ui-num">${esc(count(m.kos, "kosShort"))}</small></span>${rating}</button>${open ? board(m, canOpen, owner, replay) : ""}</li>`;
}

export interface HistoryOptions {
  /** A friend's name, for the words around their list; unset: your own. */
  owner?: string;
  /** Your own card: an opened bot match offers to play that bot again. */
  replay?: boolean;
  /** Players whose card can be opened from the board (your friends). */
  canOpen?: (id: string) => boolean;
  now?: number;
}

/** The Matches tab: filter, recent form, the list and More. */
export function historyMarkup(s: HistoryState, o: HistoryOptions) {
  const now = o.now ?? serverNow();
  const canOpen = o.canOpen ?? (() => false);
  const filter = segmented(
    KINDS.map((id) => ({
      id,
      label: t(`players.history.kind.${id}`),
      selected: s.kind === id,
    })),
    t("players.history.show"),
    "history-kind",
  );
  let body: string;
  if (s.matches === null)
    body = s.problem
      ? emptyState(
          t("players.history.problem"),
          s.problem,
          button(t("players.retry"), {
            icon: "again",
            size: "s",
            attrs: { "data-history-retry": true },
          }),
        )
      : `<p class="ui-note mh-loading" role="status">${t("players.history.loading")}</p>`;
  else if (!s.matches.length)
    body = emptyState(
      t("players.history.empty"),
      t(`players.history.empty.${s.kind}`),
    );
  else {
    const more = s.next
      ? button(s.loading ? t("players.loading") : t("players.history.more"), {
          size: "s",
          icon: "more",
          disabled: s.loading,
          attrs: {
            "data-history-more": true,
            "aria-busy": s.loading ? "true" : undefined,
          },
        })
      : "";
    const listLabel = whose(
      o.owner,
      "players.history.list.mine",
      "players.history.list.theirs",
    );
    body = `${form(s, o.owner)}<ul class="mh-list" aria-label="${esc(listLabel)}">${s.matches
      .map((m) => row(m, s.open === m.id, canOpen, now, o.owner, !!o.replay))
      .join(
        "",
      )}</ul>${more || s.problem ? `<div class="mh-foot">${more}${s.problem ? `<p class="ui-note" role="status">${esc(s.problem)}</p>` : ""}</div>` : ""}`;
  }
  return `<div class="mh" data-history><div class="mh-head"><span class="mh-title"><h3 class="ui-h" id="mh-h">${t("players.history.title")}</h3><small class="ui-note">${t("players.history.note")}</small></span>${filter}</div>${body}</div>`;
}
