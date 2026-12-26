/**
 * The card that pops up with a catch: the fish in full, its name and
 * rarity, its first-catch coins, and the prize that came with it once the
 * server says it was paid (PLAZA_FISH_PRIZE), never before. It takes no
 * taps and holds nothing up: the next cast can go out under it. Styled in
 * plaza.css and themes/poster/catch-prize.css.
 */
import {
  PLAZA_FISH_RARITY,
  type PlazaFish,
  type PlazaFishPaid,
} from "../../../../packages/shared/src/plaza";
import { CHARACTERS, type CharacterId } from "../../../../packages/shared/src";
import { hubIcon } from "../hub-art/icons";
import { t } from "../i18n";
import { esc } from "../ui/components";
import { fishArt } from "./plaza-fish-art";
import { fishElement, fishName, fishRarity } from "./plaza-words";

/** How long the card stays (ms), and how long once a prize joins it. */
const STAYS = { catch: 2600, prize: 2600, shard: 4200 } as const;
/** Its fade as it goes (ms; catch-prize.css). */
const FADES = 220;

/** A prize in words: "Bonus: +5 coins". */
export function fishPrizeWords(p: PlazaFishPaid) {
  if (p.kind === "coins")
    return t("plaza.fish.prize.coins", { coins: p.amount });
  if (p.kind === "xp") return t("plaza.fish.prize.xp", { n: p.amount });
  return t("plaza.fish.prize.shard", { n: p.amount });
}
function prizeMarkup(p: PlazaFishPaid) {
  const fighter = p.champion && CHARACTERS[p.champion as CharacterId]?.name;
  const mark =
    p.kind === "coins"
      ? hubIcon("coin", "coin")
      : p.kind === "shard"
        ? '<i class="ui-shard" aria-hidden="true"></i>'
        : "";
  return `<span class="prize" data-kind="${p.kind}">${mark}<span><strong>${esc(fishPrizeWords(p))}</strong>${fighter ? `<small>${esc(t("plaza.fish.prize.for", { fighter }))}</small>` : ""}</span></span>`;
}
function cardMarkup(f: PlazaFish, first: boolean) {
  const r = PLAZA_FISH_RARITY[f.rarity];
  return `<div class="pz-catch-card${first ? " new" : ""}" data-rarity="${f.rarity}" style="--rar:${r.color}"><span class="rays" aria-hidden="true"></span>${first ? `<span class="badge">${t("plaza.fish.new")}</span>` : ""}${fishArt(f, true)}<small>${t(first ? "plaza.fish.firstCatch" : "plaza.fish.youCaught")}</small><b>${esc(fishName(f))}</b><span class="meta"><i>${fishRarity(f.rarity)}</i> · ${esc(fishElement(f))}</span>${first ? `<em>${t("plaza.coins", { coins: r.firstCoins })}</em>` : ""}</div>`;
}

export function createCatchCard(
  /** Where it pops up (plaza-markup.ts, #pz-catch). */
  box: HTMLElement,
  /** A prize whose card is gone already (or never came): said here. */
  late: (words: string) => void,
) {
  let timer = 0,
    /** The catch the card shows, by its receipt. */
    shown: string | undefined,
    /** A prize that came while its fish was still leaping. */
    early: PlazaFishPaid | null = null;
  const stay = (ms: number) => {
    clearTimeout(timer);
    box.classList.remove("going");
    timer = window.setTimeout(() => {
      shown = undefined;
      box.classList.add("going");
      timer = window.setTimeout(() => (box.hidden = true), FADES);
    }, ms);
  };
  function put(p: PlazaFishPaid) {
    box
      .querySelector(".pz-catch-card")
      ?.insertAdjacentHTML("beforeend", prizeMarkup(p));
    stay(p.kind === "shard" ? STAYS.shard : STAYS.prize);
  }
  return {
    show(f: PlazaFish, first: boolean, receipt?: string) {
      box.innerHTML = cardMarkup(f, first);
      box.hidden = false;
      shown = receipt;
      stay(STAYS.catch);
      if (early && early.receipt === receipt) put(early);
      early = null;
    },
    /** The server paid a prize. `leaping`: the fish still in the air. */
    prize(p: PlazaFishPaid, leaping: boolean) {
      if (p.receipt === shown) put(p);
      else if (leaping) early = p;
      else late(fishPrizeWords(p));
    },
    /** Leaving the Plaza. */
    clear() {
      clearTimeout(timer);
      box.hidden = true;
      shown = undefined;
      early = null;
    },
  };
}
