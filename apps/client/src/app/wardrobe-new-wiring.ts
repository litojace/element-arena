import { itemPlace } from "../wardrobe/item-place";
import { createNewItems, type NewItems } from "../wardrobe/new-items";
import { refreshLobby } from "../lobby/hub";
import { accountsUI } from "./app-state";
import { onHidden } from "./lifecycle";

/*
 * The Wardrobe's NEW marks' wiring (docs/wardrobe-new-marks.md): the one
 * store, asked with the signed-in account's login. account-wiring.ts tells
 * it whose marks they are and when items may have come in; the Lobby's rail
 * (lobby/hub.ts) and the Wardrobe (accounts.ts) show them.
 *
 * It asks through accounts.ts ask(), not api(): a look changes nothing any
 * other screen shows, and api() with a body throws away every screen's kept
 * copy, so the next panel would open slower.
 */

let store: NewItems | undefined;

const deviceStorage = () => {
  try {
    return localStorage;
  } catch {
    return null;
  }
};

export function wardrobeNew(): NewItems {
  if (store) return store;
  store = createNewItems({
    api: {
      list: () => accountsUI.ask("/api/wardrobe/new"),
      seen: (items) => accountsUI.ask("/api/wardrobe/seen", { items }),
    },
    shows: (id) => !!itemPlace(id),
    storage: deviceStorage(),
  });
  const made = store;
  onHidden(() => made.flush());
  made.onChange((why) => {
    refreshLobby();
    // After a tap the Wardrobe redraws itself; a new list is news to it.
    if (why === "list") accountsUI?.refreshFittingRoom();
  });
  return store;
}

/** The signed-in account may be another (AccountUI's onChange, which runs
 * often: nothing then unless it is). */
export function syncWardrobeNew() {
  wardrobeNew().setAccount(accountsUI?.account?.id ?? null);
}
