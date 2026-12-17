import type { Mail, MailGiven } from "../../../../packages/shared/src/mail";
import { CHARACTERS } from "../../../../packages/shared/src/characters";
import { showRewardReveal, type RevealItem } from "../reward-reveal";
import { createMailbox, type MailboxStore } from "../chat/mailbox";
import { t } from "../i18n";
import { accountsUI, selected } from "./app-state";
import { toast } from "./toast";

/*
 * System mail's wiring (docs/system-mail.md): the one mailbox store, asked
 * with the signed-in account's login (accounts.ts api()), and what a claim
 * says. The chat's System tab draws it (chat-ui.ts); net/session-events.ts
 * reloads it when the server says mail came, and on sign-in.
 */

const championName = (id: string) =>
  (CHARACTERS as Record<string, { name: string } | undefined>)[id]?.name ?? id;

let store: MailboxStore | undefined;
/** The account whose mail the store holds. */
let owner: string | null = null;

export function mailbox(): MailboxStore {
  store ??= createMailbox({
    list: () => accountsUI.api("/api/mail"),
    read: (ids) => accountsUI.api("/api/mail/read", { ids }),
    claim: (id) => accountsUI.api("/api/mail/claim", { id }),
  });
  return store;
}

/**
 * Load the mail when the signed-in account changed (AccountUI's onChange,
 * which runs often: nothing then unless the account is another), or always
 * with `force` (the server said mail came). A different account's mail is
 * forgotten first; signed out, there is nothing to hold.
 */
export function refreshMail(force = false) {
  const box = mailbox();
  const id = accountsUI?.account?.id ?? null;
  if (id === owner && !force) return;
  if (id !== owner) {
    owner = id;
    box.clear();
  }
  if (!id) return;
  // Offline or an older database: the tab says so when it's opened.
  void box.load().catch(() => {});
}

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
