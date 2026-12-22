import { iconLabel } from "./menu-icons";
import { t, type MessageKey } from "./i18n";
import { serverText } from "./i18n/server-text";
import {
  CHARACTERS,
  type Fighter,
  type Snapshot,
} from "../../../packages/shared/src/index";
import {
  rankColor,
  type MatchReportReply,
} from "../../../packages/shared/src/accounts";

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const hex = (n: number) => `#${n.toString(16).padStart(6, "0")}`;

/** Most valuable player: most damage dealt, KOs breaking ties. */
export function mvpOf(players: Fighter[]) {
  return [...players].sort(
    (a, b) =>
      b.stats.dealt - a.stats.dealt || (b.stats.kos ?? 0) - (a.stats.kos ?? 0),
  )[0];
}

/**
 * The post-match table: one row per fighter (you first, then your side),
 * with damage dealt and taken, knockouts and signature combos.
 */
export function recapMarkup(state: Snapshot, myId: string) {
  const me = state.players.find((p) => p.id === myId);
  const team = (p: Fighter) =>
    p.team ?? (state.players.indexOf(p) % 2 === 0 ? 0 : 1);
  const order = [...state.players].sort(
    (a, b) =>
      Number(b.id === myId) - Number(a.id === myId) ||
      Number(me ? team(b) === team(me) : 0) -
        Number(me ? team(a) === team(me) : 0),
  );
  const mvp = mvpOf(state.players);
  // Teams: a firmer line where your side ends and theirs begins.
  const firstRival = me ? order.find((p) => team(p) !== team(me)) : undefined;
  const row = (p: Fighter) => {
    const c = CHARACTERS[p.character];
    const tags = [
      p.id === myId ? `<small>${escape(t("results.recap.you"))}</small>` : "",
      p.id === mvp?.id && p.stats.dealt > 0 ? '<em class="mvp">MVP</em>' : "",
    ].join("");
    return `<tr class="${p.id === myId ? "me" : ""}${p === firstRival && order.indexOf(p) > 1 ? " split" : ""} side-${team(p)}"><th scope="row"><i style="background:${hex(c.color)}"></i><span><b>${escape(p.name)}</b>${tags}<small class="who">${c.name}</small></span></th><td>${Math.round(p.stats.dealt)}</td><td>${Math.round(p.stats.received)}</td><td>${p.stats.kos ?? 0}</td><td>${p.stats.combos ?? 0}</td></tr>`;
  };
  const head = (key: "dealt" | "taken" | "kos" | "combos") =>
    `<th scope="col" title="${escape(t(`results.recap.${key}.title`))}">${escape(t(`results.recap.${key}`))}</th>`;
  return `<table class="recap"><thead><tr><th scope="col"><span class="sr-only">${escape(t("results.recap.player"))}</span></th>${head("dealt")}${head("taken")}${head("kos")}${head("combos")}</tr></thead><tbody>${order.map(row).join("")}</tbody></table>`;
}

export type RecordState =
  | { status: "pending" }
  | { status: "done"; reply: MatchReportReply }
  | { status: "unavailable"; message: string };

/** Your all-time record against each opponent (and with each partner). */
export function recordsMarkup(
  record: RecordState | undefined,
  friendIds?: Set<string>,
  /**
   * What the result sheet already shows elsewhere and leaves out here: the
   * rating (its rank tile, result-rewards.ts) and Add friend (the button
   * beside Rematch, for a single opponent).
   */
  show: { rating?: boolean; addFriend?: boolean } = {},
) {
  if (!record) return "";
  if (record.status === "pending")
    return `<p class="records muted">${escape(t("results.records.saving"))}</p>`;
  if (record.status === "unavailable")
    return `<p class="records muted is-error">${escape(serverText(record.message))}</p>`;
  const { reply } = record;
  const lines = reply.records.map((r) => {
    if (!r.wins && !r.losses && r.together)
      // The line is plain text; its params carry the escaped name and the bold number.
      return `<span>${t(
        r.together === 1
          ? "results.records.together.one"
          : "results.records.together.other",
        { name: escape(r.name), n: `<b>${r.together}</b>` },
      )}</span>`;
    return `<span>${t("results.records.vs", {
      name: escape(r.name),
      score: `<b>${r.wins}–${r.losses}</b>`,
    })}</span>`;
  });
  // Your rating change from this match (once it's confirmed).
  const rating = reply.rating;
  if (show.rating !== false && rating && rating.before !== undefined) {
    const delta = rating.rating - rating.before;
    lines.unshift(
      `<span class="rating-change">${t("results.records.rating", { rating: `<b>${rating.rating}</b>` })} <em class="${delta >= 0 ? "up" : "down"}">${delta >= 0 ? "+" : "−"}${Math.abs(delta)}</em> · <i style="color:${rankColor(rating.rank)}">${escape(rating.rank)}</i>${rating.placementLeft ? ` · ${escape(t("results.records.placementLeft", { n: rating.placementLeft }))}` : ""}</span>`,
    );
  }
  // Add the people you just played as friends (it's fine if you already are).
  const add = (show.addFriend === false ? [] : reply.records)
    .filter((r) => !friendIds?.has(r.id))
    .map(
      (r) =>
        `<button type="button" class="quiet small add-friend" data-add-friend="${escape(r.id)}">${iconLabel("add-friend", t("results.records.addFriend", { name: escape(r.name) }))}</button>`,
    )
    .join("");
  if (add) lines.push(add);
  const note = reply.confirmed
    ? ""
    : `<span class="muted">${escape(t("results.records.unconfirmed"))}</span>`;
  return lines.length || note
    ? `<p class="records">${lines.join("")}${note}</p>`
    : "";
}

/** Free-for-all result: everyone's round wins, most first. */
export function standingsMarkup(state: Snapshot, myId: string) {
  const places: MessageKey[] = [
    "results.standings.place.1",
    "results.standings.place.2",
    "results.standings.place.3",
    "results.standings.place.4",
  ];
  const you = escape(t("results.recap.you"));
  const order = [...state.players].sort(
    (a, b) =>
      (state.scores[b.id] ?? 0) - (state.scores[a.id] ?? 0) ||
      Number(b.id === state.winner) - Number(a.id === state.winner),
  );
  // The name in its own <bdi>, so on the results card (match-sheet.css) a
  // long one gives way before "you" does; place-N gives the top three
  // their medal colours there.
  return `<div class="standings-card"><p class="standings-head" aria-hidden="true"><span>${escape(t("results.standings.place"))}</span><span>${escape(t("results.standings.wins"))}</span></p><ol class="standings" aria-label="${escape(t("results.standings.aria"))}">${order
    .map(
      (p, i) =>
        `<li class="place-${i + 1}${p.id === myId ? " me" : ""}"><span>${escape(places[i] ? t(places[i]) : t("results.standings.place.n", { n: i + 1 }))}</span><b><bdi>${escape(p.name)}</bdi>${p.id === myId ? ` <small>${you}</small>` : ""}</b><em>${state.scores[p.id] ?? 0}</em></li>`,
    )
    .join("")}</ol></div>`;
}
