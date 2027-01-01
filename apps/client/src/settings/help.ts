import { playerLevel } from "../../../../packages/shared/src/journey";
import {
  connected,
  myId,
  reducedMotion,
  setTour,
  setTourTimer,
  state,
  tour,
  tourTimer,
  watching,
} from "../app/app-state";
import { usingPad } from "../battle/battle-state";
import {
  actionLabel,
  controlPrefs,
  movementLabel,
  SKILL_ACTIONS,
  skillLabels,
} from "../controls";
import { PAD_LABELS, type PadAction } from "../gamepad";
import {
  type HelpControls,
  type HelpGo,
  type HelpState,
  type HelpTopicId,
  howToPlayMarkup,
} from "../how-to-play";
import {
  loadTour,
  runTour,
  saveTour,
  TOUR_STEPS,
  tourDue,
  type TourEnd,
  tourFromServer,
} from "../hub-tour";
import { t } from "../i18n";
import { hubScene, lobby, screenInFront, setHubScene } from "../lobby/hub";
import { lobbyAction, lobbyPlay, playModes } from "../lobby/menu";
import {
  firstBattleAhead,
  startTraining,
  trainingDue,
  trainingOwed,
} from "../training/training-entry";
import { party } from "../party/party";
import type { AccountUI } from "../accounts";
import type { HelpDeps as Deps } from "../main";

/*
 * How to play and the tour (docs/code-health-plan.md, step C9): How to
 * play's topics and controls, its links (helpGo), Getting started again
 * (openGuide), and the Lobby tour, asked once per account (startTour,
 * maybeStartTour). Moved out of main.ts as it was. What it uses of main.ts
 * is handed over once by main.ts (bindHelp), under the names it always
 * used; accountsUI, which main.ts sets later, is read through a getter.
 */

// main.ts's part, bound once by bindHelp.
let $!: Deps["$"],
  toast!: Deps["toast"],
  touch!: Deps["touch"],
  guide!: Deps["guide"],
  dialog!: Deps["dialog"],
  showControls!: Deps["showControls"],
  accountsUI!: () => AccountUI;
export function bindHelp(deps: Deps) {
  ({ $, toast, touch, guide, dialog, showControls, accountsUI } = deps);
}

/**
 * How to play (how-to-play.ts): the topic and device it shows.
 * Live binding: written only here; main.ts reads it.
 */
export let helpState: HelpState | undefined;
/** What the account said about its tour (asked once per account). */
let tourAsked: { account: string; answered: boolean } | undefined;
/** Getting started again (Settings → Help, How to play's footer). */
export function openGuide() {
  if (!accountsUI().ensurePlayer()) return;
  if (myId) return toast(t("hub.toast.finishRoomFirst"), "warn");
  $<HTMLDialogElement>("dialog").close();
  guide.reopen();
}
export function helpControls(): HelpControls {
  const bindings = controlPrefs().bindings;
  const pad = (a: PadAction) => PAD_LABELS[a];
  return {
    device: touch.enabled && !usingPad ? "touch" : usingPad ? "pad" : "keys",
    keys: {
      move: movementLabel(bindings),
      basic: actionLabel(bindings, "basic"),
      skills: skillLabels(bindings).join(" "),
      dash: actionLabel(bindings, "dash"),
      jump: actionLabel(bindings, "jump"),
    },
    pad: {
      move: "L-STICK",
      basic: pad("basic"),
      skills: SKILL_ACTIONS.map((a) => PAD_LABELS[a]).join(" "),
      dash: pad("dash"),
      jump: pad("jump"),
    },
    preview: controlPrefs().cast === "preview",
  };
}
export function showHowToPlay(topic: HelpTopicId = "basics") {
  const controls = helpControls();
  const inHub = !myId && !state && !watching && !!accountsUI()?.account;
  helpState = {
    topic,
    device: controls.device,
    canTour: inHub,
    canGo: inHub,
  };
  dialog(howToPlayMarkup(helpState, controls));
}
/** A How to play card's Go: the screen it is about, from the hub. */
export function helpGo(to: HelpGo) {
  if (myId) return toast(t("hub.toast.finishRoomFirst"), "warn");
  if (to === "plaza") return setHubScene("plaza");
  // Once more, for no reward; a new player's own is their first battle.
  if (to === "training") return void startTraining(!trainingDue());
  if (to === "practice") return void lobbyPlay("practice");
  if (hubScene !== "lobby") setHubScene("lobby");
  // The modes: PLAY's mode screen (play-modes.ts). Raids and the Spire
  // open straight (their cards say "Open Raids"), though the Lobby's only
  // way to them is PLAY's tiles now (6 Dec 2026).
  if (to === "play") return requestAnimationFrame(() => playModes("quick"));
  if (to === "controls") return showControls();
  lobbyAction(to);
}
/** The Lobby lays itself out first, and glides in (ms). */
const SETTLE_MS = 900;
/** Nothing is over the Lobby. (A new guest answers their guest pass warning
 *  first; the rest follows: owner, 22 Nov 2026, it opened over the warning.) */
const nothingOverLobby = () =>
  !!lobby &&
  !myId &&
  !$<HTMLDialogElement>("dialog").open &&
  !screenInFront() &&
  !document.querySelector("[data-ui-confirm]") &&
  !accountsUI()?.guestWarningPending;
/** `show`, once the Lobby is there and if nothing came over it. */
function onTheLobby(show: () => void, wait = SETTLE_MS) {
  if (hubScene !== "lobby") setHubScene("lobby");
  clearTimeout(tourTimer);
  setTourTimer(
    setTimeout(() => {
      setTourTimer(undefined);
      if (nothingOverLobby()) show();
    }, wait),
  );
}
/** Start it now (replay), or when it is due for a new account. */
export function startTour(replay = false) {
  const account = accountsUI()?.account?.id;
  if (!account || tour?.open) return;
  onTheLobby(
    () =>
      setTour(
        runTour({
          reduced: reducedMotion,
          onEnd: (result, reached) => {
            setTour(undefined);
            saveTour(account, result);
            // Kept with the account too (another device won't show it), and
            // counted for the new-player funnel (docs/player-funnel.md).
            const end: TourEnd = {
              result,
              reached,
              steps: TOUR_STEPS.length,
              replay,
            };
            accountsUI()
              .api("/api/account/tour", end)
              .catch(() => {
                /* Kept on this device; the account learns next time. */
              });
          },
        }),
      ),
    replay ? 250 : SETTLE_MS,
  );
}
/** A new player's first battle is the training, and the tour comes after it
 *  (owner, 1 Jan 2027: "Tập trước"); with a friend, the friend comes first. */
async function playFirstBattle() {
  const owed = await trainingOwed();
  if (!nothingOverLobby()) return;
  if (!owed) return firstBattleAhead() ? undefined : startTour();
  if ((party?.members.length ?? 0) > 1) return startTour();
  // (Connected, the Lobby asks again.)
  if (!connected) return;
  await startTraining();
  // It couldn't be opened: PLAY tries again, and the Lobby is explained.
  if (!myId) startTour();
}
/** A new account's first Lobby: the training match, then the tour, once. */
export function maybeStartTour() {
  const account = accountsUI()?.account?.id;
  if (!account || tour?.open || tourTimer !== undefined) return;
  const journey = accountsUI().economy?.journey;
  const level = journey ? playerLevel(journey.xp).level : undefined;
  if (!tourDue(loadTour(account), level)) return;
  // This browser hasn't seen it end; ask the account (another device may
  // have), once, and decide when it answers. No answer: show it.
  if (tourAsked?.account !== account) {
    tourAsked = { account, answered: false };
    const asked = tourAsked;
    accountsUI()
      .api("/api/account/tour")
      .then(
        (body) => {
          const ended = tourFromServer(body);
          if (ended) saveTour(account, ended);
        },
        () => {},
      )
      .finally(() => {
        asked.answered = true;
        if (tourAsked === asked) maybeStartTour();
      });
    return;
  }
  if (!tourAsked.answered) return;
  if (firstBattleAhead()) onTheLobby(() => void playFirstBattle());
  else startTour();
}
