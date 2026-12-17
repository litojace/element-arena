import type { Mail, MailGiven } from "../../../../packages/shared/src/mail";
import { CHARACTERS } from "../../../../packages/shared/src/characters";
import { showRewardReveal, type RevealItem } from "../reward-reveal";
import { t } from "../i18n";
import { selected } from "./app-state";
import { toast } from "./toast";

/*
 * What a System mail claim shows (docs/system-mail.md): the reward reveal
 * every reward uses, one card for the coins, the Void Shards, each item
 * and each title, then a note naming what the player already had.
 */

const championName = (id: string) =>
  (CHARACTERS as Record<string, { name: string } | undefined>)[id]?.name ?? id;

/** A claim's coins, shards, items and titles as reward cards (the reward
 *  reveal every other reward uses), each with the mail it came from. */
export function claimCards(given: MailGiven, from: string): RevealItem[] {
  const cards: RevealItem[] = [];
  if (given.coins)
    cards.push({
      id: "mail-coins",
      slot: "coins",
      name: t("chat.mail.got.coins", { n: given.coins.toLocaleString() }),
      source: from,
      color: "var(--gold)",
    });
  if (given.shards)
    cards.push({
      id: "mail-shards",
      slot: "shards",
      name: t("chat.mail.got.shardsFor", {
        n: given.shards.amount.toLocaleString(),
        name: championName(given.shards.champion),
      }),
      source: from,
      color: "var(--tx-new)",
    });
  for (const item of given.items)
    cards.push({
      id: item.id,
      slot: (item.slot ?? "skin") as RevealItem["slot"],
      name: item.name,
      source: from,
    });
  for (const title of given.titles)
    cards.push({
      id: title.id,
      slot: "title",
      name: title.name,
      title: title.name,
      source: from,
    });
  return cards;
}

/** Show what a claim gave; say what was already yours. */
export function sayClaimed(given: MailGiven, mail: Mail) {
  const cards = claimCards(given, mail.title);
  const owned = given.alreadyOwned.length
    ? t("chat.mail.got.alreadyYours", { names: given.alreadyOwned.join(", ") })
    : "";
  if (!cards.length) {
    toast(owned || t("chat.mail.got.nothing"), "ok");
    return;
  }
  void showRewardReveal(cards, selected).then(() => {
    if (owned) toast(owned);
  });
}
