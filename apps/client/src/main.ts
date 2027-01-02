import "./zod-jitless";
import "./gpu-check";
import { BattleQualityGovernor } from "./battle-quality";
import { challengeCooldown } from "./spire/weekly/challenge";
import {
  BattlePerfMeter,
  NetMeter,
  drawnGap,
  hitDrawTime,
} from "./battle-perf";
import { syncPerfHud } from "./perf-hud";
import "./round-label";
import { RoomInvites } from "./room-invites";
import { AnnouncementBanner } from "./announcements";
import { moveTo, newAddress } from "./domain-move";
import "./server-clock";
import { PvpSpectator } from "./pvp-spectator";
import { startPingBadge } from "./ping-badge";
import "./target-lock";
import "./cast-prediction";
import { isIOSDevice } from "./render-budget";
import { lastHomeFighter, onHomeFighterRemembered } from "./home-screen";
import { setupHomeNavigation } from "./home-navigation";
// Its styles load here, before the daily gift's, as they always did (its
// functions moved to room/rooms-list.ts, step D2).
import "./lobby-screen";
import "./daily-gift";
import { featureLocked, opensAt } from "./feature-unlocks";
import "./play-modes";
// The Plaza loads when first wanted (hub-worlds.ts).
import { worldLoader, type World } from "./hub-worlds";
import { type HubScene } from "./hub-scene";
import "./plaza/plaza-outfit";
import "./hub-cover";
import { raidPing } from "./raid-words";
import { dreamRuneKey } from "./somnara-controls";
import "./battle-music";
import { closeOnOutsideTap } from "./dialog";
import "./menu-shell";
import { wireTapSound } from "./app/tap-sound";
import { identityOf, looksOf, skinOf, syncMenuCosmetic } from "./app/identity";
import { isFfa, isTeams, teamName, teamOf, teamTakesRound } from "./room/teams";
import { allyToHeal, nearestEnemy, visibleEnemies } from "./battle/targeting";
import { fullHealth } from "./battle/full-health";
import {
  accountsUI,
  setAccountsUI,
  connected,
  myId,
  screen,
  selected,
  setMenuOpen,
  setSelected,
  setSettingsOpen,
  state,
  replacedAccount,
  setQuickSearchStopped,
  setReplacedAccount,
  watching,
  noteReducedMotion,
  setLastPing,
  setFriendIds,
  quickSearch,
  setFriendToOpen,
  setInviteHinted,
  setRoomMode,
  setQuickSearch,
} from "./app/app-state";
import {
  onOffline,
  onOnline,
  onPageHide,
  onPageShow,
  onVisibilityChange,
  onWindowBlur,
} from "./app/lifecycle";
import {
  countMatchError,
  setUsingPad,
  practiceEx,
} from "./battle/battle-state";
import { scene } from "./battle/arena-scene";
import { bindArenaScene } from "./battle/scene-deps";
import {
  acceptParty,
  bindParty,
  followPartyRoom,
  invitesChanged,
  party,
  roomInvitesSent,
  stopWatching,
} from "./party/party";
import {
  battleLoadMarks,
  bindBattleRenderer,
  floorBake,
  renderScale,
  reportBattleLoad,
  reportBattlePerf,
} from "./battle/battle-renderer";
import { followRoomSnapshots } from "./net/snapshot-intake";
import { registerSessionEvents } from "./net/session-events";
import "./screens/room.css";
// The raid's and the Spire's battle styles stay in the startup stylesheet,
// at the place they always had in it (their modules are in the battle kit
// now): the Raid Hall's cards use them before any battle, and a stylesheet
// arriving later would win ties it used to lose.
import "./screens/raid-cards.css";
import "./screens/raid-rites.css";
import "./screens/raid-party.css";
import "./spire-battle.css";
import "./raid-look-list";
import {
  helpTopicMarkup,
  type HelpDevice,
  type HelpGo,
  type HelpTopicId,
} from "./how-to-play";
import "./hub-tour";
import { menuIcon } from "./menu-icons";
import { LobbySelection } from "./lobby-selection";
import { setupBattleDock } from "./battle-dock";
import "./fighter-prepaint";
import "./skins/skin-art";
import { stadiumCrowd } from "./stadium";
import { setupPWA } from "./pwa";
import { AppOutdated } from "./app-outdated";
import { IPHONE_APP_OFFER, IphoneAppOffer } from "./iphone-app-offer";
import {
  isNativeApp,
  loadDeviceInfo,
  nativePlatform,
  installedAppVersion,
  setupNativeShell,
} from "./native";
import "./title-screen";
import "./glint";
import "./profile-copy";
import "./app-icon-setting";
import { t } from "./i18n";
import { serverText } from "./i18n/server-text";
import "./ability-icons";
import { TouchControls } from "./touch-controls";
import { afterPhaser, kit } from "./phaser-runtime";
import { io } from "socket.io-client";
import {
  CHARACTERS,
  MUTATORS,
  MUTATOR_RULES,
  ABILITY_IDS,
  MetaCache,
  type SnapshotMeta,
  type Reply,
} from "../../../packages/shared/src/index";
import { AudioManager } from "./audio";
import { songOf } from "./music/song-turns";
import { InterpolationBuffer } from "./networking/interpolation";
import { socketAuth } from "./networking/client-caps";
import {
  LocalTimeline,
  ShotTimeline,
  ImpactPrediction,
} from "./networking/timeline-lead";
import "./rank-chip";
import {
  AccountUI,
  forgetKeptSession,
  keptSession,
  remembersSession,
} from "./accounts";
import { waitForServer, onServerStartupRetry } from "./server-connection";
import {
  curtainWaitsForFirstBattle,
  curtainWaitsForMusic,
  startStartupCurtain,
  type StartupStage,
} from "./startup-curtain";
import { welcomeDeckPainted } from "./welcome-deck/deck";
import "./ui/tokens.css";
import "./style.css";
import "./ui/components.css";
import "./battle-dock.css";
import "./match-sheet.css";
import "./cosmetic-review.css";
import "./collection-frames.css";
import "./journey-frames.css";
import "./boss-frames.css";
import "./signature-frames.css";
import "./mobile-panels.css";
import "./match-badge.css";
import "./orientation";
import { wireRotateGate } from "./rotate-gate";
import { watchRotation } from "./orientation-settle";
import { watchNotchInsets } from "./notch-insets";
import { watchScrollRows } from "./ui/scroll-rows";
import { watchScreenPin } from "./screen-pin";
import { pinSplitColumns } from "./ui/split-columns";
import { watchCosmeticPreviews } from "./cosmetic-fx-preview";
import { PANEL_EVENT } from "./ui/panel-event";
import { createGuide } from "./getting-started-screen";
import { storyBegun } from "./story/my-story";
import { filmOutOfTheWay } from "./story/story-in-front";
import "./quick-match";
import "./bot-ladder";
import { playerLevel } from "../../../packages/shared/src/journey";
// Its styles load here, as they always did (the room's fighter picker
// moved to room/room-view.ts, step D2).
import "./screens/roster";
import "./reward-reveal";
import { actionFor, controlPrefs, onControlPrefs } from "./controls";
import "./gamepad";
import { controlsCapturing } from "./controls-screen";
import { lockAppZoom, watchBattleZoom } from "./zoom-guard";
import { guardTouchHold } from "./touch-hold";
import "./game-feel";
import {
  reducedMotion as reducedMotionChoice,
  reducedMotionQuery,
} from "./reduced-motion";
import { captureInvite } from "./invite";
import { lockScrollWhileOpen } from "./scroll-lock";
import { watchMenuMotion } from "./menu-motion";
import "./ui/components";
import {
  partyRoomSchema,
  inviteWithdrawnSchema,
  inviteDeclinedSchema,
  partyKickedSchema,
} from "../../../packages/shared/src/accounts";
import "./share-card";
import "./plaza/plaza-screen";
import "./plaza/plaza.css";
import "../../../packages/shared/src/spire";
import "./spire-nudge";
import "./rite-icons";
import { ConnectionWatch } from "./connection-loss";
import { freezesWhenHidden, watchBackgroundExit } from "./background-exit";
import "./scene-switch-place";
import { mountChat } from "./chat/chat-ui";
import { mountBattleChat } from "./chat/battle-chat";
import { type ChatLine } from "../../../packages/shared/src/chat";
import "./chat/chat.css";
// Last: the hub's aero glass overrides the panels' own fills.
import "./ui/aero.css";
import "./ui/light-effects.css";
import { syncUiEffects } from "./ui/ui-effects";
import "./practice-meter";
import "./practice-panel";
import "./ui/phone-fit.css";
import "./settings-screen.css";
import "./result-extras.css";
import "./screens/friends-view";
import "./party-sheet";
import { applyUiTheme } from "./ui-theme";
// The modules that moved out of main.ts last (the battle HUD, the match
// results, the menu, Settings, How to play, the controls, then the hub): their imports are main.ts's own, above, and the
// modules only they use stay above as bare imports, so every module, and the
// stylesheet it brings, loads in the order it did before they moved (a
// later stylesheet wins the cascade; tests/unit/css-order.test.ts).
import { bindBattleHud, renderBattle } from "./battle/battle-hud";
import {
  bindMatchResults,
  chaseMatchXp,
  markMatchStart,
  matchCoins,
  matchRecords,
  reportMatch,
  revealWon,
} from "./results/match-results";
import {
  bindMenu,
  lobbyAction,
  lobbyPlay,
  playModes,
  renderMenu,
  stepHomeFighter,
  syncFighterArt,
} from "./lobby/menu";
import {
  bindSettings,
  setConnection,
  showControls,
  showLanguages,
  showSettings,
  syncDisplayCard,
} from "./settings/settings";
import {
  bindHelp,
  helpControls,
  helpGo,
  helpState,
  maybeStartTour,
  openGuide,
  showHowToPlay,
  startTour,
} from "./settings/help";
import {
  bindInput,
  briefKeys,
  castDuration,
  caster,
  castPredictor,
  chooseRite,
  notePointerDown,
  pressBegan,
  cooldownLeft,
  flashSkillButton,
  held,
  heldAction,
  heldAxis,
  keyText,
  matchKeys,
  optimisticCooldowns,
  PING_KEYS,
  pollPad,
  pressAction,
  refreshControlLabels,
  releaseAction,
  setLabelState,
  stopControls,
  targetLock,
  typingIn,
} from "./input/controls";
import { pressOnLift } from "./input/press-on-lift";
import {
  bindHub,
  giftNote,
  hubScene,
  leaveTitle,
  levelNow,
  loadHubScene,
  lobby,
  maybeShowGift,
  maybeShowUnlocks,
  openingsAhead,
  openDen,
  rosterScreen,
  setHubScene,
  showPartyScene,
  syncHub,
  syncLobby,
  tellLocked,
  openRosterScreen,
} from "./lobby/hub";
import { bindPickRig, dropPickRig, pickRigHost } from "./room/pick-rig";
import { bindPickRoom } from "./room/pick-room";
import {
  bindRoomView,
  refreshRoom,
  renderRoom,
  reportPhoto,
  roomMenuOpen,
  setRoomMenu,
} from "./room/room-view";
import {
  bindRoomsList,
  joinByCode,
  showRooms,
  teamUpNote,
} from "./room/rooms-list";
import {
  revealArtWaiting,
  scheduleRevealEnd,
  syncRevealFlip,
  vsReveal,
} from "./battle/vs-reveal";
import {
  bindWatchOverlay,
  crownLabel,
  renderWatchOverlay,
  rushLabel,
} from "./battle/watch-overlay";
import { bindSpectator, renderPvpSpectator } from "./battle/spectator";
import { syncHubInBattle } from "./battle/match-sync";
import { firstBattleAsked, firstBattleStage } from "./training/first-battle";
import {
  bindTraining,
  finishTraining,
  trainAgain,
} from "./training/training-entry";
import { HUD, comboWords, hudPhase, hudTitle } from "./battle/hud-words";
import {
  bindControlSides,
  controlSidesNow,
  desktopFill,
  keepControlSides,
  measureRaidControls,
} from "./battle/control-sides";
import {
  BEARING_LIFT,
  BEARING_RADIUS,
  bearingSpot,
  bindHudLayout,
  nameplateFloor,
  nameplateSize,
  scheduleBattleLayout,
  setCourtLayout,
} from "./battle/hud-layout";
import { $, escape } from "./app/dom";
import { toast } from "./app/toast";
import { bindRequest, request } from "./net/request";
import { predict, prepareBattlePrediction } from "./battle/prediction";
import { syncFlair, syncStreak } from "./results/streak-flair";
import { dialog } from "./app/dialog";
import { showFighterPicker } from "./results/fighter-picker";
import { leaveButton } from "./settings/leave-button";
import {
  bindChat,
  chatHooks,
  stickersAtHand,
  chatMode,
  onChatConfig,
  onChatLine,
} from "./app/chat-wiring";
import { accountHooks, bindAccountWiring } from "./app/account-wiring";
import {
  PREDICTED_CAST_KINDS,
  abilityColor,
  gliding,
  moundChurn,
  raidAttackKey,
} from "./battle/scene-tables";
import { bindIdentity, identity } from "./net/identity";
import { bindLeave, leave } from "./room/leave";
// (Last: everything these import is loaded above, so no stylesheet moves.)
import { bindStoryResults } from "./story/story-result-actions";
import { onFinishedChapters } from "./story/finished-chapters";
import { listenStoryResults } from "./story/story-result-events";
import { askStoryStage } from "./story/story-start";
import { maybeShowQuietNews } from "./app/founder-gift-wiring";
import { bindStoryIntro, premiereAhead } from "./app/story-intro-wiring";
import {
  firstBossBeaten,
  firstBossLock,
  goToFirstBoss,
} from "./raid-doors/first-boss";
// On the game's old address: go to the new one, signed in (domain-move.ts).
// This runs first, before anything reads the address (an invite's ?room=)
// or the account loads, so the page leaves with all of it untouched.
{
  const moved = newAddress(location.hostname, import.meta.env.VITE_SITE_URL);
  if (moved) {
    const { url, forget } = moveTo({
      origin: moved,
      href: location.href,
      kept: keptSession(),
      remembered: remembersSession(),
    });
    if (forget) forgetKeptSession();
    location.replace(url);
  }
}
// The player's look (ui-theme.ts), before anything is drawn.
void applyUiTheme();
const audio = new AudioManager();
audio.start();
// The Lobby opens to its song: the curtain over it waits for the decode.
curtainWaitsForMusic(() => audio.prepared([songOf("lobby")]));
// Which songs are decoded, for the visual tests (startup-curtain.spec.ts).
(window as unknown as Record<string, unknown>).__arenaMusic = () =>
  audio.decoded();
const remoteFrames = new InterpolationBuffer();
/** How far ahead of the last snapshot your fighter is drawn (timeline-lead.ts). */
const timeline = new LocalTimeline();
const shotTimeline = new ShotTimeline();
/** Your shots' blasts played before the server's impact (timeline-lead.ts). */
const impacts = new ImpactPrediction();
/**
 * Where your own fighter was drawn over the last second or so, to tell
 * whether a hit on you landed where you saw yourself (battle-perf hitsFar).
 */
const drawnSelf: { t: number; x: number; y: number }[] = [];
/**
 * Match the server moment of this hit, including its age within a bundled
 * snapshot, to the frame you saw then. Older servers lack event.at and use
 * the snapshot moment; the trace marks those samples as untimed.
 */
function measureHitGap(
  event: { x: number; y: number; at?: number; miss?: boolean },
  snapshotTime: number,
) {
  const now = performance.now();
  const leadMs = timeline.estimate(now) * 1000;
  const at = hitDrawTime(now, leadMs, snapshotTime, event);
  if (at === undefined) return;
  const gap = drawnGap(drawnSelf, at, event.x, event.y);
  if (gap !== undefined)
    netMeter.hitGap(gap, {
      eventAgeMs: Math.round(
        Math.max(0, snapshotTime - (event.at ?? snapshotTime)) * 1000,
      ),
      leadMs: Math.round(leadMs),
      timed: event.at !== undefined,
    });
}
addEventListener("error", () => countMatchError());
addEventListener("unhandledrejection", () => countMatchError());
/** The lead over a match, for its battle-perf report. */
const leadSeen = { sum: 0, frames: 0 };
/** Adapts optional battle decoration to the device (Settings → Graphics). */
const battleQuality = new BattleQualityGovernor();
/** How smoothly this match runs on this device (battle-perf.ts). */
const battlePerf = new BattlePerfMeter();
/** The network side of the same match: round trips, snapshot gaps, corrections. */
const netMeter = new NetMeter();
/** `?perf=1`: the read-out over the battle, and its numbers for tests. */
/** Fighters' names and equipped looks, sent apart from combat snapshots. */
const snapshotMeta = new MetaCache();
let snapshotMetaAsked = "";
/** A snapshot named an appearance revision we never received: ask once. */
function recoverSnapshotMeta(code: string, rev: number) {
  const key = `${code}:${rev}`;
  if (snapshotMetaAsked === key || !connected) return;
  snapshotMetaAsked = key;
  socket
    .timeout(4000)
    .emit(
      "snapshot-meta",
      {},
      (
        error: Error | null,
        reply: Reply & { code?: string; meta?: SnapshotMeta },
      ) => {
        if (!error && reply?.ok && reply.code && reply.meta)
          snapshotMeta.apply(reply.code, reply.meta);
        // Let a later snapshot ask again if this one failed.
        if (error || !reply?.ok) snapshotMetaAsked = "";
      },
    );
}
const lobbySelection = new LobbySelection();
const socket = io(import.meta.env.VITE_SERVER_URL || undefined, {
  autoConnect: false,
  auth: socketAuth(null),
});
// Asking the server (net/request.ts) needs the socket: handed over at once.
const requestDeps = { socket };
export type RequestDeps = typeof requestDeps;
bindRequest(requestDeps);
/**
 * What taking a seat and leaving (net/identity.ts, room/leave.ts) use of
 * main.ts, handed over once, here: right after the socket is made, and
 * before anything can join or leave.
 */
const sessionDeps = {
  socket,
  lobbySelection,
  remoteFrames,
  timeline,
  shotTimeline,
  impacts,
};
export type SessionDeps = typeof sessionDeps;
bindIdentity(sessionDeps);
bindLeave(sessionDeps);
// A story stage's results (story/story-result-actions.ts): its buttons and the
// server's result for it.
bindStoryResults({
  leave,
  askStage: askStoryStage,
  chime: (id) => audio.cue(id),
});
listenStoryResults(socket, renderBattle);
// The iPhone app behind the App Store ("A new version is out", with
// Update), or behind the server with nothing newer to install yet ("An
// update is on its way"): once, in the Lobby or the Plaza (app-outdated.ts).
const appOutdated = new AppOutdated({
  native: isNativeApp,
  ios: () => nativePlatform() === "ios",
  installedVersion: installedAppVersion,
  known: new Set(ABILITY_IDS),
  canShow: () =>
    document.body.classList.contains("hub-active") &&
    !$<HTMLDialogElement>("dialog").open &&
    !document.querySelector(".ui-panel-host:not([data-ui-parked])"),
  show: (notice) => {
    dialog(notice.markup);
    if (notice.kind !== "store") return;
    const close = () => {
      $<HTMLDialogElement>("dialog").close();
      setMenuOpen(false);
    };
    // The game's App Store page opens in the App Store app.
    $("app-update-store").onclick = () => {
      window.open(notice.url, "_blank", "noopener");
      close();
    };
    $("app-update-later").onclick = close;
  },
});
// The iPhone and iPad app, offered once in Safari on an iPhone or
// iPad, in the Lobby or the Plaza (iphone-app-offer.ts).
const iphoneAppOffer = new IphoneAppOffer({
  ios: () => isIOSDevice(),
  native: isNativeApp,
  level: () => levelNow(),
  automated: () => navigator.webdriver === true,
  canShow: () =>
    document.body.classList.contains("hub-active") &&
    !$<HTMLDialogElement>("dialog").open &&
    !document.querySelector(".ui-panel-host:not([data-ui-parked])"),
  show: (markup, answer) => {
    dialog(markup);
    answer();
    const close = () => {
      $<HTMLDialogElement>("dialog").close();
      setMenuOpen(false);
    };
    // The website's short link counts the visit and opens the App Store.
    $("iphone-app-get").onclick = () => {
      window.open(IPHONE_APP_OFFER.url, "_blank", "noopener");
      close();
    };
    $("iphone-app-later").onclick = close;
  },
});
/** A friend to open from a tapped notification (sw.ts), once signed in. */
setFriendToOpen(
  (() => {
    const q = new URLSearchParams(location.search);
    const id = q.get("friend");
    if (!id) return null;
    q.delete("friend");
    const name = q.get("name") ?? "";
    q.delete("name");
    const rest = q.toString();
    history.replaceState(
      history.state,
      "",
      location.pathname + (rest ? `?${rest}` : "") + location.hash,
    );
    return { id, name };
  })(),
);
navigator.serviceWorker?.addEventListener("message", (event) => {
  const friend =
    (event.data as { type?: string; friend?: unknown } | null)?.type ===
    "open-friend"
      ? (event.data.friend as { id?: unknown; name?: unknown })
      : null;
  if (typeof friend?.id !== "string") return;
  setFriendToOpen({ id: friend.id, name: String(friend.name ?? "") });
  syncHub();
});
const chat = mountChat(chatHooks(socket));
chat.setMode(chatMode());
// A finale sticker shows from the moment the finale is finished.
onFinishedChapters(chat.redraw);
/** The server learns the setting on every connection. */
socket.on("connect", () => {
  const mode = chatMode();
  if (mode !== "free") socket.emit("chat-mode", { mode }, () => {});
});
/** Quick chat in a battle (chat/battle-chat.ts). */
const battleChat = mountBattleChat({
  send: (said) => request("chat-send", { channel: "room", ...said }),
  stickers: stickersAtHand,
  overHead: (fighter, sticker) => {
    if (sticker) scene?.stickers.show(fighter, sticker);
    else scene?.stickers.drop(fighter);
  },
  ping: (kind) => void request("raid-ping", { kind }),
  pingLabel: (kind) => raidPing(kind, state?.raid?.boss ?? "grumblecrag"),
});
// The chat's handlers (app/chat-wiring.ts) get both chats once made.
const chatDeps = { chat, battleChat };
export type ChatDeps = typeof chatDeps;
bindChat(chatDeps);
const connectionWatch = new ConnectionWatch();
onVisibilityChange(() => {
  connectionWatch.visibility();
  // Shown again: Safari may have let the fighters' canvases go meanwhile.
  if (!document.hidden) scene?.checkArtSoon("visible");
});
onOffline(() => connectionWatch.network());
onOnline(() => connectionWatch.network());
/**
 * Switching away from the game, or closing it, signs the player out of the
 * live game at once (background-exit.ts): friends see them offline, the
 * Plaza drops their avatar and a room shows their seat as offline, instead
 * of all that waiting for the server's heartbeat to give up on a frozen or
 * killed app. Coming back reconnects and resumes.
 */
const backgroundExit = watchBackgroundExit({
  socket,
  canConnect: () =>
    !replacedAccount &&
    !!(socket.auth as { accessToken?: string | null }).accessToken,
  closeAtOnce: () => freezesWhenHidden(isNativeApp()),
  onLeave: () => {
    // The server dropped the search with the connection: say so on return.
    if (quickSearch?.open) {
      socket.off("quick-found");
      quickSearch.close();
      setQuickSearch(undefined);
      setQuickSearchStopped(true);
    }
  },
});
// Keep a displaced tab paused across reloads. Only an explicit button press
// may reclaim the game; token refresh/focus must not kick the other device.
setReplacedAccount(sessionStorage.getItem("arena-session-replaced"));
// The shared core lives in app/app-state.ts; your fighter starts as the
// one this device last chose, set here, where it always was.
setSelected(lastHomeFighter());
const practiceExOn = () => practiceEx && !!state?.practice;
// Settings → Reduce motion (reduced-motion.ts): the player's own choice, off
// by default, never the device's setting. It can change in a match.
noteReducedMotion(reducedMotionChoice());
reducedMotionQuery.addEventListener("change", () => {
  noteReducedMotion(reducedMotionChoice());
});
document.querySelector("#app")!.innerHTML =
  `<header class="topbar"><nav class="hub-scenes" id="hub-scenes" role="group" aria-label="${t("hub.scenes.aria")}" hidden></nav><a class="brand" href="#"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 64 64"><defs><linearGradient id="element-crest" x2="0" y2="1"><stop stop-color="#fff1a3"/><stop offset="1" stop-color="#d9a340"/></linearGradient></defs><path fill="url(#element-crest)" fill-rule="evenodd" d="M32 2 42 21 62 32 43 43 32 62 21 43 2 32 21 21Zm0 14L16 32l16 16 16-16Z"/></svg></span> ELEMENT<span>ARENA</span></a><div class="top-links"><div id="account-nav" class="account-nav"></div><button type="button" class="quiet home-settings" id="home-settings" aria-label="${t("settings.title")}" title="${t("settings.title")}">${menuIcon("settings")}</button></div></header><main><section id="menu"></section><section id="battle" hidden>${stadiumCrowd()}<div id="practice-controls" class="practice-controls" hidden></div><div id="hud" class="hud"></div><div class="arena-stage"><div class="arena-frame"><div id="game"></div><div id="arena-overlay"></div><div id="spectate" class="spectate-banner" role="status" hidden></div><span class="map-label">ELEMENTAL COLISEUM <span>01 / CHAMPIONS COURT</span></span></div></div><div id="mobile-controls"></div><div id="abilities" class="ability-bar"></div><div class="battle-footer"><span id="control-hints"></span><span id="network">AUTHORITATIVE ONLINE MATCH</span><button class="quiet" id="battle-menu" aria-label="${t("match.menu.aria")}" title="${t("match.menu.title")}">${menuIcon("settings")}</button></div></section></main><div id="toast" role="status"></div><dialog id="dialog"></dialog>`;
const battleHudSize = new ResizeObserver(scheduleBattleLayout);

battleHudSize.observe($("hud"));
battleHudSize.observe($("abilities"));
// Touch battles lock zoom (pinch and double tap); menus keep it for accessibility.
watchBattleZoom();
// The iPhone app never zooms: a double tap in the Plaza zoomed the game in.
if (isNativeApp()) lockAppZoom();
// The phone's model for match reports (native.ts), read once.
loadDeviceInfo();
guardTouchHold();
const homeNavigation = setupHomeNavigation($("menu"), () => showSettings());
$("home-settings").onclick = () => showSettings();
$("hub-scenes").onclick = (event) => {
  // A tab, not <body> (it carries data-hub-scene too: the scene showing).
  const button = (event.target as Element).closest<HTMLElement>(
    "button[data-hub-scene]",
  );
  if (button) setHubScene(button.dataset.hubScene as HubScene);
  else if ((event.target as Element).closest("[data-hub-den]")) openDen();
};
lockScrollWhileOpen($<HTMLDialogElement>("dialog"));
watchMenuMotion($("menu"), $<HTMLDialogElement>("dialog"));
document.addEventListener(
  "keydown",
  (event) => {
    const practice = $("practice-settings") as HTMLDetailsElement | null;
    if (event.key === "Escape" && practice?.open) {
      practice.open = false;
      practice.querySelector("summary")!.focus();
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },
  true,
);

document.addEventListener("pointerdown", () => notePointerDown());
wireTapSound(document, audio);
const touch: TouchControls = new TouchControls(
  $("mobile-controls"),
  () => !!scene?.canControl(),
  (action, stamp, handled) => {
    audio.unlock();
    if (scene) {
      Object.assign(scene.actions, action);
      for (const [key, value] of Object.entries(action))
        if (key === "skill" ? Number(value) >= 0 : value)
          netMeter.press(
            key === "skill" ? `skill${value}` : key,
            stamp,
            handled,
            performance.timeOrigin,
            "touch-controls",
          );
    }
  },
  toast,
  () => {
    if (scene) scene.clearActions();
  },
);
/**
 * What the battle HUD's layout and the raid's control sides (battle/) use
 * of main.ts, handed over once, here: after the touch controls are made,
 * and before anything lays the HUD out.
 */
const battleLayoutDeps = { $, touch };
export type BattleLayoutDeps = typeof battleLayoutDeps;
bindHudLayout(battleLayoutDeps);
bindControlSides(battleLayoutDeps);
/**
 * What the keyboard, mouse and controller code (input/controls.ts) uses of
 * main.ts, handed over once, here: after the last of it is made (touch,
 * just above) and before any of it runs.
 */
const inputDeps = {
  audio,
  netMeter,
  $,
  escape,
  toast,
  request,
  touch,
};
export type InputDeps = typeof inputDeps;
bindInput(inputDeps);
// Controls laid out again (resize, settings, toggled): measure them anew.
touch.onLayout = keepControlSides;
if (touch.available)
  setupBattleDock(
    $("battle"),
    $("mobile-controls"),
    $("battle-menu").parentElement!,
    $("practice-controls"),
  );
else $("battle").append($("battle-menu"));
// The frame-rate line along the top, when turned on (perf-hud.ts).
syncPerfHud();
// The ping badge by the battle gear; predicted casts wait about one round trip.
startPingBadge(
  socket,
  () =>
    !$("battle").hidden && myId && state && state.phase !== "lobby"
      ? $("battle-menu")
      : null,
  (ms) => {
    castPredictor.rtt = ms;
    if (state?.phase === "playing") netMeter.rtt(ms);
    setLastPing(ms);
  },
);
document.addEventListener(
  "keydown",
  (e) => {
    const handled = performance.now();
    if (controlsCapturing() || typingIn(e.target)) return;
    const rune = dreamRuneKey(state, myId, e.code);
    if (rune && matchKeys()) {
      e.preventDefault();
      if (!e.repeat) void request("raid-rune", { rune });
      return;
    }
    const action = actionFor(controlPrefs().bindings, e.code);
    if (!action) return;
    const live = matchKeys();
    if (live) e.preventDefault(); // Space, arrows and friends must not scroll or click.
    if (e.repeat) return;
    setUsingPad(false);
    // Held keys are tracked in every phase, so movement held through the countdown works at "Fight".
    // A fresh press moves the key to the end: the latest press wins (heldAxis).
    held.delete(e.code);
    held.add(e.code);
    if (live) pressAction(action, e.timeStamp, handled);
    else if (
      state?.phase === "intermission" &&
      !$<HTMLDialogElement>("dialog").open
    )
      pressAction(action);
  },
  true,
);
window.addEventListener("keydown", (e) => {
  const kind = PING_KEYS[e.code];
  if (
    !kind ||
    e.repeat ||
    controlsCapturing() ||
    typingIn(e.target) ||
    actionFor(controlPrefs().bindings, e.code) ||
    !state?.raid ||
    !["playing", "countdown"].includes(state.phase)
  )
    return;
  void request("raid-ping", { kind });
});
document.addEventListener("click", (e) => {
  const card = (e.target as HTMLElement | null)?.closest?.<HTMLElement>(
    "[data-rite]",
  );
  if (card?.dataset.rite) chooseRite(card.dataset.rite, pressBegan(e));
});
document.addEventListener(
  "keyup",
  (e) => {
    const handled = performance.now();
    if (!held.delete(e.code)) return;
    const action = actionFor(controlPrefs().bindings, e.code);
    if (action) releaseAction(action, e.timeStamp, handled);
  },
  true,
);
// mousedown/mouseup fire for every button (pointer events skip chorded buttons).
$("game").addEventListener("mousedown", (e) => {
  const handled = performance.now();
  audio.unlock();
  if (touch.enabled) return;
  const code = `Mouse${e.button}`;
  setUsingPad(false);
  if (e.button === 1) e.preventDefault(); // No middle-click autoscroll.
  held.add(code);
  const action = actionFor(controlPrefs().bindings, code);
  if (action && matchKeys()) pressAction(action, e.timeStamp, handled);
});
window.addEventListener("mouseup", (e) => {
  const handled = performance.now();
  const code = `Mouse${e.button}`;
  if (!held.delete(code)) return;
  const action = actionFor(controlPrefs().bindings, code);
  if (action) releaseAction(action, e.timeStamp, handled);
});
$("game").addEventListener("mousemove", () => setUsingPad(false));
onWindowBlur(() => {
  held.clear();
  caster.cancel();
});
window.addEventListener("gamepadconnected", () =>
  toast(t("hub.toast.controller")),
);
onControlPrefs(() => {
  setLabelState("");
  refreshControlLabels();
});
onWindowBlur(stopControls);
onPageHide(stopControls);
onPageShow(stopControls);
onVisibilityChange(stopControls);
const pwa = setupPWA(() => state?.phase, dialog, toast);
socket.on("game-content", (data: unknown) => appOutdated.heard(data));
socket.on("app-store", (data: unknown) => appOutdated.heardStore(data));
$<HTMLDialogElement>("dialog").addEventListener("close", () => {
  appOutdated.sync();
  iphoneAppOffer.sync();
});
wireRotateGate();
watchRotation();
watchNotchInsets();
watchScrollRows();
watchScreenPin();
pinSplitColumns();
// The iPhone app (native.ts): iOS pauses it soon after you switch away, which
// drops the game connection; coming back reconnects at once.
void setupNativeShell(() => {
  backgroundExit.back();
  scene?.syncInputClock();
  const token = (socket.auth as { accessToken?: string | null }).accessToken;
  // Not while still connecting (`active`): see onSession.
  if (token && !replacedAccount && !socket.active) socket.connect();
});
watchCosmeticPreviews();
// Remember a room from an invite link (?room=ABC123) before the first render.
if (captureInvite()) setInviteHinted(false);
/**
 * What the room and the pick room (room/) use of main.ts, handed over
 * once, here, where their code was: after the last of them is made.
 */
const roomDeps = {
  $,
  audio,
  escape,
  identity,
  leave,
  lobbySelection,
  request,
  toast,
};
export type RoomDeps = typeof roomDeps;
bindPickRig(roomDeps);
bindPickRoom(roomDeps);
bindRoomView(roomDeps);
bindRoomsList(roomDeps);
// A press anywhere else, or Escape, closes the room menu.
document.addEventListener(
  "pointerdown",
  (event) => {
    if (
      roomMenuOpen &&
      !(event.target as Element).closest?.(".room-menu, .room-more")
    )
      setRoomMenu(false);
  },
  true,
);
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !roomMenuOpen) return;
  setRoomMenu(false);
  document.querySelector<HTMLElement>(".room-more")?.focus();
});

function syncHomePresentation() {
  accountsUI?.syncAvatar();
  homeNavigation.refresh();
}
setRoomMode(
  (() => {
    try {
      const saved = localStorage.getItem("arena-room-mode");
      return saved === "teams" || saved === "ffa" || saved === "raid"
        ? saved
        : "duel";
    } catch {
      return "duel";
    }
  })(),
);

const pvpSpectator = new PvpSpectator();
/** Announcements from the admins, as a banner (announcements.ts). */
const announcements = new AnnouncementBanner();
const roomInvites = new RoomInvites({
  accountId: () => accountsUI?.account?.id,
  canJoin: () => connected && !!accountsUI?.account && !myId,
  join: (code, mode) =>
    mode === "party" ? acceptParty(code) : joinByCode(code),
  decline: (invite) =>
    void (invite.mode === "party"
      ? request("party-decline", { code: invite.code })
      : request("room-invite-decline", { fromId: invite.fromId })),
  // Your leader's ready check: Ready or Not ready.
  answerReady: async (ready) => {
    const reply = await request("party-ready", { ready });
    if (!reply.ok) toast(reply.error ?? t("hub.party.checkOver"), "warn");
    return reply.ok;
  },
  // A friend asked to join your party: Accept brings them onto your stage.
  answerAsk: async (ask, accept) => {
    const reply = await request("party-ask-answer", {
      fromId: ask.fromId,
      accept,
      character: selected,
    });
    if (accept && !reply.ok)
      toast(reply.error ?? t("hub.party.askExpired"), "error");
    return reply.ok;
  },
});
/**
 * What the party (party/party.ts) uses of main.ts, handed over once, here,
 * where its code was: after the last of them is made (roomInvites, above)
 * and long before the socket can deliver a "party" event.
 */
const partyDeps = {
  socket,
  $,
  escape,
  roomInvites,
  toast,
  request,
  joinByCode,
  syncHub,
  showPartyScene,
  renderMenu,
  leave,
  dialog,
  accountsUI: () => accountsUI,
};
export type PartyDeps = typeof partyDeps;
bindParty(partyDeps);
/** The side panel while watching a room's lobby. */
/** Skills recharge faster under an arcade or a Spire week's rule (cooldown displays). */
function cooldownScale() {
  return (
    (state?.mutators?.includes("turbo") ? MUTATOR_RULES.turboCooldown : 1) *
    challengeCooldown(state?.raid?.spire)
  );
}
/** An arcade week's rules on the briefing card, if any. */
function partyRulesNote() {
  const on = state?.mutators ?? [];
  return on.length
    ? `<p class="party-note"><b>${t("match.eventRules")}</b> ${on.map((m) => escape(MUTATORS[m].name)).join(" · ")}</p>`
    : "";
}
// Enter starts from the title screen, wherever the focus is (a computer's
// "press Enter"); not while a dialog (Settings, Help) is open over it.
document.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.repeat) return;
  const start = document.getElementById("title-start") as HTMLButtonElement;
  if (!start || start.disabled) return;
  if (document.querySelector("dialog[open]")) return;
  const focus = document.activeElement;
  if (focus instanceof HTMLButtonElement && focus !== start) return;
  event.preventDefault();
  leaveTitle();
});

const WORLD_NAMES: Record<World, string> = {
  plaza: t("hub.world.plaza"),
};
// Light or full menus from the first screen on (ui/ui-effects.ts).
syncUiEffects();
// (The Plaza's paintings leave the line to a story that is opening.)
const worlds = worldLoader({
  clear: () => filmOutOfTheWay(() => featureLocked("plaza", levelNow())),
});
loadHubScene();
/** Getting started (getting-started.ts): a new player's first steps. */
const guide = createGuide({
  account: () => accountsUI.account?.id,
  facts: () => {
    const journey = accountsUI.economy?.journey;
    return {
      level: journey ? playerLevel(journey.xp).level : undefined,
      storyBegun: storyBegun(),
      cragmuffBeaten: firstBossBeaten(),
      wearing:
        Object.values(accountsUI.raidLook ?? {}).some(Boolean) ||
        !!accountsUI.account?.title,
    };
  },
  go: (step) => {
    if (step === "bot") playModes("bot-easy");
    else if (step === "story") {
      if (!tellLocked("story")) lobbyAction("story");
    } else if (step === "raid") goToFirstBoss();
    else void accountsUI.showWardrobe();
  },
  changed: () => syncLobby(!!lobby),
  // (Its Lobby card has the count: no toast on top of the "Unlocked" sheet or
  // the story's film.)
  toast: (text) => void (openingsAhead() || premiereAhead() || toast(text)),
  locks: () => ({
    story: opensAt("story", levelNow()),
    raid: firstBossLock(),
  }),
});
/**
 * What the hub (lobby/hub.ts) uses of main.ts, handed over once, here:
 * after the last of them is made (guide, just above) and before any of
 * its functions can run (every call into it is in a callback).
 */
const hubDeps = {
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
  accountsUI: () => accountsUI,
};
export type HubDeps = typeof hubDeps;
bindHub(hubDeps);

/**
 * What the menu (lobby/menu.ts) uses of main.ts, handed over once, here:
 * after the last of them is made (guide, above) and before main.ts
 * first draws the menu (renderMenu(), below).
 */
const menuDeps = {
  audio,
  socket,
  $,
  escape,
  homeNavigation,
  toast,
  request,
  identity,
  touch,
  pwa,
  dropPickRig,
  renderRoom,
  refreshRoom,
  looksOf,
  identityOf,
  syncMenuCosmetic,
  syncHomePresentation,
  showRooms,
  guide,
  openRanks,
  accountsUI: () => accountsUI,
  pickRigHost: () => pickRigHost,
};
export type MenuDeps = typeof menuDeps;
bindMenu(menuDeps);
bindStoryIntro({ audio });
bindTraining({
  accountsUI: () => accountsUI,
  changed: () => {
    if (!myId) renderMenu();
    syncHub();
  },
  chooseFighter: () => openRosterScreen(undefined, true),
});
/**
 * What the match's watch overlay and spectator bar (battle/) use of
 * main.ts, handed over once, here, where their code was.
 */
const matchSideDeps = {
  $,
  escape,
  touch,
  partyRulesNote,
  pvpSpectator,
};
export type MatchSideDeps = typeof matchSideDeps;
bindWatchOverlay(matchSideDeps);
bindSpectator(matchSideDeps);
// The connection itself and what the server says to everyone
// (net/session-events.ts).
registerSessionEvents(socket, {
  accountsUI: () => accountsUI,
  announcements,
  connectionWatch,
  identity,
  impacts,
  lobbySelection,
  pwa,
  remoteFrames,
  renderMenu,
  request,
  roomInvites,
  setConnection,
  shotTimeline,
  stopControls,
  stopWatching,
  syncHub,
  timeline,
  toast,
  touch,
});
socket.on("room-invite", (data: unknown) => roomInvites.receive(data));
// The host of a listed room removed you from it: back to the Lobby.
socket.on("room-kicked", () => {
  if (!myId) return;
  void leave();
  toast(serverText("The host removed you from this room."), "warn");
});
socket.on("party-kicked", (data: unknown) => {
  const parsed = partyKickedSchema.safeParse(data);
  toast(
    parsed.success
      ? t("hub.party.kickedBy", { name: parsed.data.by })
      : t("hub.party.kickedYou"),
  );
});
// An invitation that can't be taken any more (its party filled or ended).
socket.on("invite-withdrawn", (data: unknown) => {
  const parsed = inviteWithdrawnSchema.safeParse(data);
  if (parsed.success) roomInvites.withdraw(parsed.data.code);
});
// A friend asks to join your party; and the answers to your own asks.
socket.on("party-ask", (data: unknown) => roomInvites.receiveAsk(data));
socket.on("party-ask-declined", (data: unknown) => {
  const parsed = inviteDeclinedSchema.safeParse(data);
  if (!parsed.success) return;
  toast(t("hub.party.askDeclined", { name: parsed.data.name }));
});
socket.on("party-ask-accepted", (data: unknown) => {
  const parsed = inviteDeclinedSchema.safeParse(data);
  if (!parsed.success) return;
  toast(t("hub.party.askAccepted", { name: parsed.data.name }), "ok");
  if (!myId && !watching) setHubScene("lobby");
});
socket.on("invite-declined", (data: unknown) => {
  const parsed = inviteDeclinedSchema.safeParse(data);
  if (!parsed.success) return;
  roomInvitesSent.delete(parsed.data.playerId);
  toast(t("hub.party.declined", { name: parsed.data.name }));
  invitesChanged();
});
// In-game chat (docs/chat-plan.md).
socket.on("chat", (line: ChatLine) => onChatLine(line));
socket.on("chat-config", (data: { freeText?: unknown } | null) =>
  onChatConfig(data),
);
socket.on("party-room", (data: unknown) => {
  const parsed = partyRoomSchema.safeParse(data);
  if (!parsed.success || !party) return;
  void followPartyRoom(parsed.data);
});
socket.on("friends-changed", () => {
  if (accountsUI.friendsOpen) void accountsUI.loadFriends();
  else
    void accountsUI.checkFriendRequests().then((list) => {
      if (list) setFriendIds(new Set(list.friends.map((f) => f.id)));
    });
});
// Whole snapshots and deltas alike arrive here as whole snapshots
// (net/snapshot-intake.ts).
followRoomSnapshots(socket, {
  impacts,
  lobbySelection,
  measureHitGap,
  netMeter,
  predict,
  prepareBattlePrediction,
  pwa,
  recoverSnapshotMeta,
  remoteFrames,
  renderBattle,
  renderMenu,
  reportMatch,
  shotTimeline,
  snapshotMeta,
  stopControls,
  syncFighterArt,
  syncFlair,
  syncStreak,
  timeline,
  toast,
  scene: () => scene,
});
// A raid that began before the battle kit arrived (phaser-runtime.ts) had
// no boss painted ahead and no raid HUD: both now.
afterPhaser(() => {
  if (!state) return;
  kit.syncBossPrepaint(state);
  if (state.phase !== "lobby") renderBattle();
});

/** The server's state, for Settings → About (there only while it's off). */
const connection = { text: t("hub.connection.connecting"), online: false };
/**
 * What Settings (settings/settings.ts) uses of main.ts, handed over once, here: after the last
 * of it is made (connection, just above) and before any of it runs.
 */
const settingsDeps = {
  audio,
  battleQuality,
  $,
  escape,
  toast,
  touch,
  leave,
  dialog,
  leaveButton,
  connection,
  reportContext,
  accountsUI: () => accountsUI,
};
export type SettingsDeps = typeof settingsDeps;
bindSettings(settingsDeps);
/**
 * What How to play and the tour (settings/help.ts) uses of main.ts, handed over once, here: after the last
 * of it is made (connection, just above) and before any of it runs.
 */
const helpDeps = {
  $,
  toast,
  touch,
  guide,
  dialog,
  showControls,
  accountsUI: () => accountsUI,
};
export type HelpDeps = typeof helpDeps;
bindHelp(helpDeps);
document.addEventListener("fullscreenchange", syncDisplayCard);
$("mobile-settings").onclick = showSettings;
$("battle-menu").onclick = showSettings;
// Settings and its way out of a match, under a thumb that just ran.
pressOnLift($("battle-menu"));
pressOnLift($("dialog"));
/** Details attached to problem reports so admins can reproduce them. */
function reportContext(): Record<string, string> {
  const me = state?.players.find((p) => p.id === myId);
  const context: Record<string, string> = {
    screen: state && state.phase !== "lobby" ? "match" : "lobby",
    page: location.pathname.slice(0, 100),
    device: `${touch.enabled ? "touch" : "keyboard"} · ${innerWidth}x${innerHeight}`,
    browser: navigator.userAgent.slice(0, 300),
  };
  if (state) {
    context.room = state.code.slice(0, 12);
    context.phase = state.phase;
    if (state.practice) context.mode = "solo practice";
  }
  if (me) context.fighter = CHARACTERS[me.character].name;
  return context;
}
/** Ranks (the Lobby rail, How to play): the season's leaderboard. */
function openRanks() {
  if (!tellLocked("ranks")) void accountsUI.showLeaderboard();
}
/** Tabs, devices and buttons inside How to play. */
$<HTMLDialogElement>("dialog").addEventListener("click", (event) => {
  const root =
    $<HTMLDialogElement>("dialog").querySelector<HTMLElement>(".htp");
  if (!root || !helpState) return;
  const t = (event.target as Element).closest<HTMLElement>(
    "[data-htp-topic], [data-htp-device], [data-htp-go], [data-htp-tour], [data-htp-guide]",
  );
  // (The foot sits in the dialog's own footer, outside .htp.)
  if (!t) return;
  const body = root.querySelector<HTMLElement>(".htp-body")!;
  if (t.dataset.htpTopic || t.dataset.htpDevice) {
    if (t.dataset.htpTopic) {
      helpState.topic = t.dataset.htpTopic as HelpTopicId;
      root.dataset.topic = helpState.topic;
      for (const tab of Array.from(
        root.querySelectorAll<HTMLElement>("[data-htp-topic]"),
      )) {
        const on = tab === t;
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
      }
      body.setAttribute("aria-labelledby", t.id);
      t.scrollIntoView({ block: "nearest", inline: "nearest" });
    } else helpState.device = t.dataset.htpDevice as HelpDevice;
    body.innerHTML = helpTopicMarkup(helpState, helpControls());
    body.scrollTop = 0;
    body.closest<HTMLElement>(".dialog-content")?.scrollTo({ top: 0 });
    return;
  }
  if (t.dataset.htpGo === "controls") return showControls();
  $<HTMLDialogElement>("dialog").close();
  setMenuOpen(false);
  if (t.dataset.htpGo) helpGo(t.dataset.htpGo as HelpGo);
  else if (t.hasAttribute("data-htp-tour")) startTour(true);
  else openGuide();
});
/** Arrow keys move between How to play's tabs. */
$<HTMLDialogElement>("dialog").addEventListener("keydown", (event) => {
  const tab = (event.target as Element).closest<HTMLElement>(
    "[data-htp-topic]",
  );
  if (!tab || (event.key !== "ArrowRight" && event.key !== "ArrowLeft")) return;
  const all = Array.from(
    tab.parentElement!.querySelectorAll<HTMLElement>("[data-htp-topic]"),
  );
  const next =
    all[
      (all.indexOf(tab) + (event.key === "ArrowRight" ? 1 : -1) + all.length) %
        all.length
    ];
  event.preventDefault();
  next.focus();
  next.click();
});
// The guest warning answered (Got it, or Save account and its card closed):
// the tour, if it is still due.
window.addEventListener("guest-warning-done", () => {
  maybeStartTour();
  maybeShowQuietNews();
});
// Save account opens the player card first: the tour once it closes.
document.addEventListener(PANEL_EVENT, () => {
  if (hubScene === "lobby" && !myId) {
    maybeStartTour();
    maybeShowUnlocks();
    maybeShowGift();
    maybeShowQuietNews();
  }
});
$<HTMLDialogElement>("dialog").addEventListener("close", () => {
  setSettingsOpen(false);
  setMenuOpen(false);
});
/** A tap outside the dialog closes it, as its × does (dialog.ts). */
closeOnOutsideTap($<HTMLDialogElement>("dialog"));
document.addEventListener("keydown", (e) => {
  if (
    e.code === "Escape" &&
    state &&
    state.phase !== "lobby" &&
    !$<HTMLDialogElement>("dialog").open
  ) {
    e.preventDefault();
    showSettings();
  }
});
renderMenu();

/**
 * What the battle renderer (battle/battle-renderer.ts) uses of main.ts,
 * handed over once, here, where its code was.
 */
const battleRendererDeps = {
  audio,
  drawnSelf,
  leadSeen,
  battleQuality,
  battlePerf,
  netMeter,
  socket,
  $,
  worlds,
  keepControlSides,
  scheduleBattleLayout,
  renderBattle,
};
export type BattleRendererDeps = typeof battleRendererDeps;
bindBattleRenderer(battleRendererDeps);
/**
 * What ArenaScene (battle/arena-scene.ts) uses of main.ts, handed over once,
 * here, after the last of them is made and before any battle can start.
 */
const arenaSceneDeps = {
  audio,
  abilityColor,
  remoteFrames,
  timeline,
  shotTimeline,
  impacts,
  drawnSelf,
  leadSeen,
  gliding,
  battleQuality,
  battlePerf,
  PREDICTED_CAST_KINDS,
  netMeter,
  socket,
  backgroundExit,
  practiceExOn,
  $,
  touch,
  caster,
  castPredictor,
  targetLock,
  optimisticCooldowns,
  heldAction,
  teamOf,
  isTeams,
  BEARING_RADIUS,
  BEARING_LIFT,
  pvpSpectator,
  battleLoadMarks,
  moundChurn,
  raidAttackKey,
  measureRaidControls,
  desktopFill,
  controlSidesNow,
  scheduleBattleLayout,
  setCourtLayout,
  nameplateSize,
  bearingSpot,
  nameplateFloor,
  prepareBattlePrediction,
  flashSkillButton,
  castDuration,
  heldAxis,
  pollPad,
  fullHealth,
  nearestEnemy,
  visibleEnemies,
  allyToHeal,
  cooldownScale,
  comboWords,
  predict,
  floorBake,
  renderScale,
  reportBattlePerf,
  reportBattleLoad,
  toast,
};
export type ArenaSceneDeps = typeof arenaSceneDeps;
bindArenaScene(arenaSceneDeps);
/**
 * What the battle HUD (battle/battle-hud.ts) uses of main.ts, handed over
 * once, here, after the last of them is made and before any battle can
 * start.
 */
const battleHudDeps = {
  audio,
  practiceExOn,
  $,
  escape,
  battleHudSize,
  touch,
  revealArtWaiting,
  teamOf,
  teamName,
  teamTakesRound,
  isTeams,
  isFfa,
  guide,
  HUD,
  hudPhase,
  matchRecords,
  toast,
  request,
  cooldownLeft,
  keyText,
  briefKeys,
  refreshControlLabels,
  stopControls,
  dropPickRig,
  vsReveal,
  syncRevealFlip,
  scheduleRevealEnd,
  skinOf,
  rushLabel,
  crownLabel,
  renderWatchOverlay,
  teamUpNote,
  cooldownScale,
  partyRulesNote,
  giftNote,
  lobbyPlay,
  leave,
  renderPvpSpectator,
  revealWon,
  markMatchStart,
  matchCoins,
  syncHubInBattle,
  hudTitle,
  chaseMatchXp,
  showFighterPicker,
  finishTraining,
  trainAgain,
  accountsUI: () => accountsUI,
};
export type BattleHudDeps = typeof battleHudDeps;
bindBattleHud(battleHudDeps);
/**
 * What a match's results (results/match-results.ts) use of main.ts, handed
 * over once, here, before the account (whose onChange loads mastery) is
 * made.
 */
const matchResultsDeps = {
  toast,
  request,
  syncLobby,
  renderMenu,
  syncFlair,
  accountsUI: () => accountsUI,
  lobby: () => lobby,
  rosterScreen: () => rosterScreen,
};
export type MatchResultsDeps = typeof matchResultsDeps;
bindMatchResults(matchResultsDeps);
// The startup curtain (docs/loading-screens.md): one loading screen from
// the first frame until the first screen is complete underneath.
function startupStage(): StartupStage {
  if (screen.startsWith("gate:")) {
    const status = screen.split(":")[1];
    if (status === "loading")
      return accountsUI?.account ? "profile" : "account";
    if (status === "connecting") return firstBattleStage() ?? "connecting";
    // Never a front door with half its scene.
    return welcomeDeckPainted() ? "gate" : "account";
  }
  if (screen || document.body.classList.contains("battle-active"))
    return firstBattleStage() ?? shownStage();
  return "account";
}
const shownStage = () => (accountsUI?.fromCopy ? "provisional" : "scene");
curtainWaitsForFirstBattle(firstBattleAsked);
startStartupCurtain(startupStage);
/**
 * What AccountUI's hooks (app/account-wiring.ts) use of main.ts, handed
 * over once, here, just before AccountUI is made with them.
 */
const accountWiringDeps = {
  announcements,
  audio,
  backgroundExit,
  chat,
  guide,
  iphoneAppOffer,
  leave,
  roomInvites,
  socket,
};
export type AccountWiringDeps = typeof accountWiringDeps;
bindAccountWiring(accountWiringDeps);
const accounts = new AccountUI(accountHooks());
setAccountsUI(accounts);
// Every fighter you pick is kept with your account too (migration 108).
onHomeFighterRemembered((id) => accountsUI.saveFighter(id));

// Imported code and the UI shell are ready; dismiss the asset-independent loader.
onServerStartupRetry(() => {
  void waitForServer()
    .then(() => accountsUI.refresh())
    .catch(() => {});
});
void waitForServer().catch(() => {});
window.dispatchEvent(new Event("arena:ready"));
// Story comics, to look at in development builds only (story/story-dev.ts).
if (import.meta.env.DEV)
  void import("./story/story-dev").then((dev) => dev.openComicFromUrl(audio));
// Story stages, to play in development builds only (story/story-stage-dev.ts).
if (import.meta.env.DEV)
  void import("./story/story-stage-dev").then((dev) => dev.openStageFromUrl());
