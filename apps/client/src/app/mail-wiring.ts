import type { MailClaimResult } from "../../../../packages/shared/src/mail";
import { createMailbox, type MailboxStore } from "../chat/mailbox";
import { t } from "../i18n";
import { accountsUI } from "./app-state";
import { toast } from "./toast";

/*
 * System mail's wiring (docs/system-mail.md): the one mailbox store, asked
 * with the signed-in account's login (accounts.ts api()), and what a claim
 * says. The chat's System tab draws it (chat-ui.ts); net/session-events.ts
 * reloads it when the server says mail came, and on sign-in.
 */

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

/** "Claimed! +500 coins · +1 title", from what the server gave. */
export function claimWords(given: MailClaimResult): string {
  const parts: string[] = [];
  if (given.coins) parts.push(t("chat.mail.got.coins", { n: given.coins }));
  if (given.shards) parts.push(t("chat.mail.got.shards", { n: given.shards }));
  if (given.items)
    parts.push(
      given.items === 1
        ? t("chat.mail.got.item")
        : t("chat.mail.got.items", { n: given.items }),
    );
  if (given.titles)
    parts.push(
      given.titles === 1
        ? t("chat.mail.got.title")
        : t("chat.mail.got.titles", { n: given.titles }),
    );
  return parts.length
    ? t("chat.mail.got", { gift: parts.join(" · ") })
    : t("chat.mail.got.nothing");
}

export function sayClaimed(given: MailClaimResult) {
  toast(claimWords(given), "ok");
}
