import type {
  ComparedCounts,
  Rankings,
} from "../../../../../packages/shared/src/rankings/api";
import {
  LADDERS,
  standingOn,
  type LadderId,
} from "../../../../../packages/shared/src/rankings/ladders";
import { button, emptyState, esc, tag } from "../../ui/components";
import { t } from "../../i18n";
import { placeCell, rowAvatar } from "../ranks-view";
import { badge } from "./badges";
import { scrolls } from "./parts";
import { countText, rankLabel } from "./words";
import { rankBadge } from "../../art/rank-badge";

/** One player on a board of friends. */
export interface BoardPlayer {
  name: string;
  avatar?: string | null;
  count: number;
  me: boolean;
  /** Their PvP rank ("Flare III"): its badge stands before their name. */
  rank?: string | null;
}
export interface PlacedPlayer extends BoardPlayer {
  /** Said in the board's upper half only: nobody is told they are last. */
  place: number | null;
  /** The player just ahead of you, and how far: on your own row. */
  ahead: { name: string; by: number } | null;
}

/**
 * Friends with something to show, and always you, the highest count first.
 * Equal counts share a place.
 */
export function placed(players: readonly BoardPlayer[]): PlacedPlayer[] {
  const rows = players
    .filter((p) => p.me || p.count > 0)
    .sort(
      (a, b) =>
        b.count - a.count ||
        Number(b.me) - Number(a.me) ||
        a.name.localeCompare(b.name),
    );
  const half = Math.ceil(rows.length / 2);
  return rows.map((p) => {
    const over = rows.filter((q) => q.count > p.count),
      place = over.length + 1,
      ahead = over.at(-1);
    return {
      ...p,
      place: place <= half && p.count > 0 ? place : null,
      ahead:
        p.me && ahead ? { name: ahead.name, by: ahead.count - p.count } : null,
    };
  });
}

/** You and your friends by one count. */
export const boardPlayers = (
  d: Rankings,
  me: { name: string; avatar?: string | null; rank?: string },
  count: (c: ComparedCounts) => number,
): BoardPlayer[] => [
  {
    name: me.name,
    avatar: me.avatar,
    rank: me.rank,
    count: count(d.me),
    me: true,
  },
  ...d.friends.map((f) => ({
    name: f.name,
    avatar: f.avatar,
    count: count(f),
    me: false,
    rank: f.rank,
  })),
];

function row(p: PlacedPlayer, i: number, ladder: LadderId | null) {
  const rank = ladder ? standingOn(ladder, p.count).now : undefined,
    color = rank ? `var(--r-${rank.tier})` : "var(--ink-3)",
    sub = p.ahead
      ? t("rankings.catch", { n: p.ahead.by, name: p.ahead.name })
      : rank
        ? rankLabel(rank)
        : ladder
          ? ""
          : countText("wins", p.count);
  const medal = ladder
    ? badge(ladder, (rank ?? LADDERS[ladder][0]).tier, {
        id: `board-${i}`,
        state: rank ? "done" : "open",
      })
    : "";
  return `<li class="rnk-person${p.me ? " is-me" : ""}">${p.place === null ? `<span class="rk-place"></span>` : placeCell(p.place)}${rowAvatar(p, color)}<span class="rnk-who"><span>${rankBadge(p.rank ?? undefined)}<b>${esc(p.name)}</b>${p.me ? tag(t("players.ranks.you"), "mark") : ""}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</span><span class="rnk-mini">${medal}</span><b class="rnk-value ui-num">${p.count}</b></li>`;
}

/** The board; `ladder` puts each player's rank on their row. */
export function friendsBoard(
  players: readonly BoardPlayer[],
  ladder: LadderId | null,
) {
  const rows = placed(players);
  if (!rows.some((p) => !p.me))
    return emptyState(
      t("rankings.board.empty"),
      t("rankings.board.empty.note"),
      button(t("players.friends"), {
        size: "s",
        icon: "friends",
        attrs: { "data-ranks-friends": true },
      }),
    );
  return scrolls(
    "ol",
    "rnk-list",
    rows.map((p, i) => row(p, i, ladder)).join(""),
    t("rankings.board"),
  );
}
