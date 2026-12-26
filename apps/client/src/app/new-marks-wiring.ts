import { itemPlace } from "../new-marks/item-place";
import { createNewItems, type NewItems } from "../new-marks/new-items";
import { markNewDens, refreshLobby } from "../lobby/hub";
import { accountsUI } from "./app-state";
import { onHidden } from "./lifecycle";

/*
 * The NEW marks' wiring (docs/new-marks.md): the one store, asked with the
 * signed-in account's login. account-wiring.ts tells it whose marks they are
 * and when things may have come in; the Lobby's rail and dens (lobby/hub.ts),
 * the Wardrobe and the player card (accounts.ts) and the chat's stickers
 * (chat-wiring.ts) show them.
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

export function newItems(): NewItems {
  if (store) return store;
  store = createNewItems({
    api: {
      list: () => accountsUI.ask("/api/new-items"),
      seen: (items) => accountsUI.ask("/api/new-items/seen", { items }),
    },
    shows: (id) => !!itemPlace(id),
    storage: deviceStorage(),
  });
  const made = store;
  onHidden(() => made.flush());
  made.onChange((why) => {
    refreshLobby();
    markNewDens();
    accountsUI?.refreshNewTitles();
    // After a tap the Wardrobe redraws itself; a new list is news to it.
    if (why === "list") accountsUI?.refreshFittingRoom();
  });
  return store;
}

/** The signed-in account may be another (AccountUI's onChange, which runs
 * often: nothing then unless it is). */
export function syncNewItems() {
  newItems().setAccount(accountsUI?.account?.id ?? null);
}
