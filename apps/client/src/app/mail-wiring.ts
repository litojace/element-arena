import { createMailbox, type MailboxStore } from "../chat/mailbox";
import { accountsUI } from "./app-state";

/*
 * System mail's wiring (docs/system-mail.md): the one mailbox store, asked
 * with the signed-in account's login (accounts.ts api()). The chat's System
 * tab draws it (chat-ui.ts); net/session-events.ts reloads it when the
 * server says mail came, and account-wiring.ts on sign-in. What a claim
 * shows is mail-claimed.ts. No stylesheet comes through here: it is
 * imported early, and the cascade's order is fixed (css-order.txt).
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
