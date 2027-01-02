/*
 * When the Founder pack's extra coins are thanked for (iap/founder-gift.ts):
 * on a Lobby with nothing else in front, after what was already due (an
 * unlock, today's gift) and before the story's premiere.
 */
import {
  askFounderGift,
  founderGiftDue,
  showFounderGift,
} from "../iap/founder-gift";
import { accountsUI, selected } from "./app-state";
import { lobbyFree } from "./lobby-free";
import { maybeSayLobbyNote } from "./lobby-note";
import { maybeShowPremiere, premiereAhead } from "./story-intro-wiring";
import { toast } from "./toast";

const api = (path: string, body?: unknown) => accountsUI.api(path, body);

function maybeShowFounderGift() {
  const account = accountsUI?.account;
  // A guest can't buy, so there is nothing to thank for.
  if (!account || account.guest) return;
  void askFounderGift(account.id, api).then((due) => {
    if (due) showWhenFree(account.id);
  });
  showWhenFree(account.id);
}
function showWhenFree(account: string) {
  if (!founderGiftDue(account) || !lobbyFree()) return;
  // The coins may be newer than our copy of the wallet.
  void accountsUI.loadEconomy();
  void showFounderGift(account, api, selected).then(maybeShowPremiere);
}

/** What can wait, last of all that comes up on the Lobby on its own. */
export function maybeShowQuietNews() {
  maybeShowFounderGift();
  maybeShowPremiere();
  maybeSayLobbyNote(() => lobbyFree() && !premiereAhead(), toast);
}
