/**
 * Ranks, PvP's page and the leaderboard (UI remodel step 6,
 * docs/ui-remodel/PLAN.md). Markup and rules only (no DOM); the panel round
 * it is rankings/shell.ts, and screens/ranks.ts wires it up.
 *
 * Your rank card on the left (tier badge, rating, best rating,
 * progress to the next rank, your shield), and on the right the rank road
 * (docs/rank-road.md: seven tiers of three steps, each tier's reward, where
 * you stand) or the leaderboard, with medals for the top three and your own
 * row pinned under it. Road / Everyone / Friends switches; the Friends
 * board comes from its own read-only endpoint. The server owns every
 * number; the season's countdown uses the server's clock.
 */
import type { CharacterId } from "@arena/shared";
import { avatarImage, framePortrait } from "../portraits";
import { photoIdOf } from "../../../../packages/shared/src/avatars";
import {
  PLACEMENT_MATCHES,
  RANK_STEPS,
  RANK_TIERS,
  SEASON_REWARD_COINS,
  rankColor,
  rankNamed,
  type FriendsBoard,
  type Leaderboard,
  type Rating,
} from "../../../../packages/shared/src/accounts";
import {
  WEEKEND_CUP,
  cupPrize,
  weekendCup,
  type WeekendCupBoard,
} from "../../../../packages/shared/src/weekend-cup";
import { badge } from "./rankings/badges";
import type { Rankings } from "../../../../packages/shared/src/rankings/api";
import { serverNow } from "../server-clock";
import { countdownText } from "../ui/countdown";
import {
  bar,
  button,
  emptyState,
  esc,
  price,
  segmented,
  shardPrice,
  tag,
} from "../ui/components";
import { menuIcon } from "../menu-icons";
import { itemFacts, type ItemPreview } from "../item-preview";
import { titleTag } from "../title-tag";
import { titleName } from "../cosmetic-names";
import { titleColorOf } from "../title-colors";
import { locale, t, t as tr } from "../i18n";
import { rankBadge, rankWords, tierBadge } from "../art/rank-badge";

/** Dates in the player's language (English as before). */
const dateLocale = () => locale();
/** "Unranked" (the server's word for a player still placing), translated;
 *  a rank's own name ("Spark II") stays a name. */
export const rankText = (name: string) =>
  name === "Unranked" ? t("players.rank.unranked") : name;

/** "2026-10" → "October 2026". */
export function seasonName(id: string) {
  const [year, month] = id.split("-").map(Number);
  if (!year || !month) return id;
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleString(dateLocale(), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export type RanksScope = "road" | "everyone" | "friends" | "season" | "cup";
export interface RanksData {
  board: Leaderboard | null;
  /** null until loaded (it loads the first time Friends is picked). */
  friends: FriendsBoard | null;
  problem?: string;
  friendsProblem?: string;
  /** The Weekend Cup's table: null until loaded (when Cup is picked). */
  cup?: WeekendCupBoard | null;
  cupProblem?: string;
  /** Your counts and your friends' (GET /api/rankings): null until loaded. */
  rankings?: Rankings | null;
  rankingsProblem?: string;
  /**
   * Your name and avatar, for your row (pinned when not in the top 20), and
   * the titles you own: a tier reached once stays ticked on the road.
   */
  me: {
    name: string;
    avatar?: string | null;
    titles?: readonly string[];
    /** Your fighter (the Cup frame's preview shows it), and what you own. */
    champion?: CharacterId;
    owned?: readonly string[];
  };
}
export interface RanksView {
  scope: RanksScope;
}

const num = (n: number) => n.toLocaleString("en-US");

/**
 * When a rated season ("2026-11") ends: the database starts the next one
 * at midnight UTC on the first of the month (migration 006).
 */
export function ratedSeasonEndsAt(season: string, now = serverNow()) {
  const [y, m] = season.split("-").map(Number);
  if (!y || !m) return now;
  return Math.max(now, Date.UTC(y, m, 1));
}
export const ratedSeasonCountdown = (season: string, now = serverNow()) =>
  countdownText(ratedSeasonEndsAt(season, now) - now);

/** Where your rating sits between your rank and the next one. */
export function rankProgress(r: Rating) {
  const placing = (r.placementLeft ?? 0) > 0;
  if (placing) {
    const played = PLACEMENT_MATCHES - (r.placementLeft ?? 0);
    return {
      value: played,
      max: PLACEMENT_MATCHES,
      text: t(
        r.placementLeft === 1
          ? "players.rank.placementToGo.one"
          : "players.rank.placementToGo.other",
        { n: r.placementLeft ?? 0 },
      ),
    };
  }
  const floor = rankNamed(r.rank)?.min ?? 0;
  if (!r.next) return { value: 1, max: 1, text: t("players.rank.top") };
  return {
    value: Math.max(0, r.rating - floor),
    max: Math.max(1, r.next.at - floor),
    text: t("players.rank.moreFor", {
      points: num(r.next.at - r.rating),
      rank: r.next.name,
    }),
  };
}

/** Your rank's badge, its step below; before the first rank a gray shield. */
const shield = (rank?: string) =>
  `<span class="rk-badge">${pvpBadge(rank, "card", "full")}</span>`;
/** PvP's picture: a rank's badge, or the crossed swords before the first. */
export const pvpBadge = (
  rank: string | undefined,
  at: string,
  size: "sign" | "full",
) =>
  rankBadge(rank, size) ||
  badge("pvp", "rare", {
    id: `${at}-pvp`,
    color: rankColor(undefined),
    state: "open",
  });

function rules() {
  const lines = [
    t("players.ranks.rules.start", {
      rating: "<b>1000</b>",
      n: PLACEMENT_MATCHES,
    }),
    t("players.ranks.rules.gain"),
    t("players.ranks.rules.count"),
    t("players.ranks.rules.road", { tiers: RANK_TIERS.length }),
    t("players.ranks.rules.shield", {
      shield: `<b>${t("players.ranks.rules.shieldWord")}</b>`,
    }),
    t("players.ranks.rules.season", {
      spark: SEASON_REWARD_COINS[2],
      legend: SEASON_REWARD_COINS[7],
    }),
  ];
  return `<details class="rk-rules"><summary>${t("players.ranks.rules")}</summary><ul>${lines.map((l) => `<li>${l}</li>`).join("")}</ul></details>`;
}

const shieldIcon = () =>
  `<svg class="rk-shield-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 20 5.6v6.1c0 5-3.4 8.4-8 9.8-4.6-1.4-8-4.8-8-9.8V5.6Z" fill="currentColor"/></svg>`;
/** The shield in hand, said in the card: what it does, in a few words. */
function shieldLine(r: Rating) {
  if (!r.shield) return "";
  return `<p class="rk-shield">${shieldIcon()}<span>${t("players.ranks.shield")}<span class="rk-shield-more"> ${t("players.ranks.shield.more")}</span></span></p>`;
}

/**
 * The season (a month) in the card: this month's best tier and what it
 * will pay at the month's end (SEASON_REWARD_COINS), then the badges of
 * the last few seasons (migration 20261202110000).
 */
export function seasonLine(r: Rating) {
  const best = r.seasonBest ?? null;
  const tier = best ? RANK_TIERS[best - 1] : null;
  const coins = best ? SEASON_REWARD_COINS[best] : 0;
  const line =
    tier && coins
      ? `<p class="ui-note rk-season-line">${t("players.ranks.season.now", { tier: `<b style="color:${tier.color}">${esc(tier.name)}</b>`, coins })}</p>`
      : `<p class="ui-note rk-season-line">${t("players.ranks.season.reach", { tier: `<b style="color:${RANK_TIERS[1].color}">${esc(RANK_TIERS[1].name)}</b>`, coins: SEASON_REWARD_COINS[2] })}</p>`;
  const badges = (r.seasons ?? []).slice(0, 4);
  return `${line}${
    badges.length
      ? `<ul class="rk-season-badges" aria-label="${t("players.ranks.season.badges")}">${badges
          .map((b) => {
            const t = RANK_TIERS[b.tier - 1];
            return t
              ? `<li style="--rank:${t.color}"><b>${esc(t.name)}</b><small>${esc(seasonShort(b.season))}</small></li>`
              : "";
          })
          .join("")}</ul>`
      : ""
  }`;
}
/** "2026-11" → "Nov 2026". */
export function seasonShort(id: string) {
  const [year, month] = id.split("-").map(Number);
  if (!year || !month) return id;
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleString(dateLocale(), {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * The Season tab: this month, its countdown and what your best tier will
 * pay at its end (or how to start), then every season badge you hold.
 */
export function seasonPanel(r: Rating | undefined, season: string) {
  const ends = ratedSeasonEndsAt(season) > serverNow();
  const head = `<p class="rk-season-head"><b>${esc(seasonName(season))}</b>${ends ? `<small>${t("players.ranks.season.endsIn", { time: esc(ratedSeasonCountdown(season)) })}</small>` : ""}</p>`;
  const body =
    !r || (r.placementLeft ?? 0) > 0
      ? `<p class="ui-note rk-season-line">${t("players.ranks.season.placing", { n: PLACEMENT_MATCHES, tier: `<b style="color:${RANK_TIERS[1].color}">${esc(RANK_TIERS[1].name)}</b>`, coins: SEASON_REWARD_COINS[2] })}</p>`
      : seasonLine(r);
  const all = r?.seasons ?? [];
  const rewards = `<ul class="rk-season-rewards" aria-label="${t("players.ranks.season.pays")}">${RANK_TIERS.slice(
    1,
  )
    .map(
      (t, i) =>
        `<li style="--rank:${t.color}"><b>${esc(t.name)}</b>${price(SEASON_REWARD_COINS[i + 2])}</li>`,
    )
    .join("")}</ul>`;
  return `<div class="rk-season" data-ranks-season>${head}${body}${
    all.length ? "" : `<p class="ui-note">${t("players.ranks.season.none")}</p>`
  }${rewards}</div>`;
}

/**
 * The Cup tab (docs/weekend-cup.md): the Weekend Cup's state on the
 * server's clock (on now, the next Golden Hour, or over), your line, what
 * each place pays, the table (placed players first, then those under 3
 * matches without a place), the rules and the weekend before's winner.
 */
export function cupStatus(now = serverNow()) {
  const c = weekendCup(now);
  if (c.on && c.hourEndsAt)
    return {
      live: true,
      text: t("players.cup.live", { time: countdownText(c.hourEndsAt - now) }),
    };
  if (c.ended) return { live: false, text: t("players.cup.final") };
  return {
    live: false,
    text: t("players.cup.next", {
      time: countdownText((c.nextAt ?? now) - now),
    }),
  };
}
function cupYou(cup: WeekendCupBoard | null | undefined) {
  const me = cup?.me;
  if (!me) return t("players.cup.you.none");
  if (me.place === null)
    return t("players.cup.you.placing", {
      points: me.points,
      n: Math.max(1, WEEKEND_CUP.minMatches - me.matches),
    });
  return t("players.cup.you.placed", {
    place: me.place,
    points: me.points,
    coins: cupPrize(me.place).coins,
  });
}
function cupRow(r: WeekendCupBoard["rows"][number]) {
  const color = "var(--tx-coin, #ffc83d)";
  const photo = r.me ? null : photoIdOf(r.avatar);
  const avatar = photo
    ? `<button type="button" class="rk-avatar is-reportable" style="--rank:${color}" data-ranks-report-photo="${photo}" data-ranks-report-name="${esc(r.name)}" aria-label="${esc(t("players.ranks.reportPhoto", { name: r.name }))}" title="${t("players.ranks.reportThis")}">${avatarImage(r.avatar)}</button>`
    : `<span class="rk-avatar" style="--rank:${color}" aria-hidden="true">${avatarImage(r.avatar)}</span>`;
  return `<li class="rk-cup-row${r.me ? " is-me" : ""}">${placeCell(r.place)}${avatar}<span class="rk-name"><span class="rk-name-top"><b>${esc(r.name)}</b>${r.me ? tag(t("players.ranks.you"), "mark") : ""}</span><small>${t("players.cup.record", { wins: r.wins, losses: r.matches - r.wins })}</small></span><span class="rk-cup-points ui-num">${t("players.cup.points", { n: r.points })}</span></li>`;
}
/**
 * What only the winner gets, under the prize chips: the Weekend Cup frame
 * round your own avatar and the title, a button that opens the frame's
 * large preview (cupFramePreview).
 */
function cupChampion(me: RanksData["me"] | undefined) {
  const frame = WEEKEND_CUP.frame;
  const yours = !!me?.owned?.includes(frame);
  return `<button type="button" class="rk-cup-champ${yours ? " is-yours" : ""}" data-cup-frame aria-haspopup="dialog"><span class="rk-cup-champ-art" aria-hidden="true">${framePortrait(avatarImage(me?.avatar), frame)}</span><span class="rk-cup-champ-text"><b>${t("players.cup.champ.head")}</b><small>${t("players.cup.champ.line", { title: esc(titleName(WEEKEND_CUP.title)) })}</small></span>${yours ? tag(t("players.cup.champ.yours"), "mark") : ""}<span class="rk-cup-champ-see">${t("players.cup.champ.see")}</span></button>`;
}

/**
 * The Weekend Cup frame in the large preview (item-preview.ts): round your
 * fighter's portrait, what 1st pays with it, how to win it, and whether it
 * is yours.
 */
export function cupFramePreview(me: RanksData["me"]): ItemPreview {
  const id = WEEKEND_CUP.frame;
  const facts = itemFacts(id);
  const prize = cupPrize(1);
  const yours = !!me.owned?.includes(id);
  return {
    art: { cosmetic: id, champion: me.champion ?? "voltkit" },
    kicker: t("players.cup.preview.kicker"),
    name: facts.name,
    kind: facts.kind,
    rarity: facts.rarity,
    facts: [
      {
        label: t("players.cup.preview.reward"),
        text: " ",
        html: `<span class="ip-reward-row">${price(prize.coins)}${shardPrice(prize.shards)}${titleTag(WEEKEND_CUP.title, titleColorOf(WEEKEND_CUP.title) ?? "#ffc83d", { wrap: true })}</span>`,
      },
      {
        label: t("players.cup.preview.how"),
        text: t("players.cup.preview.howText", { min: WEEKEND_CUP.minMatches }),
      },
      {
        label: t("players.cup.preview.only"),
        text: t("players.cup.preview.onlyText"),
      },
    ],
    state: yours
      ? { key: "owned", text: t("players.cup.preview.owned") }
      : { key: "locked", text: t("players.cup.preview.locked") },
    accent: "#ffc83d",
  };
}

export function cupPanel(
  cup: WeekendCupBoard | null | undefined,
  problem = "",
  now = serverNow(),
  me?: RanksData["me"],
) {
  const status = cupStatus(now);
  const head = `<p class="rk-cup-head"><b>${t("players.cup.title")}</b><small class="${status.live ? "is-live" : ""}">${esc(status.text)}</small></p>`;
  const when = `<p class="ui-note rk-cup-when">${t("players.cup.when")}</p>`;
  const you = `<p class="rk-cup-you">${cupYou(cup)}</p>`;
  const prizes = `<ul class="rk-cup-prizes" aria-label="${t("players.cup.pays")}">${[
    1, 2, 3, 4,
  ]
    .map((place) => {
      const p = cupPrize(place);
      const label =
        place <= 3 ? t("players.cup.place", { place }) : t("players.cup.rest");
      return `<li class="is-${place}"><b>${label}</b><span>${price(p.coins)}${p.shards ? shardPrice(p.shards) : ""}</span></li>`;
    })
    .join("")}</ul>`;
  const list = cup
    ? cup.rows.length
      ? `<ol class="rk-cup-list" data-ranks-cup-list aria-label="${t("players.cup.table")}">${cup.rows.map(cupRow).join("")}</ol>`
      : `<p class="ui-note rk-cup-empty">${t("players.cup.empty")}</p>`
    : `<p class="ui-note rk-cup-empty">${problem ? esc(problem) : t("players.ranks.loading")}</p>`;
  const rules = `<p class="ui-note rk-cup-rules">${t("players.cup.rules", {
    win: WEEKEND_CUP.win,
    loss: WEEKEND_CUP.loss,
    pair: WEEKEND_CUP.pairCap,
    min: WEEKEND_CUP.minMatches,
    title: titleTag(
      WEEKEND_CUP.title,
      titleColorOf(WEEKEND_CUP.title) ?? "#ffc83d",
      { fit: true, still: true },
    ),
  })}</p>`;
  const last = cup?.last?.winner
    ? `<p class="ui-note rk-cup-last">${t(
        cup.last.mine ? "players.cup.lastMine" : "players.cup.last",
        {
          name: `<b>${esc(cup.last.winner)}</b>`,
          place: cup.last.mine?.place ?? 0,
          coins: cup.last.mine?.coins ?? 0,
        },
      )}</p>`
    : "";
  return `<div class="rk-cup" data-ranks-cup>${head}${you}${prizes}${cupChampion(me)}${list}${last}${when}${rules}</div>`;
}

/** Your rank card: badge, rating, best, progress, your shield, the rules. */
export function rankCard(r: Rating | undefined) {
  if (!r)
    return `<aside class="rk-card" aria-label="${t("players.ranks.yours")}" style="--rank:${rankColor(undefined)}">${shield()}<b class="rk-rank">${t("players.rank.unranked")}</b><p class="ui-note rk-line">${t("players.ranks.unrated")}</p>${rules()}</aside>`;
  const placing = (r.placementLeft ?? 0) > 0;
  const p = rankProgress(r);
  const best =
    r.peak !== undefined && r.peak > r.rating
      ? ` ${t("players.ranks.best", { rating: num(r.peak) })}`
      : "";
  return `<aside class="rk-card${placing ? " is-placing" : ""}" aria-label="${t("players.ranks.yours")}" style="--rank:${rankColor(r.rank)}">${shield(placing ? undefined : r.rank)}<b class="rk-rank">${esc(rankText(r.rank))}</b><span class="rk-rating"><b class="ui-num">${num(r.rating)}</b><small>${t("players.ranks.rating")}</small></span>${bar(p.value, p.max, { label: placing ? t("players.ranks.placementPlayed") : t("players.rank.progress"), color: "var(--rank)", thick: true })}<p class="ui-note rk-line">${esc(p.text)}${esc(best)}</p>${placing ? "" : shieldLine(r)}${rules()}</aside>`;
}

/** One tier of the road, as the screen draws it. */
export interface RoadTier {
  name: string;
  color: string;
  /** The rating its first step starts at. */
  from: number;
  coins: number;
  /** Its title and coins are yours: reached now or once before. */
  earned: boolean;
  /** You stand in it; `step` is yours (0: III, 1: II, 2: I). */
  current: boolean;
  step: number | null;
}
/**
 * The road for a player: every tier, which are theirs and where they stand.
 * A placing or unrated player stands nowhere yet. Tiers at or under yours
 * are earned (the database grants them all, migration 20261127090000), and
 * so is any tier whose title you own from an earlier climb.
 */
export function roadTiers(
  r: Rating | undefined,
  titles: readonly string[] = [],
): RoadTier[] {
  const placing = !r || (r.placementLeft ?? 0) > 0;
  const mine = placing ? undefined : rankNamed(r.rank);
  return RANK_TIERS.map((t, i) => ({
    name: t.name,
    color: t.color,
    from: t.floors[0],
    coins: t.coins,
    earned: (!!mine && i <= mine.tier) || titles.includes(t.name),
    current: mine?.tier === i,
    step: mine?.tier === i ? mine.step : null,
  }));
}
/**
 * A tier's three steps, each with the rating it starts at (a wide screen
 * shows it): lit up to yours, all lit under you.
 */
function steps(t: RoadTier, tier: number, passed: boolean) {
  return `<span class="rk-steps" aria-hidden="true">${RANK_STEPS.map(
    (s, i) =>
      `<i class="${passed || (t.step !== null && i <= t.step) ? "is-on" : ""}${t.step === i ? " is-you" : ""}"><b>${s}</b><small class="ui-num">${num(RANK_TIERS[tier].floors[i])}</small></i>`,
  ).join("")}</span>`;
}
function roadRow(t: RoadTier, tier: number, passed: boolean) {
  const reward = `<span class="rk-reward${t.coins ? " has-coins" : ""}"><span class="rk-reward-title">${tr("players.ranks.title")}</span>${t.coins ? price(t.coins) : ""}</span>`;
  const state = t.earned
    ? `<span class="rk-got" role="img" aria-label="${tr("players.ranks.earned")}">${menuIcon("check")}</span>`
    : `<span class="rk-got" aria-hidden="true"></span>`;
  const step = RANK_STEPS[t.step ?? 0];
  const from = num(t.from);
  const sr = t.current
    ? tr("players.ranks.road.srYou", { step, rating: from })
    : tr("players.ranks.road.sr", { rating: from });
  // The row is a button: a tap opens its reward's large preview
  // (item-preview.ts). Its text sits inside it, so nothing covers the words
  // (text-collisions.spec.ts); the list item only holds it.
  const label = t.current
    ? tr("players.ranks.road.labelYou", { tier: t.name, step, rating: from })
    : tr("players.ranks.road.label", { tier: t.name, rating: from });
  return `<li class="rk-tier-item"><button type="button" class="rk-tier${t.current ? " is-cur" : ""}${t.earned ? " is-earned" : ""}" style="--rank:${t.color}"${t.current ? ' aria-current="true"' : ""} data-rank-tier="${tier}" aria-haspopup="dialog" aria-label="${esc(label)}"><span class="rk-gem" aria-hidden="true">${tierBadge(tier)}</span><span class="rk-tier-name"><b>${esc(t.name)}</b>${t.current ? tag(tr("players.ranks.you"), "mark") : ""}<span class="sr-only"> ${sr}</span></span><small class="rk-from ui-num" aria-hidden="true">${num(t.from)}</small>${steps(t, tier, passed)}${reward}${state}</button></li>`;
}
/**
 * A rank tier's reward in the large preview (item-preview.ts): its title
 * as worn under your name, the coins it pays, the rating it starts at and
 * whether it is yours.
 */
export function rankTierPreview(
  tier: number,
  r: Rating | undefined,
  me: RanksData["me"],
): ItemPreview | null {
  const t = roadTiers(r, me.titles)[tier];
  if (!t) return null;
  const reward = `<span class="ip-reward-row">${titleTag(t.name, titleColorOf(t.name) ?? t.color, { wrap: true })}${t.coins ? price(t.coins) : ""}</span>`;
  return {
    art: {
      title: t.name,
      avatar: me.avatar,
      name: me.name,
      color: titleColorOf(t.name) ?? t.color,
    },
    kicker: tr("players.ranks.preview.kicker", { tier: t.name }),
    name: tr("players.ranks.preview.name", { tier: t.name }),
    kind: tr("players.ranks.title"),
    facts: [
      { label: tr("players.ranks.preview.reward"), text: " ", html: reward },
      {
        label: tr("players.ranks.preview.how"),
        text: t.from
          ? tr("players.ranks.preview.reach", { rating: num(t.from) })
          : tr("players.ranks.preview.play"),
      },
      {
        label: tr("players.ranks.preview.where"),
        text: tr("players.ranks.preview.whereText"),
      },
    ],
    state: t.earned
      ? {
          key: "owned",
          text: t.current
            ? tr("players.ranks.preview.earnedYours")
            : tr("players.ranks.earned"),
        }
      : { key: "locked", text: tr("players.ranks.preview.locked") },
    accent: t.color,
    // ‹ › step along the road as it is drawn, Legend first: a row is 30 px
    // on a small phone (the whole road shows, owner), so a tap that lands
    // on a neighbour is one step from the tier meant.
    nav: {
      index: RANK_TIERS.length - 1 - tier,
      count: RANK_TIERS.length,
      noun: "tier",
      step: (by) =>
        rankTierPreview(
          (tier - by + RANK_TIERS.length) % RANK_TIERS.length,
          r,
          me,
        )!,
    },
  };
}

/**
 * The rank road: the seven tiers from Legend down to Sprout, each with its
 * three steps, the rating it starts at and its reward, and yours marked.
 */
export function roadMarkup(
  r: Rating | undefined,
  titles: readonly string[] = [],
) {
  const tiers = roadTiers(r, titles);
  const at = tiers.findIndex((t) => t.current);
  const head = `<div class="rk-road-head" aria-hidden="true"><span></span><span>${t("players.ranks.road.tier")}</span><span class="rk-from">${t("players.ranks.road.from")}</span><span class="rk-head-steps">${t("players.ranks.road.steps")}</span><span class="rk-head-reward">${t("players.ranks.preview.reward")}</span><span></span></div>`;
  return `<div class="rk-road">${head}<ol class="rk-road-list" data-ranks-road aria-label="${t("players.ranks.road")}">${tiers
    .map((t, i) => roadRow(t, i, at > i))
    .reverse()
    .join("")}</ol></div>`;
}

/** One leaderboard row (and the pinned "you" row). */
export interface BoardRow {
  place: number | null;
  name: string;
  rankName: string;
  rating: number | null;
  wins: number;
  matches: number;
  me: boolean;
  /** Under the name instead of the rank (placement). */
  sub?: string;
  /** Their avatar (avatars.ts); null or unset: the default. */
  avatar?: string | null;
}
/**
 * A row's player: their avatar in a ring of their rank's colour. Another
 * player's own picture is a button: a tap reports it (it asks first).
 */
export function rowAvatar(
  r: Pick<BoardRow, "name" | "avatar" | "me">,
  color: string,
) {
  const photo = r.me ? null : photoIdOf(r.avatar);
  return photo
    ? `<button type="button" class="rk-avatar is-reportable" style="--rank:${color}" data-ranks-report-photo="${photo}" data-ranks-report-name="${esc(r.name)}" aria-label="${esc(t("players.ranks.reportPhoto", { name: r.name }))}" title="${t("players.ranks.reportThis")}">${avatarImage(r.avatar)}</button>`
    : `<span class="rk-avatar" style="--rank:${color}" aria-hidden="true">${avatarImage(r.avatar)}</span>`;
}
export function placeCell(place: number | null) {
  if (place === null) return `<span class="rk-place ui-num">—</span>`;
  if (place <= 3)
    return `<span class="rk-place"><i class="rk-medal is-${place}" aria-label="#${place}">${place}</i></span>`;
  const text = num(place);
  return `<span class="rk-place ui-num${text.length > 4 ? " is-long" : ""}">${text}</span>`;
}
/** This month's wins–losses; a long record gets smaller type to fit. */
function wl(wins: number, losses: number) {
  const text = `${wins}–${Math.max(0, losses)}`;
  return `<span class="rk-wl ui-num${text.length > 7 ? " is-long" : ""}">${text}</span>`;
}
export function boardRow(r: BoardRow, pinned = false) {
  const color = rankColor(r.rankName);
  const sub = r.sub ?? rankText(r.rankName);
  return `<li class="rk-row${r.me ? " is-me" : ""}${pinned ? " is-pinned" : ""}${r.place !== null && r.place <= 3 ? ` is-top` : ""}"${pinned ? ` aria-label="${t("players.ranks.yourRow")}" style="--rank:${color}"` : ""}>${placeCell(r.place)}${rowAvatar(r, color)}<span class="rk-name"><span class="rk-name-top"><b>${esc(r.name)}</b>${r.me ? tag(t("players.ranks.you"), "mark") : ""}</span><small style="color:${color}">${rankWords(r.sub === undefined ? r.rankName : undefined, sub)}</small></span><span class="rk-rating-cell ui-num">${r.rating === null ? "—" : num(r.rating)}</span>${wl(r.wins, r.matches - r.wins)}</li>`;
}

/** Everyone: the top 20 by rating, the players placing, and you, pinned. */
export function everyoneRows(
  board: Leaderboard,
  myName = t("players.ranks.you"),
  myAvatar: string | null = null,
): {
  rows: BoardRow[];
  me: BoardRow;
  placing: string;
} {
  const rated = !!board.rating;
  const rows = board.rows.map((r) => ({
    place: r.rank,
    name: r.name,
    rankName: r.rankName ?? "",
    rating: rated ? (r.rating ?? null) : r.wins,
    wins: r.wins,
    matches: r.matches,
    me: r.me,
    avatar: r.me ? myAvatar : (r.avatar ?? null),
  }));
  const mine = board.rows.find((r) => r.me);
  const rating = board.rating;
  const placing = (rating?.placementLeft ?? 0) > 0;
  const me: BoardRow = {
    place: board.me?.rank ?? mine?.rank ?? null,
    name: mine?.name ?? myName,
    rankName: rating?.rank ?? mine?.rankName ?? "Unranked",
    rating: rated ? (rating?.rating ?? null) : (board.me?.wins ?? 0),
    wins: board.me?.wins ?? mine?.wins ?? 0,
    matches: board.me?.matches ?? mine?.matches ?? 0,
    me: true,
    avatar: myAvatar,
    sub: placing
      ? t("players.ranks.placing", { n: rating!.placementLeft ?? 0 })
      : !rating && !board.me
        ? t("players.ranks.join")
        : undefined,
  };
  const placingText = board.unranked?.length
    ? t("players.ranks.placingList", {
        players: board.unranked
          .map((u) =>
            t("players.ranks.placingOne", { name: u.name, n: u.left }),
          )
          .join(" · "),
      })
    : "";
  return { rows, me, placing: placingText };
}

/** Friends: you and your friends, ranked among yourselves. */
export function friendRows(
  board: FriendsBoard,
  myAvatar: string | null = null,
) {
  const rows: BoardRow[] = board.rows.map((r) => ({
    place: r.place,
    name: r.name,
    rankName: r.rankName,
    rating: r.rating,
    wins: r.wins,
    matches: r.matches,
    me: r.me,
    avatar: r.me ? myAvatar : (r.avatar ?? null),
    sub:
      r.place === null
        ? t("players.ranks.placing", { n: r.placementLeft ?? 0 })
        : undefined,
  }));
  return { rows, me: rows.find((r) => r.me)! };
}

function boardMarkup(
  rows: BoardRow[],
  me: BoardRow,
  o: { rated: boolean; empty: string; foot?: string },
) {
  const head = `<div class="rk-head" aria-hidden="true"><span>#</span><span></span><span>${t("players.ranks.head.player")}</span><span>${o.rated ? t("players.ranks.head.rating") : t("players.ranks.head.wins")}</span><span>${t("players.ranks.head.wl")}</span></div>`;
  const list = rows.length
    ? rows.map((r) => boardRow(r)).join("")
    : `<li class="rk-empty-row">${o.empty}</li>`;
  return `<div class="rk-board">${head}<ol class="rk-list" data-ranks-list aria-label="${t("players.ranks.board")}">${list}${o.foot ? `<li class="rk-foot ui-note">${esc(o.foot)}</li>` : ""}</ol><ol class="rk-pin">${boardRow(me, true)}</ol></div>`;
}

/** PvP's page in the Ranks panel (rankings/shell.ts): its five tabs. */
export function pvpPage(view: RanksView, d: RanksData) {
  const board = d.board;
  const season =
    board?.season ?? new Date(serverNow()).toISOString().slice(0, 7);
  const ends = ratedSeasonEndsAt(season) > serverNow();
  const kicker = ends
    ? t("players.ranks.kickerEnds", {
        season: seasonName(season),
        time: ratedSeasonCountdown(season),
      })
    : t("players.ranks.kicker", { season: seasonName(season) });
  const seg = segmented(
    (["road", "everyone", "friends", "season", "cup"] as const).map((id) => ({
      id,
      label: t(`players.ranks.scope.${id}`),
      selected: view.scope === id,
    })),
    t("players.ranks.scope"),
    "scope",
  );
  let side = "",
    main = "";
  if (view.scope === "cup") {
    // The Weekend Cup (docs/weekend-cup.md): its own table, loaded when
    // picked; your rank card stays on the left as on every tab.
    side = rankCard(board?.rating);
    main = cupPanel(d.cup, d.cupProblem, serverNow(), d.me);
  } else if (view.scope === "season") {
    // This season's reward and the badges of those before (migration
    // 20261202110000): the road and the card have no room for it.
    side = rankCard(board?.rating);
    main = seasonPanel(board?.rating, season);
  } else if (view.scope === "road") {
    // The road needs no board: it shows at once, yours marked once loaded.
    side = rankCard(board?.rating);
    main = roadMarkup(board?.rating, d.me.titles);
  } else if (!board) {
    side = rankCard(undefined);
    main = d.problem
      ? emptyState(
          t("players.ranks.problem"),
          d.problem,
          button(t("players.retry"), {
            icon: "again",
            size: "s",
            attrs: { "data-ranks-retry": true },
          }),
        )
      : emptyState(t("players.ranks.loading"), t("players.moment"));
  } else {
    side = rankCard(board.rating);
    if (view.scope === "everyone") {
      const e = everyoneRows(board, d.me.name, d.me.avatar ?? null);
      main = boardMarkup(e.rows, e.me, {
        rated: !!board.rating,
        empty: emptyState(
          t("players.ranks.empty"),
          t("players.ranks.empty.note", { n: PLACEMENT_MATCHES }),
        ),
        foot: e.placing,
      });
    } else if (d.friends) {
      const f = friendRows(d.friends, d.me.avatar ?? null);
      const others = f.rows.length > 1;
      main = boardMarkup(others ? f.rows : [], f.me, {
        rated: true,
        empty: emptyState(
          t("players.ranks.friendsEmpty"),
          t("players.ranks.friendsEmpty.note"),
          button(t("players.friends"), {
            size: "s",
            icon: "friends",
            attrs: { "data-ranks-friends": true },
          }),
        ),
      });
    } else
      main = d.friendsProblem
        ? emptyState(
            t("players.ranks.friendsProblem"),
            d.friendsProblem,
            button(t("players.retry"), {
              icon: "again",
              size: "s",
              attrs: { "data-ranks-retry": true },
            }),
          )
        : emptyState(t("players.ranks.friendsLoading"), t("players.moment"));
  }
  return {
    kicker,
    tools: seg,
    body: `${side}<div class="rk-main" data-ranks-main>${main}</div>`,
  };
}
