/** What each button of the results does, by its id (results/end/ names them). */
import { myId, state } from "../../app/app-state";
import { t } from "../../i18n";
import type { LobbyMode } from "../../lobby-screen";
import { stopWatching } from "../../party/party";
import { shareResult } from "../../share-card";
import type { BattleHudDeps } from "../../main";

type Deps = Pick<
  BattleHudDeps,
  | "request"
  | "leave"
  | "lobbyPlay"
  | "showFighterPicker"
  | "accountsUI"
  | "toast"
>;
let deps: Deps;
export const bindEndActions = (d: Deps) => {
  deps = d;
};

/** Leaves this bot room, then starts the other match. */
async function instead(mode: LobbyMode) {
  await deps.leave();
  void deps.lobbyPlay(mode);
}
/** The picture opens large to share or save (share-preview.ts). */
async function share() {
  if (!state) return;
  if ((await shareResult(state, myId)) === "failed")
    deps.toast(t("match.result.shareFailed"), "error");
}
const askAgain = () => void deps.request("rematch");
const toLobby = () => void deps.request("lobby");
const exit = () => void deps.leave();

const ACTIONS: Record<string, (value: string) => void> = {
  rematch: askAgain,
  "raid-retry": askAgain,
  "raid-lobby": toLobby,
  "raid-exit": exit,
  // A bot room has no lobby to return to.
  return: () => (state?.vsBot ? exit() : toLobby()),
  "change-fighter": () => deps.showFighterPicker(),
  "coach-practice": () => void instead("practice"),
  "coach-easier": (level) => void instead(`bot-${level}` as LobbyMode),
  "share-result": () => void share(),
  "watch-stop": () => void stopWatching(),
};
const ADD_FRIEND = "add-friend-";

export function pressEndButton(button: HTMLButtonElement) {
  const { id } = button,
    value = button.dataset.value ?? "";
  if (id.startsWith(ADD_FRIEND)) {
    button.disabled = true;
    void deps.accountsUI().friendRequest({ playerId: value });
    return;
  }
  const act = ACTIONS[id];
  if (!act) throw new Error(`results: no action for the button "${id}"`);
  act(value);
}
