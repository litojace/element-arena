import { songOf } from "../music/song-turns";
import { clearPlainToast, dismissToast, toastBox } from "../app/toast";
import { maybeShowQuietNews } from "../app/founder-gift-wiring";
import { lobbyVisitBegins } from "../app/lobby-visit";
import { premiereUp } from "../app/story-intro-wiring";
import { myStoryNow, takeStoryQuip } from "../story/intro/my-moment";
import {
  askFriendsAgain,
  friendLevel,
  loadFriendsMet,
} from "../story/friends-met";
import { playModesOpen } from "../play-modes";
import { storyInFront } from "../story/story-in-front";
import { openStoryMap, storyShown } from "../story/world/story-entry";
import type { AccountPurchases } from "../../../../packages/shared/src/account-purchases";
import type { PartyState } from "../../../../packages/shared/src/accounts";
import { photoIdOf } from "../../../../packages/shared/src/avatars";
import { stickersAtHand } from "../app/chat-wiring";
import {
  dailyGiftClaimSchema,
  type DailyGiftState,
  dailyGiftStateSchema,
  giftOn,
} from "../../../../packages/shared/src/daily-gifts";
import {
  type CharacterId,
  CHARACTERS,
  introRounds,
  introWins,
} from "../../../../packages/shared/src/index";
import { playerLevel } from "../../../../packages/shared/src/journey";
import { DEFAULT_DEN } from "../../../../packages/shared/src/lobby-dens";
import type { PlazaProgress } from "../../../../packages/shared/src/plaza";
import {
  pacificDate,
  type RaidSlot,
} from "../../../../packages/shared/src/raid";
import { CHAMPION_SKIN_BY_ID } from "../../../../packages/shared/src/shop";
import {
  connected,
  friendToOpen,
  myId,
  reducedMotion,
  replacedAccount,
  screen,
  selected,
  setFriendToOpen,
  setReplacedAccount,
  setScreen,
  setSelected,
  setTour,
  setTourTimer,
  setWantedPlazaClosed,
  state,
  tour,
  tourTimer,
  wantedPlazaClosed,
  watching,
} from "../app/app-state";
import { renderBattle } from "../battle/battle-hud";
import { syncBattleLoop } from "../battle/battle-renderer";
import type { ChatPlace } from "../chat/chat-ui";
import { actionLabel, controlPrefs, skillLabels } from "../controls";
import { skinName } from "../cosmetic-names";
import {
  type GiftDialog,
  giftLabel,
  openGiftDialog,
  tomorrowGift,
} from "../daily-gift";
import { type Feature, featureLocked, lockedMessage } from "../feature-unlocks";
import { tourAsking } from "../settings/help";
import { fighterArt } from "../fighter-art";
import { leadsTo, openingsDue, openingsSheet } from "./openings";
import { masteryMatches } from "../fighter-selection";
import { watchGlint } from "../glint";
import { lowGraphics } from "../graphics-quality";
import {
  type GateStatus,
  rememberHomeFighter,
  welcomeGate,
} from "../home-screen";
import {
  afterPaint,
  hubCoverAbort,
  hubCoverDone,
  hubCoverUp,
  showHubCover,
} from "../hub-cover";
import {
  type HubScene,
  markHubScene,
  savedHubScene,
  saveHubScene,
  sceneSwitchMarkup,
} from "../hub-scene";
import type { World } from "../hub-worlds";
import { problemLine } from "../net/api-problem";
import { t } from "../i18n";
import { pendingInvite } from "../invite";
import {
  leaveTermsForNextStart,
  termsStage,
  type TermsStage,
} from "../legal/terms-agreement";
import { termsUrl } from "../legal/terms-page";
import {
  closeDenPicker,
  type DenPickerHooks,
  denPickerOpen,
  openDenPicker,
  refreshDenPicker,
} from "../lobby-den-picker";
import { setHudAttribute } from "../hud-dom";
import {
  type LobbyHandle,
  openLobby,
  releaseParkedLobbyRig,
} from "../lobby-screen";
import { iconLabel } from "../menu-icons";
import { SUPPORT_URL } from "../native";
import { showSuspendedGate } from "../screens/suspended-gate";
import { readyOf } from "../party-sheet";
import {
  inviteStands,
  kickFromParty,
  noteInviteSent,
  party,
  partyLeader,
  promoteInParty,
  setPartyCharacterSent,
  syncParty,
  showPartyInvite,
  showPartySheet,
} from "../party/party";
import { partyBarView } from "../party/party-bar-view";
import { loadPhaser, phaser } from "../phaser-runtime";
import { plazaOutfitKey } from "../plaza/plaza-outfit";
import type { PlazaScreen } from "../plaza/plaza-screen";
import { PROFILE_COPY_KEY } from "../profile-copy";
import { rankChip } from "../rank-chip";
import { matchRecord, myRating } from "../results/match-results";
import { showRewardReveal } from "../reward-reveal";
import { watchSceneSwitch } from "../scene-switch-place";
import {
  openRoster,
  type RosterHooks,
  type RosterScreen,
} from "../screens/roster";
import { pricesNow } from "../screens/price-list";
import { showTermsGate } from "../screens/terms-gate";
import { loadSpireSeen, spireLobbyCard } from "../spire-nudge";
import { fillAuthForm, takeAuthForm } from "../auth/form-kept";
import { LANGUAGE_FIELD_ID } from "../language/field";
import { curtainEntering } from "../server-connection";
import { startStartupCurtain } from "../startup-curtain";
import {
  BUILD_ID,
  passTitle,
  type QuickAction,
  quickBar,
  repairGame,
  titleDue,
  titleScreen,
} from "../title-screen";
import { boardWelcomeDeck } from "../welcome-deck/deck";
import { tintPage } from "../app/page-tint";
import { keepSkyTime } from "../curtain/dawn-sky";
import { askConfirm, openHubPanelNow, PARKED } from "../ui/hub-panel";
import { syncUiEffects } from "../ui/ui-effects";
import { newItems } from "../app/new-marks-wiring";
import { denItem, inWardrobe } from "../new-marks/item-place";
import { showWayMark } from "../new-marks/live-marks";
import { saleSeen, saleToday } from "../new-marks/sale-mark";
import { holdsNew } from "../new-marks/marks";
import type { AccountUI } from "../accounts";
import type { HubDeps as Deps } from "../main";
import { savesData } from "../net/save-data";
import { storyAhead } from "../story/story-ahead";
import { courtsAhead } from "../courts/court-ahead";
import { GUIDE_NEW_LEVEL } from "../getting-started";
import { firstBattleAhead, openFirstBattle } from "../training/first-battle";
import {
  choosingFighter,
  fighterLater,
  learnTrainingDue,
  tellFighterLater,
  trainingMayBeDue,
  trainingMayBeOver,
} from "../training/training-entry";

/*
 * The hub (docs/code-health-plan.md, step C8): the title screen and the
 * front door, the world wait and the Phaser warm-up, keeping the hub, chat
 * and the Plaza in step (syncHub, syncPlaza), its scenes (setHubScene), the
 * Lobby (lobbyView, syncLobby), the den, unlocks, the daily gift, the Spire
 * card and the roster. Moved out of main.ts as it was. What it uses of
 * main.ts is handed over once by main.ts (bindHub), under the names it
 * always used; accountsUI, which main.ts makes later, is read through a
 * getter. What runs as main.ts loads stays there, in its place (the title's
 * Enter key, WORLD_NAMES's words, syncUiEffects, worlds, guide), and the
 * stored scene is read where it always was (loadHubScene).
 */

// main.ts's part, bound once by bindHub.
let audio!: Deps["audio"],
  socket!: Deps["socket"],
  appOutdated!: Deps["appOutdated"],
  iphoneAppOffer!: Deps["iphoneAppOffer"],
  chat!: Deps["chat"],
  chatMode!: Deps["chatMode"],
  battleChat!: Deps["battleChat"],
  $!: Deps["$"],
  homeNavigation!: Deps["homeNavigation"],
  toast!: Deps["toast"],
  request!: Deps["request"],
  touch!: Deps["touch"],
  pwa!: Deps["pwa"],
  reportPhoto!: Deps["reportPhoto"],
  WORLD_NAMES!: Deps["WORLD_NAMES"],
  worlds!: Deps["worlds"],
  guide!: Deps["guide"],
  lobbyAction!: Deps["lobbyAction"],
  playModes!: Deps["playModes"],
  lobbyPlay!: Deps["lobbyPlay"],
  stepHomeFighter!: Deps["stepHomeFighter"],
  renderMenu!: Deps["renderMenu"],
  dialog!: Deps["dialog"],
  showLanguages!: Deps["showLanguages"],
  showSettings!: Deps["showSettings"],
  reportContext!: Deps["reportContext"],
  showHowToPlay!: Deps["showHowToPlay"],
  maybeStartTour!: Deps["maybeStartTour"],
  startupStage!: Deps["startupStage"],
  // Typed here, not from Deps: its type would otherwise be inferred through
  // main.ts's deps, which call back into this file.
  accountsUI!: () => AccountUI;
export function bindHub(deps: Deps) {
  ({
    audio,
    socket,
    appOutdated,
    iphoneAppOffer,
    chat,
    chatMode,
    battleChat,
    $,
    homeNavigation,
    toast,
    request,
    touch,
    pwa,
    reportPhoto,
    WORLD_NAMES,
    worlds,
    guide,
    lobbyAction,
    playModes,
    lobbyPlay,
    stepHomeFighter,
    renderMenu,
    dialog,
    showLanguages,
    showSettings,
    reportContext,
    showHowToPlay,
    maybeStartTour,
    startupStage,
    accountsUI,
  } = deps);
}

/**
 * The title screen (title-screen.ts) is due: once per launch, for a
 * signed-in player with nowhere else to go. A room to rejoin, an invite
 * link or a friend's notification goes straight there instead.
 */
export function titleWanted() {
  if (!titleDue()) return false;
  if (
    replacedAccount ||
    watching ||
    friendToOpen ||
    pendingInvite() ||
    sessionStorage.getItem("arena-token")
  ) {
    passTitle();
    return false;
  }
  return true;
}
/**
 * The Terms come before the Lobby (legal/terms-agreement.ts): their panel is
 * due, or the server's word on it is still on its way. Never in the way of a
 * match to go back to or one being watched.
 */
export function termsStageNow(): TermsStage {
  const player = accountsUI()?.account?.id;
  if (!player) return "settled";
  if (watching || sessionStorage.getItem("arena-token"))
    leaveTermsForNextStart(player);
  return termsStage(player);
}
/** The Terms panel, in the front door's card. */
function askForTerms(card: HTMLElement) {
  showTermsGate(card, {
    termsUrl: termsUrl()!,
    agree: async () => {
      await accountsUI().agreeToTerms();
      setScreen("");
      renderMenu();
    },
    logOut: () => void accountsUI().logOut(),
    ...gateDeletion(),
  });
}
/** What a panel on the front door needs to delete the account. */
const gateDeletion = () => ({
  guest: accountsUI().guestSession,
  deleteAccount: (told: AccountPurchases) => accountsUI().deleteAccount(told),
});
/** Start on the title screen: in, under the loading curtain. */
export function leaveTitle() {
  audio.unlock();
  passTitle();
  setScreen("");
  startStartupCurtain(startupStage, undefined, true);
  renderMenu();
}
/**
 * The Lobby is drawn under the curtain while that fades in over the front
 * door. A new player's training comes before the Lobby (first-battle.ts), so
 * for them the door stays until it is covered (renderMenu draws it then).
 */
export function doorStaysForTraining(): boolean {
  if (!document.body.classList.contains("gate-active") || !curtainEntering())
    return false;
  return levelNow() === undefined || trainingMayBeDue();
}
/** The front door's quick buttons (title-screen.ts). */
function quickAction(action: QuickAction) {
  if (action === "settings") return showSettings();
  if (action === "help") return showHowToPlay();
  if (action === "support")
    return void window.open(SUPPORT_URL, "_blank", "noopener");
  dialog(
    `<div class="repair-screen"><h2>${t("hub.repair.title")}</h2><p>${t("hub.repair.text")}</p><p>${t("hub.repair.keep")}</p><div class="dialog-actions"><button type="button" class="primary" id="repair-go">${iconLabel("again", t("hub.repair.go"))}</button></div></div>`,
  );
  $("repair-go").onclick = () => {
    $("repair-go").setAttribute("disabled", "");
    void repairGame({ forget: [PROFILE_COPY_KEY] });
  };
}
/**
 * The welcome screen: shown when signed out (with the sign-up / log-in
 * panel in it), while the account loads, as the title screen once per
 * launch, and while a signed-in player is (re)connecting to the hub.
 */
export function renderGate() {
  syncHub();
  const status: GateStatus = replacedAccount
    ? "session-replaced"
    : !accountsUI()?.checked
      ? "loading"
      : accountsUI().account
        ? titleWanted()
          ? "title"
          : termsStageNow() === "due"
            ? "terms"
            : "connecting"
        : accountsUI().suspended
          ? "suspended"
          : accountsUI().session
            ? "error"
            : !accountsUI().client
              ? "unavailable"
              : "signed-out";
  const invite = pendingInvite();
  const title =
    status === "title" && accountsUI().account
      ? titleScreen(
          {
            name: accountsUI().account!.displayName,
            level: accountsUI().level,
            method: accountsUI().signInMethod,
            picture: accountsUI().identityPicture(),
            ready: connected,
          },
          BUILD_ID,
        )
      : undefined;
  const key = `gate:${status}:${invite ?? ""}:${title ?? ""}`;
  if (screen === key) return;
  setScreen(key);
  audio.setTheme(songOf("lobby"));
  pwa.sync();
  touch.reset();
  document.body.classList.remove(
    "battle-active",
    "battle-raid",
    "raid-downed",
    "lobby-active",
  );
  document.body.classList.add("home-active", "gate-active");
  $("battle").hidden = true;
  syncBattleLoop();
  $("menu").hidden = false;
  $("menu").innerHTML =
    title ?? welcomeGate(status, invite, { quick: quickBar(BUILD_ID) });
  boardWelcomeDeck($("menu"));
  keepSkyTime($("menu"));
  tintPage("sky");
  document
    .querySelectorAll<HTMLElement>("[data-gate-quick]")
    .forEach((button) => {
      button.onclick = () =>
        quickAction(button.dataset.gateQuick as QuickAction);
    });
  const language = document.getElementById(LANGUAGE_FIELD_ID);
  if (language) language.onclick = () => showLanguages("front-door");
  const start = document.getElementById("title-start");
  if (start) start.onclick = leaveTitle;
  // "Tap to start" glints while the title waits for the tap (glint.ts);
  // a title drawn again is a new element, and the old one is forgotten.
  const prompt = start?.querySelector<HTMLElement>(".title-prompt");
  if (prompt && !(start as HTMLButtonElement).disabled)
    watchGlint(prompt, () => !prompt.closest("[hidden]"));
  const change = document.getElementById("title-switch");
  if (change) change.onclick = () => void accountsUI().logOut();
  const login = document.getElementById("gate-login"),
    retry = document.getElementById("gate-retry");
  if (login) login.onclick = () => accountsUI().showAuth("login");
  if (retry)
    retry.onclick = () => {
      if (replacedAccount) {
        setReplacedAccount(null);
        sessionStorage.removeItem("arena-session-replaced");
        socket.connect();
        setScreen("");
        renderMenu();
      } else void accountsUI().refresh();
    };
  if (status === "terms") askForTerms($("gate-auth"));
  if (status === "suspended")
    showSuspendedGate($("gate-auth"), {
      ...gateDeletion(),
      otherAccount: () => accountsUI().showAuth("login"),
    });
  // Signed out: the panel is right there. Returning players see Log in,
  // new ones Create account.
  if (status === "signed-out") {
    // Signing in here is the way in: no title screen after it.
    passTitle();
    let returning = false;
    try {
      returning = localStorage.getItem("arena-has-account") === "yes";
    } catch {
      /* optional */
    }
    // Back from a language change: the same form, as it was.
    const kept = takeAuthForm();
    accountsUI().showAuth(
      kept?.mode ?? (invite || returning ? "login" : "signup"),
    );
    if (kept) fillAuthForm(kept);
  }
  // Signed in from the front door (or as another account), or the hub's
  // connection dropped (the app back from the background, say): the
  // loading curtain covers the way in, as at startup, instead of the front
  // door showing and the Lobby then appearing in front of the player
  // (docs/loading-screens.md). It lifts at once if a front-door screen
  // needs the player, and never stays past its cap.
  if (status === "connecting" || status === "loading")
    startStartupCurtain(startupStage, undefined, true);
}
let phaserWarm: ReturnType<typeof setTimeout> | undefined;
let phaserWarmNow = false;
/**
 * Load Phaser and the battle kit `ms` from now, while the page is idle
 * (phaser-runtime.ts). At once (0) overtakes a wait the hub began: a room
 * has a battle coming, and a raid room paints its boss ahead with the kit.
 */
export function warmPhaser(ms: number) {
  if (phaser()) return;
  if (phaserWarm !== undefined) {
    if (ms || phaserWarmNow) return;
    clearTimeout(phaserWarm);
  }
  phaserWarmNow = !ms;
  phaserWarm = setTimeout(() => {
    const load = () => {
      void loadPhaser().catch(() => {
        // Offline or a new deploy: a battle asks again when it needs it.
        phaserWarm = undefined;
        phaserWarmNow = false;
      });
      // The fighter preview (the Lobby's seats, the pick room, the Shop)
      // comes with it, so its first figure moves at once.
      void import("../shop-preview").catch(() => undefined);
    };
    if (ms && typeof requestIdleCallback === "function")
      requestIdleCallback(load, { timeout: 4000 });
    else load();
  }, ms);
}
/** The hub world wanted on screen whose code is still on the way (or failed). */
let worldWait: World | null = null;
/**
 * A world's code, or undefined while it loads: then the hub shows a loading
 * card, and syncHub runs again when the code arrives, deciding afresh
 * whether that world is still wanted (nothing opens after you moved on).
 */
function worldCode<W extends World>(world: W) {
  // Joins a load already on the way (the idle warm-up's too). A failed load
  // shows its card until the page reloads (hub-worlds.ts).
  const code = worlds.want(world, (loaded) =>
    loaded ? syncHub() : renderWorldWait(),
  );
  if (!code) worldWait = world;
  return code;
}
/** The card shown while a hub world's code loads, or after it failed. */
function renderWorldWait() {
  let card = document.getElementById("hub-world-wait");
  const world = worldWait;
  if (!world) {
    card?.remove();
    return;
  }
  const failed = worlds.failed(world);
  // Loading under the Lobby–Plaza cover: the cover says so (hub-cover.ts).
  // A failure takes the cover down for this card's Reload.
  if (failed) hubCoverAbort();
  else if (hubCoverUp()) {
    card?.remove();
    return;
  }
  const key = `${world}:${failed ? "failed" : "loading"}`;
  if (!card) {
    card = document.createElement("div");
    card.id = "hub-world-wait";
    card.className = "hub-world-wait";
    card.setAttribute("role", "status");
    document.body.append(card);
  }
  if (card.dataset.key === key) return;
  card.dataset.key = key;
  const name = WORLD_NAMES[world];
  // A browser won't fetch a failed import again, so trying again is a
  // reload; the hub reopens on this tab (and gets a newer release, if any).
  card.innerHTML = failed
    ? `<p>${t("hub.world.failed", { name })}</p><button type="button" class="primary" id="hub-world-retry">${t("hub.world.reload")}</button>`
    : `<p><span class="hub-world-spinner" aria-hidden="true"></span>${t("hub.world.loading", { name })}</p>`;
  card
    .querySelector("#hub-world-retry")
    ?.addEventListener("click", () => location.reload());
}
// Live binding: written only here (hub.ts); main.ts reads it live.
export let plaza: PlazaScreen | undefined;
let plazaLook = "";
// Live binding: written only here (hub.ts); main.ts reads it live.
export let plazaLow = false;
let plazaRetry: ReturnType<typeof setTimeout> | undefined;
/**
 * The hub (Lobby, Plaza): open whenever a signed-in, connected player
 * is not in a room (and not about to resume or join one); closed otherwise.
 */
export function hubOpen() {
  return (
    !!accountsUI()?.account &&
    connected &&
    !myId &&
    !watching &&
    !state &&
    !sessionStorage.getItem("arena-token") &&
    !pendingInvite() &&
    // The title screen first, once per launch (title-screen.ts).
    !titleWanted() &&
    termsStageNow() === "settled" &&
    !doorStaysForTraining()
  );
}
export function syncHub() {
  syncUiEffects();
  const hub = hubOpen();
  // Out of the hub (a match, logged out): no cover over what comes next.
  if (!hub) hubCoverAbort();
  // The Plaza this device was last on, at a level it isn't open at yet.
  if (hub && hubScene === "plaza" && featureLocked("plaza", levelNow())) {
    hubScene = "lobby";
    saveHubScene("lobby");
  }
  syncHubScenes(hub);
  // Which hub scene is showing (styles such as the toast's place follow it).
  if (hub) document.body.dataset.hubScene = hubScene;
  else delete document.body.dataset.hubScene;
  syncParty();
  // Off to the Plaza (the hub stays up), your fighter's rig waits for the
  // way back; out of the hub (a battle), it goes.
  syncLobby(hub && hubScene === "lobby", hub && hubScene === "plaza");
  if (!hub) releaseParkedLobbyRig();
  worldWait = null;
  syncPlaza(hub && hubScene === "plaza", hub);
  renderWorldWait();
  // While the hub is idle, fetch the other worlds' code so they open at once
  // (not in a match, and not when the browser asks to save data).
  const saveData = savesData();
  if (hub && !saveData) worlds.warm();
  else worlds.stopWarming();
  // And the story's first pictures, last of all.
  storyAhead(hub && !saveData);
  // And the courts of the next match.
  if (hub) void courtsAhead();
  // The battle renderer too, a moment after the hub shows.
  if (hub) warmPhaser(1500);
  // A scene hiding after the next one showed may have taken the hub's top
  // bar style away (each checks only some of the others): in the hub it is on.
  if (hub) document.body.classList.add("hub-screen");
  syncChat(hub);
}
/** The chat button's place and channels (chat/chat-ui.ts). */
function syncChat(hub: boolean) {
  // Watching a room counts as being in it: watchers chat with its players
  // (docs/chat-plan.md, "Watchers").
  const watcher = !myId && !!watching && state?.code === watching;
  const inRoom = (!!myId || watcher) && !!state;
  const fighting =
    inRoom && state!.phase !== "lobby" && state!.phase !== "finished";
  // The Reveal (a PvP briefing) is a few seconds' loading screen: no chat
  // button on it, neither the room's nor quick chat (owner, 18 Nov).
  const reveal = inRoom && state!.phase === "briefing" && !state!.raid;
  const place: ChatPlace = hub
    ? "hub"
    : inRoom && !fighting && !state!.practice
      ? "room"
      : "none";
  // Quick chat in a battle with other people in it (not practice, not a
  // bot match, not a raid alone).
  battleChat.sync(
    chatMode() !== "off" &&
      fighting &&
      !reveal &&
      !state!.practice &&
      !state!.vsBot &&
      // Someone to talk to: another fighter, a raid party, or a watcher.
      (watcher ||
        (state!.watchers?.length ?? 0) > 0 ||
        (state!.players.length > 1 &&
          (!state!.raid || state!.raid.partySize > 1))),
    !!state?.raid,
    watcher,
  );
  chat.sync(place, {
    party: !!party,
    room: inRoom && !state!.practice,
    // A 2v2 room's own side (docs/hidden-picks.md); a watcher has none.
    team: inRoom && !watcher && !state!.practice && state!.mode === "teams",
    // Nearby: the Plaza's copy.
    place: hub && hubScene === "plaza",
    // Friends: anyone signed in with an account (guests have no friends).
    friend: !!accountsUI()?.account && !accountsUI().account!.guest,
  });
  // A tapped notification waits for the sign-in, then opens that friend.
  if (friendToOpen && accountsUI()?.account && !accountsUI().account!.guest) {
    const { id, name } = friendToOpen;
    setFriendToOpen(null);
    chat.openFriend(id, name);
  }
  // Either chat button is up in the screen's top-left corner: the raid's
  // briefing and results cards keep clear of it on phones (raid-cards.css).
  document.body.classList.toggle(
    "chat-corner",
    ["battle-chat", "chat-button"].some(
      (id) => document.getElementById(id)?.hidden === false,
    ),
  );
  placeSceneSwitch?.();
}
/** The new Plaza (hub redesign phase 3): the server moves everyone in it. */
function syncPlaza(want: boolean, hub = want) {
  if (!want) {
    // A screen opened over the Plaza (your card) goes with it.
    if (openHubPanelNow()?.root.closest(".plaza-layer"))
      openHubPanelNow()?.close();
    // Behind the Lobby the Plaza waits, drawn and kept (you are
    // off it on the server, which keeps your spot); out of the hub it closes.
    if (plaza && hub) plaza.hide();
    else if (plaza) {
      setWantedPlazaClosed(true);
      plaza.close();
      setWantedPlazaClosed(false);
    }
    return;
  }
  const skin = accountsUI().economy?.looks[selected] ?? null;
  const look = plazaOutfitKey(selected, skin, accountsUI().raidLook);
  if (plaza) {
    plaza.show();
    plaza.party(plazaPartyView());
    coverUntilWhole(plaza);
    if (look !== plazaLook)
      plaza.look(
        selected,
        skin,
        accountsUI().raidLook?.aura ?? null,
        accountsUI().raidLook?.entrance ?? null,
        accountsUI().raidLook?.victory ?? null,
      );
    plazaLook = look;
    return;
  }
  if (plazaRetry) {
    hubCoverAbort();
    return;
  }
  const code = worldCode("plaza");
  if (!code) return;
  plazaLook = look;
  plazaLow = lowGraphics();
  plaza = code.openPlazaScreen({
    socket,
    // What the player sees: the Plaza, its cover gone (or going).
    onScreen: () => hubScene === "plaza" && !hubCoverUp(),
    pitch: audio.pitch,
    fishing: audio.fishing,
    character: selected,
    skin,
    aura: accountsUI().raidLook?.aura ?? null,
    entrance: accountsUI().raidLook?.entrance ?? null,
    victory: accountsUI().raidLook?.victory ?? null,
    reduced: reducedMotion,
    low: plazaLow,
    art: (character, worn, flat, view) => {
      const id = (
        Object.hasOwn(CHARACTERS, character) ? character : "voltkit"
      ) as CharacterId;
      return (
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(fighterArt(id, undefined, worn, flat, view))
      );
    },
    skinName: (id) =>
      CHAMPION_SKIN_BY_ID[id] ? skinName(CHAMPION_SKIN_BY_ID[id]) : null,
    fighterName: (id) => CHARACTERS[id as CharacterId]?.name ?? "Fighter",
    playerName: () => accountsUI().account?.displayName ?? t("hub.seat.you"),
    loadProgress: async () =>
      (await accountsUI().api("/api/plaza")) as PlazaProgress,
    // The south gate opens the story's world map, only while story
    // screens are allowed (story/world/story-entry.ts), and from its level
    // on: the Plaza itself opens earlier.
    openStory: storyShown()
      ? () => {
          if (tellLocked("story")) return;
          void openStoryMap({
            api: (path) => accountsUI().api(path),
            audio,
            leave: "lobby",
          });
        }
      : undefined,
    isBlocked: (accountId) => accountsUI().isBlocked(accountId),
    // Emotes go through chat's Nearby channel (docs/chat-plan.md).
    quickChat: (said) =>
      void request("chat-send", { channel: "place", ...said }).then((r) => {
        if (!r.ok && r.error) toast(r.error, "error");
      }),
    stickers: stickersAtHand,
    notes: {
      audio,
      playable: storyShown(),
      inParty: () => (party?.members.length ?? 0) > 1,
    },
    onParty: (action) => {
      if (action === "invite") void showPartyInvite();
      else if (action === "party") showPartySheet();
      else void request("party-leave");
    },
    myAccountId: () => accountsUI().account?.id,
    onPlayer: async (action, playerId, name, avatar) => {
      if (action === "report-photo") {
        const photo = photoIdOf(avatar);
        if (photo) await reportPhoto(photo, name);
        return true;
      }
      if (action === "friend") {
        await accountsUI().friendRequest({ playerId });
        return;
      }
      if (action === "report") {
        accountsUI().showReport(
          { ...reportContext(), player: playerId, playerName: name },
          "player",
        );
        return true;
      }
      if (action === "block") {
        try {
          const done = await accountsUI().block(playerId, name);
          if (done) toast(t("hub.toast.blocked", { name }), "ok");
          return done;
        } catch (error) {
          toast(
            error instanceof Error ? error.message : t("hub.toast.blockFailed"),
            "error",
          );
          return false;
        }
      }
      const reply = await request("party-invite", {
        playerId,
        character: selected,
      });
      if (reply.ok) setPartyCharacterSent(selected);
      if (inviteStands(reply)) noteInviteSent(playerId, false);
      toast(
        reply.ok
          ? t("hub.party.inviteSent")
          : (reply.error ?? t("hub.toast.inviteFailed")),
        reply.ok ? "ok" : "error",
      );
    },
    toast,
    dismissToast,
    toastBox,
    onCoins: () => void accountsUI().loadEconomy(),
    titles: {
      worn: () => accountsUI().account?.title ?? null,
      wear: (name) => accountsUI().wearTitleNamed(name),
    },
    onClose: (failed) => {
      plaza = undefined;
      if (wantedPlazaClosed) return;
      // Closed by the server or refused: back in when possible (and not in a
      // tight loop if the server keeps refusing).
      plazaRetry = setTimeout(
        () => {
          plazaRetry = undefined;
          syncHub();
        },
        failed ? 15000 : 1500,
      );
    },
  });
  plaza.party(plazaPartyView());
  coverUntilWhole(plaza);
}
/** The Lobby–Plaza cover comes down once the Plaza is whole on screen. */
function coverUntilWhole(screen: PlazaScreen) {
  if (!hubCoverUp()) return;
  screen.whenWhole(() => {
    if (plaza === screen && hubScene === "plaza")
      hubCoverDone(document.querySelector(".plaza-layer"));
  });
}
export async function showRaidBestiary() {
  await accountsUI().showRaids(state?.raid?.boss);
}
/** The hub's scenes (Lobby, Plaza), switched from the top bar. */
// Live binding: written only here (hub.ts); main.ts reads it live.
export let hubScene: HubScene = "lobby";
/** The scene this device last chose: main.ts loads it where it always
 * read it (savedHubScene reads storage). */
export const loadHubScene = () => (hubScene = savedHubScene());
// Live binding: written only here (hub.ts); main.ts reads it live.
export let lobby: LobbyHandle | undefined;
/** Friend requests waiting, for the rail's Friends badge. */
let lobbyFriends = { requests: 0 };
let lobbyFriendsTimer: ReturnType<typeof setInterval> | undefined;
/** The den icon's quiet NEW mark, and the sheet's own if it is open. */
export function markNewDens() {
  refreshDenPicker(denHooks);
  const den = $("hub-scenes").querySelector<HTMLElement>("[data-hub-den]");
  if (!den) return;
  const isNew = holdsNew(
    { fresh: newItems().ids() },
    (p) => p.picker === "dens",
  );
  showWayMark(den, isNew);
  setHudAttribute(
    den,
    "aria-label",
    `${t("hub.den.aria")}${isNew ? `, ${t("fighters.new")}` : ""}`,
  );
}
function syncHubScenes(hub: boolean) {
  const nav = $("hub-scenes");
  nav.hidden = !hub;
  document.body.classList.toggle("hub-active", hub);
  if (!hub) return;
  appOutdated.sync();
  iphoneAppOffer.sync();
  // Against the markup last written, not innerHTML: the browser writes the
  // den icon's SVG back differently (<path/> as <path></path>), so the
  // switch was redrawn on every sync and a tap between its pointerdown and
  // click was lost.
  // The scene is marked on the buttons, not drawn into them: a scene
  // change keeps the switch, so the den icon folds away on the Plaza and
  // comes back on the Lobby (lobby-dens.css).
  const markup = sceneSwitchMarkup(levelNow());
  if (sceneSwitchShown !== markup || !nav.firstElementChild) {
    nav.innerHTML = markup;
    sceneSwitchShown = markup;
  }
  markHubScene(nav, hubScene);
  markNewDens();
  // Centred, or between the player card and the pills on narrow phones.
  placeSceneSwitch ??= watchSceneSwitch(nav);
  placeSceneSwitch();
}
let placeSceneSwitch: (() => void) | undefined;
let sceneSwitchShown = "";
export function setHubScene(scene: HubScene) {
  if (scene === hubScene) return;
  if (scene === "plaza" && tellLocked("plaza")) return;
  hubScene = scene;
  saveHubScene(scene);
  homeNavigation.close();
  // The cover between the scenes (hub-cover.ts): up, and painted, before
  // the scene's work starts (the Plaza's first paint freezes the page), and
  // down once the scene is whole on screen. A Plaza kept painted behind the
  // Lobby comes back at once, uncovered.
  if (scene === "plaza" && plaza?.keptPainted()) {
    syncHub();
    return;
  }
  showHubCover(scene);
  void afterPaint().then(() => {
    if (hubScene !== scene) return;
    syncHub();
    // The Lobby is built by now: down once its fade has played. (The
    // Plaza's cover waits for the Plaza itself: syncPlaza.)
    if (scene === "lobby") hubCoverDone(document.querySelector(".lobby-layer"));
  });
}
/** You, on your party's bar. */
const barMe = () => ({
  id: accountsUI().account?.id,
  avatar: accountsUI().avatar,
});
const plazaPartyView = () => partyBarView(party, barMe(), "plaza");
/** You joined a party: it stands on the Lobby's stage, and on the Plaza you
 * are with it where you are. */
export function showPartyScene() {
  if (hubScene !== "plaza") setHubScene("lobby");
}
async function refreshLobbyFriends() {
  try {
    const list = await accountsUI().nearbyFriends();
    lobbyFriends = { requests: list.incoming.length };
  } catch {
    /* Friends are optional on the Lobby. */
  }
  syncLobby(!!lobby);
}
function lobbyView() {
  const me = accountsUI().account?.id;
  const seat = (m: NonNullable<PartyState>["members"][number]) => ({
    id: m.id,
    kickable: partyLeader() && m.id !== me,
    name: m.name,
    character: (Object.hasOwn(CHARACTERS, m.character)
      ? m.character
      : "voltkit") as CharacterId,
    leader: m.id === party!.leader,
    skin: m.skin ?? null,
    look: m.look ?? {},
    ...(m.away ? { away: true } : {}),
    ...(party?.check ? { ready: readyOf(party, m.id) } : {}),
    // The pet they take along stands beside them (lobby-pet.ts).
    pet: m.pet ?? null,
  });
  // In someone else's party the leader stands in the middle, as on every
  // member's screen, and you stand beside them (your seat first).
  const lead =
    party && party.members.length > 1 && party.leader !== me
      ? party.members.find((m) => m.id === party!.leader)
      : undefined;
  const others = (party?.members ?? []).filter(
    (m) => m.id !== me && m.id !== lead?.id,
  );
  const mine = {
    name: accountsUI().account?.displayName ?? t("hub.seat.you"),
    character: selected,
    leader: false,
    skin: accountsUI().economy?.looks?.[selected] ?? null,
    look: accountsUI().raidLook ?? {},
    you: true,
    pet: accountsUI().companion,
    ...(party?.check && me ? { ready: readyOf(party, me) } : {}),
  };
  return {
    character: selected,
    oneFighter: fighterLater(),
    host: lead ? seat(lead) : undefined,
    party: lead
      ? [mine, ...others.map(seat)].slice(0, 3)
      : others.slice(0, 3).map(seat),
    leading: (party?.members.length ?? 0) > 1 && partyLeader(),
    partyRoom:
      !!party?.room &&
      !partyLeader() &&
      !myId &&
      (party?.members.length ?? 0) > 1,
    partyRoomMode: party?.room?.mode,
    partyBar: partyBarView(party, barMe()),
    look: accountsUI().raidLook ?? {},
    economy: accountsUI().economy ?? undefined,
    giftWaiting: giftState()?.claimed === false,
    friendRequests: lobbyFriends.requests,
    wardrobeNew: holdsNew({ fresh: newItems().ids() }, inWardrobe),
    shopSale: saleSeen.waiting(
      accountsUI().account?.id ?? "guest",
      "shop",
      saleToday(accountsUI().economy),
    ),
    guide: guide.view(),
    story: myStoryNow(),
    level: levelNow(),
    introRounds: introRounds(matchRecord && introWins(matchRecord)),
    rank: rankChip(myRating, featureLocked("ranks", levelNow())),
    spireFloor: accountsUI().spire?.highestFloor ?? 0,
    // The den behind the party (lobby-dens.ts): the leader's when you're
    // in someone else's party, else yours.
    den: lead
      ? (lead.den ?? DEFAULT_DEN)
      : (accountsUI().dens?.den ?? DEFAULT_DEN),
    // The pet of whoever stands in the middle (lobby-pet.ts): yours, or
    // your party's leader's (yours then stands by your seat).
    pet: lead ? (lead.pet ?? null) : accountsUI().companion,
  };
}
/**
 * The den icon beside the Lobby's tab (only on the Lobby): the picker over
 * the Lobby, or, open, a second tap closes it, as the rail's icons close
 * their screens. In someone else's party the den is theirs, and the icon
 * says so.
 */
export function openDen() {
  if (denPickerOpen()) {
    closeDenPicker();
    return;
  }
  if (
    party &&
    party.members.length > 1 &&
    party.leader !== accountsUI().account?.id
  ) {
    toast(t("hub.den.guest"));
    return;
  }
  if (hubScene === "lobby") openDenPicker(denHooks);
}
/** The den sheet's view of your account (lobby-den-picker.ts). */
export const denHooks: DenPickerHooks = {
  state: () => ({
    dens: accountsUI().dens ?? { den: DEFAULT_DEN, owned: [] },
    level: levelNow(),
    balance: accountsUI().economy?.balance,
    unlimited: !!accountsUI().economy?.unlimitedCoins,
  }),
  isNew: (id) => newItems().ids().has(denItem(id)),
  choose: (id) => accountsUI().chooseDen(id),
  buy: (id) => accountsUI().buyDen(id),
  toast: (message, kind) => toast(message, kind),
};
/** Your level, or undefined while the account loads. */
export function levelNow() {
  const journey = accountsUI()?.economy?.journey;
  return journey ? playerLevel(journey.xp).level : undefined;
}
/**
 * A feature that opens by level (feature-unlocks.ts) and is still locked at
 * yours: says when it opens, and returns true (the caller stops).
 */
export function tellLocked(feature: Feature | undefined) {
  if (!feature || !featureLocked(feature, levelNow())) return false;
  toast(lockedMessage(feature));
  return true;
}
/** Where a feature lives, for the "Unlocked" sheet's Open. */
export function openFeature(feature: Feature) {
  if (feature === "plaza") return setHubScene("plaza");
  if (hubScene !== "lobby") setHubScene("lobby");
  lobbyAction(feature);
}
/**
 * A hub screen in front of the Lobby: open, or still leaving. Not one kept
 * hidden for its next open (ui/hub-panel.ts park: the Shop, the Fighters),
 * which held back the unlock sheet, today's gift and the tour for as long
 * as it was kept, up to a minute after it closed. PLAY's mode screen and the
 * story's own screens are in front too.
 */
export const screenInFront = () =>
  !!document.querySelector(`.ui-panel-host:not([${PARKED}]) .ui-panel`) ||
  !!playModesOpen()?.open ||
  storyInFront();
/**
 * Something is in front of the Lobby, or about to be: the tour, a dialog,
 * another screen, a reward being revealed, the premiere, a new player's
 * training match and the fighter they choose after it. What comes up on
 * its own (the unlock sheet, today's gift, the premiere) waits.
 */
export const lobbyBusy = () =>
  !!(
    tour?.open ||
    tourTimer !== undefined ||
    tourAsking() ||
    $<HTMLDialogElement>("dialog").open ||
    screenInFront() ||
    document.querySelector("[data-ui-confirm]") ||
    document.getElementById("reward-reveal") ||
    accountsUI()?.guestWarningPending ||
    firstBattleAhead() ||
    premiereUp()
  );
/** The unlock sheet or today's gift is up, or the gift isn't known yet. */
export const lobbyNewsUp = () =>
  unlockShowing ||
  !!giftDialog?.open ||
  (giftLoading !== "" && gift?.account !== accountsUI()?.account?.id);
/** The "Unlocked" dialog is up (one at a time). */
let unlockShowing = false;
/** That dialog is up, or due the next time the Lobby is free. */
export const openingsAhead = () => {
  const account = accountsUI()?.account?.id;
  return unlockShowing || (!!account && !!openingsDue(account).openings.length);
};
/**
 * Something opened since this browser last looked (openings.ts: a level's
 * feature, a raid boss): the "Unlocked" dialog, once, on the Lobby, when
 * nothing else is in front (the tour, a dialog, another screen, a reward
 * being revealed). Otherwise it waits for the next time the Lobby is free.
 */
export function maybeShowUnlocks() {
  const account = accountsUI()?.account?.id,
    level = levelNow();
  if (!account || level === undefined || !lobby || myId || unlockShowing)
    return;
  const { openings, told } = openingsDue(account);
  if (!openings.length) return told();
  if (lobbyBusy()) return;
  told();
  unlockShowing = true;
  clearPlainToast();
  void askConfirm(openingsSheet(level, openings)).then((open) => {
    unlockShowing = false;
    // Still on the hub (a room invite may have been taken meanwhile).
    const go = open ? leadsTo(openings) : undefined;
    if (go && !myId && hubOpen()) go();
    else {
      maybeShowGift();
      maybeShowQuietNews();
    }
  });
}
/**
 * The daily gift (daily-gift.ts): where this account is in its calendar,
 * read when the Lobby opens (again on a new Pacific day).
 */
let gift: { account: string; state: DailyGiftState } | undefined;
let giftLoading = "";
/** It couldn't be read: the Lobby, redrawn at every change, asks again only
 *  after this long. */
const GIFT_RETRY_MS = 30_000;
let giftRetryAt = 0;
let giftDialog: GiftDialog | undefined;
const giftLaterKey = (account: string) => `arena-gift-later:${account}`;
function loadGift({ asked = false } = {}) {
  const account = accountsUI()?.account?.id;
  if (!account || (!asked && performance.now() < giftRetryAt)) return;
  if (gift?.account === account && gift.state.today === pacificDate()) return;
  const key = `${account}:${pacificDate()}`;
  if (giftLoading === key) return;
  giftLoading = key;
  accountsUI()
    .api("/api/gift")
    .then((value) => {
      if (accountsUI().account?.id !== account) return;
      gift = { account, state: dailyGiftStateSchema.parse(value) };
      giftChanged();
      maybeShowGift();
      maybeShowQuietNews();
      if (state?.phase === "finished") renderBattle();
    })
    .catch(() => {
      // Not set up yet (migration 20261126150000), or offline: no gift
      // dialog; the Lobby asks again later.
      giftLoading = "";
      giftRetryAt = performance.now() + GIFT_RETRY_MS;
      maybeShowQuietNews();
    });
}
/** The gift's state changed: Missions' card and its rail dot follow. */
function giftChanged() {
  accountsUI()?.refreshMissions();
  refreshLobby();
}
/** Draw the open Lobby again from what is known now. */
export function refreshLobby() {
  lobby?.update(lobbyView());
}
/** This account's calendar, once loaded (Missions' card). */
export function giftState() {
  const account = accountsUI()?.account?.id;
  return account && gift?.account === account ? gift.state : null;
}
/**
 * Open the calendar: to claim, or to look at it. On its own once a day on
 * the Lobby (maybeShowGift), and from the card on top of Missions, whose
 * Claim takes it as the calendar opens.
 */
export function showGift(claimNow = false) {
  const account = accountsUI()?.account?.id;
  if (!account || giftDialog?.open) return;
  if (gift?.account !== account) {
    loadGift({ asked: true });
    return toast(t("hub.gift.loading"));
  }
  giftDialog = openGiftDialog({
    state: gift.state,
    claimNow: claimNow && !gift.state.claimed,
    // Equip now on a cosmetic just taken (the shared appearance route).
    // Day 7's cosmetic: the reward card, with Equip now (reward-reveal.ts).
    reveal: (item) =>
      showRewardReveal([item], selected, document.body, (r) =>
        accountsUI().wearLook(r.slot as RaidSlot, r.id),
      ),
    claim: async () => {
      try {
        const claim = dailyGiftClaimSchema.parse(
          await accountsUI().api("/api/gift/claim", {}),
        );
        gift = { account, state: claim };
        giftChanged();
        // Coins, XP and the cosmetic are in the account now.
        void accountsUI().loadEconomy();
        return claim;
      } catch (error) {
        // Taken on another device meanwhile: show the calendar as it is.
        giftLoading = "";
        gift = undefined;
        loadGift({ asked: true });
        return problemLine(error, "claiming the gift", t("hub.gift.failed"));
      }
    },
    onClose: (after) => {
      giftDialog = undefined;
      // Later: not again this visit (Missions still opens it).
      if (!after.claimed)
        try {
          sessionStorage.setItem(giftLaterKey(account), after.today);
        } catch {
          /* No storage: it may show once more. */
        }
      maybeShowUnlocks();
      maybeShowQuietNews();
    },
  });
}
/**
 * Today's gift, waiting: its dialog on the Lobby, when nothing else is in
 * front. A brand-new player plays first (docs/onboarding.md): the gift
 * shows once they have finished a match or reached level 2.
 */
export function maybeShowGift() {
  const account = accountsUI()?.account?.id,
    level = levelNow();
  if (!account || !lobby || myId || giftDialog?.open || unlockShowing) return;
  if (gift?.account !== account || gift.state.claimed) return;
  if (level === undefined || !((matchRecord?.matches ?? 0) >= 1 || level >= 2))
    return;
  try {
    if (sessionStorage.getItem(giftLaterKey(account)) === gift.state.today)
      return;
  } catch {
    /* No storage. */
  }
  if (lobbyBusy()) return;
  showGift();
}
/** What the results say about the gift (results/end/pvp-end.ts). */
export function giftNote() {
  const account = accountsUI()?.account?.id;
  if (!account || gift?.account !== account) return undefined;
  const s = gift.state;
  return s.claimed
    ? t("hub.gift.tomorrow", { gift: giftLabel(tomorrowGift(s)) })
    : t("hub.gift.waiting", { gift: giftLabel(giftOn(s.day, s)) });
}
/** Your friends in the story say more in the Lobby (friends-met.ts). */
function loadFriends() {
  const account = accountsUI()?.account?.id;
  if (account && storyShown())
    void loadFriendsMet(account, (path) => accountsUI().api(path));
}
/** The Spire's news (spire-nudge.ts): a New mark on PLAY's Spire tile. */
export function lobbySpire() {
  const account = accountsUI()?.account?.id;
  if (!account) return null;
  return spireLobbyCard({
    spire: accountsUI().spire,
    clears: accountsUI().raidClears,
    seen: loadSpireSeen(account),
  });
}
/** Is the first battle still to come? (Asked of a new player's account, and
 *  before the connection opens: the loading then knows what it loads.) */
export const askTraining = () =>
  learnTrainingDue((levelNow() ?? Infinity) <= GUIDE_NEW_LEVEL);
export function syncLobby(want: boolean, park = false) {
  if (!want) {
    trainingMayBeOver();
    // The tour points at the Lobby: it goes with it (shown again next time).
    if (tour?.open) {
      tour.close();
      setTour(undefined);
    }
    clearTimeout(tourTimer);
    setTourTimer(undefined);
    if (lobby) {
      lobby.close({ park });
      lobby = undefined;
      clearInterval(lobbyFriendsTimer);
    }
    return;
  }
  if (!lobby) {
    askFriendsAgain();
    lobbyVisitBegins(choosingFighter());
    lobby = openLobby({
      reduced: reducedMotion,
      onAction: lobbyAction,
      onPlay: (mode) => playModes(mode),
      onStep: stepHomeFighter,
      onKick: (id) => void kickFromParty(id),
      onPromote: (id) => void promoteInParty(id),
      onLocked: (feature) => void tellLocked(feature),
      newsLine: () => (takeStoryQuip() ? t("storyintro.quip") : undefined),
      isFriend: (champion) =>
        friendLevel(accountsUI()?.account?.id, champion) > 0,
      firstMatchDone: (() => {
        const g = guide.view();
        return !(g.active && !g.done.bot);
      })(),
    });
    void refreshLobbyFriends();
    lobbyFriendsTimer = setInterval(() => void refreshLobbyFriends(), 60000);
  }
  askTraining();
  openFirstBattle();
  lobby.update(lobbyView());
  maybeStartTour();
  maybeShowUnlocks();
  loadGift();
  loadFriends();
  maybeShowGift();
  maybeShowQuietNews();
}
/** The roster (UI remodel step 3): every fighter, and a fighter's detail. */
// Live binding: written only here (hub.ts); main.ts reads it live.
export let rosterScreen: RosterScreen | undefined;
/** On the list, or straight on one fighter's page; `firstPick`: the choice
 *  that follows the training. */
export function openRosterScreen(fighter?: CharacterId, firstPick = false) {
  const hooks: RosterHooks = {
    data: () => {
      const bindings = controlPrefs().bindings;
      return {
        playing: selected,
        firstPick,
        matches: masteryMatches,
        owned: accountsUI().economy?.owned ?? [],
        prices: pricesNow(accountsUI().economy),
        looks: accountsUI().economy?.looks ?? {},
        look: accountsUI().raidLook ?? {},
        keys: {
          skills: skillLabels(bindings),
          basic: actionLabel(bindings, "basic"),
          dash: actionLabel(bindings, "dash"),
          jump: actionLabel(bindings, "jump"),
        },
      };
    },
    choose: (id) => {
      if (tellFighterLater()) return;
      rememberHomeFighter(id);
      if (id === selected) return;
      setSelected(id);
      renderMenu();
      syncHub();
    },
    skins: (id) => void accountsUI().showShop("skins", id),
    wardrobe: (id, look) =>
      void accountsUI().showWardrobe("wardrobe", { champion: id, item: look }),
    // Test skills: this fighter becomes yours, then Solo test starts with it.
    practice: (id) => {
      if (id !== selected && tellFighterLater()) return;
      if (id !== selected) {
        setSelected(id);
        rememberHomeFighter(id);
        renderMenu();
        syncHub();
      }
      void lobbyPlay("practice");
    },
    onClose: () => (rosterScreen = undefined),
  };
  rosterScreen = openRoster(
    hooks,
    fighter ? { focus: fighter, mode: "detail" } : {},
  );
}
