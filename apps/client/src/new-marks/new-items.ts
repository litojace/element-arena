/**
 * Which of your things are NEW (docs/new-marks.md): the list the
 * server last sent, less what you have looked at since. The server
 * decides what is new, so the marks follow the account to another device.
 *
 * A look counts here at once and reaches the server a moment later, several
 * together. Until the server has it, it is kept on this device per account:
 * a failed send, or the app closed too soon, neither loses it nor brings the
 * mark back. Requests go out one at a time, so an older answer never lands
 * on top of a newer one.
 */
import {
  ITEMS_SEEN_MAX,
  newItemsSchema,
} from "../../../../packages/shared/src/new-marks";

export interface NewItemsApi {
  /** GET /api/new-items. */
  list(): Promise<unknown>;
  /** POST /api/new-items/seen: answers what is still new. */
  seen(items: string[]): Promise<unknown>;
}
export interface NewItemsOptions {
  api: NewItemsApi;
  /** Does this build have a picker that shows the item? Others leave no mark. */
  shows(id: string): boolean;
  /** Where looks wait for the server (localStorage; null: nowhere). */
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null;
}
/** Why the marks changed: you looked at something, or the server said so. */
export type NewItemsChange = "looked" | "list";

export interface NewItems {
  /** Your items not looked at yet (the same set until it changes). */
  ids(): ReadonlySet<string>;
  /** Whose marks these are; null (signed out) forgets the last player's. */
  setAccount(id: string | null): void;
  /** Ask the server again (and send what waits). Never throws. */
  reload(): Promise<void>;
  /**
   * You looked at these. `sure`: they are yours, though this device may not
   * have heard they are new yet (just bought, or worn from a reward).
   */
  looked(ids: readonly string[], sure?: boolean): void;
  /** Send what waits now (the app goes to the background). */
  flush(): void;
  onChange(listener: (why: NewItemsChange) => void): void;
}

/** Looks wait this long for more to go with them. */
export const LOOKS_WAIT_MS = 1500;
const storageKey = (account: string) => `ea-items-looked:${account}`;

export function createNewItems(options: NewItemsOptions): NewItems {
  const { api, shows, storage } = options;
  const listeners: ((why: NewItemsChange) => void)[] = [];
  let account: string | null = null;
  /** The server's last list; null before the first. */
  let listed: string[] | null = null;
  /** Looked at here, not yet known to the server. */
  let waiting = new Set<string>();
  let fresh: ReadonlySet<string> = new Set();
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** The request under way, and whether another is wanted after it. */
  let asking: Promise<void> | null = null;
  let again = false;

  function update(why: NewItemsChange) {
    const next = new Set(
      (listed ?? []).filter((id) => !waiting.has(id) && shows(id)),
    );
    if (next.size === fresh.size && [...next].every((id) => fresh.has(id)))
      return;
    fresh = next;
    for (const listener of listeners) listener(why);
  }
  function restore(owner: string) {
    try {
      const kept: unknown = JSON.parse(
        storage?.getItem(storageKey(owner)) ?? "[]",
      );
      return new Set(newItemsSchema.parse(kept));
    } catch {
      // Unreadable: those marks show once more, nothing else is lost.
      return new Set<string>();
    }
  }
  function keep(owner: string) {
    try {
      if (waiting.size)
        storage?.setItem(storageKey(owner), JSON.stringify([...waiting]));
      else storage?.removeItem(storageKey(owner));
    } catch {
      /* Storage is full or off: the looks still go out from memory. */
    }
  }

  /** One request: what waits if anything does (its answer is the list too). */
  async function ask(owner: string) {
    const sent = [...waiting].slice(0, ITEMS_SEEN_MAX);
    const answer = newItemsSchema.parse(
      await (sent.length ? api.seen(sent) : api.list()),
    );
    if (account !== owner) return;
    listed = answer;
    for (const id of sent) waiting.delete(id);
    if (sent.length) keep(owner);
    if (waiting.size) again = true;
    update("list");
  }
  function reload(): Promise<void> {
    clearTimeout(timer);
    timer = undefined;
    if (asking) {
      again = true;
      return asking;
    }
    asking = (async () => {
      do {
        again = false;
        const owner = account;
        if (!owner) return;
        try {
          await ask(owner);
        } catch {
          // Offline, or a server without the marks: the looks stay kept and
          // go with the next reload. Another player signed in: theirs next.
          if (account === owner) return;
        }
      } while (again);
    })().finally(() => {
      asking = null;
    });
    return asking;
  }

  return {
    ids: () => fresh,
    setAccount(id) {
      if (id === account) return;
      account = id;
      clearTimeout(timer);
      timer = undefined;
      listed = null;
      waiting = id ? restore(id) : new Set();
      update("list");
      if (id) void reload();
    },
    reload,
    looked(ids, sure = false) {
      const looks = ids.filter(
        (id) =>
          !waiting.has(id) &&
          // No list yet, or a newer one on its way: it may be new.
          (sure || !listed || !!asking || listed.includes(id)),
      );
      if (!account || !looks.length) return;
      for (const id of looks) waiting.add(id);
      keep(account);
      timer ??= setTimeout(() => void reload(), LOOKS_WAIT_MS);
      update("looked");
    },
    flush() {
      if (waiting.size) void reload();
    },
    onChange: (listener) => void listeners.push(listener),
  };
}
