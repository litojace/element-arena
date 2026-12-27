import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  MASTERY_REWARDS,
  MASTERY_TIERS,
} from "../../../../../packages/shared/src/accounts";
import { groundHeight } from "../../../../../packages/shared/src/world-art";
import { groundEllipse, type SkinLook } from "../../creature-design";
import { fighterCardPicture } from "../../fighter-art";
import { titleTag } from "../../title-tag";
import { t, translated } from "../../i18n";
import { bar, button, esc, price, shardPrice } from "../../ui/components";
import { badgeImage, tierColor } from "./mastery-badge";
import type { MasteryEntry, MasteryTier, TierName } from "./mastery-model";

/** What the Mastery tab draws from. */
export interface MasteryData {
  entries: MasteryEntry[];
  /** The fighter you'd play now: a new player's first goal. */
  lobbyFighter: CharacterId;
  /** The skin each fighter wears (the pictures the game already made). */
  looks?: Partial<Record<CharacterId, SkinLook | null>>;
  /** The fighter whose detail is open. */
  open: CharacterId | null;
  /** Whether a fighter's page can be opened from here. */
  pages: boolean;
}

/** A mastery tier's name (Bronze…Crystal) in the player's language. */
export const masteryName = (name: string) =>
  translated(`players.mastery.tier.${name}`, name);
const plural = (key: "left" | "wins" | "matches", n: number) =>
  t(n === 1 ? `players.mastery.${key}.one` : `players.mastery.${key}.other`, {
    n,
  });
const leftText = (e: MasteryEntry) => plural("left", e.left);
export const winsText = (n: number) => plural("wins", n);
const matchesText = (n: number) => plural("matches", n);

/** "28/30" toward the next tier; at the top, every match that counted. */
export const countText = (e: MasteryEntry) =>
  e.next ? `${e.counted}/${e.next.matches}` : String(e.counted);

/** The tier's color for what is inside (cream before Bronze). */
export const tierStyle = (tier: MasteryTier | null) =>
  tier ? ` style="--tier:${tierColor(tier.name)}"` : "";

/** A fight's fighter is drawn at 0.7 of its art; the ring round its feet is
 * 86 px across there (battle/arena-scene.ts, "Mastery flair"). */
const RING = 86 / 0.7;
const GLOW = 90 / 0.7;

/**
 * A fighter standing on its mastery ring, as a match shows it: the same
 * ring, size against the body and tilt; Gold and Crystal glow. Before
 * Bronze the ring is a dashed outline, waiting.
 */
export function onRing(e: MasteryEntry, look?: SkinLook | null) {
  const { cx, cy } = groundEllipse(e.id);
  const oval = (width: number, cls: string) =>
    `<ellipse class="${cls}" cx="${cx}" cy="${cy.toFixed(1)}" rx="${(width / 2).toFixed(1)}" ry="${(groundHeight(width) / 2).toFixed(1)}"/>`;
  const glows = e.tier?.name === "Gold" || e.tier?.name === "Crystal";
  return `<span class="ms-stand${e.tier ? "" : " is-new"}" aria-hidden="true"><svg class="ms-ring" viewBox="0 -12 200 202">${glows ? oval(GLOW, "ms-ring-glow") : ""}${oval(RING, "ms-ring-line")}</svg>${fighterCardPicture(e.id, look)}</span>`;
}

/** The bar toward the next tier (full at the top). */
export const goalBar = (e: MasteryEntry) =>
  bar(e.next ? e.counted : 1, e.next?.matches ?? 1, {
    label: e.next
      ? t("players.mastery.toward", { tier: masteryName(e.next.name) })
      : t("players.mastery.top"),
    color: "var(--tier)",
  });

/** "2 to go" and the badge it is to. */
export const goalText = (e: MasteryEntry) =>
  e.next
    ? `<b class="ms-goal-left">${esc(leftText(e))}</b><span class="ms-goal-to">${badgeImage(e.next.name)}<span>${esc(masteryName(e.next.name))}</span></span>`
    : `<b class="ms-goal-left">${esc(t("players.mastery.top"))}</b>`;

/** What a tier pays: coins, that fighter's Void Shards. */
export function reward(tier: TierName) {
  const { coins, shards } = MASTERY_REWARDS[tier];
  return `<span class="ms-pay">${price(coins)}${shards ? shardPrice(shards) : ""}</span>`;
}

/** The title Crystal gives, in its own look (the fighter's color). */
const masterTitle = (id: CharacterId) =>
  titleTag(
    `${CHARACTERS[id].name} Master`,
    `#${CHARACTERS[id].color.toString(16).padStart(6, "0")}`,
    { fit: true, still: true },
  );

/** The four tiers with how many fighters stand on each. */
export function tallyMarkup(tally: { tier: MasteryTier; fighters: number }[]) {
  return `<ul class="ms-tally" aria-label="${t("players.mastery.tally")}">${[
    ...tally,
  ]
    .reverse()
    .map(
      ({ tier, fighters }) =>
        `<li class="${fighters ? "" : "is-none"}"${tierStyle(tier)} title="${esc(masteryName(tier.name))}">${badgeImage(tier.name, fighters > 0)}<b class="ui-num">${fighters}</b><span class="sr-only">${esc(masteryName(tier.name))}</span></li>`,
    )
    .join("")}</ul>`;
}

/**
 * A fighter's road: the four tiers in order, each with the matches it
 * takes and what it pays, the line between them filled as far as you are.
 */
export function roadMarkup(e: MasteryEntry) {
  const steps = MASTERY_TIERS.map((tier, i) => {
    const from = i ? MASTERY_TIERS[i - 1].matches : 0;
    const filled =
      Math.max(0, Math.min(1, (e.counted - from) / (tier.matches - from))) *
      100;
    const reached = e.counted >= tier.matches;
    const next = e.next === tier;
    const title = MASTERY_REWARDS[tier.name].title
      ? `<small class="ms-step-title">${masterTitle(e.id)}</small>`
      : "";
    const state = reached
      ? t("players.mastery.reached")
      : matchesText(tier.matches);
    return `<li class="ms-step${reached ? " is-reached" : next ? " is-next" : ""}" style="--tier:${tierColor(tier.name)};--p:${filled.toFixed(0)}%"><span class="ms-step-badge">${badgeImage(tier.name, reached)}</span><b class="ms-step-name">${esc(masteryName(tier.name))}</b><small class="ms-step-need">${reached ? '<span class="ms-tick" aria-hidden="true">✓</span>' : ""}${esc(state)}</small>${reward(tier.name)}${title}</li>`;
  }).join("");
  return `<ol class="ms-road" aria-label="${t("players.mastery.road")}">${steps}</ol>`;
}

/** "14 matches": the number large, never parted from its word. */
const fact = (n: number, word: "match" | "win") =>
  `<span class="ms-fact"><b class="ui-num">${n}</b> ${t(n === 1 ? `players.mastery.unit.${word}` : word === "match" ? "players.mastery.unit.matches" : "players.mastery.unit.wins")}</span>`;

/** Matches and wins (nothing before the first match), and why the badge
 * counts fewer when Easy bots don't. */
export function recordMarkup(e: MasteryEntry) {
  if (!e.matches) return "";
  const note =
    e.counted < e.matches
      ? `<small class="ui-note">${t("players.mastery.counted", { n: e.counted })}</small>`
      : "";
  return `<div class="ms-record">${fact(e.matches, "match")}${fact(e.wins, "win")}${note}</div>`;
}

export const fighterPageButton = (id: CharacterId) =>
  button(t("players.mastery.page"), {
    size: "s",
    attrs: { "data-mastery-page": id },
  });

/** Everything a tile says, in one line, for a screen reader. */
export function entryLabel(e: MasteryEntry) {
  const facts = {
    fighter: CHARACTERS[e.id].name,
    mastery: e.tier
      ? t("players.mastery.of", { tier: masteryName(e.tier.name) })
      : t("players.mastery.none"),
    played: e.matches,
    won: e.wins,
  };
  return e.next
    ? t("players.mastery.labelNext", {
        ...facts,
        left: e.left,
        next: masteryName(e.next.name),
      })
    : t("players.mastery.label", facts);
}
