/** What each button of the results does, by its id (results/end/ names them). */
import { SPIRE_GATE_BOSS } from "../../../../../packages/shared/src/spire-gate";
import { GATE_BUTTON } from "../end/spire-end";
import { myId, state } from "../../app/app-state";
import { t } from "../../i18n";
import type { LobbyMode } from "../../lobby-screen";
import { stopWatching } from "../../party/party";
import { shareResult } from "../../share-card";
import { leaveStage, playAgain } from "../../story/story-result-actions";
import { stageWon, storyResultOf } from "../../story/story-result-store";
import { finishTraining, trainAgain } from "../../training/training-entry";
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
/** Lobby always means the Lobby, after a raid and a climb too (owner, 30 Dec). */
const exit = () => void deps.leave(false);
/** The story stage that just ended, with whether it is won. */
function endedStage() {
  const me = state?.players.find((p) => p.id === myId);
  if (!state?.story || !me)
    throw new Error(`results: room ${state?.code} has no story stage of yours`);
  return {
    ...state.story,
    room: state.code,
    won: stageWon(state, me, storyResultOf(state)),
  };
}
function stageAgain() {
  const { stageId, encore } = endedStage();
  void playAgain(stageId, encore);
}
function stageLeft() {
  const { room, stageId, won } = endedStage();
  void leaveStage(room, stageId, won);
}

/** To the page of the raid that opens the Spire's next floor. */
async function toGateRaid(play: "solo" | "party") {
  await deps.leave();
  await deps
    .accountsUI()
    .showRaids(SPIRE_GATE_BOSS, undefined, undefined, play);
}

const ACTIONS: Record<string, (value: string) => void> = {
  rematch: askAgain,
  "raid-retry": askAgain,
  "raid-lobby": toLobby,
  "raid-exit": exit,
  [GATE_BUTTON]: (play) => void toGateRaid(play === "party" ? play : "solo"),
  // A bot room has no lobby to return to.
  return: () => (state?.vsBot ? exit() : toLobby()),
  "change-fighter": () => deps.showFighterPicker(),
  "coach-practice": () => void instead("practice"),
  "coach-easier": (level) => void instead(`bot-${level}` as LobbyMode),
  "share-result": () => void share(),
  "story-again": stageAgain,
  // Both open the map; a win's waits for its stars to be saved.
  "story-continue": stageLeft,
  "story-leave": stageLeft,
  // The training match (training/): on to the fighters, or once more.
  "training-pick": () => void finishTraining(),
  "training-leave": () => void finishTraining(),
  "training-again": () => void trainAgain(),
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
