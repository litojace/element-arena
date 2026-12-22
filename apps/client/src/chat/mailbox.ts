/**
 * System mail's state on this device (docs/system-mail.md): the list the
 * server last sent, read and claimed as the server keeps them, so the
 * badge follows the account across devices. The chat's System tab draws
 * it (mailbox-view.ts); the server decides every claim.
 *
 * One store per game: `load()` on sign-in and on the "mail" socket event,
 * `markRead()` when the tab shows mail, `claim()` from a CLAIM button.
 */
import {
  mailUnseen,
  mailboxSchema,
  mailGivenSchema,
  type Mail,
  type MailGiven,
} from "../../../../packages/shared/src/mail";

export interface MailApi {
  /** GET /api/mail. */
  list(): Promise<unknown>;
  /** POST /api/mail/read. */
  read(ids: number[]): Promise<unknown>;
  /** POST /api/mail/claim. */
  claim(id: number): Promise<unknown>;
}

export interface MailboxStore {
  /** The mail as last loaded (newest first); null before the first load. */
  mail(): readonly Mail[] | null;
  /** The server's time now, from the clock offset of the last load. */
  now(): number;
  /** Unread mail, plus mail whose gift waits: the badge's count. */
  unseen(): number;
  /** Ask the server again (sign-in, the "mail" event, opening the tab). */
  load(): Promise<void>;
  /** These are on screen now: read on the server. */
  markRead(ids: number[]): void;
  /** Take one mail's gift; resolves with what it gave. */
  claim(id: number): Promise<MailGiven>;
  /** Forget everything (signed out). */
  clear(): void;
  /** Called after every change. */
  onChange(listener: () => void): void;
}

export function createMailbox(api: MailApi): MailboxStore {
  let mail: Mail[] | null = null;
  /** Server time minus this device's, from the last load. */
  let offset = 0;
  let loading: Promise<void> | null = null;
  /** Changed after a load began (a sign-out): that load's answer is dropped. */
  let generation = 0;
  const listeners: (() => void)[] = [];
  const changed = () => listeners.forEach((l) => l());
  const now = () => Date.now() + offset;

  function replace(id: number, patch: Partial<Mail>) {
    if (!mail) return;
    mail = mail.map((m) => (m.id === id ? { ...m, ...patch } : m));
  }

  return {
    mail: () => mail,
    now,
    unseen: () => (mail ? mailUnseen(mail, now()) : 0),
    load() {
      if (loading) return loading;
      const asked = generation;
      loading = api
        .list()
        .then((value) => {
          if (asked !== generation) return;
          const box = mailboxSchema.parse(value);
          offset = Date.parse(box.now) - Date.now() || 0;
          mail = box.mail;
          changed();
        })
        .finally(() => {
          loading = null;
        });
      return loading;
    },
    markRead(ids) {
      const unread = ids.filter((id) =>
        mail?.some((m) => m.id === id && !m.read),
      );
      if (!unread.length) return;
      for (const id of unread) replace(id, { read: true });
      changed();
      // Kept on the server; a failure just means it counts again next load.
      void api.read(unread).catch(() => {});
    },
    async claim(id) {
      const given = mailGivenSchema.parse(await api.claim(id));
      replace(id, {
        read: true,
        claimedAt: new Date(now()).toISOString(),
        given,
      });
      changed();
      return given;
    },
    clear() {
      generation++;
      mail = null;
      offset = 0;
      changed();
    },
    onChange(listener) {
      listeners.push(listener);
    },
  };
}
