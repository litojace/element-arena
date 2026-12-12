// First: before any schema parses (zod-jitless.ts).
import { arenaName, arenaTip } from "./court-names";
import "./zod-jitless";
import {
  autoChoosesLow,
  autoLowWhy,
  graphicsSetting,
  lowGraphics,
  setGraphicsSetting,
  type GraphicsSetting,
} from "./graphics-quality";
import { softwareRendering } from "./gpu-check";
import { controlSidesRetry, type ControlSides } from "./raid-camera";
import { BattleQualityGovernor, resetBattleQuality } from "./battle-quality";
import { capGameFrames, screenHz, type FrameCap } from "./frame-cap";
/** The battle's frame cap: it also knows the screen's refresh (reports). */
let battleFrames: FrameCap | undefined;
import {
  BattlePerfMeter,
  BUILD,
  NetMeter,
  PERF_MIN_SECONDS,
  appShell,
  connectionKind,
  deviceKind,
  deviceModel,
  drawnGap,
  hitDrawTime,
  loadPhases,
  perfMode,
  setPerfMode,
} from "./battle-perf";
import { syncPerfHud } from "./perf-hud";
import {
  setHudText,
  setHudAttribute,
  setHudStyle,
  setHudHidden,
  sweepPercent,
} from "./hud-dom";
import { roundLabel } from "./round-label";
import { RoomInvites } from "./room-invites";
import { AnnouncementBanner } from "./announcements";
import { moveTo, newAddress } from "./domain-move";
import { serverNow } from "./server-clock";
import { PvpSpectator } from "./pvp-spectator";
import { predictFighter, stepRaidCarry } from "./predict-fighter";
import { startPingBadge } from "./ping-badge";
import { TargetLock } from "./target-lock";
import { aimSpec } from "./touch-aim";
import { CastPredictor } from "./cast-prediction";
import {
  isIOSDevice,
  memoryShortInBattle,
  rendererDensity,
} from "./render-budget";
import { fitDesktopBattleHud } from "./desktop-battle-layout";
import {
  homeShell,
  lastHomeFighter,
  onHomeFighterRemembered,
  rememberHomeFighter,
  startRoomSection,
  welcomeGate,
  type GateStatus,
} from "./home-screen";
import { setupHomeNavigation } from "./home-navigation";
import {
  openLobby,
  releaseParkedLobbyRig,
  partyLobbyMode,
  saveLobbyMode,
  chosenLobbyMode,
  type LobbyAction,
  type LobbyHandle,
  type LobbyMode,
  AI_LEVELS,
  aiLevelMark,
  type AiLevel,
  ACTION_FEATURE,
} from "./lobby-screen";
import {
  openGiftDialog,
  tomorrowGift,
  giftLabel,
  type GiftDialog,
} from "./daily-gift";
import {
  dailyGiftClaimSchema,
  dailyGiftStateSchema,
  giftOn,
  type DailyGiftState,
} from "../../../packages/shared/src/daily-gifts";
import {
  featureLocked,
  loadSeenLevel,
  lockedMessage,
  saveSeenLevel,
  unlockDialog,
  unlocksDue,
  unlockOf,
  type Feature,
} from "./feature-unlocks";
import {
  openPlayModes,
  playModesOpen,
  type PlayTab,
  type RouletteSeats,
} from "./play-modes";
import { openRooms, type RoomKind as ListedKind } from "./rooms-browser";
// The Plaza loads when first wanted (hub-worlds.ts).
import { worldLoader, type World } from "./hub-worlds";
import {
  saveHubScene,
  savedHubScene,
  sceneSwitchMarkup,
  markHubScene,
  type HubScene,
} from "./hub-scene";
import { plazaOutfitKey } from "./plaza/plaza-outfit";
import {
  afterPaint,
  hubCoverAbort,
  hubCoverDone,
  hubCoverUp,
  showHubCover,
} from "./hub-cover";
import {
  bossClears,
  pacificDate,
  isRaider,
} from "../../../packages/shared/src/raid";
import { raidBossTitle, raidPing } from "./raid-words";
import { arcadeWeek, ARCADE_EVENTS } from "../../../packages/shared/src/arcade";
import { dreamRuneKey } from "./somnara-controls";
import { battleMusic, matchMusic } from "./battle-music";
import { closeOnOutsideTap, setDialogContent } from "./dialog";
import { updateMenuShell } from "./menu-shell";
import { parse, patch } from "./ui/patch";
import { pickRoomMarkup, type PickPet } from "./screens/pick-room-view";
import {
  pickLocked,
  pickMates,
  pickPetSeats,
  raidPickMates,
  seatPickOf,
  seatTeam,
} from "./room/pick-room-data";
import {
  connected,
  local,
  myId,
  screen,
  selected,
  setLocal,
  setMenuOpen,
  setMyId,
  setPending,
  setScreen,
  setSelected,
  setSeq,
  setSettingsOpen,
  setState,
  state,
  exArmedUntil,
  lockAttempt,
  nextLockAttempt,
  raidCarryNow,
  savingRoomPick,
  setEventId,
  setOwedSteps,
  setSavingRoomPick,
  inputSessionReady,
  replacedAccount,
  setInputSessionReady,
  setQuickSearchStopped,
  setReplacedAccount,
  setWatching,
  watching,
  noteReducedMotion,
  reducedMotion,
} from "./app/app-state";
import {
  aimSpecs,
  badgeClear,
  countMatchError,
  matchErrors,
  raidControlSides,
  setAimSpecs,
  setBadgeClear,
  setFrameWork,
  setMatchErrors,
  setRaidCameraHudBottom,
  setRaidControlBoxes,
  setRaidControlSides,
  setUsingPad,
  usingPad,
} from "./battle/battle-state";
import { arenaClock } from "./battle/scene-draw";
import {
  ArenaScene,
  bindArenaScene,
  Ph,
  scene,
  setScene,
  type PlateBox,
} from "./battle/arena-scene";
import { followRoomSnapshots } from "./net/snapshot-intake";
import { registerSessionEvents } from "./net/session-events";
import { raidPick } from "./raid-pick";
import {
  roomKicker,
  roomSeatsMarkup,
  roomWatchMarkup,
  type RoomData,
  type RoomSeat,
  type RoomMode as RoomKind,
} from "./screens/room-view";
import "./screens/room.css";
// The raid's and the Spire's battle styles stay in the startup stylesheet,
// at the place they always had in it (their modules are in the battle kit
// now): the Raid Hall's cards use them before any battle, and a stylesheet
// arriving later would win ties it used to lose.
import "./screens/raid-cards.css";
import "./screens/raid-rites.css";
import "./screens/raid-party.css";
import "./spire-battle.css";
import { raidLookList } from "./raid-look-list";
import {
  howToPlayMarkup,
  helpTopicMarkup,
  type HelpControls,
  type HelpDevice,
  type HelpGo,
  type HelpState,
  type HelpTopicId,
} from "./how-to-play";
import {
  TOUR_STEPS,
  loadTour,
  runTour,
  saveTour,
  tourDue,
  tourFromServer,
  type TourEnd,
  type TourHandle,
} from "./hub-tour";
import { buttonIcon, iconLabel, menuIcon, type IconName } from "./menu-icons";
import type { RaidBossId, RaidSlot } from "../../../packages/shared/src/raid";
import type { RaidTab } from "./screens/raid-hall-view";
import type { SpireTab } from "./screens/spire-view";
import { LobbySelection } from "./lobby-selection";
import { setupBattleDock } from "./battle-dock";
import type { FighterVisual } from "./animation/pipeline";
import { petSvgById } from "./pets/pet-art";
import { holdFighterPrepaint, syncFighterPrepaint } from "./fighter-prepaint";
import {
  setOverlayMarkup,
  LIVE_SECONDS,
  LIVE_COUNTDOWN,
  fillLiveSeconds,
  fillLiveCountdown,
} from "./overlay";
import {
  backdropReady,
  fighterArt,
  scopeIds,
  svgBackdrop,
} from "./fighter-art";
import { wornArt } from "./skins/skin-art";
import { colourPreview } from "./colour-preview";
import { stadiumCrowd } from "./stadium";
import {
  installAvailable,
  runningStandalone,
  setupPWA,
  showFullscreenHelp,
} from "./pwa";
import { AppOutdated } from "./app-outdated";
import { IPHONE_BETA, IphoneBeta } from "./iphone-beta";
import {
  INSTAGRAM_URL,
  PRIVACY_URL,
  SUPPORT_URL,
  isNativeApp,
  loadDeviceInfo,
  nativeDeviceInfo,
  nativePlatform,
  installedAppVersion,
  setupNativeShell,
} from "./native";
import {
  BUILD_ID,
  passTitle,
  quickBar,
  repairGame,
  titleScreen,
  titleDue,
  type QuickAction,
} from "./title-screen";
import { watchGlint } from "./glint";
import { PROFILE_COPY_KEY } from "./profile-copy";
import { appIconCardHTML, bindAppIconCard } from "./app-icon-setting";
import { LOCALES, locale, setLocale, t, translated, type Locale } from "./i18n";
import { serverText } from "./i18n/server-text";
import { arcadeName, petSkinName, skinName } from "./cosmetic-names";
import { abilityIcon } from "./ability-icons";
import {
  fighterRole,
  riteName,
  riteText,
  shownComboName,
  shownSkillName,
  skillName,
  skillText,
  skillTitle,
} from "./skill-words";
import { TouchControls } from "./touch-controls";
import type Phaser from "phaser";
import { afterPhaser, kit, loadPhaser, phaser } from "./phaser-runtime";
import { io } from "socket.io-client";
import {
  CHARACTERS,
  OBSTACLES,
  ringRadius,
  CROWN,
  TEAMUP,
  giftFrom,
  RUSH,
  EX,
  MUTATORS,
  MUTATOR_RULES,
  roundsNeeded,
  introRounds,
  RULES,
  ULT_SLOT,
  PET_POWERS,
  PET_SKIN_BY_ID,
  PETS,
  wallsAt,
  layoutOf,
  arenaInfo,
  ABILITY_IDS,
  useObstacles,
  useSpeedScale,
  RITE_BY_ID,
  RITE_RULES,
  kitOf,
  skillReady,
  MetaCache,
  type SnapshotMeta,
  type Ability,
  type AbilityKind,
  type CharacterId,
  type Fighter,
  type Input,
  type Reply,
  type FillMode,
  type Snapshot,
  maxHealth,
  basicInterval,
} from "../../../packages/shared/src/index";
import { AudioManager } from "./audio";
import { InterpolationBuffer } from "./networking/interpolation";
import { socketAuth } from "./networking/client-caps";
import {
  LocalTimeline,
  ShotTimeline,
  ImpactPrediction,
} from "./networking/timeline-lead";
import { rankChip, rankChipKey, rankNews } from "./rank-chip";
import {
  AccountUI,
  forgetKeptSession,
  keptSession,
  remembersSession,
} from "./accounts";
import { ArenaWait } from "./arena-wait";
import { framedAvatar, identityPortrait, portraitAvatar } from "./portraits";
import {
  curtainCovers,
  waitForServer,
  onServerStartupRetry,
} from "./server-connection";
import {
  curtainWaitsForMusic,
  startStartupCurtain,
  type StartupStage,
} from "./startup-curtain";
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
import { fullscreenLandscape } from "./orientation";
import { wireRotateGate } from "./rotate-gate";
import { watchRotation } from "./orientation-settle";
import { watchNotchInsets } from "./notch-insets";
import { watchScrollRows } from "./ui/scroll-rows";
import { watchScreenPin } from "./screen-pin";
import { watchCosmeticPreviews } from "./cosmetic-fx-preview";
import {
  askConfirm,
  openHubPanelNow,
  PANEL_EVENT,
  PARKED,
} from "./ui/hub-panel";
import { photoIdOf } from "../../../packages/shared/src/avatars";
import { createGuide } from "./getting-started-screen";
import {
  openFillSearch,
  openQuickSearch,
  type QuickSearchHandle,
} from "./quick-match";
import {
  LOSS_STREAK_HINT,
  easierBot,
  recordBotOutcome,
  type BotLevelId,
} from "./bot-ladder";
import { createCoach } from "./battle-coach";
import { playerLevel } from "../../../packages/shared/src/journey";
import { xpAward } from "./adventure-ui";
import { openRoster, type RosterScreen } from "./screens/roster";
import { showRewardReveal, takeNewRewards } from "./reward-reveal";
import {
  SKILL_ACTIONS,
  SkillCaster,
  actionFor,
  actionLabel,
  bindingsKey,
  controlPrefs,
  movementLabel,
  onControlPrefs,
  skillLabels,
  type Action,
} from "./controls";
import { PAD_LABELS, firstPad, readPad, type PadAction } from "./gamepad";
import { controlsCapturing, showControlsScreen } from "./controls-screen";
import { lockAppZoom, watchBattleZoom } from "./zoom-guard";
import { guardTouchHold } from "./touch-hold";
import { rumble, setVibration, vibrationOn } from "./game-feel";
import {
  reducedMotion as reducedMotionChoice,
  reducedMotionQuery,
  setReducedMotion,
} from "./reduced-motion";
import { captureInvite, clearInvite, pendingInvite } from "./invite";
import { lockScrollWhileOpen, setScrollLock } from "./scroll-lock";
import { watchMenuMotion } from "./menu-motion";
import {
  masteryTier,
  progressSchema,
  type Rating,
} from "../../../packages/shared/src/accounts";
import {
  recapMarkup,
  recordsMarkup,
  standingsMarkup,
  type RecordState,
} from "./match-recap";
import {
  confettiMarkup,
  fighterHop,
  rewardsMarkup,
  syncRewardMotion,
  wonReveal,
} from "./result-rewards";
import { fighterPortrait } from "./fighter-art";
import { avatar, elementName } from "./ui/components";
import {
  matchReportReplySchema,
  partyRoomSchema,
  partyStateSchema,
  inviteWithdrawnSchema,
  inviteDeclinedSchema,
  partyKickedSchema,
  type PartyState,
} from "../../../packages/shared/src/accounts";
import {
  masteryMatches,
  setMastery,
  setWornLook,
  setWornSkins,
} from "./fighter-selection";
import { shareResult } from "./share-card";
import type { PlazaScreen } from "./plaza/plaza-screen";
import "./plaza/plaza.css";
import type { PlazaProgress } from "../../../packages/shared/src/plaza";
import { CHAMPION_SKIN_BY_ID } from "../../../packages/shared/src/shop";
import {
  SPIRE_ZONES,
  spireZoneStart,
} from "../../../packages/shared/src/spire";
import { spireCourtWalls } from "../../../packages/shared/src/spire-court";
import { loadSpireSeen, spireLobbyCard } from "./spire-nudge";
import {
  RITE_EFFECTS,
  riteEffect,
  riteEffectLabel,
  riteIcon,
} from "./rite-icons";
import { ConnectionWatch } from "./connection-loss";
import { freezesWhenHidden, watchBackgroundExit } from "./background-exit";
import { watchSceneSwitch } from "./scene-switch-place";
import { mountChat, type ChatFriend, type ChatPlace } from "./chat/chat-ui";
import {
  pushNews,
  pushState,
  setPushNews,
  turnPushOff,
  turnPushOn,
} from "./chat/push-setup";
import { mountBattleChat } from "./chat/battle-chat";
import { quickLine } from "./chat/quick-line";
import {
  CHAT_MODES,
  quickKind,
  quickText,
  type ChatMode,
  type ChatLine,
  type ChatQuick,
} from "../../../packages/shared/src/chat";
import { PLAZA_EMOTES } from "../../../packages/shared/src/plaza";
import "./chat/chat.css";
// Last: the hub's aero glass overrides the panels' own fills.
import "./ui/aero.css";
import "./ui/light-effects.css";
import { syncUiEffects } from "./ui/ui-effects";
import { practiceMeter } from "./practice-meter";
import {
  PRACTICE_STATS,
  loadPracticePrefs,
  practicePanelMarkup,
  savePracticePrefs,
  type PracticeStat,
} from "./practice-panel";
import "./ui/phone-fit.css";
import "./settings-screen.css";
import { fighterPickerMarkup } from "./fighter-picker";
import "./result-extras.css";
import { partyInviteRow } from "./screens/friends-view";
import { partySheetMarkup, readyOf } from "./party-sheet";
import {
  closeDenPicker,
  denPickerOpen,
  openDenPicker,
  refreshDenPicker,
  type DenPickerHooks,
} from "./lobby-den-picker";
import { DEFAULT_DEN } from "../../../packages/shared/src/lobby-dens";
import { applyUiTheme } from "./ui-theme";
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
curtainWaitsForMusic(() => audio.prepared(["lobby"]));
// Which songs are decoded, for the visual tests (startup-curtain.spec.ts).
(window as unknown as Record<string, unknown>).__arenaMusic = () =>
  audio.decoded();
const allAbilities = new Map(
  Object.values(CHARACTERS)
    .flatMap((c) => [c.basic, ...c.skills])
    .map((a) => [a.id, a]),
);
/** The fighter colour that owns each move, for element-tinted hit sparks. */
const abilityColor = new Map(
  Object.values(CHARACTERS).flatMap((c) =>
    [c.basic, ...c.skills].map((a) => [a.id, c.color] as const),
  ),
);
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
/** The last round trip the ping badge measured (ms), for battle-perf. */
let lastPing: number | undefined;
/** Static Glide in progress, per fighter: when it started (server time). */
const gliding = new Map<string, { until: number; start: number }>();
/** Tunnelling mounds: how far each has churned (it churns as far as it travels). */
const moundChurns = new Map<string, { churn: number; at: number }>();
function moundChurn(id: string, speed: number, heading: number) {
  const now = performance.now(),
    last = moundChurns.get(id);
  const dt = last ? Math.min(0.1, (now - last.at) / 1000) : 0;
  const churn = (last?.churn ?? 0) + (speed * dt) / 18 + dt * 3;
  moundChurns.set(id, { churn, at: now });
  return { churn, heading };
}
/** Adapts optional battle decoration to the device (Settings → Graphics). */
const battleQuality = new BattleQualityGovernor();
/** How smoothly this match runs on this device (battle-perf.ts). */
const battlePerf = new BattlePerfMeter();
/** The raid's warned attacks as one key, worked out once per snapshot. */
let attackKey: { warnings?: readonly { kind: string }[]; key: string } = {
  key: "",
};
function raidAttackKey(warnings: readonly { kind: string }[]) {
  if (attackKey.warnings !== warnings)
    attackKey = {
      warnings,
      key: [...new Set(warnings.map((w) => w.kind))]
        .filter((k) => /^[a-z0-9-]{1,32}$/.test(k))
        .sort()
        .join(","),
    };
  return attackKey.key;
}
/**
 * Moves whose cast effect plays on your press (predicted): it depends only on
 * where you stand and face. The rest wait for the server (see
 * ArenaScene.predictCastEffect).
 */
const PREDICTED_CAST_KINDS = new Set<AbilityKind>([
  "projectile",
  "barrage",
  "melee",
  "cone",
  "clone",
  "counter",
  "barrier",
  "buff",
  "rest",
]);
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
// The iPhone beta on TestFlight, offered once in Safari on an iPhone or
// iPad, in the Lobby or the Plaza (iphone-beta.ts).
const iphoneBeta = new IphoneBeta({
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
    // The website's short link counts the visit and opens TestFlight.
    $("iphone-beta-join").onclick = () => {
      window.open(IPHONE_BETA.url, "_blank", "noopener");
      close();
    };
    $("iphone-beta-later").onclick = close;
  },
});
let accountsUI: AccountUI;
/** The server's key for notifications (null: it sends none). */
let pushKey: string | null = null;
/** A friend to open from a tapped notification (sw.ts), once signed in. */
let friendToOpen: { id: string; name: string } | null = (() => {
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
})();
navigator.serviceWorker?.addEventListener("message", (event) => {
  const friend =
    (event.data as { type?: string; friend?: unknown } | null)?.type ===
    "open-friend"
      ? (event.data.friend as { id?: unknown; name?: unknown })
      : null;
  if (typeof friend?.id !== "string") return;
  friendToOpen = { id: friend.id, name: String(friend.name ?? "") };
  syncHub();
});
const chat = mountChat({
  send: (channel, body, to) =>
    request("chat-send", { channel, ...body, ...(to ? { to } : {}) }),
  history: async (channel, to) => {
    const reply = (await request("chat-history", {
      channel,
      ...(to ? { to } : {}),
    })) as { lines?: ChatLine[] };
    return Array.isArray(reply.lines) ? reply.lines : [];
  },
  friends: async () => {
    const reply = (await request("chat-friends", {}, true)) as {
      ok: boolean;
      friends?: ChatFriend[];
    };
    return reply.ok && Array.isArray(reply.friends) ? reply.friends : null;
  },
  read: (to) => {
    if (socket.connected) socket.emit("chat-read", { to });
  },
  // Notifications of friends' messages on this device (push-setup.ts). The
  // server's key is fetched when the gear opens, so turning them on asks the
  // browser straight from the tap.
  push: {
    state: async () => {
      const reply = (await request("push-config", {}, true)) as {
        ok: boolean;
        key?: string | null;
      };
      pushKey = reply.ok && typeof reply.key === "string" ? reply.key : null;
      return pushKey ? pushState() : "server-off";
    },
    toggle: (on) =>
      on
        ? pushKey
          ? turnPushOn(pushKey, (event, data) => request(event, data, true))
          : Promise.resolve({
              ok: false,
              error: t("hub.toast.pushOff"),
            })
        : turnPushOff((event, data) => request(event, data, true)),
    news: pushNews,
    setNews: (on) =>
      setPushNews(on, (event, data) => request(event, data, true)),
  },
  me: () =>
    accountsUI?.account
      ? { id: accountsUI.account.id, guest: !!accountsUI.account.guest }
      : null,
  block: async (accountId, name) => {
    try {
      const done = await accountsUI.block(accountId, name);
      if (done) toast(t("hub.toast.blocked", { name }), "ok");
      return done;
    } catch (error) {
      toast(
        error instanceof Error ? error.message : t("hub.toast.blockFailed"),
        "error",
      );
      return false;
    }
  },
  report: (channel, id, to) =>
    request("chat-report", { channel, id, ...(to ? { to } : {}) }),
  // The chat's gear: on, quick chat only, off (kept on this device).
  setMode: (mode) => {
    try {
      localStorage.setItem(CHAT_MODE_KEY, mode);
    } catch {
      /* No storage: for this visit. */
    }
    void request("chat-mode", { mode });
    chat.setMode(mode);
    syncHub();
  },
});
/** The chat setting: free, quick chat only, or off (kept on this device). */
const CHAT_MODE_KEY = "ea-chat-mode";
function chatMode(): ChatMode {
  try {
    const saved = localStorage.getItem(CHAT_MODE_KEY) as ChatMode | null;
    return saved && CHAT_MODES.includes(saved) ? saved : "free";
  } catch {
    return "free";
  }
}
chat.setMode(chatMode());
/** The server learns the setting on every connection. */
socket.on("connect", () => {
  const mode = chatMode();
  if (mode !== "free") socket.emit("chat-mode", { mode }, () => {});
});
/** Quick chat in a battle (chat/battle-chat.ts). */
const battleChat = mountBattleChat({
  send: (quick) => request("chat-send", { channel: "room", quick }),
  ping: (kind) => void request("raid-ping", { kind }),
  pingLabel: (kind) => raidPing(kind, state?.raid?.boss ?? "grumblecrag"),
});
let authConnectionAttempt = 0;
const connectionWatch = new ConnectionWatch();
document.addEventListener("visibilitychange", () => {
  connectionWatch.visibility();
  // Shown again: Safari may have let the fighters' canvases go meanwhile.
  if (!document.hidden) scene?.checkArtSoon("visible");
});
window.addEventListener("offline", () => connectionWatch.network());
window.addEventListener("online", () => connectionWatch.network());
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
      quickSearch = undefined;
      setQuickSearchStopped(true);
    }
  },
});
// Keep a displaced tab paused across reloads. Only an explicit button press
// may reclaim the game; token refresh/focus must not kick the other device.
setReplacedAccount(sessionStorage.getItem("arena-session-replaced"));
let gameInstance: Phaser.Game | undefined;
let battleResizeObserver: ResizeObserver | undefined;
function measureRaidControls(): ControlSides {
  const frame = $("game").parentElement!.getBoundingClientRect(),
    dpr = renderScale();
  const joystick = document.querySelector<HTMLElement>(".touch-pad .joystick");
  const buttons = Array.from(
    // The cluster's own buttons and its contextual slot (left of skill 1),
    // where a boss's action pops up: your raider stands clear of both.
    document.querySelectorAll<HTMLElement>(
      ".touch-buttons > button, .touch-buttons > .touch-context",
    ),
  ).filter((b) => b.offsetWidth);
  setRaidControlBoxes(
    [...buttons, ...(joystick?.offsetWidth ? [joystick] : [])]
      .map((e) => e.getBoundingClientRect())
      .map((r) => ({
        x0: (r.left - frame.left) * dpr,
        y0: (r.top - frame.top) * dpr,
        x1: (r.right - frame.left) * dpr,
        y1: (r.bottom - frame.top) * dpr,
      })),
  );
  return {
    left: joystick?.offsetWidth
      ? Math.max(0, joystick.getBoundingClientRect().right - frame.left) * dpr
      : 0,
    right: buttons.length
      ? Math.max(
          0,
          frame.right -
            Math.min(...buttons.map((b) => b.getBoundingClientRect().left)),
        ) * dpr
      : 0,
  };
}
/** The controls' sides, measured once they are laid out: a measure taken
 * before they show (the first frames of a match) is not kept, or a court's
 * camera would leave your fighter under them all match; until then it is
 * taken again every quarter second, not every frame. */
const retryControlSides = controlSidesRetry(measureRaidControls, (sides) =>
  setRaidControlSides(sides),
);
/**
 * A court match on a computer, played (not watched): the court fills the
 * window above the skill row, and the camera follows your fighter as a
 * phone's does (owner, 5 Dec).
 */
function desktopFill(onCourt: boolean) {
  return onCourt && !touch.enabled && !(!myId && !!watching);
}
function controlSidesNow(): ControlSides {
  return raidControlSides ?? retryControlSides(performance.now());
}
/**
 * Measure the controls where the battle is laid out (fitRenderer, a touch
 * layout), not in the next frame: a camera measuring them mid-frame forced
 * a layout of about 30 reads each time the battle was laid out again (CI's
 * slow renderer caught one in a fight). A measure taken before they show
 * (hidden, or a touch layout still to come) is not kept: the camera's
 * quarter-second retry takes them once they do. Without touch controls,
 * nothing is ever to come, so their none is kept.
 */
function keepControlSides() {
  const sides = measureRaidControls();
  setRaidControlSides(
    !touch.enabled || (sides.left > 0 && sides.right > 0) ? sides : undefined,
  );
}
// The shared core lives in app/app-state.ts; your fighter starts as the
// one this device last chose, set here, where it always was.
setSelected(lastHomeFighter());
let raidRoomReturn:
  | { code: string; boss: RaidBossId; tab: RaidTab; spire?: SpireTab }
  | undefined;
let accountShown = "";
/** Your dens as the Lobby last showed them (accountsUI's onChange). */
let densShown = "";
/** Last known "ultimate ready" state, for the ready sound. */
let ultWasReady = false;
/** How to play (how-to-play.ts): the topic and device it shows. */
let helpState: HelpState | undefined;
/** The Lobby tour (hub-tour.ts): a new account's first look around. */
let tour: TourHandle | undefined;
let tourTimer: ReturnType<typeof setTimeout> | undefined;
/** What the account said about its tour (asked once per account). */
let tourAsked: { account: string; answered: boolean } | undefined;
/** Solo test mode: skills 1-3 cast as their EX version (free with No skill
 * cooldowns, a third of the meter otherwise). This device only. */
let practiceEx = false;
const practiceExOn = () => practiceEx && !!state?.practice;
/** Solo test mode's last hit and damage per second. */
let practiceDamage = practiceMeter();
/** An invite is waiting for sign-in: say so once. */
let inviteHinted = true;
// Settings → Reduce motion (reduced-motion.ts): the player's own choice, off
// by default, never the device's setting. It can change in a match.
noteReducedMotion(reducedMotionChoice());
reducedMotionQuery.addEventListener("change", () => {
  noteReducedMotion(reducedMotionChoice());
});
const $ = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
document.querySelector("#app")!.innerHTML =
  `<header class="topbar"><nav class="hub-scenes" id="hub-scenes" role="group" aria-label="${t("hub.scenes.aria")}" hidden></nav><a class="brand" href="#"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 64 64"><defs><linearGradient id="element-crest" x2="0" y2="1"><stop stop-color="#fff1a3"/><stop offset="1" stop-color="#d9a340"/></linearGradient></defs><path fill="url(#element-crest)" fill-rule="evenodd" d="M32 2 42 21 62 32 43 43 32 62 21 43 2 32 21 21Zm0 14L16 32l16 16 16-16Z"/></svg></span> ELEMENT<span>ARENA</span></a><div class="top-links"><div id="account-nav" class="account-nav"></div><button type="button" class="quiet home-settings" id="home-settings" aria-label="${t("settings.title")}" title="${t("settings.title")}">${menuIcon("settings")}</button></div></header><main><section id="menu"></section><section id="battle" hidden>${stadiumCrowd()}<div id="practice-controls" class="practice-controls" hidden></div><div id="hud" class="hud"></div><div class="arena-stage"><div class="arena-frame"><div id="game"></div><div id="arena-overlay"></div><div id="spectate" class="spectate-banner" role="status" hidden></div><span class="map-label">ELEMENTAL COLISEUM <span>01 / CHAMPIONS COURT</span></span></div></div><div id="mobile-controls"></div><div id="abilities" class="ability-bar"></div><div class="battle-footer"><span id="control-hints"></span><span id="network">AUTHORITATIVE ONLINE MATCH</span><button class="quiet" id="battle-menu" aria-label="${t("match.menu.aria")}" title="${t("match.menu.title")}">${menuIcon("settings")}</button></div></section></main><div id="toast" role="status"></div><dialog id="dialog"></dialog>`;
// Measure wrapped HUDs for phone spacing and desktop boss-specific controls.
let measuredRaidHud: HTMLElement | null = null;
let battleLayoutFrame = 0;
/** Layout writes from a resize callback must wait until the next frame (Safari). */
function scheduleBattleLayout() {
  if (battleLayoutFrame) return;
  battleLayoutFrame = requestAnimationFrame(() => {
    battleLayoutFrame = 0;
    if ($("battle").hidden) return;
    const raidHud = document.getElementById("raid-hud");
    if (raidHud)
      $("battle").style.setProperty(
        "--desktop-raid-hud-height",
        `${Math.ceil(raidHud.getBoundingClientRect().height)}px`,
      );
    const panel = $("hud").getBoundingClientRect();
    const callout = document
      .getElementById("phase-label")
      ?.getBoundingClientRect();
    const height = Math.ceil(
      Math.max(panel.bottom, callout?.bottom ?? panel.bottom) - panel.top,
    );
    $("battle").style.setProperty("--match-hud-height", `${height + 8}px`);
    // Where the PvP badge (and its note) covers the arena, in the arena's
    // own pixels: nameplates stay below it.
    const frame = $("game").parentElement?.getBoundingClientRect();
    if ($("hud").classList.contains("hud-badge") && frame && panel.width) {
      const note =
        callout && callout.height > 0 && !$("phase-label").hidden
          ? callout
          : panel;
      setBadgeClear({
        left: Math.min(panel.left, note.left) - frame.left,
        right: Math.max(panel.right, note.right) - frame.left,
        bottom: Math.max(panel.bottom, note.bottom) - frame.top + 4,
      });
    } else setBadgeClear(null);
    fitRenderer();
  });
}
/** A nameplate's size, measured again only when its title changes (the
 * labels move every frame by transform alone). A hidden plate is never
 * measured: it reads as 0, is not cached, and each read forces a layout. */
const nameplateSizes = new WeakMap<
  HTMLElement,
  { title: string; w: number; h: number }
>();
function nameplateSize(label: HTMLElement, title: string) {
  if (label.hidden) return { w: 0, h: 0 };
  let size = nameplateSizes.get(label);
  if (!size || size.title !== title) {
    const w = label.offsetWidth,
      h = label.offsetHeight;
    if (!w || !h) return { w: 0, h: 0 };
    size = { title, w, h };
    nameplateSizes.set(label, size);
  }
  return size;
}
/** The off-screen arrow, BEARING_SIZE across and placed by its middle. */
const BEARING_SIZE = 24;
const overlapsPlate = (x: number, y: number, plate?: PlateBox) => {
  const half = BEARING_SIZE / 2;
  return (
    !!plate &&
    plate.w > 0 &&
    x + half > plate.x - plate.w / 2 &&
    x - half < plate.x + plate.w / 2 &&
    y + half > plate.bottom - plate.h &&
    y - half < plate.bottom
  );
};
const underBadge = (x: number, y: number) => {
  const half = BEARING_SIZE / 2;
  return (
    !!badgeClear &&
    x + half > badgeClear.left &&
    x - half < badgeClear.right &&
    y - half < badgeClear.bottom
  );
};
/** Where the arrow goes: its spot on the circle, kept out from under the
 * PvP badge (just below it) and off your own name (above the name, or
 * beside it when above would be under the badge). */
function bearingSpot(x: number, y: number, plate?: PlateBox) {
  const half = BEARING_SIZE / 2;
  if (underBadge(x, y)) y = badgeClear!.bottom + half;
  if (plate && overlapsPlate(x, y, plate)) {
    const above = plate.bottom - plate.h - half - 3;
    if (!underBadge(x, above)) y = above;
    else x = plate.x + (x >= plate.x ? 1 : -1) * (plate.w / 2 + half + 3);
  }
  if (underBadge(x, y)) y = badgeClear!.bottom + half;
  return { x, y };
}
/** How high a nameplate's bottom may go: 54 px, or below the badge for a
 * plate that would reach under it. */
function nameplateFloor(label: HTMLElement, title: string, x: number) {
  if (!badgeClear) return 54;
  const { w, h } = nameplateSize(label, title);
  return x + w / 2 > badgeClear.left && x - w / 2 < badgeClear.right
    ? Math.max(54, badgeClear.bottom + h)
    : 54;
}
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

document.addEventListener("pointerdown", (event) => {
  const button = (event.target as Element).closest("button");
  if (button) {
    audio.unlock();
    // A skill, dash or jump button sounds as its cast, not as a click.
    if (!button.closest(".touch-buttons")) audio.cue("ui");
  }
});
/**
 * A toast said while the startup curtain still covers the game waits for it
 * to go: the curtain sits over the toast, and the toast's 4.5 s ran out under
 * it on a slow start, so a waiting friend request was never seen (main's
 * full run, 21 Nov 2026). Only the latest one waits.
 */
let toastTimer = 0;
let toastWaiting = "";
let toastWaitingKind: "ok" | "warn" | "error" | undefined;
let toastWait = 0;
/**
 * How serious a toast is (owner, 27 Nov 2026: colour by how dangerous or
 * important it is). Poster gives each its own edge and mark, a tick or a
 * warning sign, so the colour never carries the meaning alone
 * (themes/poster/severity.css). None: a plain note.
 */
type ToastKind = "ok" | "warn" | "error";
function toast(message: string, kind?: ToastKind) {
  // Often the server's own words (a reply's error): in the player's language.
  message = serverText(message);
  if (curtainCovers()) {
    toastWaiting = message;
    toastWaitingKind = kind;
    if (!toastWait)
      toastWait = window.setInterval(() => {
        if (curtainCovers()) return;
        clearInterval(toastWait);
        toastWait = 0;
        toast(toastWaiting, toastWaitingKind);
      }, 100);
    return;
  }
  if (kind) $("toast").dataset.kind = kind;
  else delete $("toast").dataset.kind;
  $("toast").textContent = message;
  $("toast").classList.add("show");
  // In a desktop fight the toast sits in the footer row: its notes step
  // aside (ui/components.css).
  const footer = document.querySelector(".battle-footer");
  footer?.classList.add("has-toast");
  // A newer toast keeps its whole time (an older one's timer hid it early).
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    $("toast").classList.remove("show");
    footer?.classList.remove("has-toast");
  }, 4500);
}
/** Ask the server; `quiet`: a background read that never shows a toast. */
function request(
  event: string,
  data: unknown = {},
  quiet = false,
): Promise<Reply> {
  if (!socket.connected) return Promise.resolve({ ok: false });
  const connectionId = socket.id;
  return new Promise((resolve) =>
    socket
      .timeout(5000)
      .emit(event, data, (error: Error | null, reply: Reply) => {
        // Auth switches and genuine reconnects invalidate old requests. Do not
        // report their cancelled acknowledgements as a server failure.
        if (!socket.connected || socket.id !== connectionId)
          return resolve({ ok: false });
        if (error) {
          if (!quiet) toast(t("hub.toast.noResponse"), "error");
          resolve({ ok: false });
        } else {
          if (!reply.ok && reply.error && !quiet) toast(reply.error, "error");
          resolve(reply);
        }
      }),
  );
}
function prepareBattlePrediction() {
  if (!state) return;
  // Walls for prediction (the Shifting Ruins block comes and goes) and the floor.
  const court = state.raid
    ? (spireCourtWalls(state.raid.spire) ??
      (state.arena === "lagoon" ||
      state.arena === "lantern-yard" ||
      state.arena === "cloud-deck" ||
      state.arena === "sun-atrium" ||
      state.arena === "sky-terrace" ||
      state.arena === "conductor-ring"
        ? []
        : OBSTACLES.filter((_, i) => !state!.raid!.pillars[i]?.broken)))
    : wallsAt(layoutOf(state), arenaClock());
  useObstacles(court);
  useSpeedScale(state.mutators?.includes("speed") ? MUTATOR_RULES.speed : 1);
}
function identity(reply: Reply) {
  if (!reply.ok) return;
  lobbySelection.reset();
  setMyId(reply.id!);
  setSeq(0);
  setPending([]);
  setOwedSteps(0);
  setEventId(0);
  scene?.hydrateNextSnapshot();
  // A resumed connection (often after the page was in the background):
  // check the fighters' art is still there (rig-health.ts).
  scene?.checkArtSoon("resume");
  setLocal(undefined);
  setInputSessionReady(true);
  stopControls();
  remoteFrames.clear();
  timeline.clear();
  shotTimeline.clear();
  impacts.clear();
  sessionStorage.setItem("arena-token", reply.token!);
}
let aimSpecsKey = "";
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
// ---- Keyboard, mouse and controller (bindings live in controls.ts) ----
/** Physical keys and mouse buttons ("KeyQ", "Mouse0") currently held. */
const held = new Set<string>();
const caster = new SkillCaster();
const castPredictor = new CastPredictor();
/** The enemy a phone player locked on to (tap it on the court). */
const targetLock = new TargetLock();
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
    lastPing = ms;
  },
);
/**
 * A skill you just cast (predicted) shows its cooldown before the server's
 * snapshot does; the server's value takes over as soon as it has one.
 */
const optimisticCooldowns = new Map<number, { until: number; at: number }>();
function cooldownLeft(me: Fighter, slot: number, time: number) {
  const server = Math.max(0, (me.cooldowns[slot] ?? 0) - time);
  if (server > 0) {
    optimisticCooldowns.delete(slot);
    return server;
  }
  const guess = optimisticCooldowns.get(slot);
  if (!guess) return 0;
  // The server refused or never answered: drop the guess.
  if (performance.now() - guess.at > Math.max(400, castPredictor.rtt + 300)) {
    optimisticCooldowns.delete(slot);
    return 0;
  }
  return Math.max(0, guess.until - time);
}
/** The skill's buttons answer the press at once: a flash, and the cooldown starts. */
function flashSkillButton(slot: number, ok: boolean) {
  const buttons = [
    document.getElementById(`ability-${slot}`),
    document.querySelector<HTMLElement>(
      `#mobile-controls [data-skill="${slot}"]`,
    ),
  ];
  for (const button of buttons) {
    if (!button) continue;
    button.classList.remove("press-ok", "press-denied");
    void button.offsetWidth; // restart the animation
    button.classList.add(ok ? "press-ok" : "press-denied");
    const press = button;
    setTimeout(() => press.classList.remove("press-ok", "press-denied"), 260);
    if (ok && slot !== ULT_SLOT) {
      button.classList.add("cooling");
      button.style.setProperty("--cooldown", "100%");
    }
  }
}
/** How long a basic (slot -1) or skill animation plays. */
function castDuration(c: (typeof CHARACTERS)[CharacterId], slot: number) {
  return slot >= 0
    ? Math.max(
        c.skills[slot].kind === "cone" ? c.skills[slot].duration * 1000 : 0,
        slot === 3 ? 650 : 360,
      )
    : 220;
}
let padHeld = new Set<PadAction>();
const typingIn = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
const skillSlot = (action: Action | PadAction) =>
  (SKILL_ACTIONS as readonly string[]).indexOf(action);
function pressAction(
  action: Action | PadAction,
  stamp?: number,
  handled = performance.now(),
) {
  // Between rounds the skill keys/buttons pick a rite (1st, 2nd, 3rd, 4th).
  if (state?.phase === "intermission") {
    const pick = skillSlot(action);
    const me = state.players.find((p) => p.id === myId);
    const offers = state.raid ? state.raid.offers[myId ?? ""] : me?.riteOffer;
    const id = pick >= 0 ? offers?.[pick] : undefined;
    if (id) chooseRite(id);
    return;
  }
  if (!scene?.canControl()) return;
  audio.unlock();
  const slot = skillSlot(action);
  if (slot >= 0) {
    const cast = caster.press(slot, controlPrefs().cast);
    if (cast >= 0) {
      scene.actions.skill = cast;
      netMeter.press(`skill${cast}`, stamp, handled);
    }
  } else if (action === "dash") scene.actions.dash = true;
  else if (action === "jump") scene.actions.jump = true;
  else if (action === "basic") scene.actions.basic = true;
  if (slot < 0 && ["basic", "dash", "jump"].includes(action))
    netMeter.press(action, stamp, handled);
}
function releaseAction(
  action: Action | PadAction,
  stamp?: number,
  handled = performance.now(),
) {
  const slot = skillSlot(action);
  if (slot < 0) return;
  const cast = caster.release(slot, controlPrefs().cast);
  if (cast >= 0 && scene?.canControl()) {
    scene.actions.skill = cast;
    netMeter.press(`skill${cast}`, stamp, handled);
  }
}
const matchKeys = () =>
  state?.phase === "playing" && !$<HTMLDialogElement>("dialog").open;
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
// Raid team signals on Z / X / C (when those keys aren't bound to anything).
const PING_KEYS: Record<string, "stack" | "revive" | "bait"> = {
  KeyZ: "stack",
  KeyX: "revive",
  KeyC: "bait",
};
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
let ritePending = "";
function chooseRite(id: string) {
  if (ritePending === id) return;
  ritePending = id;
  void request("rite", { id }).then((reply) => {
    ritePending = "";
    if (!reply.ok && reply.error) toast(reply.error, "error");
  });
}
document.addEventListener("click", (e) => {
  const card = (e.target as HTMLElement | null)?.closest?.<HTMLElement>(
    "[data-rite]",
  );
  if (card?.dataset.rite) chooseRite(card.dataset.rite);
});
/** Between rounds: the rite choice, or what you and your rivals picked. */
/**
 * Seconds that tick down on an overlay card. The card's markup must stay the
 * same from one second to the next (rebuilding it restarts its pop-in
 * animation, which flickers), so the number lives in this slot and is filled
 * in after the card is drawn (see fillLiveSeconds).
 */
function riteMarkup(me: Fighter, _seconds: number) {
  const timer = t("match.nextRound", { seconds: LIVE_SECONDS });
  const chips = (p: Fighter) =>
    (p.rites ?? [])
      .map((id) => RITE_BY_ID[id])
      .filter(Boolean)
      .map(
        (r) =>
          `<span class="rite-chip ${r.tier}" style="--effect:${RITE_EFFECTS[riteEffect(r)].color}" title="${escape(riteText(r))}">${riteIcon(r, "chip")}${escape(riteName(r))}</span>`,
      )
      .join("");
  const offer = me.riteOffer;
  if (offer?.length) {
    const comeback = offer.length > RITE_RULES.choices;
    const cards = offer
      .map((id) => RITE_BY_ID[id])
      .map(
        (r, i) =>
          `<button class="rite-card ${r.tier}" data-rite="${r.id}" style="--effect:${RITE_EFFECTS[riteEffect(r)].color}"><kbd>${touch.enabled ? i + 1 : escape(keyText(SKILL_ACTIONS[i]))}</kbd><span class="rite-head">${riteIcon(r)}<span class="rite-tier">${r.tier === "major" ? t("match.rite.major") : t("match.rite")}<em style="color:${RITE_EFFECTS[riteEffect(r)].color}">${escape(riteEffectLabel(riteEffect(r)))}</em></span></span><b>${escape(riteName(r))}</b><small>${escape(riteText(r))}</small></button>`,
      )
      .join("");
    return {
      body: `<p class="rite-intro">${comeback ? t("match.rite.chooseComeback") : t("match.rite.choose")}</p><p class="rite-timer">${t("match.rite.timer", { seconds: LIVE_SECONDS })}</p>${me.rites?.length ? `<div class="rite-owned">${chips(me)}</div>` : ""}`,
      actions: `<div class="rite-choices" style="--rite-count:${offer.length}">${cards}</div>`,
    };
  }
  const rivals = state!.players.filter((p) => p.id !== myId && p.rites?.length);
  const roulette = state!.mutators?.includes("random")
    ? `<p class="rite-intro">${t("match.rite.roulette")}</p>`
    : "";
  return {
    body: `${roulette}${me.rites?.length ? `<div class="rite-owned"><em>${t("match.rite.yours")}</em>${chips(me)}</div>` : ""}${rivals
      .map(
        (p) =>
          `<div class="rite-owned rival"><em>${escape(p.name)}</em>${chips(p)}</div>`,
      )
      .join(
        "",
      )}<p class="rite-timer">${state!.players.some((p) => p.riteOffer) ? t("match.rite.waiting", { seconds: LIVE_SECONDS }) : timer}</p>`,
    actions: "",
  };
}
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
window.addEventListener("blur", () => {
  held.clear();
  caster.cancel();
});
const heldAction = (action: Action) =>
  controlPrefs().bindings[action].some((code) => !!code && held.has(code));
/**
 * One movement axis from the held keys. With both directions held, the one
 * pressed last wins (held keeps press order): holding A and pressing D turns
 * right at once, instead of the two cancelling and the fighter stopping.
 */
function heldAxis(negative: Action, positive: Action) {
  const bindings = controlPrefs().bindings;
  let value = 0;
  for (const code of held)
    if (bindings[negative].includes(code)) value = -1;
    else if (bindings[positive].includes(code)) value = 1;
  return value;
}
/** Poll the controller for the render or input update; return its movement. */
function pollPad() {
  const pad = firstPad();
  if (!pad) {
    for (const action of padHeld) releaseAction(action);
    padHeld = new Set();
    return undefined;
  }
  const frame = readPad(pad, padHeld);
  padHeld = frame.held;
  if (frame.active) setUsingPad(true);
  for (const action of frame.pressed) {
    if (action === "menu") {
      const open = $<HTMLDialogElement>("dialog");
      if (open.open) $("close-dialog")?.click();
      else if (state && state.phase !== "lobby") showSettings();
    } else if (action === "jump" && state?.phase === "briefing")
      document.getElementById("instructions-ready")?.click();
    else pressAction(action);
  }
  for (const action of frame.released) releaseAction(action);
  return frame;
}
window.addEventListener("gamepadconnected", () =>
  toast(t("hub.toast.controller")),
);
/** Key label for an action; controller button names while a pad is in use. */
function keyText(action: Action) {
  if (usingPad) {
    if (action in PAD_LABELS) return PAD_LABELS[action as PadAction];
    return "L-STICK";
  }
  return actionLabel(controlPrefs().bindings, action);
}
const moveText = () =>
  usingPad ? "L-STICK" : movementLabel(controlPrefs().bindings);
const skillsText = () =>
  usingPad
    ? SKILL_ACTIONS.map((a) => PAD_LABELS[a]).join(" ")
    : skillLabels(controlPrefs().bindings).join(" ");
/** The briefing's keys: one compact row (the help screen has the full list). */
function briefKeys() {
  const key = (k: string, what: string) =>
    `<span><kbd>${escape(k)}</kbd>${what}</span>`;
  return `<div class="brief-keys">${key(moveText(), t("match.keys.move"))}${key(keyText("basic"), t("match.keys.attack"))}${key(skillsText(), t("match.keys.skills"))}${key(keyText("dash"), t("match.keys.dash"))}${key(keyText("jump"), t("match.keys.jump"))}</div>`;
}
let labelState = "";
/** Keep HUD key labels in step with bindings and the device in use. */
function refreshControlLabels() {
  const now = `${bindingsKey()}:${usingPad}:${controlPrefs().cast}`;
  if (now === labelState) return;
  labelState = now;
  for (const kbd of Array.from(
    document.querySelectorAll<HTMLElement>("#abilities kbd[data-action]"),
  ))
    kbd.textContent = keyText(kbd.dataset.action as Action);
  const hint = (key: string, what: string) => `${escape(key)} <b>${what}</b>`;
  $("control-hints").innerHTML = [
    hint(moveText(), t("match.keys.move")),
    hint(usingPad ? "R-STICK" : t("match.keys.mouse"), t("match.keys.aim")),
    hint(keyText("basic"), t("match.keys.basic")),
    hint(skillsText(), t("match.keys.skills")),
    hint(keyText("dash"), t("match.keys.dash")),
    hint(keyText("jump"), t("match.keys.jump")),
  ].join(" · ");
}
onControlPrefs(() => {
  labelState = "";
  refreshControlLabels();
});
function stopControls() {
  touch.reset();
  if (scene) {
    scene.clearActions();
    held.clear();
    caster.cancel();
  }
  castPredictor.clear();
  optimisticCooldowns.clear();
  netMeter.pauseInput();
  scene?.syncInputClock();
}
window.addEventListener("blur", stopControls);
window.addEventListener("pagehide", stopControls);
window.addEventListener("pageshow", stopControls);
document.addEventListener("visibilitychange", stopControls);
const pwa = setupPWA(() => state?.phase, dialog, toast);
socket.on("game-content", (data: unknown) => appOutdated.heard(data));
socket.on("app-store", (data: unknown) => appOutdated.heardStore(data));
$<HTMLDialogElement>("dialog").addEventListener("close", () => {
  appOutdated.sync();
  iphoneBeta.sync();
});
wireRotateGate();
watchRotation();
watchNotchInsets();
watchScrollRows();
watchScreenPin();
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
if (captureInvite()) inviteHinted = false;
/**
 * The room screen (UI remodel step 5): the seats column beside the roster,
 * which is the room's fighter picker (Lock in, Ready, the corner leaves).
 */
let roomPicker: RosterScreen | undefined;
let openingRoomPicker = false;
let roomSeatsTemplate: HTMLElement | undefined;
let roomWatchTemplate: HTMLElement | undefined;
/**
 * The PvP pick room (screens/pick-room-view.ts): the fighter on show in
 * its middle (yours until you tap another), the room it belongs to, its
 * markup as last drawn, and the pick clock's end (performance.now()).
 */
let pickFocus: CharacterId | undefined;
/** The skill whose words are open in the pick room (a tap on a phone). */
let pickSkillOpen: import("./skills-window").SkillSlot | "combo" | undefined;
/** The seat whose pet note is open in the pick room (a tap on its pet). */
let pickPetOpen: string | undefined;
let pickRoomCode = "";
let pickTemplate: HTMLElement | undefined;
let pickClockEnd: number | undefined;
let pickClockSeen: Snapshot | undefined;
let pickClockTimer: ReturnType<typeof setInterval> | undefined;
/**
 * The pick room's live fighter (shop-preview.ts, as the roster's stage):
 * mounted once, moved to each new stage as the fighter on show changes,
 * dropped when the room goes. Not on Low graphics (the still fighter).
 */
let pickRig: import("./shop-preview").ShopPreviewHandle | undefined;
let pickRigHost: Element | null = null;
let pickRigLoading = false;
function dropPickRig() {
  pickRig?.();
  pickRig = undefined;
  pickRigHost = null;
}
function syncPickRig(room: HTMLElement) {
  if (lowGraphics()) return dropPickRig();
  const stage = room.querySelector<HTMLElement>(".pr-stage");
  const host = stage?.querySelector(".fighter-rig-stage") ?? null;
  if (!stage || !host) return void pickRig?.suspend(true);
  if (pickRig) {
    if (host !== pickRigHost) {
      pickRig.update(stage, "selection");
      pickRigHost = host;
    }
    pickRig.suspend(false);
    return;
  }
  if (pickRigLoading) return;
  pickRigLoading = true;
  void import("./shop-preview")
    .then(({ mountShopPreview }) => {
      pickRigLoading = false;
      const now = $("menu").querySelector<HTMLElement>(
        ":scope > .room-screen.is-pick .pr-stage",
      );
      if (!now || pickRig) return;
      pickRig = mountShopPreview(now, "selection");
      pickRigHost = now.querySelector(".fighter-rig-stage");
    })
    .catch(() => {
      // The still fighter stays.
      pickRigLoading = false;
    });
}
/** In a PvP pick room, not yet locked in: the fighter you're looking at. */
function pickShown() {
  return pickFocus && state?.phase === "lobby" && !state.raid && !myLocked()
    ? pickFocus
    : selected;
}
/** The roster's data, shared by the hub's Fighters screen and the rooms. */
function rosterData() {
  const bindings = controlPrefs().bindings;
  return {
    playing: selected,
    matches: masteryMatches,
    owned: accountsUI.economy?.owned ?? [],
    looks: accountsUI.economy?.looks ?? {},
    look: accountsUI.raidLook ?? {},
    keys: {
      skills: skillLabels(bindings),
      basic: actionLabel(bindings, "basic"),
      dash: actionLabel(bindings, "dash"),
      jump: actionLabel(bindings, "jump"),
    },
  };
}
/** What the room's seats column shows. */
function roomData(watch: boolean): RoomData {
  const s = state!;
  const mode: RoomKind = s.raid
    ? "raid"
    : isFfa()
      ? "ffa"
      : isTeams()
        ? "teams"
        : "duel";
  const players = s.players.filter((p) => isRaider(p));
  const hostId = players[0]?.id;
  const me = players.find((p) => p.id === myId);
  return {
    mode,
    watch,
    code: s.code,
    boss: s.raid?.boss,
    spire: s.raid?.spire
      ? { problem: s.raid.spire.problem, zone: s.raid.spire.zone }
      : undefined,
    rounds: roundsNeeded(s.mutators, s.introRounds),
    random: !!s.mutators?.includes("random"),
    seats: players.map((p, i) => {
      const character = p.id === myId ? selected : p.character;
      const scope = `room-${watch ? "watch" : "seat"}-${i}`;
      // PvP: the seat shows the player (frame and initial), and their pick
      // beside it: yours and your teammate's, never another side's
      // (docs/hidden-picks.md).
      const pvp = mode !== "raid";
      return {
        id: p.id,
        name: p.name,
        character,
        avatar: pvp
          ? identityPortrait(identityOf(p, character))
          : framedAvatar(identityOf(p, character), scope),
        ready: p.ready,
        connected: p.connected,
        host: p.id === hostId,
        me: p.id === myId,
        team: mode === "teams" ? (teamOf(p) === 1 ? 1 : 0) : undefined,
        // No mastery flair in a room: the seat is the player and their
        // pick (owner, 18 Nov: nobody reads it).
        pick: pvp ? seatPick(p, scope) : undefined,
        reportPhoto:
          p.id !== myId && !watch
            ? (photoIdOf(p.avatar) ?? undefined)
            : undefined,
      };
    }),
    host: !watch && hostId === myId,
    arcade: s.arcade
      ? {
          name: arcadeName(s.arcade.id),
          text: translated(
            `progress.journey.arcade.${s.arcade.id}.text`,
            ARCADE_EVENTS[s.arcade.id].text,
          ),
        }
      : undefined,
    teamUp:
      mode === "teams" && me
        ? teamUpNote({ ...me, character: selected, locked: true })
        : "",
    watchers: s.watchers ?? [],
    menu: roomMenuOpen,
    listed: s.listing,
    unranked: !!s.unranked,
    botsFill: !!s.botsFill,
  };
}
/**
 * A seat's pick in a PvP lobby: what you may see of it. Your own and your
 * teammate's fighter (looking at, or locked in); another side's is hidden.
 */
// The pick room's rules live in room/pick-room-data.ts (pure, tested);
// these pass in this page's room, seat and fighter.
function seatPick(p: Fighter, scope: string): RoomSeat["pick"] {
  return seatPickOf(p, myId, { shown: pickShown(), locked: myLocked() }, (c) =>
    portraitAvatar(identityOf(p, c), `${scope}-pick`),
  );
}
function myLocked() {
  return pickLocked(state, myId, selected);
}
function mateData() {
  return pickMates(state, myId);
}
function raidMates() {
  return raidPickMates(state, myId);
}
/** The pets your side brings (pickPetSeats); their faces' art loads here,
 * before the match, never during it. */
function pickPets(): Record<string, PickPet> {
  const out: Record<string, PickPet> = {};
  for (const { seat: p, skin, state: petState } of pickPetSeats(
    state,
    myId,
    Date.now(),
  )) {
    const power = PETS[skin.species].power;
    out[p.id] = {
      art: pickPetFace(skin.id, p.id),
      name: petSkinName(skin),
      species: PETS[skin.species].name,
      rarity: skin.rarity,
      power: {
        name: translated(
          `progress.pets.power.${power}`,
          PET_POWERS[power].name,
        ),
        text: translated(
          `progress.pets.power.${power}.text`,
          PET_POWERS[power].text,
        ),
      },
      state: petState,
    };
  }
  return out;
}
/** Where each species' face sits in its art (x y width height of 100). */
const PET_FACE: Record<string, string> = {
  sproutling: "16 24.5 68 68",
  quillpup: "16 14 68 68",
  shellkin: "22 40 60 60",
};
const pickPetFaces = new Map<string, string>();
/** A pet's face for the pick room (the pets' art is in the startup script). */
function pickPetFace(skin: string, seat: string) {
  const key = `${skin}|${seat}`;
  const known = pickPetFaces.get(key);
  if (known !== undefined) return known;
  // Its head fills the ring: the art's square, cut to where each species'
  // face is (measured on the Classic look; the skins share its shape).
  const species = PET_SKIN_BY_ID[skin]?.species;
  const face = petSvgById(skin, {
    scope: `pick-${pickPetFaces.size}`,
    shadow: false,
    className: "pr-pet-art",
  }).replace(
    'viewBox="0 0 100 100"',
    `viewBox="${PET_FACE[species ?? ""] ?? "0 0 100 100"}"`,
  );
  pickPetFaces.set(key, face);
  return face;
}
/** Tell your teammate which fighter you're looking at (a short pause first:
 * paging through cards sends only where you stop). */
let browseTimer = 0;
let browseSent: string | undefined;
function browseFighter(c: CharacterId) {
  window.clearTimeout(browseTimer);
  browseTimer = window.setTimeout(() => {
    const key = `${state?.code}:${c}`;
    if (!myId || state?.phase !== "lobby" || state.raid || browseSent === key)
      return;
    browseSent = key;
    void request("browse", c);
  }, 250);
}
/**
 * The PvP pick room (owner, 5 Dec 2026): both sides, the fighter on show,
 * every fighter under it and one Lock in (screens/pick-room-view.ts).
 * Patched in place, so a button under a finger stays put.
 */
function renderPickRoom() {
  const s = state!;
  if (pickRoomCode !== s.code) {
    pickRoomCode = s.code;
    pickFocus = selected;
    pickPetOpen = undefined;
  }
  // The clock: the server says what is left with each snapshot; between
  // them it runs here, a redraw a second.
  if (s.pickLeft === undefined) pickClockEnd = undefined;
  else if (pickClockSeen !== s)
    pickClockEnd = performance.now() + s.pickLeft * 1000;
  pickClockSeen = s;
  if (pickClockEnd !== undefined && pickClockTimer === undefined)
    pickClockTimer = setInterval(() => {
      if (
        pickClockEnd === undefined ||
        !$("menu").querySelector(":scope > .room-screen.is-pick")
      ) {
        clearInterval(pickClockTimer);
        pickClockTimer = undefined;
        return;
      }
      refreshRoom();
    }, 1000);
  const me = s.players.find((p) => p.id === myId);
  const room0 = roomData(false);
  // A raid or the Spire: the same pick room, your whole party on one side
  // and the boss on the other (owner, 7 Dec 2026). Every raider's pick is
  // on show, as their seat's picture, ready when they are.
  const raiders = s.raid ? s.players.filter(isRaider) : [];
  if (s.raid)
    room0.seats = room0.seats.map((seat, i) => {
      const p = raiders.find((q) => q.id === seat.id);
      if (!p) return seat;
      const character = p.id === myId ? selected : p.character;
      const who = identityOf(p, character);
      return {
        ...seat,
        avatar: identityPortrait(who),
        pick: {
          locked: p.ready,
          character,
          art: portraitAvatar(who, `room-seat-${i}-pick`),
        },
      };
    });
  const markup = pickRoomMarkup({
    room: room0,
    raid: s.raid ? raidPick(s, raiders.length) : undefined,
    focus: myLocked() ? selected : (pickFocus ?? selected),
    looks: rosterData().looks,
    me: {
      ready: !!me?.ready,
      locked: myLocked(),
      saving: !!savingRoomPick,
    },
    mates: (s.raid ? raidMates() : mateData()) ?? {},
    keys: rosterData().keys,
    look: rosterData().look,
    low: lowGraphics(),
    skillOpen: pickSkillOpen,
    pets: pickPets(),
    petOpen: pickPetOpen,
    clock:
      pickClockEnd === undefined
        ? undefined
        : Math.max(0, (pickClockEnd - performance.now()) / 1000),
  });
  const menu = $("menu");
  let room = menu.querySelector<HTMLElement>(":scope > .room-screen.is-pick");
  if (!room) {
    roomPicker?.close();
    roomPicker = undefined;
    dropPickRig();
    menu.innerHTML = `<div class="room-screen is-pick ui" data-room-watch="false" data-graphics="${lowGraphics() ? "low" : "high"}">${markup}</div>`;
    room = menu.querySelector<HTMLElement>(":scope > .room-screen")!;
    room.addEventListener("click", onPickClick);
    room.addEventListener("click", onRoomClick);
    pickTemplate = parse(markup);
    // Where the fighters' rows scroll (a small phone), your fighter in sight.
    room
      .querySelector(".pr-tile.is-focus")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    syncPickRig(room);
    pickCardsFit = "";
    pickCardsResize?.disconnect();
    pickCardsResize = new ResizeObserver(() => {
      pickCardsFit = "";
      fitPickCards(room!);
    });
    pickCardsResize.observe(room);
    fitPickCards(room);
    return;
  }
  const next = parse(markup);
  // The live fighter's host is swapped whole when the fighter on show
  // changes (its insides are the rig's canvas), then the rig moves to it.
  patch(
    room.querySelector(".pick-room")!,
    pickTemplate!,
    next,
    ".shop-live-stage, .raid-cosmetic-preview, .fighter-rig-stage",
  );
  pickTemplate = next;
  syncPickRig(room);
  fitPickCards(room);
}
/**
 * A phone's player cards share their column's height and their picks take
 * what the words under them leave (pick-room.css). A card whose pet's
 * name or state wraps to a second line would get a smaller pick than its
 * neighbours: every pick of a column is held to the smallest (--pr-fig).
 * Measured only when the cards' words change or the room resizes, never
 * in a match (the pick room is gone by then).
 */
let pickCardsFit = "";
let pickCardsResize: ResizeObserver | undefined;
function fitPickCards(room: HTMLElement) {
  const sides = Array.from(room.querySelectorAll<HTMLElement>(".pr-side"));
  const key = sides
    .map((side) => side.querySelector(".pr-seats")?.textContent ?? "")
    .join("|");
  if (key === pickCardsFit) return;
  pickCardsFit = key;
  for (const side of sides) side.style.removeProperty("--pr-fig");
  const least = sides.map((side) =>
    Math.min(
      ...Array.from(
        side.querySelectorAll<HTMLElement>(".pr-seat-figure"),
        (f) => f.getBoundingClientRect().height,
      ),
    ),
  );
  sides.forEach((side, i) => {
    if (Number.isFinite(least[i]))
      side.style.setProperty("--pr-fig", `${Math.floor(least[i])}px`);
  });
}
/** The pick room's own buttons: look at a fighter, Lock in, Change, Leave. */
function onPickClick(event: MouseEvent) {
  const b = (event.target as Element).closest<HTMLButtonElement>("button");
  if (!b || b.disabled) return;
  const d = b.dataset;
  // A skill: on a phone its words drop down under its row (no room for
  // all five); a second tap, on the row or the words, puts them away.
  if (d.pickSkill !== undefined) {
    const slot = (
      d.pickSkill === "basic" || d.pickSkill === "combo"
        ? d.pickSkill
        : Number(d.pickSkill)
    ) as import("./skills-window").SkillSlot | "combo";
    pickSkillOpen = pickSkillOpen === slot ? undefined : slot;
    return refreshRoom();
  }
  // A pet on your side: its note (what it does in this match) opens
  // under the seats; a tap on it, or on the pet again, puts it away.
  if (d.pickPet !== undefined) {
    pickPetOpen = pickPetOpen === d.pickPet ? undefined : d.pickPet;
    return refreshRoom();
  }
  if (d.pickFocus) {
    audio.unlock();
    pickSkillOpen = undefined;
    pickFocus = d.pickFocus as CharacterId;
    browseFighter(pickFocus);
    return refreshRoom();
  }
  if (d.pickLock) return void roomReady(d.pickLock as CharacterId);
  // Roulette: Ready, with nothing to lock in.
  if (d.pickReady !== undefined) {
    audio.unlock();
    return void request("ready");
  }
  if (d.pickChange !== undefined) {
    audio.unlock();
    return void request("ready");
  }
  if (d.pickLeave !== undefined) return void leave();
}
/** Draw the room (or a watched room): seats patched in place, the picker
 * opened once and refreshed after. */
function renderRoom(watch: boolean) {
  // A match follows: have the battle renderer ready (phaser-runtime.ts).
  warmPhaser(0);
  if (!watch) return renderPickRoom();
  const menu = $("menu");
  const d = roomData(watch);
  const seats = roomSeatsMarkup(d);
  let room = menu.querySelector<HTMLElement>(
    ":scope > .room-screen:not(.is-pick)",
  );
  if (!room || room.dataset.roomWatch !== String(watch)) {
    roomPicker?.close();
    roomPicker = undefined;
    menu.innerHTML = `<div class="room-screen ui" data-room-watch="${watch}" data-graphics="${lowGraphics() ? "low" : "high"}">${seats}${watch ? roomWatchMarkup(d) : ""}</div>`;
    room = menu.querySelector<HTMLElement>(":scope > .room-screen")!;
    room.addEventListener("click", onRoomClick);
    roomSeatsTemplate = parse(seats);
    roomWatchTemplate = watch ? parse(roomWatchMarkup(d)) : undefined;
  } else {
    const next = parse(seats);
    patch(room.querySelector(".room-seats")!, roomSeatsTemplate!, next);
    roomSeatsTemplate = next;
    const panel = room.querySelector<HTMLElement>(":scope > .room-watch");
    // Patched too: its buttons stay put under a finger.
    if (watch && panel) {
      const nextWatch = parse(roomWatchMarkup(d));
      if (roomWatchTemplate) patch(panel, roomWatchTemplate, nextWatch);
      else panel.replaceWith(nextWatch.cloneNode(true));
      roomWatchTemplate = nextWatch;
    }
  }
  if (watch) return;
  // Friends stands in the picker's place until it closes (only the sheet
  // opened in this room: one left over from the Lobby is closing).
  // A sheet that is closing (fading out) has given the place back.
  if (
    !roomPicker &&
    room.querySelector(
      ":scope > .ui-panel-host:not([data-ui-leaving]) .friends-sheet",
    )
  )
    return;
  if (roomPicker?.isOpen) roomPicker.refresh();
  // Opening the picker closes the screen it replaces (Friends, left open on
  // the Lobby), and Friends closing draws the room again: that nested draw
  // must not open a second picker before this one is stored.
  else if (!openingRoomPicker) {
    openingRoomPicker = true;
    try {
      roomPicker = openRoster(
        {
          data: () => {
            const me = state?.players.find((p) => p.id === myId);
            return {
              ...rosterData(),
              action: "lock" as const,
              room: {
                kicker: state
                  ? roomKicker(roomData(false))
                  : t("hub.room.fallback"),
                saving: !!savingRoomPick,
                ready: !!me?.ready,
                canReady: state?.phase === "lobby" && !savingRoomPick,
                locked: state?.raid ? undefined : myLocked(),
                mates: mateData(),
              },
            };
          },
          choose: (c) => void lockIn(c),
          skins: () => {},
          ready: (c) => void roomReady(c),
          browse: (c) => browseFighter(c),
          leave: () => void leave(),
          onClose: () => (roomPicker = undefined),
        },
        { focus: selected, room: { host: room } },
      );
    } finally {
      openingRoomPicker = false;
    }
  }
}
/** Report another player's picture, after asking (three reporters hide it). */
async function reportPhoto(photo: string, name: string) {
  const sure = await askConfirm({
    kicker: t("hub.report.kicker"),
    title: t("hub.report.title", { name }),
    art: identityPortrait({ avatar: `photo:${photo}` }),
    lines: [[t("hub.report.what"), t("hub.report.whatNote")]],
    confirm: t("hub.report.confirm"),
    confirmIcon: "report",
  });
  if (!sure) return;
  try {
    await accountsUI.reportPhoto(photo);
    toast(t("hub.report.done"), "ok");
  } catch (error) {
    toast(
      error instanceof Error ? error.message : t("hub.toast.didntWork"),
      "error",
    );
  }
}
/**
 * The briefing's reveal: when it started, for the match on show. Each
 * card's flip has a fixed delay (its turn in the row), and the overlay's
 * markup stays the same while the cards turn. When it is set again anyway
 * (someone is ready), syncRevealFlip sets the new cards' animations to the
 * reveal's own clock, so a card drawn again goes on from exactly where it
 * was. (Delays used to move in 200 ms steps, redrawing the cards five
 * times a second and setting each back by up to 200 ms: a face half turned
 * vanished and came back, a blink, 1 Dec 2026.) Once all have turned, no
 * flip. While the arena loads, or the fighters' pictures decode, the cards
 * wait face down ("wait"): the reveal starts when every face is ready to
 * paint and the phone is free to animate.
 */
let vsRevealKey = "";
let vsRevealAt = 0;
const VS_FLIP_FIRST = 450,
  VS_FLIP_STEP = 380,
  VS_FLIP_MS = 700;
function vsReveal(
  s: Snapshot,
  loading: boolean,
): ((i: number) => number | "wait") | undefined {
  if (s.raid || s.practice || reducedMotion) return undefined;
  const key = `${s.code}:${s.players.map((p) => `${p.id}=${p.character}`).join(",")}`;
  if (key !== vsRevealKey && loading) return () => "wait";
  if (key !== vsRevealKey) {
    vsRevealKey = key;
    vsRevealAt = performance.now();
  }
  const elapsed = performance.now() - vsRevealAt;
  // A frame's grace past the last card's end, so it lands before the cards
  // are drawn without their flips.
  const last =
    VS_FLIP_FIRST + (s.players.length - 1) * VS_FLIP_STEP + VS_FLIP_MS + 100;
  if (elapsed > last) return undefined;
  return (i: number) => VS_FLIP_FIRST + i * VS_FLIP_STEP;
}
/** New Reveal cards take up their flips at the reveal's own time. */
function syncRevealFlip(root: HTMLElement) {
  if (!root.querySelector(".vs-flip:not(.is-waiting)")) return;
  const now = performance.now() - vsRevealAt;
  for (const a of root.getAnimations({ subtree: true }))
    if (
      a instanceof CSSAnimation &&
      (a.animationName === "vs-front-in" || a.animationName === "vs-back-out")
    )
      a.currentTime = now;
}
/** Reveal pictures still decoding, each redrawing the Reveal once ready. */
const revealArtWaiting = new Set<string>();
/**
 * Draw the Reveal again just after its last card has turned over, so
 * "I'm ready" lights up then even if no snapshot arrives at that moment.
 */
let vsRevealTimer: ReturnType<typeof setTimeout> | undefined;
function scheduleRevealEnd(players: number) {
  if (vsRevealTimer !== undefined) return;
  const last = VS_FLIP_FIRST + (players - 1) * VS_FLIP_STEP + VS_FLIP_MS;
  const wait = Math.max(0, vsRevealAt + last + 220 - performance.now());
  vsRevealTimer = setTimeout(() => {
    vsRevealTimer = undefined;
    if (state?.phase === "briefing" && !state.raid) renderBattle();
  }, wait);
}
/**
 * A fighter's full health for its bar. A PvP round always starts everyone
 * full (the server's resetRound), so the health in the Reveal and the
 * countdown is the server's own full health: the bar trusts it over this
 * client's table, which an out-of-date app gets wrong. On the owner's
 * phone (22 Nov 2026) Voltkit's bar started a round at 86%: the app still
 * had its old 157 health, the server 135. Raids, the Spire and Solo test
 * keep the table: their fighters don't all start full.
 */
const fullSeen = new Map<string, number>();
function fullHealth(s: Snapshot, p: Fighter) {
  const key = `${s.code}:${p.id}:${p.character}`;
  if (
    !s.raid &&
    !s.practice &&
    !p.out &&
    p.hp > 0 &&
    (s.phase === "briefing" || s.phase === "countdown")
  ) {
    if (fullSeen.size > 64) fullSeen.clear();
    fullSeen.set(key, p.hp);
  }
  return fullSeen.get(key) ?? maxHealth(p.character, s.mode, s.players.length);
}
/** The room's ⋯ menu (Settings, Invite, Leave) is open. */
let roomMenuOpen = false;
function setRoomMenu(open: boolean) {
  if (roomMenuOpen === open) return;
  roomMenuOpen = open;
  refreshRoom();
  if (open)
    document
      .querySelector<HTMLElement>(".room-menu .room-menu-item")
      ?.focus({ preventScroll: true });
}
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
/** Clicks on the seats column: invite, teams, shuffle, the ⋯ menu. */
function onRoomClick(event: MouseEvent) {
  const t = (event.target as Element).closest<HTMLElement>("button");
  if (!t || t.closest(".ui-panel-host") || (t as HTMLButtonElement).disabled)
    return;
  audio.unlock();
  const d = t.dataset;
  if (d.roomMore !== undefined) return setRoomMenu(!roomMenuOpen);
  if (d.roomMenu) {
    setRoomMenu(false);
    if (d.roomMenu === "settings") showSettings();
    else if (d.roomMenu === "help") showHowToPlay();
    else if (d.roomMenu === "invite") void accountsUI.showFriends();
    else if (d.roomMenu === "leave") void leave();
    else if (d.roomMenu === "stop-watching") void stopWatching();
    else if (d.roomMenu === "bots") void request("room-bots");
    else if (d.roomMenu.startsWith("kick:"))
      void kickFromRoom(d.roomMenu.slice(5));
    return;
  }
  if (d.roomReportPhoto)
    return void reportPhoto(d.roomReportPhoto, d.roomReportName ?? "");
  if (d.roomInvite !== undefined) void accountsUI.showFriends();
  else if (d.team !== undefined) void request("team", { team: Number(d.team) });
  else if (d.roomShuffle !== undefined) void request("shuffle");
  else if (t.id === "stop-watching") void stopWatching();
}
/** Redraw the room's seats and picker in place. */
function refreshRoom() {
  if ($("menu").querySelector(":scope > .room-screen")) {
    const watch = !myId;
    renderRoom(watch);
  }
}
/** Lock in a fighter for this room; the server's answer counts (a refusal
 * puts its pick back). */
async function lockIn(choice: CharacterId) {
  const me = state?.players.find((p) => p.id === myId);
  if (!state || !me) return false;
  audio.unlock();
  const roomCode = state.code;
  // Already the server's pick: nothing to send. In a PvP room only once it
  // is locked: joining with the Lobby's fighter leaves `locked` unset, and
  // Lock in on that fighter used to do nothing (owner, 19 Nov 2026). A raid
  // room has no locking (unset): its pick is the pick.
  const already = state.raid ? me.locked !== false : me.locked === true;
  if (choice === selected && me.character === choice && already) {
    refreshRoom();
    return true;
  }
  const attempt = nextLockAttempt();
  setSavingRoomPick(`${roomCode}:${choice}`);
  setSelected(choice);
  rememberHomeFighter(choice);
  const revision = lobbySelection.choose(choice);
  renderMenu(true);
  // The pick room says Confirming… at once: renderMenu skips a redraw when
  // nothing in its key moved (the fighter was already the one on show), and
  // a slow phone then kept a live Lock in until the next snapshot.
  refreshRoom();
  const reply = await request("select", choice);
  const mine = state?.players.find((p) => p.id === myId);
  let ok = false;
  if (attempt === lockAttempt) {
    setSavingRoomPick("");
    if (
      reply.ok &&
      state &&
      state.code === roomCode &&
      state.phase === "lobby"
    ) {
      ok = true;
      // The pick room's own button says it (Locked in); the raid room's
      // picker needs the word.
      if (state.raid)
        toast(t("hub.room.lockedIn", { fighter: CHARACTERS[choice].name }));
    }
    refreshRoom();
  }
  // The server said no (e.g. the match is starting): show its pick again.
  if (
    !reply.ok &&
    revision !== undefined &&
    lobbySelection.reject(revision) &&
    mine
  ) {
    setSelected(mine.character);
    renderMenu();
  }
  return ok;
}
/** Ready (or Cancel ready) with the fighter shown: locking it in first. */
async function roomReady(choice: CharacterId) {
  audio.unlock();
  const me = state?.players.find((p) => p.id === myId);
  if (!me) return;
  if (
    !me.ready &&
    (choice !== selected || (!state?.raid && !myLocked())) &&
    !(await lockIn(choice))
  )
    return;
  void request("ready");
}

/** A player's equipped champion skins (yours update as soon as you equip). */
function looksOf(p: Pick<Fighter, "id" | "championLooks"> | undefined) {
  return p?.id === myId && accountsUI?.economy
    ? accountsUI.economy.looks
    : p?.championLooks;
}
/** The champion skin a player wears on a champion, if any. */
function skinOf(
  p: Pick<Fighter, "id" | "championLooks"> | undefined,
  character: CharacterId,
) {
  return looksOf(p)?.[character] ?? null;
}
/** The local saved Wardrobe updates immediately; peers use verified snapshots. */
function identityOf(p: Fighter, character = p.character): Fighter {
  return p.id === myId && accountsUI?.account
    ? {
        ...p,
        character,
        // Your avatar as you just chose it (peers get it from the server).
        avatar: accountsUI.avatar ?? p.avatar,
        raidLook: accountsUI.raidLook ?? p.raidLook,
        championLooks: looksOf(p),
        raidClears:
          accountsUI.raidLook !== undefined
            ? accountsUI.raidClears
            : p.raidClears,
      }
    : { ...p, character };
}
let lastWornKey = "{}";
/** Your fighter's colour on the page (the room, the hub). */
function syncMenuCosmetic() {
  document.body.style.setProperty(
    "--element",
    `#${CHARACTERS[selected].color.toString(16).padStart(6, "0")}`,
  );
}
function syncHomePresentation() {
  accountsUI?.syncAvatar();
  homeNavigation.refresh();
}
/** Blue = 0, Red = 1. Older snapshots without teams fall back to seat order. */
const teamOf = (p: Fighter) => seatTeam(state, p);
/** A team's name ("Blue team"), and the line when it takes a round. */
const teamName = (team: number) =>
  team === 1 ? t("hub.room.team.red") : t("hub.room.team.blue");
const teamTakesRound = (team: number) =>
  team === 1 ? t("match.round.red") : t("match.round.blue");
const isTeams = () => state?.mode === "teams";
/** Free-for-all: three or four fighters, everyone for themselves. */
const isFfa = () => state?.mode === "ffa";
/** The off-screen arrow circles the fighter at this distance (CSS px),
 * around a point this far (world px) above the feet. */
const BEARING_RADIUS = 46;
const BEARING_LIFT = 32;
/** Living, visible enemies nearest first (aim assist, off-screen arrow). */
function nearestEnemy(from: { x: number; y: number }, myself: Fighter) {
  return visibleEnemies(from, myself)[0];
}
function visibleEnemies(from: { x: number; y: number }, myself: Fighter) {
  const team = teamOf(myself);
  return (state?.players ?? [])
    .filter(
      (p) =>
        p.id !== myself.id &&
        teamOf(p) !== team &&
        p.hp > 0 &&
        !p.out &&
        !p.statuses.some((s) => s.kind === "stealth"),
    )
    .sort(
      (a, b) =>
        Math.hypot(a.x - from.x, a.y - from.y) -
        Math.hypot(b.x - from.x, b.y - from.y),
    );
}
/**
 * Warm Spring and Sunlink with no cursor (a tap on a phone, a controller):
 * the teammate most in need of healing within `reach`, or the caster when
 * nobody nearer needs it more (a teammate first at the same health: the
 * caster's own share is half). Mirrors the bots' pick (apps/server/src/bot.ts).
 */
function allyToHeal(me: Fighter, reach: number): Fighter {
  const s = state;
  if (!s) return me;
  const team = teamOf(me);
  const share = (p: Fighter) => p.hp / Math.max(1, fullHealth(s, p));
  let best = me,
    need = share(me) + 0.15;
  for (const p of s.players) {
    if (
      p.id === me.id ||
      teamOf(p) !== team ||
      p.hp <= 0 ||
      p.out ||
      p.raidBoss ||
      Math.hypot(p.x - me.x, p.y - me.y) > reach
    )
      continue;
    const n = share(p);
    if (n < need) {
      need = n;
      best = p;
    }
  }
  return best;
}
type RoomMode = "duel" | "teams" | "ffa" | "raid";
let roomMode: RoomMode = (() => {
  try {
    const saved = localStorage.getItem("arena-room-mode");
    return saved === "teams" || saved === "ffa" || saved === "raid"
      ? saved
      : "duel";
  } catch {
    return "duel";
  }
})();
/** Lobby panel: a duel list, or Blue/Red columns for 2v2. */
/** A side's name for a watcher: Blue/Red in 2v2, else its fighter's name. */
function sideName(team: number) {
  if (isTeams()) return team === 1 ? HUD.red : team === 0 ? HUD.blue : "";
  return (
    state?.players.find((p) => teamOf(p) === team)?.name ?? ""
  ).toUpperCase();
}
/** Watching: the leading side and the runner-up, for no one in particular. */
function watchRace(label: string, totals: number[], target: number) {
  const sides = totals
    .map((n, team) => ({ n: Math.floor(n), team }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 2);
  return `${label} · ${sides.map((x) => `${sideName(x.team)} ${x.n}`).join(" · ")} / ${target}`;
}
/** Orb Rush HUD line: gems you carry, your side's bank and the best rival's. */
function rushLabel(me: Fighter) {
  if (!myId) return watchRace(HUD.rush, state?.banked ?? [], RUSH.target);
  const banked = state?.banked ?? [];
  const mine = banked[teamOf(me)] ?? 0;
  const rival = Math.max(0, ...banked.filter((_, t) => t !== teamOf(me)));
  return t("match.hud.rushLine", {
    gems: me.gems ?? 0,
    mine,
    rival,
    target: RUSH.target,
  });
}
/** Crown Hill HUD line: your hold time against the best rival's. */
function crownLabel(me: Fighter) {
  if (!myId)
    return watchRace(
      HUD.crown,
      state?.crown ?? [],
      state?.arcade?.hill?.target ?? CROWN.holdSeconds,
    );
  const crown = state?.crown ?? [];
  const mine = crown[teamOf(me)] ?? 0;
  const rival = Math.max(0, ...crown.filter((_, t) => t !== teamOf(me)));
  return t("match.hud.crownLine", {
    mine: Math.floor(mine),
    rival: Math.floor(rival),
    target: state?.arcade?.hill?.target ?? CROWN.holdSeconds,
  });
}
/** What a watcher sees over the arena: no buttons but "Stop watching". */
function renderWatchOverlay(overlay: HTMLElement) {
  const banner = $("spectate");
  setHudHidden(banner, state!.phase !== "playing");
  // Phones have no Esc: the gear (top right) holds "Stop watching".
  const text = t(
    touch.enabled ? "match.watch.bannerTouch" : "match.watch.bannerKeys",
    {
      code: state!.code,
    },
  );
  if (banner.textContent !== text) banner.textContent = text;
  if (state!.phase === "playing") {
    setOverlayMarkup(overlay, "");
    overlay.style.pointerEvents = "none";
    return;
  }
  overlay.style.pointerEvents = "auto";
  const name = (id: string | null) =>
    escape(state!.players.find((p) => p.id === id)?.name ?? "");
  let heading = "",
    details = "",
    actions = "";
  const raid = state!.raid;
  if (raid) {
    // A raid: the raiders against the boss, its own words between fights.
    const raiders = state!.players.filter((p) => isRaider(p) && !p.out);
    if (state!.phase === "briefing") {
      heading = t("match.watch.raidReady");
      details = `<p>${t("match.watch.raidVs", { names: raiders.map((p) => `<b>${escape(p.name)}</b>`).join(" · "), boss: escape(raidBossTitle(raid)) })}</p>`;
    } else if (state!.phase === "intermission") {
      heading = t("match.watch.raidRites");
      details = `<p class="rite-timer">${t("match.watch.nextPhase", { seconds: LIVE_SECONDS })}</p>`;
    } else if (state!.phase === "finished") {
      heading =
        raid.result === "victory"
          ? t("match.watch.raidWon", { boss: escape(raidBossTitle(raid)) })
          : t("match.watch.raidLost", { boss: escape(raidBossTitle(raid)) });
      details = `<p>${raiders.map((p) => `<b>${escape(p.name)}</b>`).join(" · ")} · ${Math.floor(raid.elapsed / 60)}:${String(Math.floor(raid.elapsed % 60)).padStart(2, "0")} · ${t("match.watch.revives", { n: raid.revives })}</p>`;
      actions = `<div class="result-actions"><button class="secondary btn-secondary leave-button" id="watch-stop">${iconLabel("stop-watching", t("settings.stopWatching"))}</button></div>`;
    }
  } else if (state!.phase === "briefing") {
    heading = t("match.watch.playersReady");
    details = `<div class="briefing-versus${isFfa() ? " ffa" : ""}">${state!.players
      .map(
        (p, i) =>
          `<div class="vs-fighter" style="--element:#${CHARACTERS[p.character].color.toString(16).padStart(6, "0")}">${scopeIds(fighterArt(p.character, undefined, skinOf(p, p.character)), `watchvs${i}`)}<b>${escape(p.name)}</b><span>${CHARACTERS[p.character].name}</span></div>`,
      )
      .join(
        '<span class="vs-mark">VS</span>',
      )}</div><p class="arena-brief"><b>${t("match.brief.arena", { name: escape(arenaName(state!.arena)) })}</b>${escape(arenaTip(state!.arena))}</p>${partyRulesNote()}`;
  }
  if (state!.phase === "countdown") {
    heading = LIVE_COUNTDOWN;
    details = t("match.watch.go");
  }
  if (state!.phase === "intermission" && !raid) {
    heading = isTeams()
      ? state!.roundWinnerTeam === null || state!.roundWinnerTeam === undefined
        ? t("match.round.drawn")
        : teamTakesRound(state!.roundWinnerTeam)
      : state!.roundWinner
        ? t("match.round.won", { name: name(state!.roundWinner) })
        : t("match.round.drawn");
    details = `<p class="rite-timer">${t("match.nextRound", { seconds: LIVE_SECONDS })}</p>`;
  }
  if (state!.phase === "paused") {
    heading = t("match.paused.player");
    details = t("match.paused.waiting", { seconds: LIVE_SECONDS });
  }
  if (state!.phase === "finished" && !raid) {
    heading = isTeams()
      ? (state!.winnerTeam ?? 0) === 1
        ? t("match.win.red")
        : t("match.win.blue")
      : t("match.win.player", { name: name(state!.winner) });
    details =
      (isFfa() ? standingsMarkup(state!, "") : "") + recapMarkup(state!, "");
    actions = `<div class="result-actions"><button class="secondary btn-secondary leave-button" id="watch-stop">${iconLabel("stop-watching", t("settings.stopWatching"))}</button></div>`;
  }
  setOverlayMarkup(
    overlay,
    `<div class="overlay-card${actions ? " action-overlay" : state!.phase === "countdown" ? " countdown-card" : ""}"><span class="eyebrow">${t("match.watch.eyebrow", { code: escape(state!.code) })}</span><h2>${heading}</h2><div${actions ? ` class="panel-scroll" tabindex="0" role="region" aria-label="${t("match.results.aria")}"` : ""}>${details}</div>${actions ? `<div class="panel-actions">${actions}</div>` : ""}</div>`,
    actions
      ? `${state!.code}:${state!.matchId ?? ""}:${state!.phase}`
      : undefined,
  );
  fillLiveSeconds(
    overlay,
    state!.phase === "paused" ? state!.pauseRemaining : state!.remaining,
  );
  if (state!.phase === "countdown")
    fillLiveCountdown(overlay, state!.remaining);
  const stop = document.getElementById("watch-stop");
  if (stop) stop.onclick = () => void stopWatching();
}
/** 2v2: what you and your partner give each other when side by side. */
function teamUpNote(me: Fighter) {
  if (!isTeams()) return "";
  const partner = state!.players.find(
    (p) => p.id !== me.id && teamOf(p) === teamOf(me),
  );
  if (!partner) return "";
  // Before the match: the fighter your partner has locked in or is looking at.
  const theirs =
    state?.phase === "lobby"
      ? partner.veiled
        ? undefined
        : partner.locked
          ? partner.character
          : partner.browse
      : partner.character;
  if (!theirs) return "";
  const gift = giftFrom(theirs);
  const giftMark = `<i title="${escape(gift.text)}">${escape(gift.name)}</i>`;
  const from = escape(CHARACTERS[theirs].name);
  return `<p class="teamup-note"><b>${t("match.teamup")}</b> ${me.id === myId ? t("match.teamup.you", { gift: giftMark, fighter: from }) : t("match.teamup.other", { name: escape(me.name), gift: giftMark, fighter: from })}</p>`;
}
/** Join a friend's room from the friends list. */
async function joinByCode(code: string) {
  return (await enterRoom("join", { code })).ok;
}
/**
 * Into a room: one you join (a friend's, or one in Rooms with its password)
 * or one you open (Rooms' Create). `quiet`: Rooms shows the refusal itself.
 */
async function enterRoom(
  event: "join" | "create",
  data: Record<string, unknown>,
  quiet = false,
): Promise<Reply> {
  if (!accountsUI.ensurePlayer()) return { ok: false };
  if (myId) {
    toast(t("hub.toast.leaveRoomFirst"), "warn");
    return { ok: false };
  }
  if (!connected) {
    toast(t("hub.toast.waitServer"), "warn");
    return { ok: false };
  }
  if (watching) await stopWatching();
  audio.unlock();
  const reply = await request(
    event,
    { name: accountsUI.account?.displayName ?? "Player", ...data },
    quiet,
  );
  identity(reply);
  if (reply.ok) {
    // Show your Lobby fighter in the room; Lock in (or Ready) picks it.
    await request("browse", selected);
    $<HTMLDialogElement>("dialog").close();
    setMenuOpen(false);
    setSettingsOpen(false);
  }
  return reply;
}
/**
 * The host of a listed room removes a player: it can't be taken back (they
 * can't come back into this room), so it asks first, in red.
 */
async function kickFromRoom(playerId: string) {
  const name = state?.players.find((p) => p.id === playerId)?.name ?? "";
  const sure = await askConfirm({
    kicker: t("hub.rooms.title"),
    title: t("hub.room.kick.title", { name }),
    lines: [[t("hub.room.kick.seat"), t("hub.room.kick.back")]],
    confirm: t("hub.room.kick.confirm"),
    confirmIcon: "block",
    danger: true,
  });
  if (sure) await request("room-kick", { playerId });
}
/**
 * Rooms (rooms-browser.ts, owner 5 Dec 2026): the rooms players opened for
 * anyone, from PLAY's Rooms tile.
 */
function showRooms(start?: "party") {
  if (!accountsUI.ensurePlayer()) return;
  openRooms({
    start,
    list: async () => {
      if (!connected) return undefined;
      const reply = await request("rooms-list", {}, true);
      return reply.ok
        ? { rooms: reply.rooms ?? [], parties: reply.parties ?? [] }
        : undefined;
    },
    // Your party, open to everyone (docs/rooms.md): alone or its leader.
    party: () => ({
      canList: !party || partyLeader(),
      plan: party?.listing?.plan,
      size: party?.members.length ?? 0,
    }),
    listParty: async (plan) => {
      const reply = await request("party-list", { plan, character: selected });
      if (reply.ok) {
        partyCharacterSent = selected;
        toast(t("hub.rooms.partyListed"), "ok");
      }
      return reply;
    },
    joinParty: async (code) => {
      const reply = await request("party-join", { code, character: selected });
      if (reply.ok) {
        partyCharacterSent = selected;
        setHubScene("lobby");
      }
      return reply;
    },
    join: (code, password) =>
      enterRoom(
        "join",
        { code, ...(password !== undefined ? { password } : {}) },
        true,
      ),
    create: (kind: ListedKind, password) =>
      enterRoom(
        "create",
        {
          mode: kind === "roulette" ? "ffa" : kind,
          ...(kind === "roulette" ? { random: true } : {}),
          listed: true,
          ...(password ? { password } : {}),
        },
        true,
      ),
    watch: watchRoom,
    quickMatch: () => {
      saveLobbyMode("quick");
      void lobbyPlay("quick");
    },
    withCode: () => lobbyAction("more-play"),
  });
}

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
/** Your party on the Lobby (hub redesign phase 2b), or null. */
let party: PartyState = null;
let partyRoomSent = "";
/**
 * Room invitations you sent (friend → until when). Party invitations come
 * from the server's party state; both make every Invite button for that
 * friend say Invited until they answer or it lapses (90 s, the server's).
 */
const roomInvitesSent = new Map<string, number>();
const INVITE_OPEN_MS = 90_000;
let invitesTimer: ReturnType<typeof setTimeout> | undefined;
function invitedFriends(): ReadonlySet<string> {
  const now = Date.now(),
    server = serverNow();
  const ids = new Set<string>();
  for (const [id, until] of roomInvitesSent)
    if (until > now) ids.add(id);
    else roomInvitesSent.delete(id);
  const members = new Set(party?.members.map((m) => m.id) ?? []);
  for (const invite of party?.invites ?? [])
    if (invite.expiresAt > server && !members.has(invite.id))
      ids.add(invite.id);
  for (const id of members) ids.delete(id);
  return ids;
}
/** Redraw the Invite buttons now, and again when the next invite lapses. */
function invitesChanged() {
  clearTimeout(invitesTimer);
  accountsUI?.refreshInvites();
  syncPartyInviteDialog();
  const now = Date.now(),
    skew = now - serverNow();
  const next = Math.min(
    ...[...roomInvitesSent.values()],
    ...(party?.invites ?? []).map((i) => i.expiresAt + skew),
  );
  if (Number.isFinite(next) && next > now)
    invitesTimer = setTimeout(invitesChanged, next - now + 50);
}
function noteInviteSent(id: string, room: boolean) {
  if (room) roomInvitesSent.set(id, Date.now() + INVITE_OPEN_MS);
  invitesChanged();
}
/** A reply to an invite: sent, or already on its way (also Invited). */
const inviteStands = (reply: { ok?: boolean; error?: string }) =>
  !!reply.ok || /already sent/i.test(reply.error ?? "");
/**
 * Your party's room: the code you stepped out of (Rejoin on the Lobby
 * brings you back; you aren't pulled in again) and the one this tab
 * already followed the leader into.
 */
let partyRoomLeft = "";
let partyRoomFollowed = "";
let partyFollowing = false;
/**
 * Follow your party's leader into their room, as in most team games: from
 * the Lobby straight away, and from another room between matches (never
 * during a fight). A room you left yourself waits for Rejoin.
 */
async function followPartyRoom(
  room = party?.room ?? null,
  rejoin = false,
): Promise<void> {
  if (!room || !party || partyLeader() || watching || partyFollowing) return;
  if (myId && state?.code === room.code) {
    partyRoomFollowed = room.code;
    return;
  }
  if (
    !rejoin &&
    (room.code === partyRoomFollowed || room.code === partyRoomLeft)
  )
    return;
  if (!connected || !accountsUI?.account) return;
  if (myId) {
    if (
      !state ||
      state.practice ||
      (state.phase !== "lobby" && state.phase !== "finished")
    )
      return;
  }
  partyRoomFollowed = room.code;
  partyFollowing = true;
  try {
    toast(t("hub.party.following"));
    if (myId) await leave(false);
    if (myId) return;
    if (await joinByCode(room.code)) partyRoomLeft = "";
  } finally {
    partyFollowing = false;
    syncHub();
  }
}
let partyCharacterSent = "";
/** Your saved look as the party last saw it (see syncParty). */
let partyLookSeen: string | undefined;
const partyLeader = () => !!party && party.leader === accountsUI?.account?.id;
/** The leader removes a member (Kick on their seat), after asking in red. */
async function kickFromParty(playerId: string) {
  const name =
    party?.members.find((m) => m.id === playerId)?.name ?? t("hub.party.they");
  const sure = await askConfirm({
    kicker: t("hub.party.kicker"),
    title: t("hub.seat.kick.title", { name }),
    lines: [
      [t("hub.seat.kick.seat"), t("hub.seat.kick.seatWhat")],
      [t("hub.seat.kick.back"), t("hub.seat.kick.backWhat")],
    ],
    confirm: t("hub.seat.kick.confirm"),
    confirmIcon: "block",
    danger: true,
  });
  if (!sure) return;
  const reply = await request("party-kick", { playerId });
  toast(
    reply.ok
      ? t("hub.party.kicked", { name })
      : (reply.error ?? t("hub.party.kickFailed")),
    reply.ok ? "ok" : "error",
  );
}
/** The leader hands the lead to a member (Lead on their seat). */
async function promoteInParty(playerId: string) {
  const name =
    party?.members.find((m) => m.id === playerId)?.name ?? t("hub.party.they");
  const reply = await request("party-promote", { playerId });
  toast(
    reply.ok
      ? t("hub.party.promoted", { name })
      : (reply.error ?? t("hub.party.promoteFailed")),
    reply.ok ? "ok" : "error",
  );
}
/**
 * Ask to join a friend's party (Friends: Ask to join). The friend answers;
 * an Accept brings you onto their Lobby stage (party-ask-accepted).
 */
async function askToJoinParty(playerId: string) {
  if (!accountsUI.ensurePlayer())
    return { ok: false, error: t("hub.party.logIn") };
  if (myId) return { ok: false, error: t("hub.party.leaveRoom") };
  const reply = await request("party-ask", { playerId, character: selected });
  if (reply.ok) partyCharacterSent = selected;
  // An open party: you're in it already (the party state follows).
  if (reply.joined && !watching) setHubScene("lobby");
  return reply;
}
async function acceptParty(code: string) {
  if (!accountsUI.ensurePlayer()) return false;
  if (myId) {
    toast(t("hub.toast.leaveRoomFirst"), "warn");
    return false;
  }
  const reply = await request("party-accept", { code, character: selected });
  if (!reply.ok) {
    toast(reply.error ?? t("hub.party.closed"), "error");
    return false;
  }
  partyCharacterSent = selected;
  setHubScene("lobby");
  return true;
}
/** What a friend's button says in Invite a friend: one per state. */
function partyInviteButton(id: string) {
  if (party?.members.some((m) => m.id === id))
    return { label: iconLabel("check", t("hub.party.inParty")), off: true };
  if (invitedFriends().has(id))
    return { label: iconLabel("check", t("hub.party.invited")), off: true };
  return { label: iconLabel("add-friend", t("hub.seat.invite")), off: false };
}
/** Keep an open Invite a friend in step with the party and its invites. */
function syncPartyInviteDialog() {
  document
    .querySelectorAll<HTMLButtonElement>(
      "#party-invite-list [data-party-invite]",
    )
    .forEach((button) => {
      if (button.dataset.busy) return;
      const state = partyInviteButton(button.dataset.partyInvite!);
      if (button.innerHTML !== state.label) button.innerHTML = state.label;
      button.disabled = state.off;
    });
}
/**
 * The Party sheet (a tap on the party bar): members and their ready ticks,
 * who can join (the leader picks), Invite and the ready check.
 */
function showPartySheet() {
  const me = accountsUI.account?.id;
  if (!party || (party.members.length < 2 && !party.listing) || !me) return;
  partySheetShown = partySheetMarkup(party, me);
  dialog(partySheetShown);
  wirePartySheet();
}
/** The open Party sheet's markup (its heading moves to the dialog's bar). */
let partySheetShown = "";
/** Redraw an open Party sheet when the party changes (or close it). */
function syncPartySheet() {
  // A closed dialog keeps its last screen in the page: only an open sheet.
  if (
    !$<HTMLDialogElement>("dialog").open ||
    !document.getElementById("party-sheet")
  )
    return;
  const me = accountsUI.account?.id;
  if (!party || (party.members.length < 2 && !party.listing) || !me) {
    $<HTMLDialogElement>("dialog").close();
    return;
  }
  const next = partySheetMarkup(party, me);
  if (next === partySheetShown) return;
  partySheetShown = next;
  dialog(next);
  wirePartySheet();
}
function wirePartySheet() {
  const sheet = document.getElementById("party-sheet");
  if (!sheet) return;
  sheet.onclick = async (event) => {
    const pressed = (event.target as Element).closest<HTMLButtonElement>(
      "button",
    );
    if (!pressed || pressed.disabled) return;
    const privacy = pressed.dataset.uiPartyPrivacy;
    if (privacy) {
      if (privacy === (party?.privacy ?? "ask")) return;
      const reply = await request("party-privacy", { privacy });
      if (!reply.ok)
        toast(reply.error ?? t("hub.party.privacyFailed"), "error");
      return;
    }
    const act = pressed.dataset.partySheet;
    if (act === "invite") void showPartyInvite();
    else if (act === "unlist") {
      pressed.disabled = true;
      const reply = await request("party-unlist");
      if (!reply.ok) {
        toast(reply.error ?? t("hub.toast.tryAgain"), "error");
        pressed.disabled = false;
      }
    } else if (act === "ready-check") {
      pressed.disabled = true;
      const reply = await request("party-ready-check");
      if (!reply.ok) {
        toast(reply.error ?? t("hub.party.checkFailed"), "error");
        pressed.disabled = false;
      }
    }
  };
}
/** The ready check as this tab last saw it: its prompt and its result. */
let readySeen: { until: number; done: boolean } | undefined;
/**
 * Follow the party's ready check: a member who hasn't answered gets the
 * prompt; the leader hears how it ended.
 */
function syncReadyCheck() {
  const me = accountsUI.account?.id;
  const check = party?.check;
  if (!party || !check || !me) {
    roomInvites.withdrawReady();
    readySeen = undefined;
    return;
  }
  const leader = party.members.find((m) => m.id === party!.leader);
  if (!check.done && !(me in check.answers))
    roomInvites.receiveReady({
      name: leader?.name ?? t("hub.party.yourLeader"),
      expiresAt: check.until + (Date.now() - serverNow()),
    });
  else roomInvites.withdrawReady();
  const ended = check.done && readySeen?.done === false;
  readySeen = { until: check.until, done: check.done };
  if (!ended || party.leader !== me) return;
  const notReady = party.members.filter((m) => check.answers[m.id] !== true);
  toast(
    notReady.length
      ? t("hub.party.notReady", {
          names: notReady.map((m) => m.name).join(", "),
        })
      : t("hub.party.allReady"),
    notReady.length ? "warn" : "ok",
  );
}
/** Invite a friend into your party: online friends, one tap each. */
async function showPartyInvite() {
  if (!accountsUI.ensurePlayer()) return;
  // Anyone in the party may invite (most team games let them).
  const lead =
    party && !partyLeader()
      ? party.members.find((m) => m.id === party!.leader)?.name
      : undefined;
  dialog(
    `<div class="party-invite" data-dialog-size="s"><span class="eyebrow">${t("hub.party.kicker")}</span><h2>${t("hub.party.invite.title")}</h2><p class="muted">${lead ? t("hub.party.invite.member", { name: escape(lead) }) : t("hub.party.invite.leader")}</p><div id="party-invite-list"><p class="muted">${t("hub.party.invite.loading")}</p></div></div>`,
  );
  try {
    const list = await accountsUI.nearbyFriends();
    const members = new Set(party?.members.map((m) => m.id) ?? []);
    // Your party first, then friends online.
    const online = list.friends
      .filter((f) => f.online || members.has(f.id))
      .sort((a, b) => Number(members.has(b.id)) - Number(members.has(a.id)));
    const box = document.getElementById("party-invite-list");
    if (!box) return;
    box.innerHTML = online.length
      ? `<ul class="party-invite-list">${online
          .map((f) => {
            const state = partyInviteButton(f.id);
            return partyInviteRow(f, {
              inParty: members.has(f.id),
              label: state.label,
              off: state.off,
            });
          })
          .join("")}</ul>`
      : `<p class="muted">${t("hub.party.invite.none")}</p><p><button type="button" class="secondary" id="party-open-friends">${iconLabel("friends", t("hub.party.invite.openFriends"))}</button></p>`;
    document
      .getElementById("party-open-friends")
      ?.addEventListener("click", () => void accountsUI.showFriends());
    box.querySelectorAll<HTMLButtonElement>("[data-party-invite]").forEach(
      (button) =>
        (button.onclick = async () => {
          const id = button.dataset.partyInvite!;
          button.disabled = true;
          button.dataset.busy = "1";
          const reply = await request("party-invite", {
            playerId: id,
            character: selected,
          });
          delete button.dataset.busy;
          if (reply.ok) partyCharacterSent = selected;
          if (inviteStands(reply)) noteInviteSent(id, false);
          if (!reply.ok)
            toast(reply.error ?? t("hub.toast.inviteFailed"), "error");
          if (inviteStands(reply) && !invitedFriends().has(id)) {
            // The party's own list arrives a moment later.
            button.innerHTML = iconLabel("check", t("hub.party.invited"));
            button.disabled = true;
          } else syncPartyInviteDialog();
        }),
    );
  } catch {
    const box = document.getElementById("party-invite-list");
    if (box)
      box.innerHTML = `<p class="muted">${t("hub.party.invite.failed")}</p>`;
  }
}
/** Keep the party in step: your fighter, and your room when you lead. */
function syncParty() {
  if (!party || party.members.length < 2) {
    partyLookSeen = undefined;
    return;
  }
  void followPartyRoom();
  if (!myId && partyCharacterSent !== selected) {
    partyCharacterSent = selected;
    socket.emit("party-character", { character: selected });
  }
  // You saved a new look (Wardrobe, Shop): the server reads it again from
  // your account, so your friends see it on their Lobby. The server loads it
  // anyway when you join, so the first look is only remembered.
  const look = JSON.stringify([
    accountsUI.economy?.looks ?? null,
    accountsUI.raidLook ?? null,
    // The den the server has, not one just tapped and still on its way
    // (accounts.ts chooseDen): the server reads it from your account.
    accountsUI.denSaved ?? null,
  ]);
  if (partyLookSeen !== undefined && partyLookSeen !== look)
    socket.emit("party-look");
  partyLookSeen = look;
  if (
    myId &&
    partyLeader() &&
    state?.phase === "lobby" &&
    !state.practice &&
    state.code &&
    state.code !== partyRoomSent
  ) {
    partyRoomSent = state.code;
    void request("party-room");
  }
}
async function watchRoom(raw: string) {
  if (!accountsUI.ensurePlayer()) return false;
  const code = raw.trim().toUpperCase();
  const reply = await request("watch", { code });
  if (!reply.ok) {
    toast(reply.error ?? t("hub.watch.failed"), "error");
    return false;
  }
  setWatching(code);
  setScreen("");
  toast(t("hub.watch.started", { code }));
  return true;
}
async function stopWatching(notice?: string) {
  if (watching) await request("unwatch");
  setWatching("");
  setState(undefined);
  setScreen("");
  document.body.classList.remove("spectating");
  renderMenu();
  $<HTMLDialogElement>("dialog").close();
  setMenuOpen(false);
  if (notice) toast(notice);
}
/** The side panel while watching a room's lobby. */
/** Turbo (an arcade week's rule): skills recharge faster (cooldown displays). */
function cooldownScale() {
  return state?.mutators?.includes("turbo") ? MUTATOR_RULES.turboCooldown : 1;
}
/** An arcade week's rules on the briefing card, if any. */
function partyRulesNote() {
  const on = state?.mutators ?? [];
  return on.length
    ? `<p class="party-note"><b>${t("match.eventRules")}</b> ${on.map((m) => escape(MUTATORS[m].name)).join(" · ")}</p>`
    : "";
}
type BotLevel = AiLevel;
const BOT_LEVELS: [BotLevel, string, string][] = AI_LEVELS.map((l) => [
  l.id,
  aiLevelMark(l.id),
  l.hint,
]);
let botLevel: BotLevel = (() => {
  try {
    const saved = localStorage.getItem("arena-bot-level");
    return BOT_LEVELS.some(([id]) => id === saved)
      ? (saved as BotLevel)
      : "normal";
  } catch {
    return "normal";
  }
})();
async function startAdventure(mode: string) {
  if (!accountsUI.ensurePlayer()) return;
  if (myId) return toast(t("hub.toast.leaveRoomFirst"), "warn");
  if (!connected) return toast(t("hub.toast.waitServer"), "warn");
  if (watching) await stopWatching();
  audio.unlock();
  $<HTMLDialogElement>("dialog").close();
  setSettingsOpen(false);
  setMenuOpen(false);
  const name = accountsUI.account?.displayName ?? "Player";
  if (mode === "arcade-bot") {
    identity(
      await request("bot-match", {
        name,
        character: selected,
        difficulty: botLevel,
        arcade: arcadeWeek(pacificDate()).id,
      }),
    );
    return;
  }
  if (!["arcade-duel", "arcade-teams"].includes(mode)) return;
  roomMode = mode === "arcade-teams" ? "teams" : "duel";
  const reply = await request("create", {
    name,
    mode: roomMode,
    arcade: arcadeWeek(pacificDate()).id,
  });
  identity(reply);
  if (!reply.ok) return;
  await request("browse", selected);
}
/**
 * The title screen (title-screen.ts) is due: once per launch, for a
 * signed-in player with nowhere else to go. A room to rejoin, an invite
 * link or a friend's notification goes straight there instead.
 */
function titleWanted() {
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
/** Start on the title screen: in, under the loading curtain. */
function leaveTitle() {
  audio.unlock();
  passTitle();
  setScreen("");
  startStartupCurtain(startupStage, undefined, true);
  renderMenu();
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
/** The front door's quick buttons (title-screen.ts). */
function quickAction(action: QuickAction) {
  if (action === "settings") return showSettings();
  if (action === "language") return showLanguages("menu");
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
function renderGate() {
  syncHub();
  const status: GateStatus = replacedAccount
    ? "session-replaced"
    : !accountsUI?.checked
      ? "loading"
      : accountsUI.account
        ? titleWanted()
          ? "title"
          : "connecting"
        : accountsUI.session
          ? "error"
          : !accountsUI.client
            ? "unavailable"
            : "signed-out";
  const invite = pendingInvite();
  const title =
    status === "title" && accountsUI.account
      ? titleScreen(
          {
            name: accountsUI.account.displayName,
            level: accountsUI.level,
            method: accountsUI.signInMethod,
            picture: accountsUI.identityPicture(),
            ready: connected,
          },
          BUILD_ID,
        )
      : undefined;
  const key = `gate:${status}:${invite ?? ""}:${title ?? ""}`;
  if (screen === key) return;
  setScreen(key);
  audio.setTheme("lobby");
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
  document
    .querySelectorAll<HTMLElement>("[data-gate-quick]")
    .forEach((button) => {
      button.onclick = () =>
        quickAction(button.dataset.gateQuick as QuickAction);
    });
  const start = document.getElementById("title-start");
  if (start) start.onclick = leaveTitle;
  // "Tap to start" glints while the title waits for the tap (glint.ts);
  // a title drawn again is a new element, and the old one is forgotten.
  const prompt = start?.querySelector<HTMLElement>(".title-prompt");
  if (prompt && !(start as HTMLButtonElement).disabled)
    watchGlint(prompt, () => !prompt.closest("[hidden]"));
  const change = document.getElementById("title-switch");
  if (change) change.onclick = () => void accountsUI.logOut();
  const login = document.getElementById("gate-login"),
    retry = document.getElementById("gate-retry");
  if (login) login.onclick = () => accountsUI.showAuth("login");
  if (retry)
    retry.onclick = () => {
      if (replacedAccount) {
        setReplacedAccount(null);
        sessionStorage.removeItem("arena-session-replaced");
        socket.connect();
        setScreen("");
        renderMenu();
      } else void accountsUI.refresh();
    };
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
    accountsUI.showAuth(invite || returning ? "login" : "signup");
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

const WORLD_NAMES: Record<World, string> = {
  plaza: t("hub.world.plaza"),
};
// Light or full menus from the first screen on (ui/ui-effects.ts).
syncUiEffects();
const worlds = worldLoader();
let phaserWarm: ReturnType<typeof setTimeout> | undefined;
let phaserWarmNow = false;
/**
 * Load Phaser and the battle kit `ms` from now, while the page is idle
 * (phaser-runtime.ts). At once (0) overtakes a wait the hub began: a room
 * has a battle coming, and a raid room paints its boss ahead with the kit.
 */
function warmPhaser(ms: number) {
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
      void import("./shop-preview").catch(() => undefined);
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
let plaza: PlazaScreen | undefined;
let plazaLook = "";
let plazaLow = false;
let plazaRetry: ReturnType<typeof setTimeout> | undefined;
let wantedPlazaClosed = false;
/**
 * The hub (Lobby, Plaza): open whenever a signed-in, connected player
 * is not in a room (and not about to resume or join one); closed otherwise.
 */
function hubOpen() {
  return (
    !!accountsUI?.account &&
    connected &&
    !myId &&
    !watching &&
    !state &&
    !sessionStorage.getItem("arena-token") &&
    !pendingInvite() &&
    // The title screen first, once per launch (title-screen.ts).
    !titleWanted()
  );
}
function syncHub() {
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
  const saveData = (navigator as { connection?: { saveData?: boolean } })
    .connection?.saveData;
  if (hub && !saveData) worlds.warm();
  else worlds.stopWarming();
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
    friend: !!accountsUI?.account && !accountsUI.account.guest,
  });
  // A tapped notification waits for the sign-in, then opens that friend.
  if (friendToOpen && accountsUI?.account && !accountsUI.account.guest) {
    const { id, name } = friendToOpen;
    friendToOpen = null;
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
      wantedPlazaClosed = true;
      plaza.close();
      wantedPlazaClosed = false;
    }
    return;
  }
  const skin = accountsUI.economy?.looks[selected] ?? null;
  const look = plazaOutfitKey(selected, skin, accountsUI.raidLook);
  if (plaza) {
    plaza.show();
    coverUntilWhole(plaza);
    if (look !== plazaLook)
      plaza.look(
        selected,
        skin,
        accountsUI.raidLook?.skin ?? null,
        accountsUI.raidLook?.aura ?? null,
        accountsUI.raidLook?.entrance ?? null,
        accountsUI.raidLook?.victory ?? null,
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
    character: selected,
    skin,
    colour: accountsUI.raidLook?.skin ?? null,
    aura: accountsUI.raidLook?.aura ?? null,
    entrance: accountsUI.raidLook?.entrance ?? null,
    victory: accountsUI.raidLook?.victory ?? null,
    reduced: reducedMotion,
    low: plazaLow,
    art: (character, worn, flat, colour, view) => {
      const id = (
        Object.hasOwn(CHARACTERS, character) ? character : "voltkit"
      ) as CharacterId;
      const svg = fighterArt(id, undefined, worn, flat, view);
      // The Skin slot's palette shows unless a champion skin is worn, the
      // same rule as battle and portraits (portraits.ts).
      return (
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(
          colour && !wornArt(id, worn) ? colourPreview(svg, colour) : svg,
        )
      );
    },
    skinName: (id) =>
      CHAMPION_SKIN_BY_ID[id] ? skinName(CHAMPION_SKIN_BY_ID[id]) : null,
    fighterName: (id) => CHARACTERS[id as CharacterId]?.name ?? "Fighter",
    playerName: () => accountsUI.account?.displayName ?? t("hub.seat.you"),
    loadProgress: async () =>
      (await accountsUI.api("/api/plaza")) as PlazaProgress,
    isBlocked: (accountId) => accountsUI.isBlocked(accountId),
    // Emotes go through chat's Nearby channel (docs/chat-plan.md).
    quickChat: (quick: ChatQuick) =>
      void request("chat-send", { channel: "place", quick }).then((r) => {
        if (!r.ok && r.error) toast(r.error, "error");
      }),
    myAccountId: () => accountsUI.account?.id,
    onPlayer: async (action, playerId, name, avatar) => {
      if (action === "report-photo") {
        const photo = photoIdOf(avatar);
        if (photo) await reportPhoto(photo, name);
        return true;
      }
      if (action === "friend") {
        await accountsUI.friendRequest({ playerId });
        return;
      }
      if (action === "report") {
        accountsUI.showReport(
          { ...reportContext(), player: playerId, playerName: name },
          "player",
        );
        return true;
      }
      if (action === "block") {
        try {
          const done = await accountsUI.block(playerId, name);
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
      if (reply.ok) partyCharacterSent = selected;
      if (inviteStands(reply)) noteInviteSent(playerId, false);
      toast(
        reply.ok
          ? t("hub.party.inviteSent")
          : (reply.error ?? t("hub.toast.inviteFailed")),
        reply.ok ? "ok" : "error",
      );
    },
    toast,
    onCoins: () => void accountsUI.loadEconomy(),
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
async function showRaidBestiary() {
  await accountsUI.showRaids(state?.raid?.boss);
}
/** The hub's scenes (Lobby, Plaza), switched from the top bar. */
let hubScene: HubScene = savedHubScene();
let lobby: LobbyHandle | undefined;
/** Friend requests waiting, for the rail's Friends badge. */
let lobbyFriends = { requests: 0 };
let lobbyFriendsTimer: ReturnType<typeof setInterval> | undefined;
function syncHubScenes(hub: boolean) {
  const nav = $("hub-scenes");
  nav.hidden = !hub;
  document.body.classList.toggle("hub-active", hub);
  if (!hub) return;
  appOutdated.sync();
  iphoneBeta.sync();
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
  // Centred, or between the player card and the pills on narrow phones.
  placeSceneSwitch ??= watchSceneSwitch(nav);
  placeSceneSwitch();
}
let placeSceneSwitch: (() => void) | undefined;
let sceneSwitchShown = "";
function setHubScene(scene: HubScene) {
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
async function refreshLobbyFriends() {
  try {
    const list = await accountsUI.nearbyFriends();
    lobbyFriends = { requests: list.incoming.length };
  } catch {
    /* Friends are optional on the Lobby. */
  }
  syncLobby(!!lobby);
}
function lobbyView() {
  const me = accountsUI.account?.id;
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
    name: accountsUI.account?.displayName ?? t("hub.seat.you"),
    character: selected,
    leader: false,
    skin: accountsUI.economy?.looks?.[selected] ?? null,
    look: accountsUI.raidLook ?? {},
    you: true,
    pet: accountsUI.companion,
    ...(party?.check && me ? { ready: readyOf(party, me) } : {}),
  };
  return {
    character: selected,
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
    partySize: party?.members.length ?? 0,
    partyListed: !!party?.listing,
    // Who is in the party, as themselves (their avatars), on its bar.
    partyFaces: (party?.members ?? []).map((m) => ({
      name: m.name,
      avatar: m.id === me ? accountsUI.avatar : (m.avatar ?? null),
      leader: m.id === party!.leader,
    })),
    look: accountsUI.raidLook ?? {},
    economy: accountsUI.economy ?? undefined,
    giftWaiting: giftState()?.claimed === false,
    friendRequests: lobbyFriends.requests,
    guide: guide.view(),
    level: levelNow(),
    introRounds: introRounds(matchesFinished),
    rank: rankChip(myRating, featureLocked("ranks", levelNow())),
    // The den behind the party (lobby-dens.ts): the leader's when you're
    // in someone else's party, else yours.
    den: lead
      ? (lead.den ?? DEFAULT_DEN)
      : (accountsUI.dens?.den ?? DEFAULT_DEN),
    // The pet of whoever stands in the middle (lobby-pet.ts): yours, or
    // your party's leader's (yours then stands by your seat).
    pet: lead ? (lead.pet ?? null) : accountsUI.companion,
  };
}
/**
 * The den icon beside the Lobby's tab (only on the Lobby): the picker over
 * the Lobby, or, open, a second tap closes it, as the rail's icons close
 * their screens. In someone else's party the den is theirs, and the icon
 * says so.
 */
function openDen() {
  if (denPickerOpen()) {
    closeDenPicker();
    return;
  }
  if (
    party &&
    party.members.length > 1 &&
    party.leader !== accountsUI.account?.id
  ) {
    toast(t("hub.den.guest"));
    return;
  }
  if (hubScene === "lobby") openDenPicker(denHooks);
}
/** The den sheet's view of your account (lobby-den-picker.ts). */
const denHooks: DenPickerHooks = {
  state: () => ({
    dens: accountsUI.dens ?? { den: DEFAULT_DEN, owned: [] },
    level: levelNow(),
    balance: accountsUI.economy?.balance,
    unlimited: !!accountsUI.economy?.unlimitedCoins,
  }),
  choose: (id) => accountsUI.chooseDen(id),
  buy: (id) => accountsUI.buyDen(id),
  toast: (message, kind) => toast(message, kind),
};
/** Your level, or undefined while the account loads. */
function levelNow() {
  const journey = accountsUI?.economy?.journey;
  return journey ? playerLevel(journey.xp).level : undefined;
}
/**
 * A feature that opens by level (feature-unlocks.ts) and is still locked at
 * yours: says when it opens, and returns true (the caller stops).
 */
function tellLocked(feature: Feature | undefined) {
  if (!feature || !featureLocked(feature, levelNow())) return false;
  toast(lockedMessage(feature));
  return true;
}
/** Where a feature lives, for the "Unlocked" sheet's Open. */
function openFeature(feature: Feature) {
  if (feature === "plaza") return setHubScene("plaza");
  if (hubScene !== "lobby") setHubScene("lobby");
  lobbyAction(feature);
}
/**
 * A hub screen in front of the Lobby: open, or still leaving. Not one kept
 * hidden for its next open (ui/hub-panel.ts park: the Shop, the Fighters),
 * which held back the unlock sheet, today's gift and the tour for as long
 * as it was kept, up to a minute after it closed.
 */
function screenInFront() {
  return document.querySelector(`.ui-panel-host:not([${PARKED}]) .ui-panel`);
}
/** The "Unlocked" dialog is up (one at a time). */
let unlockShowing = false;
/**
 * A level that opened something since this browser last looked: the
 * "Unlocked" dialog, once, on the Lobby, when nothing else is in front (the
 * tour, a dialog, another screen, a reward being revealed). Otherwise it
 * waits for the next time the Lobby is free.
 */
function maybeShowUnlocks() {
  const account = accountsUI?.account?.id,
    level = levelNow();
  if (!account || level === undefined || !lobby || myId || unlockShowing)
    return;
  const seen = loadSeenLevel(account);
  const due = unlocksDue(seen, level);
  if (!due.show.length) {
    if (seen !== due.seen) saveSeenLevel(account, due.seen);
    return;
  }
  if (
    tour?.open ||
    tourTimer !== undefined ||
    $<HTMLDialogElement>("dialog").open ||
    screenInFront() ||
    document.querySelector("[data-ui-confirm]") ||
    document.getElementById("reward-reveal") ||
    accountsUI?.guestWarningPending
  )
    return;
  saveSeenLevel(account, due.seen);
  unlockShowing = true;
  const first = due.show[0].id;
  void askConfirm(unlockDialog(level, due.show)).then((open) => {
    unlockShowing = false;
    // Still on the hub (a room invite may have been taken meanwhile).
    if (open && !myId && hubOpen()) openFeature(first);
    else maybeShowGift();
  });
}
/**
 * The daily gift (daily-gift.ts): where this account is in its calendar,
 * read when the Lobby opens (again on a new Pacific day).
 */
let gift: { account: string; state: DailyGiftState } | undefined;
let giftLoading = "";
let giftDialog: GiftDialog | undefined;
const giftLaterKey = (account: string) => `arena-gift-later:${account}`;
function loadGift() {
  const account = accountsUI?.account?.id;
  if (!account) return;
  if (gift?.account === account && gift.state.today === pacificDate()) return;
  const key = `${account}:${pacificDate()}`;
  if (giftLoading === key) return;
  giftLoading = key;
  accountsUI
    .api("/api/gift")
    .then((value) => {
      if (accountsUI.account?.id !== account) return;
      gift = { account, state: dailyGiftStateSchema.parse(value) };
      giftChanged();
      maybeShowGift();
      if (state?.phase === "finished") renderBattle();
    })
    .catch(() => {
      // Not set up yet (migration 20261126150000), or offline: no gift
      // dialog; the next Lobby asks again.
      giftLoading = "";
    });
}
/** The gift's state changed: Missions' card and its rail dot follow. */
function giftChanged() {
  accountsUI?.refreshMissions();
  if (lobby) lobby.update(lobbyView());
}
/** This account's calendar, once loaded (Missions' card). */
function giftState() {
  const account = accountsUI?.account?.id;
  return account && gift?.account === account ? gift.state : null;
}
/**
 * Open the calendar: to claim, or to look at it. On its own once a day on
 * the Lobby (maybeShowGift), and from the card on top of Missions, whose
 * Claim takes it as the calendar opens.
 */
function showGift(claimNow = false) {
  const account = accountsUI?.account?.id;
  if (!account || giftDialog?.open) return;
  if (gift?.account !== account) {
    loadGift();
    return toast(t("hub.gift.loading"));
  }
  giftDialog = openGiftDialog({
    state: gift.state,
    claimNow: claimNow && !gift.state.claimed,
    // Equip now on a cosmetic just taken (the shared appearance route).
    // Day 7's cosmetic: the reward card, with Equip now (reward-reveal.ts).
    reveal: (item) =>
      showRewardReveal([item], selected, document.body, (r) =>
        accountsUI.wearLook(r.slot as RaidSlot, r.id),
      ),
    claim: async () => {
      try {
        const claim = dailyGiftClaimSchema.parse(
          await accountsUI.api("/api/gift/claim", {}),
        );
        gift = { account, state: claim };
        giftChanged();
        // Coins, XP and the cosmetic are in the account now.
        void accountsUI.loadEconomy();
        return claim;
      } catch (error) {
        // Taken on another device meanwhile: show the calendar as it is.
        giftLoading = "";
        gift = undefined;
        loadGift();
        return error instanceof Error ? error.message : t("hub.gift.failed");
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
    },
  });
}
/**
 * Today's gift, waiting: its dialog on the Lobby, when nothing else is in
 * front. A brand-new player plays first (docs/onboarding.md): the gift
 * shows once they have finished a match or reached level 2.
 */
function maybeShowGift() {
  const account = accountsUI?.account?.id,
    level = levelNow();
  if (!account || !lobby || myId || giftDialog?.open || unlockShowing) return;
  if (gift?.account !== account || gift.state.claimed) return;
  if (level === undefined || !((matchesFinished ?? 0) >= 1 || level >= 2))
    return;
  try {
    if (sessionStorage.getItem(giftLaterKey(account)) === gift.state.today)
      return;
  } catch {
    /* No storage. */
  }
  if (
    tour?.open ||
    tourTimer !== undefined ||
    $<HTMLDialogElement>("dialog").open ||
    screenInFront() ||
    document.querySelector("[data-ui-confirm]") ||
    document.getElementById("reward-reveal") ||
    accountsUI?.guestWarningPending
  )
    return;
  showGift();
}
/** What the result sheet says about the gift (result-rewards.ts). */
function giftNote() {
  const account = accountsUI?.account?.id;
  if (!account || gift?.account !== account) return undefined;
  const s = gift.state;
  return s.claimed
    ? t("hub.gift.tomorrow", { gift: giftLabel(tomorrowGift(s)) })
    : t("hub.gift.waiting", { gift: giftLabel(giftOn(s.day, s)) });
}
/** The Spire's news (spire-nudge.ts): a New mark on PLAY's Spire tile. */
function lobbySpire() {
  const account = accountsUI?.account?.id;
  if (!account) return null;
  return spireLobbyCard({
    spire: accountsUI.spire,
    clears: accountsUI.raidClears,
    seen: loadSpireSeen(account),
  });
}
/** Getting started (getting-started.ts): a new player's first steps. */
const guide = createGuide({
  account: () => accountsUI.account?.id,
  facts: () => {
    const journey = accountsUI.economy?.journey;
    return {
      level: journey ? playerLevel(journey.xp).level : undefined,
      cragmuffClears: accountsUI.raidClears.grumblecrag ?? 0,
      wearing:
        Object.values(accountsUI.raidLook ?? {}).some(Boolean) ||
        !!accountsUI.account?.title,
    };
  },
  go: (step) => {
    if (step === "bot") void lobbyPlay("bot-easy");
    else if (step === "raid") {
      if (!tellLocked("raids"))
        void accountsUI.showRaids("grumblecrag", "party");
    } else void accountsUI.showWardrobe();
  },
  changed: () => syncLobby(!!lobby),
  toast: (text) => toast(text),
  locks: () => (featureLocked("raids", levelNow()) ? { raid: "raids" } : {}),
});
function syncLobby(want: boolean, park = false) {
  if (!want) {
    // The tour points at the Lobby: it goes with it (shown again next time).
    if (tour?.open) {
      tour.close();
      tour = undefined;
    }
    clearTimeout(tourTimer);
    tourTimer = undefined;
    if (lobby) {
      lobby.close({ park });
      lobby = undefined;
      clearInterval(lobbyFriendsTimer);
    }
    return;
  }
  if (!lobby) {
    lobby = openLobby({
      reduced: reducedMotion,
      onAction: lobbyAction,
      onPlay: (mode) => playModes(mode),
      onStep: stepHomeFighter,
      onKick: (id) => void kickFromParty(id),
      onPromote: (id) => void promoteInParty(id),
      onLocked: (feature) => void tellLocked(feature),
      firstMatchDone: (() => {
        const g = guide.view();
        return !(g.active && !g.done.bot);
      })(),
    });
    void refreshLobbyFriends();
    lobbyFriendsTimer = setInterval(() => void refreshLobbyFriends(), 60000);
  }
  lobby.update(lobbyView());
  maybeStartTour();
  maybeShowUnlocks();
  loadGift();
  maybeShowGift();
}
/** The roster (UI remodel step 3): every fighter, and a fighter's detail. */
let rosterScreen: RosterScreen | undefined;
function openRosterScreen() {
  rosterScreen = openRoster({
    data: () => {
      const bindings = controlPrefs().bindings;
      return {
        playing: selected,
        matches: masteryMatches,
        owned: accountsUI.economy?.owned ?? [],
        looks: accountsUI.economy?.looks ?? {},
        look: accountsUI.raidLook ?? {},
        keys: {
          skills: skillLabels(bindings),
          basic: actionLabel(bindings, "basic"),
          dash: actionLabel(bindings, "dash"),
          jump: actionLabel(bindings, "jump"),
        },
      };
    },
    choose: (id) => {
      if (id === selected) return;
      setSelected(id);
      rememberHomeFighter(id);
      renderMenu();
      syncHub();
    },
    skins: (id) => void accountsUI.showShop("skins", id),
    // Test skills: this fighter becomes yours, then Solo test starts with it.
    practice: (id) => {
      if (id !== selected) {
        setSelected(id);
        rememberHomeFighter(id);
        renderMenu();
        syncHub();
      }
      void lobbyPlay("practice");
    },
    onClose: () => (rosterScreen = undefined),
  });
}
/** Menu, cards and party slots on the Lobby. */
function lobbyAction(action: LobbyAction) {
  audio.unlock();
  if (tellLocked(ACTION_FEATURE[action])) return;
  // A screen opened from the rail replaces the one that is open (the Shop
  // and the Wardrobe are one screen and switch in place).
  if (action !== "shop" && action !== "wardrobe") openHubPanelNow()?.close();
  if (action === "fighters") openRosterScreen();
  else if (action === "more-play") homeNavigation.open("play");
  else if (action === "guide") guide.open();
  else if (action === "wardrobe") void accountsUI.showWardrobe();
  else if (action === "shop") void accountsUI.showShop();
  else if (action === "raids") void showRaidBestiary();
  else if (action === "spire")
    void accountsUI.showRaids(undefined, undefined, "climb");
  else if (action === "journey") void accountsUI.showJourney();
  else if (action === "missions") void accountsUI.showMissions();
  else if (action === "ranks") openRanks();
  else if (action === "invite") void showPartyInvite();
  else if (action === "leave-party") void request("party-leave");
  else if (action === "party") showPartySheet();
  else if (action === "party-room") void followPartyRoom(undefined, true);
  else void accountsUI.showFriends();
}
/** Quick Match's search sheet, while searching (quick-match.ts). */
let quickSearch: QuickSearchHandle | undefined;
/**
 * Quick Match (docs/pvp-plan.md, item 1): queue; meet a searching player
 * now or later ("quick-found"), or take a labelled bot after the wait.
 */
async function quickMatch() {
  if (quickSearch?.open) return;
  const name =
    document.querySelector<HTMLInputElement>("#name")?.value.trim() ||
    accountsUI.account?.displayName ||
    "Trainer";
  const character = selected;
  let paired = false;
  const enter = async (reply: Reply) => {
    paired ||= reply.ok;
    quickSearch?.close();
    quickSearch = undefined;
    if (!reply.ok) return;
    identity(reply);
    await request("browse", selected);
  };
  const reply = await request("quick-join", { name, character });
  if (!reply.ok) return;
  if (!reply.queued) return void enter(reply);
  socket.off("quick-found");
  socket.once("quick-found", (found: Reply) => void enter(found));
  quickSearch = openQuickSearch({
    online: reply.online ?? 0,
    onCancel: () => {
      socket.off("quick-found");
      quickSearch = undefined;
      void request("quick-leave", {}, true);
    },
    onBot: async () => {
      quickSearch = undefined;
      const room = await request(
        "bot-match",
        // The server plays Quick Match's stand-in at Hard (FILL_BOT_LEVEL).
        { name, character, difficulty: "hard", quick: true },
        true,
      );
      // Paired with a player at the same moment: that room wins.
      if (room.ok) {
        socket.off("quick-found");
        identity(room);
      } else if (!paired) toast(room.error ?? t("hub.toast.tryAgain"), "error");
    },
  });
}
/**
 * 2v2 or Free-for-all on your own (docs/pvp-plan.md, "Bots fill in"):
 * search for players; after QUICK_FILL_MS, or at Start, bots take the
 * empty seats. The room arrives as "quick-found" either way.
 */
async function fillMatch(mode: FillMode) {
  if (quickSearch?.open) return;
  const name =
    document.querySelector<HTMLInputElement>("#name")?.value.trim() ||
    accountsUI.account?.displayName ||
    "Trainer";
  // Listening before asking: when this search completes a group of four,
  // the room follows the reply at once.
  let arrived = false;
  socket.off("quick-found");
  socket.once("quick-found", (found: Reply) => {
    arrived = true;
    quickSearch?.close();
    quickSearch = undefined;
    if (!found.ok) return;
    identity(found);
    // A room with other players: your pick, shown to you only.
    if (!found.started) void request("browse", selected);
  });
  const reply = await request("quick-join", {
    name,
    character: selected,
    mode,
  });
  if (!reply.ok) return void socket.off("quick-found");
  if (arrived) return;
  quickSearch = openFillSearch({
    mode,
    online: reply.online ?? 0,
    onCancel: () => {
      socket.off("quick-found");
      quickSearch = undefined;
      void request("quick-leave", {}, true);
    },
    onFill: async () => {
      // Fill bots are Hard; the server decides (FILL_BOT_LEVEL).
      const filled = await request("quick-fill", {}, true);
      // A full group formed at the same moment: its room is on the way.
      if (!filled.ok && quickSearch?.open) {
        socket.off("quick-found");
        quickSearch.close();
        quickSearch = undefined;
        void request("quick-leave", {}, true);
        toast(filled.error ?? t("hub.toast.tryAgain"), "error");
      }
    },
  });
}
/**
 * PLAY (owner, 5 Dec 2026): the mode screen over the Lobby, every way to
 * play at once (play-modes.ts), under a Solo | Party switch (6 Dec 2026,
 * docs/play-modes.md). A new player's first PLAY still goes straight to the
 * coached Easy bot, and a party member who isn't the leader follows the
 * party's room, as before. Raids and the Spire open from here only.
 */
function playModes(fallback: LobbyMode, tab?: PlayTab) {
  const g = guide.view();
  if (g.active && !g.done.bot) return void lobbyPlay(fallback);
  const size = party?.members.length ?? 0;
  if (size > 1 && !partyLeader()) return void lobbyPlay(fallback);
  const level = levelNow();
  const lockedAt = (f: Feature) =>
    featureLocked(f, level)
      ? t("hub.modes.blocked.level", { n: unlockOf(f).level })
      : undefined;
  openPlayModes({
    fighter: selected,
    partySize: size,
    tab,
    last: chosenLobbyMode() ?? undefined,
    spireNew: !featureLocked("raids", level) && !!lobbySpire()?.fresh,
    blocked: (choice, tab) => {
      if (choice === "raid" || choice === "spire") return lockedAt("raids");
      // Solo lists only what you play alone; the party's cards say the
      // size they need, in their line.
      if (tab === "solo" || size < 2 || choice === "room") return undefined;
      if (choice === "duel" && size !== 2)
        return t("hub.modes.blocked.party", { n: 2 });
      return undefined;
    },
    onPick: (choice, tab, seats) => {
      if (choice === "room") return showRooms();
      if (choice === "spire")
        return void accountsUI.showRaids(undefined, undefined, "climb", tab);
      saveLobbyMode(choice);
      if (choice === "raid") {
        if (tellLocked("raids")) return;
        return void accountsUI.showRaids(undefined, undefined, undefined, tab);
      }
      void lobbyPlay(choice, seats);
    },
    onInvite: () => void showPartyInvite(),
    onFindPlayers: () => showRooms("party"),
    onLeaveParty: () => void leavePartyToPlaySolo(),
  });
}
/**
 * PLAY's Solo tab in a party: leave it (red, asked first: your friends
 * stay together without you), then the Solo list.
 */
async function leavePartyToPlaySolo() {
  const sure = await askConfirm({
    kicker: t("hub.party.kicker"),
    title: t("hub.modes.leaveAsk.title"),
    lines: [],
    extra: `<p class="ui-note">${escape(t("hub.modes.leaveAsk.line"))}</p>`,
    confirm: t("hub.party.leave"),
    confirmIcon: "leave",
    danger: true,
  });
  if (!sure) return;
  const reply = await request("party-leave");
  if (!reply.ok) return;
  playModesOpen()?.close();
  playModes("quick", "solo");
}
/** The next room PLAY creates is a Roulette room (a party's Roulette). */
let createRandom = false;
/** The next room PLAY creates is a party's 2v2 bots complete (fewer than four). */
let createFill = false;
/** The next Roulette room PLAY creates is "Just us": no bots, ever. */
let createJustUs = false;
/**
 * PLAY: the remembered mode, through the same controls as the Play panel.
 * `seats`: Roulette in a party of two or three, as its leader chose on
 * PLAY's mode screen (Just us when it wasn't asked).
 */
async function lobbyPlay(chosen: LobbyMode, seats: RouletteSeats = "us") {
  audio.unlock();
  if (!accountsUI.ensurePlayer()) return;
  if (!connected) return toast(t("hub.toast.waitServer"), "warn");
  const size = party?.members.length ?? 0;
  const mode = partyLobbyMode(chosen, size);
  if (size > 1) {
    if (!partyLeader() && party?.room)
      return void followPartyRoom(undefined, true);
    if (!partyLeader()) return toast(t("hub.play.leaderStarts"));
    if (mode.startsWith("bot-") || mode === "practice" || mode === "quick")
      return toast(t("hub.play.partyRoom"));
    if ((mode === "duel" && size > 2) || (mode === "teams" && size > 4))
      return toast(t("hub.play.partyBig", { n: size }));
  }
  if (mode === "raid") {
    if (tellLocked("raids")) return;
    return void accountsUI.showRaids();
  }
  if (mode === "quick") return void quickMatch();
  // Roulette: a Free-for-all search where nobody picks (fighter roulette);
  // a party gets its own room with the same rule. Two or three friends
  // choose (owner, 9 Dec 2026): Just us (two play a 1v1, three a
  // Free-for-all of three, no bots) or bots in the seats left once
  // everyone is ready, a Free-for-all of four.
  if (mode === "roulette" && size < 2) return void fillMatch("roulette");
  if (mode === "roulette") {
    const justUs = seats === "us" && size < 4;
    document
      .querySelector<HTMLButtonElement>(
        `#menu [data-mode="${justUs && size === 2 ? "duel" : "ffa"}"]`,
      )
      ?.click();
    createRandom = true;
    createJustUs = justUs;
    return document.getElementById("play-create")?.click();
  }
  // Alone, 2v2 and Free-for-all are searches bots fill; a party makes a room.
  if ((mode === "teams" || mode === "ffa") && size < 2)
    return void fillMatch(mode);
  if (mode === "practice") return document.getElementById("practice")?.click();
  if (mode.startsWith("bot-")) {
    document
      .querySelector<HTMLButtonElement>(`#menu [data-bot="${mode.slice(4)}"]`)
      ?.click();
    return document.getElementById("bot-match")?.click();
  }
  document
    .querySelector<HTMLButtonElement>(`#menu [data-mode="${mode}"]`)
    ?.click();
  // A party of two or three in 2v2: its side together, bots on the other
  // once everyone is ready (6 Dec 2026). Free-for-all (9 Dec 2026): two
  // friends always with bots (just two is a duel), three with a bot if
  // they chose it on PLAY's mode screen.
  createFill =
    (mode === "teams" && size > 1 && size < 4) ||
    (mode === "ffa" && (size === 2 || (size === 3 && seats === "bots")));
  document.getElementById("play-create")?.click();
}
/** The Lobby's ‹ › arrows: the previous or next fighter on the roster. */
function stepHomeFighter(direction: -1 | 1) {
  audio.unlock();
  const ids = Object.keys(CHARACTERS) as CharacterId[];
  const next =
    ids[(ids.indexOf(selected) + direction + ids.length) % ids.length];
  setSelected(next);
  rememberHomeFighter(next);
  renderMenu();
  syncHub();
}
/** Start a raid from the Raid Hub. */
async function startRaid(
  boss: RaidBossId,
  options: { solo?: boolean; returnTab?: RaidTab },
) {
  if (!accountsUI.ensurePlayer()) return;
  if (myId) return toast(t("hub.toast.leaveRoomFirst"), "warn");
  if (!connected) return toast(t("hub.toast.waitServer"), "warn");
  if (watching) await stopWatching();
  audio.unlock();
  $<HTMLDialogElement>("dialog").close();
  setSettingsOpen(false);
  setMenuOpen(false);
  roomMode = "raid";
  const reply = await request("create", {
    name:
      accountsUI.account?.displayName ??
      localStorage.getItem("arena-name") ??
      "Player",
    mode: "raid",
    boss,
  });
  identity(reply);
  if (!reply.ok) return;
  raidRoomReturn = {
    code: reply.code!,
    boss,
    tab: options.returnTab ?? "party",
  };
  await request("select", selected);
  if (options.solo) {
    // Solo was confirmed with the boss's tips (raid-hall.ts): its briefing
    // goes by on its own once the arena is loaded.
    soloBriefing = reply.code!;
    await request("ready");
  }
}
/**
 * A solo start, confirmed with its tips on the Raids page, by room code:
 * that room's first briefing needs no "I'm ready" (owner, 6 Dec 2026:
 * straight into the fight). Party starts keep theirs, so nobody is
 * dragged in unready.
 */
let soloBriefing = "";
/**
 * Rasterize ahead the fighters the next battle will load (fighter-prepaint.ts):
 * everyone in the room, or your own pick in the menus. A battle that is on
 * stops it and takes what was painted.
 */
function syncFighterArt() {
  if (state && state.phase !== "lobby") return holdFighterPrepaint();
  // Hidden picks are not known yet: they load at the briefing.
  const room = (state?.players ?? [])
    .filter((p) => !p.raidBoss && !p.veiled)
    .map((p) => ({
      character: p.character,
      look: p.championLooks?.[p.character] ?? null,
    }));
  syncFighterPrepaint([
    ...room,
    {
      character: selected,
      look: accountsUI?.economy?.looks?.[selected] ?? null,
    },
  ]);
}
/** Start a Spire climb from the Raid Hub (a raid room; the server checks where it starts). */
async function startSpire(options: {
  solo?: boolean;
  returnTab?: SpireTab;
  /** The zone to climb (the server checks every climber has earned it). */
  zone?: number;
}) {
  const zone = SPIRE_ZONES[options.zone ?? 1] ? (options.zone ?? 1) : 1;
  if (!accountsUI.ensurePlayer()) return;
  if (myId) return toast(t("hub.toast.leaveRoomFirst"), "warn");
  if (!connected) return toast(t("hub.toast.waitServer"), "warn");
  if (watching) await stopWatching();
  audio.unlock();
  $<HTMLDialogElement>("dialog").close();
  setSettingsOpen(false);
  setMenuOpen(false);
  roomMode = "raid";
  const reply = await request("create", {
    name:
      accountsUI.account?.displayName ??
      localStorage.getItem("arena-name") ??
      "Player",
    mode: "raid",
    spire: spireZoneStart(zone),
  });
  identity(reply);
  if (!reply.ok) return;
  raidRoomReturn = {
    code: reply.code!,
    boss: SPIRE_ZONES[zone].boss,
    tab: "party",
    spire: options.returnTab ?? "climb",
  };
  await request("select", selected);
  if (options.solo) {
    soloBriefing = reply.code!;
    await request("ready");
  }
}
function renderMenu(revealSelection = false) {
  coach.stop();
  // The pick room has gone: its live fighter goes with it.
  if (pickRigHost && !pickRigHost.isConnected) dropPickRig();
  // In a raid room, the boss's atlas is painted ahead (boss-prepaint.ts).
  if (phaser()) kit.syncBossPrepaint(state);
  syncFighterArt();
  document.body.classList.remove("practice-active");
  // One tune for the whole hub: going between the Lobby and the Plaza
  // doesn't restart it (owner, 26 Nov 2026).
  audio.setTheme("lobby");
  pwa.sync();
  const p = state?.players.find((p) => p.id === myId);
  const isRoom = !!p;
  const watchingRoom = !isRoom && !!watching && state?.code === watching;
  // A room's match music downloads while it fills, not in the fight.
  if (state && (isRoom || watchingRoom)) audio.prepare(matchMusic(state));
  // Everyone plays from the shared hub, so the game needs an account.
  // No hub without an account or a connection: the welcome screen instead.
  // Nor before the whole profile is in (skins, saved fighter, avatar): the
  // hub opens complete instead of changing in front of the player.
  if (
    !isRoom &&
    !watchingRoom &&
    (!accountsUI?.account || !accountsUI.checked || !connected || titleWanted())
  )
    return renderGate();
  document.body.classList.remove("gate-active");
  // Your skins and looks first: the Lobby's stage (syncHub) draws your
  // fighter from them. Set after it, an account that answered once the
  // Lobby was up left the fighter undressed until the next visit.
  setWornSkins(accountsUI?.economy?.looks);
  setWornLook(accountsUI?.raidLook);
  syncHub();
  const raidChallenge = state?.raid
    ? `${state.raid.boss}/${state.raid.peril}`
    : "";
  const key = `${isRoom ? `room-${state!.mode ?? "duel"}` : watchingRoom ? `watch-${watching}` : "home"}:${(state?.mutators ?? []).join(",")}|${raidChallenge}|${(state?.watchers ?? []).join(",")}:${state?.players
    .map(
      (p) =>
        // The pet too: the server reads it after the player joins, and the
        // pick room's cards show it (pickPets).
        `${p.id}${p.id === myId ? "" : p.character}${p.ready}${p.connected}${p.team ?? ""}${p.flair ?? ""}${p.pet ? `${p.pet.skin}${p.pet.power}` : ""}${raidLookList(identityOf(p).raidLook)}${JSON.stringify(identityOf(p).raidClears ?? {})}${Object.values(
          looksOf(p) ?? {},
        )
          .map((l) => `${l?.skin}${l?.stage}`)
          .join(",")}`,
    )
    .join(":")}:${
    accountsUI?.economy
      ? `${accountsUI.economy.journey?.xp ?? ""}/${accountsUI.economy.journey?.season.xp ?? ""}/${accountsUI.economy.balance}/${accountsUI.economy.missions.map((m) => m.progress).join(",")}/${Object.values(
          accountsUI.economy.looks,
        )
          .map((l) => `${l?.skin}${l?.stage}`)
          .join(",")}`
      : ""
  }:${selected}`;
  if (screen === key) return;
  const previous = screen;
  setScreen(key);
  // Only the fighter changed (a tap on a card): update in place so the page
  // under the player's finger is never torn down and the scroll stays put.
  if (
    previous &&
    !$("menu").hidden &&
    previous.slice(0, previous.lastIndexOf(":")) ===
      key.slice(0, key.lastIndexOf(":")) &&
    $("menu").querySelector(":scope > .room-screen")
  ) {
    refreshRoom();
    syncMenuCosmetic();
    syncHomePresentation();
    return;
  }
  // Keep the reader's place when the menu re-renders while already visible.
  const keepScroll = !$("menu").hidden ? scrollY : null;
  touch.reset();
  document.body.classList.remove(
    "battle-active",
    "battle-raid",
    "raid-downed",
    "pvp-knocked-out",
  );
  const home = !isRoom && !watchingRoom;
  document.body.classList.toggle("home-active", home);
  document.body.classList.toggle("lobby-active", !home);
  // Home and lobby share a mounted shell; only returning from battle fades in.
  const arriving = $("menu").hidden;
  $("battle").hidden = true;
  syncBattleLoop();
  $("menu").hidden = false;
  $("menu").classList.remove("screen-enter");
  if (arriving) {
    void $("menu").offsetWidth;
    $("menu").classList.add("screen-enter");
  }
  const wornKey = JSON.stringify([
    accountsUI?.economy?.looks ?? {},
    accountsUI?.raidLook ?? {},
  ]);
  const wornChanged = wornKey !== lastWornKey;
  lastWornKey = wornKey;
  // A room (or a room you watch): the seats beside the roster picker.
  if (!home) {
    renderRoom(watchingRoom);
    syncMenuCosmetic();
    syncHomePresentation();
    return;
  }
  // The drawer ("Join or watch" in the Lobby's mode menu) shows only what
  // the mode menu doesn't: a room code to join or watch, and your name. The
  // room types, bot levels and the practice room are the mode menu's; their
  // buttons stay here, hidden, because PLAY starts a match through them
  // (lobbyPlay) and they keep one code path for every way in.
  const panelMarkup = `<label for="name">${t("hub.drawer.name")}</label><input id="name" maxlength="20" placeholder="${t("hub.drawer.namePlaceholder")}" value="${escape(accountsUI?.account?.displayName ?? localStorage.getItem("arena-name") ?? "")}" autocomplete="nickname"><div class="home-play-options"><section><label for="code">${t("hub.drawer.code")}</label><div class="join-row"><input id="code" maxlength="6" placeholder="ABC123" aria-label="${t("hub.drawer.code")}"><button id="join" class="secondary btn-secondary">${iconLabel("enter", t("hub.drawer.join"))}</button></div><button id="watch" class="quiet full">${iconLabel("watch", t("hub.drawer.watch"))}</button></section>${startRoomSection(roomMode)}</div><div class="play-engine" hidden><div class="bot-picker" role="radiogroup" aria-label="${t("hub.drawer.botLevel")}">${BOT_LEVELS.map(([id, label, hint]) => `<button type="button" role="radio" class="bot-level${botLevel === id ? " active" : ""}" data-bot="${id}" aria-checked="${botLevel === id}"><b>${label}</b><small>${hint}</small></button>`).join("")}</div><button class="secondary btn-secondary full" id="bot-match">${iconLabel("bot", t("hub.drawer.bot"))}</button>${accountsUI?.account ? '<button class="quiet full" id="practice">' + iconLabel("target", t("hub.drawer.practice")) + "</button>" : ""}</div>`;
  updateMenuShell(
    $("menu"),
    panelMarkup,
    () => homeShell(panelMarkup),
    keepScroll !== null &&
      !wornChanged &&
      !!$("menu").querySelector(".home-screen"),
  );
  syncMenuCosmetic();
  syncHomePresentation();
  if (keepScroll !== null && Math.abs(scrollY - keepScroll) > 1)
    scrollTo(0, keepScroll);
  if (accountsUI?.account) $<HTMLInputElement>("name").readOnly = true;
  {
    const play = async (event: "create" | "join") => {
      if (!accountsUI.ensurePlayer()) return;
      if (!connected) return toast(t("hub.toast.waitServer"), "warn");
      audio.unlock();
      const name = $<HTMLInputElement>("name").value.trim();
      localStorage.setItem("arena-name", name);
      const button = $(event === "create" ? "play-create" : event);
      (button as HTMLButtonElement).disabled = true;
      const reply = await request(
        event,
        event === "create"
          ? {
              name,
              mode: roomMode,
              // Roulette with friends: random fighters, in a Free-for-all
              // room, or a duel for two playing "Just us" (no bots).
              ...(createRandom &&
              (roomMode === "ffa" || (createJustUs && roomMode === "duel"))
                ? {
                    random: true,
                    ...(createJustUs ? { fill: false } : {}),
                  }
                : {}),
              // A party of two or three in 2v2, or a party's Free-for-all
              // with bots: bots take the seats left.
              ...(createFill && (roomMode === "teams" || roomMode === "ffa")
                ? { fill: true }
                : {}),
            }
          : {
              name,
              code: $<HTMLInputElement>("code").value.trim().toUpperCase(),
            },
      );
      (button as HTMLButtonElement).disabled = false;
      createRandom = false;
      createFill = false;
      createJustUs = false;
      identity(reply);
      if (reply.ok) await request("browse", selected);
    };
    // Boss Raid goes through the Raid Hub, where the boss is chosen.
    $("play-create").onclick = () => {
      homeNavigation.close();
      if (roomMode === "raid") void accountsUI.showRaids();
      else void play("create");
    };
    $("join").onclick = () => void play("join");
    $("watch").onclick = () =>
      void watchRoom($<HTMLInputElement>("code").value);
    // Opened from an invite link: join as soon as we're signed in and online.
    const invite = pendingInvite();
    if (invite) {
      $<HTMLInputElement>("code").value = invite;
      homeNavigation.open("play");
      if (connected && accountsUI?.account) {
        clearInvite();
        void play("join");
      } else if (!inviteHinted && accountsUI && !accountsUI.account) {
        inviteHinted = true;
        toast(t("hub.drawer.inviteLogIn", { code: invite }));
      }
    }
    document.querySelectorAll<HTMLButtonElement>("[data-bot]").forEach(
      (button) =>
        (button.onclick = () => {
          botLevel = button.dataset.bot as BotLevel;
          try {
            localStorage.setItem("arena-bot-level", botLevel);
          } catch {
            /* optional */
          }
          // Update in place: no re-render, so the page keeps its scroll.
          document
            .querySelectorAll<HTMLButtonElement>("[data-bot]")
            .forEach((b) => {
              const on = b === button;
              b.classList.toggle("active", on);
              b.setAttribute("aria-checked", String(on));
            });
        }),
    );
    document.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach(
      (button) =>
        (button.onclick = () => {
          roomMode = button.dataset.mode as RoomMode;
          try {
            localStorage.setItem("arena-room-mode", roomMode);
          } catch {
            /* optional */
          }
          // The same choice can appear in more than one list: match by value.
          document
            .querySelectorAll<HTMLButtonElement>("[data-mode]")
            .forEach((b) => {
              const on = b.dataset.mode === roomMode;
              b.classList.toggle("active", on);
              b.setAttribute("aria-checked", String(on));
            });
        }),
    );
    $("bot-match").onclick = async () => {
      if (!accountsUI.ensurePlayer()) return;
      if (!connected) return toast(t("hub.toast.waitServer"), "warn");
      audio.unlock();
      const button = $<HTMLButtonElement>("bot-match");
      button.disabled = true;
      const name = $<HTMLInputElement>("name").value.trim() || "Trainer";
      identity(
        await request("bot-match", {
          name,
          character: selected,
          difficulty: botLevel,
        }),
      );
      button.disabled = false;
    };
    if ($("practice"))
      $("practice").onclick = async () => {
        if (!accountsUI.ensurePlayer()) return;
        if (!connected) return toast(t("hub.toast.waitServer"), "warn");
        const button = $<HTMLButtonElement>("practice");
        button.disabled = true;
        const name = $<HTMLInputElement>("name").value.trim() || "Trainer";
        // A new Solo test starts with the switches you left on last time.
        const prefs = loadPracticePrefs();
        practiceEx = prefs.ex;
        const reply = await request("practice", { name, character: selected });
        identity(reply);
        if (reply.ok && (prefs.unlimitedCooldowns || prefs.targetAttacks))
          void request("practice-options", {
            unlimitedCooldowns: prefs.unlimitedCooldowns,
            targetAttacks: prefs.targetAttacks,
          });
        button.disabled = false;
      };
  }
}
async function leave(returnToHub = true) {
  if (watching && !myId) {
    await stopWatching();
    return;
  }
  // Stop at the request, including a slow reply or raid-hall load. A failed
  // leave can resume this same identity; a reconnect must earn its own gate.
  const inputBeforeLeave = inputSessionReady;
  const leavingConnection = socket.id;
  const leavingPlayer = myId;
  setInputSessionReady(false);
  stopControls();
  const returnToRaidHub = returnToHub
    ? state?.raid
      ? raidRoomReturn?.code === state.code
        ? raidRoomReturn
        : {
            boss: state.raid.boss,
            tab: "party" as const,
            spire: state.raid.spire ? ("climb" as const) : undefined,
          }
      : undefined
    : undefined;
  const leftCode = state?.code;
  // Back to the Raids screen: its code loads while the server answers, so
  // the Lobby and the screen are drawn together (no Lobby on its own for a
  // moment first, docs/loading-screens.md).
  const raidHall = returnToRaidHub
    ? accountsUI.loadRaids().catch(() => undefined)
    : undefined;
  const reply = await request("leave", {
    token: sessionStorage.getItem("arena-token"),
  });
  await raidHall;
  if (!reply.ok) {
    if (socket.id === leavingConnection && myId === leavingPlayer)
      setInputSessionReady(inputBeforeLeave);
    scene?.syncInputClock();
    toast(t("hub.toast.leaveFailed"), "error");
    return;
  }
  // You stepped out of your party's room: you stay in the party, and the
  // Lobby offers Rejoin instead of pulling you straight back in.
  if (leftCode && party?.room?.code === leftCode && !partyLeader())
    partyRoomLeft = leftCode;
  raidRoomReturn = undefined;
  sessionStorage.removeItem("arena-token");
  lobbySelection.reset();
  setSavingRoomPick("");
  nextLockAttempt();
  setState(undefined);
  setMyId("");
  setLocal(undefined);
  setPending([]);
  setOwedSteps(0);
  setScreen("");
  renderMenu();
  $<HTMLDialogElement>("dialog").close();
  setMenuOpen(false);
  if (returnToRaidHub)
    await accountsUI.showRaids(
      returnToRaidHub.boss,
      returnToRaidHub.tab,
      returnToRaidHub.spire,
      undefined,
      true,
    );
}
/** The spectator bar's arrows: drawn, not the ‹ › glyphs, which some
 * phones' fonts drew tiny and off centre in the big buttons. */
const spectateArrow = (back: boolean) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${back ? "M15 5 8 12l7 7" : "M9 5l7 7-7 7"}"/></svg>`;
/** What the bar last showed: rebuilt only when it changes, so a tap is
 * never lost to a button replaced under the finger. */
let spectateShown = "";
function renderPvpSpectator() {
  const banner = $("spectate");
  const target = state && pvpSpectator.target(state, myId);
  banner.classList.toggle("pvp-spectator", !!target);
  setHudHidden(banner, !target);
  if (!state || !target) {
    spectateShown = "";
    return;
  }
  const candidates = pvpSpectator.candidates(state, myId);
  const alive = state.players.filter((p) => p.hp > 0 && !p.out).length;
  const off = candidates.length < 2 ? " disabled" : "";
  const markup = `<button type="button" data-spectate-step="-1" aria-label="${t("match.spectate.previous")}"${off}>${spectateArrow(true)}</button><span class="spectator-copy"><small>${t("match.spectate.out", { n: alive })}</small><b>${t("match.spectate.watching", { name: escape(target.name) })}</b></span><button type="button" data-spectate-step="1" aria-label="${t("match.spectate.next")}"${off}>${spectateArrow(false)}</button>`;
  if (spectateShown === markup && banner.querySelector(".spectator-copy"))
    return;
  spectateShown = markup;
  banner.innerHTML = markup;
  banner
    .querySelectorAll<HTMLButtonElement>("[data-spectate-step]")
    .forEach((button) => {
      button.onclick = () => {
        if (!state) return;
        pvpSpectator.cycle(state, myId, Number(button.dataset.spectateStep));
        renderPvpSpectator();
      };
    });
}

/** The first match's coach (battle-coach.ts), over the court. */
const coach = createCoach({
  host: () => document.querySelector<HTMLElement>("#battle .arena-frame"),
  keys: () => ({
    touch: touch.enabled,
    move: moveText(),
    basic: keyText("basic"),
    skills: skillsText(),
    dash: keyText("dash"),
    rounds: roundsNeeded(state?.mutators, state?.introRounds),
  }),
});
/**
 * Your coins as a match began, to show what it paid on the result sheet
 * (result-rewards.ts): the balance moves once the server has saved the
 * match, its missions and any level it reached.
 */
let coinsAtStart: { key: string; balance: number } | undefined;
/** Counts results shown: each one's celebration is timed from its own start. */
let resultSerial = 0;
let resultShowing = false;
/**
 * Cosmetics a result reached (a level milestone, a season tier's piece)
 * are handed over on the reward reveal, once per result (result-rewards.ts
 * wonReveal, reward-reveal.ts): the key of the result already shown.
 */
let revealedFor = "";
function revealWon(champion: CharacterId) {
  if (!state?.matchId || state.arcade || !accountsUI.account) return;
  const key = `${state.code}:${resultSerial}`;
  if (revealedFor === key) return;
  const journey = accountsUI.economy?.journey;
  const award = xpAward(journey, `match:${state.matchId}`);
  // The XP isn't saved yet: a later drawing of the sheet tries again.
  if (!journey || !award) return;
  revealedFor = key;
  const items = wonReveal(journey, award);
  // Let the result sheet land first, as after a raid clear.
  if (items.length)
    setTimeout(
      () =>
        void showRewardReveal(items, champion, document.body, (r) =>
          accountsUI.wearLook(r.slot as RaidSlot, r.id),
        ),
      1800,
    );
}
function markMatchStart() {
  if (!state || !myId) return;
  const finished = state.phase === "finished";
  if (finished && !resultShowing) resultSerial++;
  resultShowing = finished;
  // Once per match, while it is being played (a rematch is a new one).
  const balance = accountsUI.economy?.balance,
    key = `${state.code}:${resultSerial}`;
  if (
    !finished &&
    state.phase !== "lobby" &&
    balance !== undefined &&
    coinsAtStart?.key !== key
  )
    coinsAtStart = { key, balance };
}
/** Coins the match just finished in this room has paid (undefined: not known). */
function matchCoins() {
  const balance = accountsUI.economy?.balance;
  if (
    !state ||
    balance === undefined ||
    coinsAtStart?.key !== `${state.code}:${resultSerial - 1}`
  )
    return undefined;
  return Math.max(0, balance - coinsAtStart.balance);
}
/** The room the coach was last decided for (once per room). */
let coachRoom = "";
/**
 * A new player's match against a bot, while Getting started still has it
 * to do: the coach runs until the match ends.
 */
function syncCoach() {
  const live =
    !!state &&
    !!myId &&
    !!state.vsBot &&
    state.phase !== "lobby" &&
    state.phase !== "finished";
  if (!live) {
    if (coach.running) coach.stop();
    return;
  }
  if (coach.running || coachRoom === state!.code) return;
  coachRoom = state!.code;
  const g = guide.view();
  if (g.active && !g.done.bot) coach.start();
}
/**
 * What the hub's own bookkeeping (syncHub) last saw from a battle. It runs
 * with every snapshot, 30 times a second, and nearly always finds nothing
 * new: it closes the Lobby and the Plaza, places the chat button, repaints
 * its badge. So in a battle it runs when something it reads changed, and
 * once a second besides (a setting changed in the battle menu, an account
 * that finished loading).
 */
let battleHubSeen = "";
function syncHubInBattle() {
  const s = state;
  const key = s
    ? `${s.code}:${s.phase}:${!!s.practice}:${!!s.vsBot}:${s.mode ?? ""}:${s.players.length}:${s.watchers?.length ?? 0}:${s.raid ? s.raid.partySize : "-"}:${myId ?? ""}:${watching ?? ""}:${connected}:${!!party}:${!!accountsUI?.account}:${Math.floor(performance.now() / 1000)}`
    : "";
  if (s && key === battleHubSeen) return;
  battleHubSeen = key;
  syncHub();
}
/**
 * The battle HUD's words, read once: the HUD is written with every
 * snapshot, and a language change loads the game again.
 */
const HUD = {
  ready: t("match.hud.ready"),
  exArmed: t("match.hud.exArmed"),
  practice: t("match.hud.practice"),
  overtime: t("match.hud.overtime"),
  ring: t("match.hud.ring"),
  raid: t("match.hud.raid"),
  spire: t("spire.name"),
  practiceKind: t("match.hud.practiceKind"),
  boss: t("match.hud.boss"),
  online: t("match.hud.online"),
  dash: t("match.keys.dash"),
  jump: t("match.keys.jump"),
  blue: t("match.hud.blue"),
  red: t("match.hud.red"),
  rush: t("match.hud.rush"),
  crown: t("match.hud.crown"),
  exTitle: t("match.hud.exTitle", {
    cost: EX.cost,
    damage: Math.round((EX.damage - 1) * 100),
    radius: Math.round((EX.radius - 1) * 100),
  }),
};
/**
 * A skill button's "Name: what it does", written with every snapshot:
 * worded once per ability (kitOf keeps the same objects), not per frame.
 */
const hudTitles = new WeakMap<Ability, string>();
function hudTitle(a: Ability) {
  let title = hudTitles.get(a);
  if (title === undefined) hudTitles.set(a, (title = skillTitle(a)));
  return title;
}
/**
 * The words over a combo payoff, from what the server sends: a combo mark's
 * English name ("Soaked"), "REAPED" (Wraith Hunt), or "EX <skill>" for an
 * EX cast. Worded once per pop (comboText), never per frame.
 */
function comboWords(abilityId: string | undefined, combo: string) {
  if (abilityId === "ex-cast")
    return t("battle.float.ex", {
      name: shownSkillName(combo.replace(/^EX /, "")).toUpperCase(),
    });
  if (combo === "REAPED") return t("battle.float.reaped");
  return t("battle.float.combo", {
    name: shownComboName(combo).toUpperCase(),
  });
}
/** The badge's phase word ("COUNTDOWN"...), by phase. */
const hudPhase = (phase: string) =>
  translated(`match.phase.${phase}`, phase.toUpperCase());
function renderBattle() {
  document.body.classList.remove("home-active", "lobby-active", "gate-active");
  dropPickRig();
  if (!state?.practice) document.body.classList.remove("practice-active");
  syncHubInBattle();
  if (state) {
    audio.setTheme(battleMusic(state, myId));
    audio.countdown(state.phase, state.remaining);
  }
  if (!document.body.classList.contains("battle-active")) {
    document.body.classList.add("battle-active");
    // The battle screen fits the window; drop any scroll left over from the menu.
    scrollTo(0, 0);
    requestAnimationFrame(() => {
      touch.resize();
      fitRenderer();
    });
  }
  // Watching: see the match from the first player's side, with no controls.
  const me =
    state?.players.find((p) => p.id === myId) ??
    (watching && state?.code === watching ? state.players[0] : undefined);
  if (!state || !me) return;
  syncCoach();
  markMatchStart();
  setHudStyle(
    document.body,
    "--element",
    `#${CHARACTERS[me.character].color.toString(16).padStart(6, "0")}`,
  );
  document.body.classList.toggle("battle-raid", !!state.raid);
  if (!state.raid) document.body.classList.remove("raid-downed");
  document.body.classList.toggle("spectating", !myId && !!watching);
  const knockedOut = !state.raid && !state.practice && (me.hp <= 0 || !!me.out);
  document.body.classList.toggle("pvp-knocked-out", knockedOut);
  // (Only when it is there: taking away a class that is not set still
  // writes the attribute, 30 times a second.)
  if (!knockedOut && $("spectate").classList.contains("pvp-spectator"))
    $("spectate").classList.remove("pvp-spectator");
  queueMicrotask(refreshControlLabels);
  const hudOrder = isTeams()
    ? [
        ...state.players.filter((p) => teamOf(p) === teamOf(me)),
        ...state.players.filter((p) => teamOf(p) !== teamOf(me)),
      ]
    : isFfa()
      ? [me, ...state.players.filter((p) => p !== me)]
      : state.raid?.spire
        ? // A climb's Echoes come and go: the names are the climbers'.
          state.players.filter((p) => !p.echo)
        : state.players;
  // One score badge (names, rounds, the clock) for PvP and Practice alike:
  // health is over each fighter, and no one sees an opponent's ultimate
  // (owner, 7 Nov 2026). Raids hide it for their own boss HUD.
  const badge = !state.raid;
  const key = `battle:${me.character}:${!!state.practice}:${badge}:${state.mode ?? "duel"}:${hudOrder.map((p) => p.id + p.character).join(",")}`;
  if (screen !== key) {
    setScreen(key);
    $("menu").hidden = true;
    $("battle").hidden = false;
    ensureBattleRenderer();
    syncBattleLoop();
    fitRenderer();
    $("practice-controls").hidden = !state.practice;
    // Solo test mode keeps its only leave action inside the Practice panel.
    document.body.classList.toggle("practice-active", !!state.practice);
    if (state.practice) {
      $("practice-controls").innerHTML = practicePanelMarkup(me.character);
      $("practice-settings").addEventListener("toggle", () => {
        if (($("practice-settings") as HTMLDetailsElement).open) stopControls();
      });
      $("practice-close").onclick = () => {
        ($("practice-settings") as HTMLDetailsElement).open = false;
      };
      $("practice-character").onchange = () =>
        void request(
          "practice-character",
          $<HTMLSelectElement>("practice-character").value,
        );
      // Every switch is remembered on this device for the next Solo test.
      const remember = () =>
        savePracticePrefs({
          unlimitedCooldowns: $<HTMLInputElement>("practice-unlimited").checked,
          targetAttacks: $<HTMLInputElement>("practice-attacks").checked,
          ex: practiceEx,
        });
      const options = () => {
        remember();
        void request("practice-options", {
          unlimitedCooldowns: $<HTMLInputElement>("practice-unlimited").checked,
          targetAttacks: $<HTMLInputElement>("practice-attacks").checked,
        });
      };
      practiceDamage = practiceMeter();
      $("practice-ex").onchange = () => {
        practiceEx = $<HTMLInputElement>("practice-ex").checked;
        remember();
      };
      $("practice-unlimited").onchange = options;
      $("practice-attacks").onchange = options;
      $("practice-reset").onclick = () => void request("practice-reset");
      $("practice-exit").onclick = () => void leave();
    }
    const split = isTeams() || isFfa() ? 2 : 1;
    $("hud").classList.toggle("hud-teams", isTeams() || isFfa());
    $("hud").classList.toggle("hud-ffa", isFfa());
    const timerWrap =
      '<div class="timer-wrap"><span id="round-label"></span><strong id="timer">03:00</strong><span id="phase-label"></span></div>';
    // Each fighter's name and score (empty where the mode keeps none).
    const fighter = (p: Fighter, i: number) =>
      `<div class="hud-fighter${i >= split ? " right" : ""}${isTeams() ? ` team-${teamOf(p)}${p.id === myId ? " me" : ""}` : isFfa() && p.id === myId ? " me" : ""}" style="--element:#${CHARACTERS[p.character].color.toString(16)}"><b>${escape(p.name)}</b><strong id="score-${i}"></strong></div>`;
    const fighters = hudOrder.map(fighter);
    // The badge holds each side in a group of the same width, so the clock
    // sits in the middle whatever the names' lengths.
    $("hud").innerHTML =
      `<div class="hud-side">${fighters.slice(0, split).join("")}</div>${timerWrap}<div class="hud-side right">${fighters.slice(split).join("")}</div>`;
    battleHudSize.disconnect();
    battleHudSize.observe($("hud"));
    battleHudSize.observe($("phase-label"));
    // The arena's size too: the badge's place in it follows.
    battleHudSize.observe($("game").parentElement!);
    const c = CHARACTERS[me.character];
    $("abilities").innerHTML =
      `<div class="basic-hint" title="${escape(skillTitle(c.basic))} ${t("match.hud.basicTitle", { ms: Math.round(basicInterval(c, false, state?.mode, state?.players.length) * 1000) })}"><kbd data-action="basic">${keyText("basic")}</kbd><span>${abilityIcon(c.basic.name)}<small>${escape(skillName(c.basic).toUpperCase())}</small></span></div>${c.skills.map((a, i) => `<div class="ability" id="ability-${i}" style="--element:#${c.color.toString(16)}"><kbd data-action="${SKILL_ACTIONS[i]}">${keyText(SKILL_ACTIONS[i])}</kbd><span>${abilityIcon(a.name)}<small id="cooldown-${i}">${HUD.ready}</small></span><i class="cooldown-fill" id="fill-${i}"></i><i class="skill-cooldown-ring" aria-hidden="true"></i></div>`).join("")}<div class="movement-ability"><kbd data-action="dash">${keyText("dash")}</kbd><span>${HUD.dash}<small id="dash-cd"></small></span></div><div class="movement-ability"><kbd data-action="jump">${keyText("jump")}</kbd><span>${HUD.jump}<small id="jump-cd"></small></span></div>`;
  }
  document.body.classList.toggle("pvp-badge", badge);
  $("hud").classList.toggle("hud-badge", badge);
  // Rounds won; Practice keeps no score.
  hudOrder.forEach((p, i) =>
    setHudText(
      $(`score-${i}`),
      state!.practice
        ? ""
        : String(
            isTeams()
              ? (state!.teamScores?.[teamOf(p)] ?? 0)
              : (state!.scores[p.id] ?? 0),
          ),
    ),
  );
  // Blinded by Ink Jet: ink splashes over your view while it lasts.
  document.body.classList.toggle(
    "is-blinded",
    me.statuses.some((s) => s.kind === "blind" && s.until > state!.time),
  );
  if (state.practice) {
    const hit = practiceDamage.update(me.stats.dealt, state.time);
    const numbers: Record<PracticeStat, number> = {
      last: hit.lastHit,
      dps: hit.dps,
      dealt: Math.round(me.stats.dealt),
      taken: Math.round(me.stats.received),
      skills: me.stats.skills,
    };
    for (const [id] of PRACTICE_STATS)
      setHudText($(`practice-${id}`), numbers[id].toLocaleString("en-US"));
    $<HTMLInputElement>("practice-unlimited").checked =
      state.practice.unlimitedCooldowns;
    $<HTMLInputElement>("practice-attacks").checked =
      state.practice.targetAttacks;
    $<HTMLInputElement>("practice-ex").checked = practiceEx;
  }
  setHudText(
    $("round-label"),
    state.practice
      ? HUD.practice
      : roundLabel(
          state.mode,
          state.round,
          roundsNeeded(state.mutators, state.introRounds),
        ),
  );
  setHudText(
    $("network"),
    `${state.raid?.spire ? HUD.spire : state.raid ? HUD.raid : arenaName(state.arena)} · ${state.practice ? HUD.practiceKind : state.raid?.spire ? t("match.hud.floor", { n: state.raid.spire.floor }) : state.raid ? HUD.boss : HUD.online}`,
  );
  const seconds = Math.ceil(state.remaining);
  setHudText(
    $("timer"),
    state.practice
      ? "∞"
      : state.overtime
        ? HUD.overtime
        : `${Math.floor(seconds / 60)
            .toString()
            .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`,
  );
  const liveText = t("match.hud.live", {
    arena: arenaName(state.arena).toUpperCase(),
  });
  const phaseText =
    state.phase === "playing"
      ? state.practice
        ? // No ring or rule to tell: the badge stays one line.
          liveText
        : state.banked
          ? rushLabel(me)
          : state.crown
            ? crownLabel(me)
            : ringRadius(state.remaining, state.overtime) !== null
              ? HUD.ring
              : liveText
      : hudPhase(state.phase);
  setHudText($("phase-label"), phaseText);
  // The badge says only what changes the fight (ring, overtime, a rule).
  const quietPhase =
    badge && state.phase === "playing" && phaseText === liveText;
  if ($("phase-label").hidden !== quietPhase)
    $("phase-label").hidden = quietPhase;
  // How urgent the clock is (themes/poster/severity.css): "ring" while the
  // ring closes (a warning: stay inside), "low" in a round's last 10 seconds
  // (danger). Written through hud-dom: only when it changes.
  const clockLive = !state.practice && state.phase === "playing";
  setHudAttribute(
    $("timer"),
    "data-clock",
    !clockLive
      ? ""
      : !state.overtime && seconds <= 10
        ? "low"
        : ringRadius(state.remaining, state.overtime) !== null
          ? "ring"
          : "",
  );
  // Sound/state feedback is shared by both control layouts. Only the hidden
  // desktop button's decoration is omitted on touch screens.
  const fullMeter = (me.ult ?? 0) >= RULES.ultMax;
  if (fullMeter && !ultWasReady && state.phase === "playing" && myId) {
    audio.cue("ult-ready");
    if (!touch.enabled) {
      const button = $(`ability-${ULT_SLOT}`);
      button.classList.add("ult-burst");
      setTimeout(() => button.classList.remove("ult-burst"), 650);
    }
  }
  ultWasReady = fullMeter;
  if (!touch.enabled) {
    kitOf(me.character, me.rites).skills.forEach((a, i) => {
      setHudAttribute($(`ability-${i}`), "title", hudTitle(a));
      setHudAttribute($(`ability-${i}`), "aria-label", hudTitle(a));
      if (i === ULT_SLOT) {
        // The ultimate fills a meter by fighting instead of a cooldown.
        const charge = Math.floor(me.ult ?? 0),
          ready = skillReady(
            me,
            i,
            state!.time,
            !!state!.practice?.unlimitedCooldowns,
          );
        const armed = exArmedUntil > performance.now();
        const exReady = !ready && charge >= EX.cost;
        setHudText(
          $(`cooldown-${i}`),
          ready
            ? HUD.ready
            : armed
              ? HUD.exArmed
              : exReady
                ? `${charge}% · EX`
                : `${charge}%`,
        );
        setHudStyle($(`fill-${i}`), "height", `${ready ? 0 : 100 - charge}%`);
        setHudStyle(
          $(`ability-${i}`),
          "--cooldown",
          sweepPercent(ready ? 0 : 100 - charge),
        );
        $(`ability-${i}`).classList.toggle("cooling", !ready);
        $(`ability-${i}`).classList.toggle("ult-ready", ready);
        $(`ability-${i}`).classList.toggle("ex-ready", exReady && !armed);
        setHudAttribute(
          $(`ability-${i}`),
          "title",
          ready ? hudTitle(a) : `${hudTitle(a)} ${HUD.exTitle}`,
        );
        return;
      }
      $(`ability-${i}`).classList.toggle(
        "ex-armed",
        exArmedUntil > performance.now() || practiceExOn(),
      );
      const left = cooldownLeft(me, i, state!.time);
      setHudText(
        $(`cooldown-${i}`),
        left > 0 ? `${left.toFixed(1)}s` : HUD.ready,
      );
      setHudStyle(
        $(`fill-${i}`),
        "height",
        `${(100 * left) / (a.cooldown * cooldownScale())}%`,
      );
      setHudStyle(
        $(`ability-${i}`),
        "--cooldown",
        sweepPercent((100 * left) / (a.cooldown * cooldownScale())),
      );
      $(`ability-${i}`).classList.toggle("cooling", left > 0);
    });
    setHudText(
      $("dash-cd"),
      me.dashAt > state.time
        ? `${(me.dashAt - state.time).toFixed(1)}s`
        : HUD.ready,
    );
    setHudText(
      $("jump-cd"),
      me.jumpAt > state.time
        ? `${(me.jumpAt - state.time).toFixed(1)}s`
        : HUD.ready,
    );
  }
  touch.downed = !!state.raid && !!myId && me.hp <= 0;
  // How each skill aims on a drag (touch-aim.ts), when the kit changes.
  const aimKey = `${me.character}|${(me.rites ?? []).join(",")}`;
  if (aimKey !== aimSpecsKey) {
    aimSpecsKey = aimKey;
    setAimSpecs(kitOf(me.character, me.rites).skills.map((a) => aimSpec(a)));
    touch.setAims(aimSpecs.map((a) => a.kind));
  }
  touch.update(
    state.phase === "playing" && connected && !!myId && !knockedOut,
    CHARACTERS[me.character].skills.map((a) => a.name),
    me.cooldowns.map((_, i) => cooldownLeft(me, i, state!.time)),
    Math.max(0, me.dashAt - state.time),
    Math.max(0, me.jumpAt - state.time),
    kitOf(me.character, me.rites).skills.map(
      (a) => a.cooldown * cooldownScale(),
    ),
    {
      name: CHARACTERS[me.character].basic.name,
      left: Math.max(0, me.basicAt - state.time),
      duration: CHARACTERS[me.character].basic.interval ?? 0.3,
    },
    state.practice?.unlimitedCooldowns ? RULES.ultMax : (me.ult ?? 0),
    state.practice?.unlimitedCooldowns ? Infinity : EX.cost,
    exArmedUntil > performance.now() || practiceExOn(),
  );
  if (state.raid && myId) {
    // The raid's HUD and overlays come with the battle kit, like the arena
    // they sit on: drawn when it arrives (afterPhaser, below).
    if (!phaser()) return;
    kit.renderRaidUI(
      state,
      me,
      request,
      async () => {
        const progress = (await accountsUI.api(
          "/api/raids",
        )) as import("../../../packages/shared/src/raid").RaidProgress;
        // Frame stars follow the new clear count straight away.
        accountsUI.raidClears = bossClears(progress);
        accountsUI.syncAvatar();
        const fresh = takeNewRewards(accountsUI.account?.id, progress);
        // Let the victory screen land, then turn the new cards over.
        if (fresh.length) {
          const champion = me.character;
          setTimeout(
            () =>
              void showRewardReveal(fresh, champion, document.body, (r) =>
                accountsUI.wearLook(r.slot as RaidSlot, r.id),
              ),
            1800,
          );
        }
        return progress;
      },
      accountsUI.economy?.journey,
      // The briefing's I'm ready waits for the arena, as the Reveal does.
      {
        loading: arenaLoading(state),
        progress: arenaProgress(state),
        auto: soloBriefing === state.code,
      },
    );
    // A confirmed solo start: ready on its own once the arena is in.
    if (
      soloBriefing &&
      soloBriefing === state.code &&
      state.phase === "briefing" &&
      !arenaLoading(state)
    ) {
      soloBriefing = "";
      if (!state.instructionsReady.includes(myId))
        void request("instructions-ready");
    } else if (soloBriefing && soloBriefing !== state.code) soloBriefing = "";
    const raidHud = document.getElementById("raid-hud");
    if (raidHud && raidHud !== measuredRaidHud) {
      if (measuredRaidHud) battleHudSize.unobserve(measuredRaidHud);
      measuredRaidHud = raidHud;
      battleHudSize.observe(raidHud);
    }
    const exit = document.getElementById("raid-exit");
    if (exit) exit.onclick = () => void leave();
    return;
  }
  // Watching a raid: the boss's bar and the raiders' health, as they see
  // them; the overlays between fights are the watcher's (below).
  if (state.raid && !myId && watching && phaser()) {
    kit.renderRaidWatchHud(state);
    const raidHud = document.getElementById("raid-hud");
    if (raidHud && raidHud !== measuredRaidHud) {
      if (measuredRaidHud) battleHudSize.unobserve(measuredRaidHud);
      measuredRaidHud = raidHud;
      battleHudSize.observe(raidHud);
    }
  }
  const overlay = $("arena-overlay");
  // The Reveal and the countdown take the whole screen (style.css). Marked on
  // the overlay itself, in the same step as its markup: a rule asking the
  // overlay whether it holds the Reveal (:has) could take effect a frame
  // late in Safari, showing the arena before the Reveal (owner's iPhone).
  // The countdown is the same for players and watchers, in every mode a
  // watcher reaches here (PvP, raids, the Spire): renderWatchOverlay draws
  // the same .countdown-card, so the full-screen rules apply to both. The
  // Reveal is the players' briefing; watchers have their own.
  const player = !!myId || !watching;
  overlay.classList.toggle(
    "is-reveal",
    player && state.phase === "briefing" && !state.practice,
  );
  overlay.classList.toggle("is-countdown", state.phase === "countdown");
  // The break between rounds and the results take the whole screen too,
  // as the Reveal and the countdown do (match-sheet.css): the match opens
  // and ends in the same style (owner, 22 Nov 2026).
  overlay.classList.toggle(
    "is-break",
    player && state.phase === "intermission" && !state.practice,
  );
  overlay.classList.toggle(
    "is-sheet",
    player && state.phase === "finished" && !state.practice,
  );
  // Solo test mode starts straight away, with no briefing to load behind:
  // its own cover until this device has the arena, so the court and the
  // fighters never pop in (arenaLoading gives up after its cap).
  const practiceLoading =
    !!myId &&
    !!state.practice &&
    state.phase === "playing" &&
    arenaLoading(state);
  overlay.classList.toggle("is-practice-loading", practiceLoading);
  if (!myId && watching) {
    renderWatchOverlay(overlay);
    return;
  }
  if (practiceLoading) {
    const progress = arenaProgress(state);
    const percent = Math.round(progress * 100);
    setOverlayMarkup(
      overlay,
      `<div class="practice-loading" role="status"><span class="eyebrow">${t("hub.drawer.practice")}</span><div class="rv-load is-loading"><span>${t("match.loading", { percent })}</span><i role="progressbar" aria-label="${t("match.loading.aria")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><b style="width:${(progress * 100).toFixed(1)}%"></b></i></div></div>`,
      "practice-loading",
      "practice-loading",
    );
    overlay.style.pointerEvents = "auto";
  } else if (state.phase === "playing") {
    // Its own element: a non-empty overlay dims the whole screen on phones.
    setOverlayMarkup(overlay, "");
    renderPvpSpectator();
    overlay.style.pointerEvents = "none";
  } else {
    setHudHidden($("spectate"), true);
    overlay.style.pointerEvents = "auto";
    let heading = "",
      details = "",
      actions = "",
      eyebrow = "TussleTails",
      // A result's confetti: first in the card, outside what scrolls.
      flourish = "",
      reveal = false;
    if (state.phase === "briefing") {
      // The Reveal (docs/hidden-picks.md, "The Reveal"): the picks were
      // hidden in the room, so each player's card starts face down (a "?"
      // and their name) and turns over to their fighter, yours first, once
      // this device has the arena. 1v1 and 2v2 face off across a VS; a
      // free-for-all is one row, everyone for themselves.
      heading = t("match.reveal");
      reveal = true;
      const confirmed = state.instructionsReady.includes(myId);
      const loading = arenaLoading(state);
      // Each fighter dressed as their Wardrobe shows: the skin, else their
      // Colors; no element aura, as in the roster and the Lobby.
      // As one picture each, drawn and decoded before the cards turn: the
      // inline art (thousands of elements) was first painted at the very
      // moment its card turned over, and the face showed empty for a frame.
      const arts = new Map<string, string>();
      let decoding = false;
      for (const p of state.players) {
        const skin = skinOf(p, p.character);
        const palette = skin ? "" : (identityOf(p).raidLook?.skin ?? "");
        const art = () => {
          const drawn = fighterArt(p.character, undefined, skin);
          return palette ? colourPreview(drawn, palette) : drawn;
        };
        const key = `reveal ${p.character} ${JSON.stringify(skin ?? null)} ${palette}`;
        arts.set(
          p.id,
          svgBackdrop(key, art, p.character, () =>
            scopeIds(art(), `vs${state!.players.indexOf(p)}`),
          ),
        );
        // Still decoding: draw the Reveal again once it is (once per picture).
        const ready = backdropReady(
          key,
          revealArtWaiting.has(key)
            ? undefined
            : () => {
                revealArtWaiting.delete(key);
                if (state?.phase === "briefing" && !state.raid) renderBattle();
              },
        );
        if (!ready) {
          revealArtWaiting.add(key);
          decoding = true;
        }
      }
      const flips = vsReveal(state, loading || decoding);
      let order = 0;
      const card = (p: Fighter) => {
        const delay = flips?.(order++);
        const flip = delay !== undefined;
        const waiting = delay === "wait";
        const c = CHARACTERS[p.character];
        const you = p.id === myId;
        return `<div class="rv-card${you ? " me" : ""}${flip ? " vs-flip" : ""}${waiting ? " is-waiting" : ""}" style="--element:#${c.color.toString(16).padStart(6, "0")}${flip && !waiting ? `;--flip-delay:${delay}ms` : ""}"><div class="rv-face"><div class="rv-art">${arts.get(p.id)}</div><b class="rv-name">${escape(c.name)}</b><span class="rv-role">${escape(elementName(c.element))} · ${escape(fighterRole(c))}</span><small class="rv-player" title="${escape(p.name)}">${escape(p.name)}</small></div>${you ? `<i class="rv-you">${t("hub.seat.you")}</i>` : ""}${flip ? `<div class="vs-back" aria-hidden="true"><strong class="vs-q">?</strong><small>${escape(p.name)}</small></div>` : ""}</div>`;
      };
      const mine = (p: Fighter) => teamOf(p) === teamOf(me);
      const youFirst = (list: Fighter[]) =>
        list.sort((a, b) => Number(b.id === myId) - Number(a.id === myId));
      const vs = '<span class="vs-mark" aria-hidden="true">VS</span>';
      const versus = isTeams()
        ? `<div class="briefing-versus teams"><div class="rv-side team-${teamOf(me)}">${youFirst(state.players.filter(mine)).map(card).join("")}</div>${vs}<div class="rv-side team-${1 - teamOf(me)}">${state.players
            .filter((p) => !mine(p))
            .map(card)
            .join("")}</div></div>`
        : isFfa()
          ? `<div class="briefing-versus ffa"><div class="rv-side">${youFirst([
              ...state.players,
            ])
              .map(card)
              .join("")}</div></div>`
          : `<div class="briefing-versus duel">${youFirst([...state.players])
              .map(
                (p) =>
                  `<div class="rv-side team-${p.id === myId ? 0 : 1}">${card(p)}</div>`,
              )
              .join(vs)}</div>`;
      // Short on purpose (owner, 5 Nov 2026): who, the goal, the arena if
      // it has something to dodge, the keys. The HUD and the fighters'
      // panels hold the rest.
      const arena = arenaInfo(state.arena),
        hazards = layoutOf(state).hazards;
      const event = state.arcade ? ARCADE_EVENTS[state.arcade.id] : undefined;
      const rounds = roundsNeeded(state.mutators, state.introRounds);
      const goal = isTeams()
        ? t("match.goal.teams", {
            damage: Math.round((TEAMUP.damage - 1) * 100),
            n: rounds,
          })
        : isFfa()
          ? t("match.goal.ffa", { n: rounds })
          : rounds === 1
            ? t("match.goal.one")
            : t("match.goal.duel", { n: rounds });
      eyebrow = t("match.eyebrow", {
        mode: isTeams()
          ? t("hub.mode.teams")
          : isFfa()
            ? t("match.mode.ffaPlayers", { n: state.players.length })
            : state.vsBot
              ? t("match.mode.bot")
              : t("hub.mode.duel"),
        place: escape(event?.name ?? arena.name),
      });
      const place = event
        ? `<p class="brief-arena">${t("match.brief.arcade", { tip: escape(event.tip) })}</p>`
        : hazards.length
          ? `<p class="brief-arena">${escape(arenaTip(arena.id))}</p>`
          : "";
      details =
        versus +
        `<p class="brief-goal">${menuIcon("leaderboard")}<span>${goal}</span></p>` +
        teamUpNote(me) +
        place +
        briefKeys() +
        `<p class="mobile-howto">${t("match.brief.touch")}</p>` +
        partyRulesNote();
      // Ready only once this device has the arena: the countdown starts when
      // everyone is ready, so a slow phone would otherwise miss the start.
      // …and only once every card has turned over (owner, 22 Nov 2026):
      // you see who you face before you can start. Lights up when the last
      // card lands (scheduleRevealEnd draws the Reveal again then).
      const flipping = !!flips && !loading;
      if (flipping && !decoding) scheduleRevealEnd(state.players.length);
      const progress = arenaProgress(state);
      const readyCount = state.instructionsReady.length;
      const status = loading
        ? t("match.loading", { percent: Math.round(progress * 100) })
        : confirmed
          ? t("match.brief.waiting", {
              ready: readyCount,
              total: state.players.length,
            })
          : flipping
            ? t("match.brief.revealing")
            : t("match.brief.loaded");
      actions = `<div class="rv-foot"><div class="rv-load${loading ? " is-loading" : ""}"><span>${status}</span><i role="progressbar" aria-label="${t("match.loading.aria")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress * 100)}"><b style="width:${(progress * 100).toFixed(1)}%"></b></i></div><button class="primary btn-primary" id="instructions-ready" ${confirmed || loading || flipping ? "disabled" : ""}>${confirmed ? t("match.brief.readyDone") : loading ? t("match.brief.loadingButton") : t("match.brief.ready")}</button></div>`;
    }
    if (state.phase === "countdown") {
      heading = LIVE_COUNTDOWN;
      details = t("match.countdown");
    }
    if (state.phase === "intermission") {
      heading = isTeams()
        ? state.roundWinnerTeam === null || state.roundWinnerTeam === undefined
          ? t("match.round.drawn")
          : state.roundWinnerTeam === teamOf(me)
            ? t("match.round.yourTeam")
            : teamTakesRound(state.roundWinnerTeam)
        : state.roundWinner
          ? t("match.round.won", {
              name: escape(
                state.players.find((p) => p.id === state!.roundWinner)!.name,
              ),
            })
          : t("match.round.drawn");
      const rites = riteMarkup(me, Math.ceil(state.remaining));
      details = rites.body;
      actions = rites.actions;
      eyebrow = t("match.round.eyebrow", {
        n: state.round,
        arena: escape(arenaName(state.arena)),
      });
    }
    if (state.phase === "paused") {
      heading = isTeams()
        ? t("match.paused.player")
        : t("match.paused.opponent");
      details = t("match.paused.grace", { seconds: LIVE_SECONDS });
    }
    if (state.phase === "finished") {
      const won = isTeams()
        ? state.winnerTeam === teamOf(me)
        : state.winner === myId;
      heading = won
        ? isFfa()
          ? t("match.result.ffaWin")
          : t("match.result.win")
        : isFfa() && state.winner
          ? t("match.result.ffaLoss", {
              name: escape(
                state.players.find((p) => p.id === state!.winner)?.name ??
                  t("match.result.aRival"),
              ),
            })
          : t("match.result.loss");
      // Scoreline: your side on the left, always.
      // No motion on Low graphics or with reduced motion: the end state.
      const still = reducedMotion || lowGraphics();
      const score = (left: string, a: number, b: number, right: string) =>
        `<div class="result-score"><span class="rw-side">${fighterHop(avatar(fighterPortrait(me.character), { element: CHARACTERS[me.character].element }), won, still)}<span>${left}</span></span><b>${a}</b><i>–</i><b>${b}</b><span>${right}</span></div>`;
      const rival = state.players.find((p) => p.id !== myId);
      details = isFfa()
        ? standingsMarkup(state, myId)
        : isTeams()
          ? score(
              teamName(teamOf(me)),
              state.teamScores?.[teamOf(me)] ?? 0,
              state.teamScores?.[1 - teamOf(me)] ?? 0,
              teamName(1 - teamOf(me)),
            )
          : score(
              t("hub.seat.you"),
              state.scores[me.id] ?? 0,
              rival ? (state.scores[rival.id] ?? 0) : 0,
              escape(rival?.name ?? t("match.result.opponent")),
            );
      const record =
        state.matchId && !state.arcade
          ? matchRecords.get(state.matchId)
          : undefined;
      const saved = record?.status === "done" ? record.reply : undefined;
      // What the match gave you, before its numbers (result-rewards.ts):
      // the rank shows there, so the records line below leaves it out.
      const rated = saved?.rating?.before !== undefined;
      // One opponent you could add: the button sits beside Rematch.
      const stranger =
        !isTeams() && !isFfa() && saved?.records.length === 1
          ? saved.records.find((r) => !friendIds.has(r.id))
          : undefined;
      // Over the sheet's head, outside the part that scrolls.
      flourish = won && !still ? confettiMarkup() : "";
      details =
        details +
        rewardsMarkup({
          won,
          still,
          journey: accountsUI.economy?.journey,
          ref: state.matchId ? `match:${state.matchId}` : undefined,
          status: state.activityStatus,
          eligible: state.activityEligible?.includes(myId) ?? true,
          rating: rated ? saved!.rating : undefined,
          // Once your records have this match (the count includes it).
          mastery:
            saved?.confirmed && masteryCounts === state.matchId
              ? {
                  fighter: CHARACTERS[me.character].name,
                  matches: masteryMatches(me.character),
                  // Easy bots don't count for mastery (MASTERY_RULE).
                  counted: state.vsBot !== "easy",
                }
              : undefined,
          coins: matchCoins(),
          gift: giftNote(),
        }) +
        recapMarkup(state, myId) +
        recordsMarkup(record, friendIds, {
          rating: !rated,
          addFriend: !stranger,
        });
      chaseMatchXp();
      if (state.arcade)
        details += `<p class="arcade-rating-note">${t("match.result.arcade")}</p>`;
      // A finished match against a bot: Getting started's first step.
      if (state.vsBot) {
        guide.mark("bot");
        const matchKey = state.matchId ?? `${state.code}:${state.time}`;
        const decided = isTeams()
          ? state.winnerTeam !== null && state.winnerTeam !== undefined
          : !!state.winner;
        const streak = recordBotOutcome(
          matchKey,
          won ? "win" : decided ? "loss" : "draw",
        );
        // Three losses in a row: a way to practise, or an easier bot.
        if (!won && decided && !state.arcade && streak >= LOSS_STREAK_HINT) {
          const easier = easierBot(state.vsBot);
          details += `<div class="result-coach" role="note"><p><b>${t("match.coach.streak", { n: streak })}</b> ${easier ? t("match.coach.easier") : t("match.coach.practice")}</p><div class="result-coach-actions"><button type="button" class="secondary btn-secondary" id="coach-practice">${iconLabel("target", t("match.coach.practiceButton", { fighter: escape(CHARACTERS[me.character].name) }))}</button>${easier ? `<button type="button" class="secondary btn-secondary" id="coach-easier" data-level="${easier}">${iconLabel("bot", t("match.coach.tryLevel", { level: AI_LEVELS.find((l) => l.id === easier)!.name }))}</button>` : ""}</div></div>`;
        }
      }
      // The Reveal's kicker: the mode and where (the title says who won).
      eyebrow = t("match.eyebrow", {
        mode: isTeams()
          ? t("hub.mode.teams")
          : isFfa()
            ? t("hub.mode.ffa")
            : state.vsBot
              ? t("match.mode.bot")
              : t("hub.mode.duel"),
        place: escape(
          state.arcade ? arcadeName(state.arcade.id) : arenaName(state.arena),
        ),
      });
      // What happens next, on the left of the foot as on the Reveal's.
      const rematchers = state.players.filter((p) => p.ready).length;
      const next = state.vsBot
        ? t("match.result.nextBot")
        : t("match.result.rematchCount", {
            ready: rematchers,
            total: state.players.length,
          });
      // Against a bot, the rematch can bring another fighter (not in PvP,
      // where picks stay secret until a match starts, nor the arcade).
      const canSwap = !!state.vsBot && !state.arcade && !me.ready;
      const addFriend = stranger
        ? `<button class="secondary btn-secondary" data-add-friend="${escape(stranger.id)}" aria-label="${t("match.result.addFriend.aria", { name: escape(stranger.name) })}">${iconLabel("add-friend", t("match.result.addFriend"))}</button>`
        : "";
      actions = `<p class="sheet-note">${next}</p><div class="result-actions"><button class="primary btn-primary result-again" id="rematch">${me.ready ? t("match.result.waiting") : iconLabel("again", state.vsBot ? t("match.result.again") : t("match.result.rematch"))}</button>${addFriend}${canSwap ? `<button class="secondary btn-secondary" id="change-fighter">${iconLabel("swap", t("match.result.changeFighter"))}</button>` : ""}<button class="secondary btn-secondary" id="share-result">${iconLabel("share", t("match.result.share"))}</button><button class="secondary btn-secondary${state.vsBot ? " leave-button" : ""}" id="return">${state.vsBot ? iconLabel("home", t("match.result.backMenu")) : iconLabel("back", t("match.result.backLobby"))}</button></div>`;
    }
    const finished = state.phase === "finished";
    const won =
      finished &&
      (isTeams() ? state.winnerTeam === teamOf(me) : state.winner === myId);
    const sheet = finished
      ? ` match-sheet ${won ? "is-victory" : "is-defeat"}`
      : state.phase === "intermission"
        ? ` round-break${actions ? " has-rites" : ""}`
        : "";
    const markup = `<div class="overlay-card${actions ? " action-overlay" : state.phase === "countdown" ? " countdown-card" : ""}${reveal ? " match-reveal" : ""}${sheet}">${flourish}<span class="eyebrow">${eyebrow}</span><h2>${heading}</h2><div${actions ? ` class="panel-scroll" tabindex="0" role="region" aria-label="${t("match.details.aria")}"` : ""}>${details}</div>${actions ? `<div class="panel-actions">${actions}</div>` : ""}</div>`;
    // Preserve the pressed button and native scrolling between snapshots.
    // The arena finishing loading starts the Reveal's scroll afresh, but it
    // is the same panel: it must not pop in again (it blinked out, the whole
    // screen, the moment "Arena and every fighter loaded" showed).
    const panelKey = actions
      ? `${state.code}:${state.matchId ?? ""}:${state.phase}`
      : undefined;
    const redrawn = setOverlayMarkup(
      overlay,
      markup,
      panelKey &&
        `${panelKey}${state.phase === "briefing" && arenaLoading(state) ? ":loading" : ""}`,
      panelKey,
    );
    // The result's celebration carries on from where it was (drawn again
    // as the XP, the rank and a rematch's "ready" arrive).
    if (redrawn && finished)
      syncRewardMotion(overlay, `${state.code}:${resultSerial}`);
    if (redrawn && state.phase === "briefing") syncRevealFlip(overlay);
    if (finished) revealWon(me.character);
    fillLiveSeconds(
      overlay,
      state.phase === "paused" ? state.pauseRemaining : state.remaining,
    );
    if (state.phase === "countdown")
      fillLiveCountdown(overlay, state.remaining);
    if (state.phase === "briefing")
      $("instructions-ready").onclick = () => {
        // Phones: go fullscreen and turn sideways where the browser allows it.
        if (touch.enabled) void fullscreenLandscape();
        void request("instructions-ready");
      };
    if (state.phase === "finished") {
      $("rematch").onclick = () => void request("rematch");
      const swap = document.getElementById("change-fighter");
      if (swap) swap.onclick = showFighterPicker;
      // The losing-streak note: leave this bot room, then start the other.
      const coachPractice = document.getElementById("coach-practice");
      if (coachPractice)
        coachPractice.onclick = async () => {
          await leave();
          void lobbyPlay("practice");
        };
      const coachEasier = document.getElementById("coach-easier");
      if (coachEasier)
        coachEasier.onclick = async () => {
          const level = coachEasier.dataset.level as BotLevelId;
          await leave();
          void lobbyPlay(`bot-${level}` as LobbyMode);
        };
      document
        .querySelectorAll<HTMLButtonElement>("[data-add-friend]")
        .forEach((b) => {
          b.onclick = () => {
            b.disabled = true;
            void accountsUI.friendRequest({ playerId: b.dataset.addFriend });
          };
        });
      $("share-result").onclick = () => {
        if (!state) return;
        // The picture opens large to share or save (share-preview.ts).
        void shareResult(state, myId).then((how) => {
          if (how === "failed") toast(t("match.result.shareFailed"), "error");
        });
      };
      // A bot room has no lobby to return to: go back to the menu.
      $("return").onclick = () =>
        void (state?.vsBot ? leave() : request("lobby"));
    }
  }
}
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
socket.on("party", (data: unknown) => {
  const parsed = partyStateSchema.safeParse(data);
  if (!parsed.success) return;
  const was = party?.members.length ?? 0;
  const before = new Set(party?.members.map((m) => m.id) ?? []);
  party = parsed.data;
  if (!party) {
    partyRoomSent = partyRoomLeft = partyRoomFollowed = "";
  } else {
    // A friend who joined isn't "invited" any more.
    for (const m of party.members) roomInvitesSent.delete(m.id);
    // The leader opened a new room: you are no longer out of the last one.
    if (party.room?.code !== partyRoomLeft && party.room) partyRoomLeft = "";
    // The lead passed to you (the leader left): your room is the party's.
    if (partyLeader()) partyRoomSent = "";
  }
  const joined = party?.members.find((m) => !before.has(m.id));
  if (party && joined && was > 0 && joined.id !== accountsUI.account?.id)
    toast(t("hub.party.joined", { name: joined.name }));
  syncHub();
  accountsUI.refreshRaids();
  invitesChanged();
  syncPartySheet();
  syncReadyCheck();
});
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
socket.on("chat", (line: ChatLine) => {
  chat.receive(line);
  // In a battle: a bubble over the speaker, and the feed under the button.
  // A watcher's line has no fighter: it goes in the feed only.
  if (line.channel === "room" && (line.fighter || line.watcher) && state) {
    const speaker = state.players.find((p) => p.id === line.fighter);
    const me = state.players.find((p) => p.id === myId);
    const plate = line.fighter
      ? document.querySelector<HTMLElement>(
          `.battle-nameplate[data-fighter="${CSS.escape(line.fighter)}"]`,
        )
      : null;
    const mine = line.from.id === accountsUI?.account?.id;
    battleChat.receive(
      line.quick ? quickLine(line.quick) : (line.text ?? ""),
      line.from.name,
      plate,
      mine ||
        (!line.watcher &&
          (!!state.raid ||
            (!!speaker &&
              (me
                ? teamOf(speaker) === teamOf(me)
                : // Watching (no side): the name takes its side's colour,
                  // Blue as a teammate's, Red as a rival's, like the score
                  // badge (the server sends a watcher players' emotes only).
                  teamOf(speaker) === 0)))),
      !!line.quick && quickKind(line.quick) === "emote",
      !!line.watcher && !mine,
    );
  }
  // Nearby lines pop over the speaker's head. On the Plaza the server
  // pops other players' Plaza emotes through the Plaza's state, which
  // leaves out your own fighter: yours pops from your line here, so an
  // emote sent from the chat's quick chips shows over you too (the Emote
  // button's already has: the scene doesn't show it twice).
  if (line.channel !== "place") return;
  // The emote check reads the preset's own text; the bubble, its words in
  // the player's language (quick-line.ts).
  const said = line.quick ? quickText(line.quick) : (line.text ?? "");
  const text = line.quick ? quickLine(line.quick) : said;
  if (hubScene === "plaza") {
    const mine = line.from.id === accountsUI?.account?.id;
    if (
      mine ||
      !(line.quick && (PLAZA_EMOTES as readonly string[]).includes(said))
    )
      plaza?.say(line.from.id, text);
  }
});
socket.on("chat-config", (data: { freeText?: unknown } | null) => {
  chat.setFreeText(data?.freeText === true);
  // Friends' messages that came while you were away (a dot on the chat).
  const me = accountsUI?.account;
  if (me && !me.guest)
    void request("chat-unread", {}, true).then((reply) => {
      const unread = (reply as { unread?: unknown }).unread;
      if (reply.ok && unread && typeof unread === "object")
        chat.setUnread(unread as Record<string, number>);
    });
});
socket.on("party-room", (data: unknown) => {
  const parsed = partyRoomSchema.safeParse(data);
  if (!parsed.success || !party) return;
  void followPartyRoom(parsed.data);
});
socket.on("friends-changed", () => {
  if (accountsUI.friendsOpen) void accountsUI.loadFriends();
  else
    void accountsUI.checkFriendRequests().then((list) => {
      if (list) friendIds = new Set(list.friends.map((f) => f.id));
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
/** Your win streak's flame on your name (BOUNTY): asked once a room, the
 *  server reads it from the database. */
let streakSent = "";
function syncStreak() {
  const key = state?.code ?? "";
  if (!key || streakSent === key) return;
  streakSent = key;
  void request("streak", {});
}
/** Wear your best mastery tier for the fighter you've picked (lobby only). */
let flairSent = "";
function syncFlair(me: Fighter) {
  const tier = masteryTier(masteryMatches(me.character))?.name ?? null;
  const key = `${state?.code}:${me.character}:${tier}`;
  if ((me.flair ?? null) === tier || flairSent === key) return;
  flairSent = key;
  void request("flair", { tier });
}
/** Your friends' account ids (to skip "Add friend" on the result card). */
let friendIds = new Set<string>();
/** Fighter mastery badges on the roster: matches you've played with each. */
let masteryFor = "";
/** Matches this account has finished (undefined until its records load). */
let matchesFinished: number | undefined;
/**
 * Your rating and rank, for the Lobby's rank chip (rank-chip.ts): from your
 * records, then from each match's report.
 */
let myRating: Rating | undefined;
/**
 * The match your records were last read for, and the one they now count
 * (the result's mastery tile shows the count with that match in it).
 */
let masteryWaits: string | undefined;
let masteryCounts: string | undefined;
function loadMastery(force = false) {
  const id = accountsUI?.account?.id ?? "";
  if (!id) {
    if (masteryFor) setMastery({});
    masteryFor = "";
    matchesFinished = undefined;
    myRating = undefined;
    return;
  }
  if (id === masteryFor && !force) return;
  // First load for this account: mention any waiting friend requests.
  if (id !== masteryFor) matchesFinished = undefined;
  if (id !== masteryFor) myRating = undefined;
  if (id !== masteryFor)
    void accountsUI.checkFriendRequests().then((list) => {
      if (list) friendIds = new Set(list.friends.map((f) => f.id));
    });
  masteryFor = id;
  const waited = masteryWaits;
  void accountsUI
    .api("/api/progress")
    .then((value) => {
      const progress = progressSchema.parse(value);
      setMastery(progress.fighters);
      if (waited) masteryCounts = waited;
      // A new player's short first matches (INTRO_ROUNDS): the Lobby says so.
      const rankMoved =
        rankChipKey(rankChip(progress.rating, false)) !==
        rankChipKey(rankChip(myRating, false));
      myRating = progress.rating;
      if (matchesFinished !== progress.matches || rankMoved) {
        matchesFinished = progress.matches;
        syncLobby(!!lobby);
      }
      rosterScreen?.refresh();
      const me = state?.players.find((p) => p.id === myId);
      if (me && state?.phase === "lobby") syncFlair(me);
      if (!state || state.phase === "lobby") {
        setScreen("");
        renderMenu();
      } else if (state.phase === "finished") renderBattle();
    })
    .catch(() => {
      // Records not set up yet (migration 004): no badges.
    });
}
/** Records for finished matches, by match id (reported once each). */
const matchRecords = new Map<string, RecordState>();
/**
 * Save a finished match to your records. A match counts once every player's
 * game has saved it, so if ours was first, check again shortly.
 */
/**
 * Ask the server that ran the match to file it. Over the game connection
 * first: during a deploy it stays with that server until the results are
 * left, while HTTP already reaches the new one, which never saw the match
 * ("Couldn't save this match to your records", 25 Nov 2026). HTTP is the
 * fallback (not connected, or a server without the event).
 */
/**
 * The result's XP, asked for again while it says "Updating your XP…" after
 * the server saved the match. Its only word was one "economy-changed", and
 * a game that wasn't connected at that moment (an iPhone back from the
 * background on a new connection) never heard it: the line stayed for good
 * (owner, 10 Dec 2026). Asked a few times, further apart, then left.
 */
const XP_CHASE_MS = [1500, 4000, 8000, 15000, 30000];
let xpChase: { match: string; tries: number } | undefined;
function xpWaiting(s: Snapshot | undefined, match: string) {
  const journey = accountsUI.economy?.journey;
  return (
    !!s &&
    !!accountsUI.account &&
    !!journey &&
    s.phase === "finished" &&
    s.matchId === match &&
    s.activityStatus === "saved" &&
    (s.activityEligible?.includes(myId) ?? true) &&
    !xpAward(journey, `match:${match}`)
  );
}
function chaseMatchXp() {
  const match = state?.matchId;
  if (!match || xpChase?.match === match || !xpWaiting(state, match)) return;
  const chase = { match, tries: 0 };
  xpChase = chase;
  const next = () => {
    const wait = XP_CHASE_MS[chase.tries++];
    if (wait === undefined) return;
    setTimeout(() => {
      if (xpChase !== chase || !xpWaiting(state, match)) return;
      void accountsUI.loadEconomy().finally(next);
    }, wait);
  };
  next();
}
async function sendMatchReport(matchId: string): Promise<unknown> {
  const reply = await request("match-report", { matchId }, true);
  if (reply.ok && reply.report !== undefined) return reply.report;
  return accountsUI.api("/api/matches/report", { matchId });
}
async function reportMatch(matchId: string, attempt = 0) {
  if (!accountsUI.account) return;
  if (attempt === 0) {
    if (matchRecords.has(matchId)) return;
    matchRecords.set(matchId, { status: "pending" });
  }
  try {
    const reply = matchReportReplySchema.parse(await sendMatchReport(matchId));
    const before = matchRecords.get(matchId);
    const seen =
      before?.status === "done" ? before.reply.achievements : ([] as string[]);
    matchRecords.set(matchId, { status: "done", reply });
    if (
      reply.confirmed &&
      !(before?.status === "done" && before.reply.confirmed)
    ) {
      // Your records now have this match: the result's mastery tile shows
      // once they are read again (result-rewards.ts).
      masteryWaits = matchId;
      loadMastery(true);
    }
    for (const name of reply.achievements)
      if (!seen.includes(name)) toast(t("hub.achievement", { name }), "ok");
    // Rank up: say so once, when the rating change first arrives.
    const rating = reply.rating;
    const wasRated =
      before?.status === "done" && before.reply.rating?.before !== undefined;
    if (rating) myRating = rating;
    const news =
      rating?.before !== undefined && !wasRated ? rankNews(rating) : "";
    if (news) toast(news);
    if (!reply.confirmed && attempt < 3)
      setTimeout(
        () => {
          if (state?.matchId === matchId)
            void reportMatch(matchId, attempt + 1);
        },
        3000 + attempt * 3000,
      );
  } catch (error) {
    // A later check (has the other player filed it too?) that failed: the
    // match is saved, so keep what the first report said. After a deploy the
    // server that ran it may be gone, and the new one never saw it.
    if (attempt > 0 && matchRecords.get(matchId)?.status === "done") return;
    matchRecords.set(matchId, {
      status: "unavailable",
      message:
        error instanceof Error && /database needs an update/.test(error.message)
          ? "Match records switch on once the database update (migration 004) has been run."
          : t("misc.records.failed"),
    });
  }
  if (state?.phase === "finished") renderBattle();
}
function predict(p: Fighter, input: Input, time: number) {
  const run = p === local ? stepRaidCarry(p, raidCarryNow, input, time) : input;
  predictFighter(p, run, time, !!state?.raid);
}

function dialog(html: string) {
  setMenuOpen(true);
  // Pin the page before showModal moves focus, rather than after its mutation.
  setScrollLock(true);
  setDialogContent($<HTMLDialogElement>("dialog"), html);
  // Switching screens inside an open dialog (Settings → Controls) keeps it open.
  if (!$<HTMLDialogElement>("dialog").open)
    $<HTMLDialogElement>("dialog").showModal();
  $("close-dialog").onclick = () => {
    $<HTMLDialogElement>("dialog").close();
    setSettingsOpen(false);
    setMenuOpen(false);
  };
}
/** Result screen → Change fighter: a pick is the rematch, with that fighter. */
function showFighterPicker() {
  const me = state?.players.find((p) => p.id === myId);
  if (!me) return;
  dialog(fighterPickerMarkup(me.character));
  for (const b of Array.from(
    document.querySelectorAll<HTMLButtonElement>("#dialog [data-fp-pick]"),
  ))
    b.onclick = async () => {
      const id = b.dataset.fpPick as CharacterId;
      $<HTMLDialogElement>("dialog").close();
      setMenuOpen(false);
      const reply = await request("rematch", { character: id });
      if (!reply.ok)
        return toast(reply.error ?? t("hub.toast.tryAgain"), "error");
      // It is your fighter from now on, in the Lobby too.
      setSelected(id);
      rememberHomeFighter(id);
    };
}
/**
 * The Settings leave button. Outlined red normally; bolder, with what it
 * costs, while a match is actually under way.
 */
function leaveButton() {
  if (state?.practice) return "";
  const live =
    !!state &&
    !state.practice &&
    ["briefing", "countdown", "playing", "intermission", "paused"].includes(
      state.phase,
    );
  if (!live)
    return `<button id="exit-room" class="secondary btn-secondary leave-button">${iconLabel("leave", t("settings.leave.room"))}</button>`;
  if (state!.raid) {
    const others = state!.players.filter(
      (p) => isRaider(p) && !p.out && p.id !== myId,
    ).length;
    return `<button id="exit-room" class="secondary btn-secondary leave-button is-costly"><span>${buttonIcon("leave")}${t("settings.leave.raid")}</span><small>${others ? t("settings.leave.raidTeam") : t("settings.leave.raidEnds")}</small></button>`;
  }
  return `<button id="exit-room" class="secondary btn-secondary leave-button is-costly"><span>${buttonIcon("leave")}${t("settings.leave.match")}</span><small>${t("settings.leave.matchCost")}</small></button>`;
}
/**
 * Settings → Graphics's own three buttons. Only these: the Lobby, the
 * Plaza, a room and each hub screen carry data-graphics too (their level,
 * for their CSS), and a bare [data-graphics] gave them this click once
 * Settings had opened. Every tap on the Lobby then chose a graphics level
 * (Auto, or Low), and the pet was drawn afresh, a blink per tap (owner,
 * 8 Dec: "pet bị chớp chớp theo tap").
 */
const GRAPHICS_CHOICE = '.prefs-choice > [role="radio"][data-graphics]';
/** Settings → Graphics: Auto, High or Low for the Plaza (graphics-quality.ts). */
function graphicsRow() {
  const setting = graphicsSetting();
  const option = (value: GraphicsSetting, label: string) =>
    `<button type="button" role="radio" data-graphics="${value}" aria-checked="${setting === value}">${label}</button>`;
  return `<div class="st-row st-graphics"><span class="st-row-text"><b id="prefs-graphics">${t("settings.graphics")}</b><small class="prefs-graphics-note">${graphicsNote(setting)}</small></span><div class="prefs-choice" role="radiogroup" aria-labelledby="prefs-graphics">${option("auto", t("settings.graphics.auto"))}${option("high", t("settings.graphics.high"))}${option("low", t("settings.graphics.low"))}</div></div>${softwareRendering() ? gpuOffNote() : ""}`;
}
/** Shown when the browser draws without the graphics card (gpu-check.ts). */
const gpuOffNote = () =>
  `<p class="prefs-gpu-off" role="note">${t("settings.gpuOff", { title: `<b>${t("settings.gpuOff.title")}</b>` })}</p>`;
function graphicsNote(setting: GraphicsSetting) {
  if (setting === "high") return t("settings.graphics.note.high");
  if (setting === "low") return t("settings.graphics.note.low");
  if (!autoChoosesLow()) return t("settings.graphics.note.auto");
  // Kept in English by the Plaza ("Plaza ran at 41 fps"): its number only.
  const fps = /(\d+) fps/.exec(autoLowWhy())?.[1];
  const why = softwareRendering()
    ? t("settings.graphics.why.gpu")
    : fps
      ? t("settings.graphics.why.fps", { fps })
      : t("settings.graphics.why.slow");
  return t("settings.graphics.note.autoLow", {
    level: `<b>${t("settings.graphics.low")}</b>`,
    why,
  });
}
/** Five taps on Graphics' title within 3 s: the frame-rate line over every
 *  screen and the battle read-out, on this device (perf-hud.ts,
 *  perf-overlay.ts).
 *  A tool to screenshot when something lags (the iPhone app has no address
 *  bar for `?perf=1`), so it adds no row to Settings, which fits a phone
 *  held sideways without scrolling. */
let perfTaps: number[] = [];
function bindGraphicsCard() {
  const title = document.querySelector<HTMLElement>("#prefs-graphics");
  if (title)
    title.onclick = () => {
      const now = performance.now();
      perfTaps = [...perfTaps.filter((t) => now - t < 3000), now];
      if (perfTaps.length < 5) return;
      perfTaps = [];
      const on = !perfMode();
      setPerfMode(on);
      toast(on ? "Frame rate read-out on" : "Frame rate read-out off");
      syncPerfHud();
    };
  for (const b of Array.from(
    document.querySelectorAll<HTMLButtonElement>(GRAPHICS_CHOICE),
  ))
    b.onclick = () => {
      const value = b.dataset.graphics as GraphicsSetting;
      setGraphicsSetting(value);
      syncUiEffects();
      // The Lobby's fighters follow at once (lobby-screen.ts).
      document.dispatchEvent(new Event("ea-graphics-change"));
      // Picking Auto again measures battles afresh too.
      if (value === "auto") battleQuality.reset(resetBattleQuality);
      for (const other of Array.from(
        document.querySelectorAll<HTMLButtonElement>(GRAPHICS_CHOICE),
      ))
        other.setAttribute("aria-checked", String(other === b));
      const note = document.querySelector(".prefs-graphics-note");
      if (note) note.innerHTML = graphicsNote(value);
      // The Plaza behind the dialog reloads at the new quality.
      if (plaza && plazaLow !== lowGraphics()) {
        wantedPlazaClosed = true;
        plaza.close();
        wantedPlazaClosed = false;
        syncHub();
      }
    };
}
/** A labelled slider with its value shown as a percentage beside the label. */
function prefSlider(
  id: string,
  label: string,
  value: number,
  range: { min: number; max: number; step: number },
) {
  return `<label class="prefs-slider"><span class="prefs-slider-label">${label}</span><output for="${id}" data-pref-for="${id}">${Math.round(value * 100)}%</output><input type="range" id="${id}" min="${range.min}" max="${range.max}" step="${range.step}" value="${value}"></label>`;
}
/** Keep every slider's percentage in step with its knob. */
function syncPrefOutputs(root: ParentNode) {
  for (const out of Array.from(
    root.querySelectorAll<HTMLOutputElement>("output[data-pref-for]"),
  )) {
    const input = document.getElementById(
      out.dataset.prefFor!,
    ) as HTMLInputElement | null;
    if (input) out.value = `${Math.round(Number(input.value) * 100)}%`;
  }
}
const syncDialogPrefs = () => syncPrefOutputs($<HTMLDialogElement>("dialog"));
/**
 * Settings: the gear opens it (owner, 28 Nov 2026: the gear's menu went).
 * Four tabs on its masthead, so each fits a phone held sideways without
 * scrolling (settings-screen.css):
 *
 * - Game: Sound on the left; on the right, Display in the hub (graphics,
 *   full screen where it applies, motion) or This match in a room or battle
 *   (practice tools, your skills, motion).
 * - Help: How to play, Controls, Getting started (in the hub) and Report a
 *   problem.
 * - Account (in the hub, signed in): your player card and Log out.
 * - About: the server while it isn't connected, the version, Instagram,
 *   Credits and the privacy policy.
 *
 * Leaving a room or a match stays in the footer, whatever the tab.
 */
type SettingsTab = "game" | "help" | "account" | "about";
const SETTINGS_TAB_LABEL: Record<SettingsTab, () => string> = {
  game: () => t("settings.tab.game"),
  help: () => t("settings.tab.help"),
  account: () => t("settings.tab.account"),
  about: () => t("settings.tab.about"),
};
/** The tab Settings opens on: the last one used this visit. */
let settingsTab: SettingsTab = "game";
function settingsTabs(): SettingsTab[] {
  // Logging out isn't for the middle of a match, nor before you are in.
  return !state && accountsUI?.account
    ? ["game", "help", "account", "about"]
    : ["game", "help", "about"];
}
/** A row of Settings: what it is, a line about it, and its button. The
 *  button shows one of the game's line icons, or a brand's own mark. */
function settingsAction(
  id: string,
  title: string,
  note: string,
  icon: IconName | { html: string },
  label: string,
) {
  const content =
    typeof icon === "string"
      ? iconLabel(icon, label)
      : `${icon.html}<span>${label}</span>`;
  return `<div class="st-row"><span class="st-row-text"><b>${title}</b><small>${note}</small></span><button type="button" id="${id}" class="secondary btn-secondary st-action">${content}</button></div>`;
}
/** Instagram's own mark in its own colours, so the row is known at a glance
 *  (owner, 28 Nov). Drawn as the website's Instagram link is, so the two
 *  match; its gradient's id is one nothing else in the page uses. */
const INSTAGRAM_ICON = `<svg class="button-icon st-brand-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="settings-ig-app" cx="0.3" cy="1.07" r="1.3"><stop offset="0" stop-color="#fdf497"/><stop offset="0.05" stop-color="#fdf497"/><stop offset="0.45" stop-color="#fd5949"/><stop offset="0.6" stop-color="#d6249f"/><stop offset="0.9" stop-color="#285aeb"/></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#settings-ig-app)"/><g fill="none" stroke="#fff" stroke-width="1.8"><rect x="5" y="5" width="14" height="14" rx="4"/><circle cx="12" cy="12" r="3.3"/></g><circle cx="16.4" cy="7.6" r="1.1" fill="#fff"/></svg>`;
/** A row that says something and has nothing to press. */
const settingsFact = (id: string, title: string, value: string) =>
  `<div class="st-row st-fact" id="${id}"><span class="st-row-text"><b>${title}</b></span><span class="st-value">${value}</span></div>`;
/** The server's line in About: there only while it isn't connected. */
function serverRow() {
  return connection.online
    ? ""
    : `<div class="st-row st-server" id="settings-server" role="status"><span class="st-row-text"><b>${t("settings.server")}</b><small>${t("settings.server.note")}</small></span><span class="st-value">${escape(connection.text)}</span></div>`;
}
function settingsMarkup(reduced: boolean) {
  // The game's own switch, off by default (reduced-motion.ts): the device's
  // accessibility setting no longer decides it (owner, 27 Nov 2026).
  const motion = `<div class="st-row"><span class="st-row-text"><b id="prefs-motion">${t("settings.motion")}</b><small>${t("settings.motion.note")}</small></span><button type="button" class="prefs-switch" id="settings-motion" role="switch" aria-labelledby="prefs-motion" aria-checked="${reduced}"><span>${onOff(reduced)}</span></button></div>`;
  const sound = `<section class="prefs-card st-card" aria-labelledby="prefs-sound"><h3 id="prefs-sound">${menuIcon("sound")}${t("settings.sound")}</h3>${prefSlider("music", t("settings.music"), audio.music, { min: 0, max: 1, step: 0.01 })}${prefSlider("effects", t("settings.effects"), audio.effects, { min: 0, max: 1, step: 0.01 })}${vibrationRow()}</section>`;
  let side: string;
  if (state) {
    // In a room: what this match offers, then motion.
    const practiceTools =
      state.practice && touch.enabled
        ? `<div class="st-row settings-quick-actions"><span class="st-row-text"><b>${t("settings.practice")}</b><small>${t("settings.practice.note")}</small></span><button id="settings-practice" class="secondary btn-secondary">${iconLabel("target", t("settings.practice.button"))}</button></div>`
        : "";
    const note = state.practice
      ? ""
      : `<p class="st-note">${t("settings.match.onlineNote")}</p>`;
    // What each of your skills does: on a phone there is no hover to read
    // it, and holding a skill button casts it.
    const skills = state.players.some((p) => p.id === myId)
      ? `<div class="st-row"><span class="st-row-text"><b>${t("settings.skills")}</b><small>${t("settings.skills.note")}</small></span><button id="settings-skills" class="secondary btn-secondary">${iconLabel("info", t("settings.skills.button"))}</button></div>`
      : "";
    side = `<section class="prefs-card st-card" aria-labelledby="prefs-match"><h3 id="prefs-match">${menuIcon("battle")}${t("settings.match")}</h3>${note}${practiceTools}${skills}${motion}</section>`;
  } else
    side = `<section class="prefs-card st-card" aria-labelledby="prefs-display"><h3 id="prefs-display">${menuIcon("fullscreen")}${t("settings.display")}</h3>${graphicsRow()}${fullscreenRow()}${languageRow()}${motion}</section>`;
  const appIcon = !state && isNativeApp() ? appIconCardHTML() : "";
  const game = `<div class="st-cols">${sound}${side}${appIcon}</div>`;
  const help = `<section class="prefs-card st-card st-list" aria-label="${t("settings.tab.help")}">${settingsAction("settings-howto", t("settings.howto"), t("settings.howto.note"), "help", t("common.open"))}${settingsAction("open-controls", touch.enabled ? t("settings.controls") : t("settings.controlsKeys"), touch.enabled ? t("settings.controls.touchNote") : t("settings.controls.keysNote"), touch.enabled ? "settings" : "keyboard", t("common.open"))}${!state ? settingsAction("settings-guide", t("settings.guide"), t("settings.guide.note"), "sparkle", t("common.open")) : ""}${settingsAction("settings-report", t("settings.report"), t("settings.report.note"), "report", t("settings.report.button"))}</section>`;
  const account = accountsUI?.account;
  const you = account
    ? `<section class="prefs-card st-card st-list" aria-label="${t("settings.tab.account")}">${settingsAction("settings-profile", escape(account.displayName), account.guest ? t("settings.profile.guestNote") : t("settings.profile.note"), "user", t("settings.profile.button"))}${settingsAction("settings-logout", t("settings.logout"), account.guest ? t("settings.logout.guestNote") : t("settings.logout.note"), "leave", t("settings.logout"))}</section>`
    : "";
  const about = `<section class="prefs-card st-card st-list" aria-label="${t("settings.tab.about")}">${serverRow()}${settingsFact("settings-version", t("settings.version"), BUILD_ID ? escape(BUILD_ID) : t("settings.version.dev"))}${settingsAction("settings-instagram", "Instagram", t("settings.instagram.note"), { html: INSTAGRAM_ICON }, t("common.open"))}${settingsAction("settings-credits", t("settings.credits"), t("settings.credits.note"), "star", t("common.open"))}${settingsAction("settings-privacy", t("settings.privacy"), t("settings.privacy.note"), "help", t("common.open"))}</section>`;
  const panes: Record<SettingsTab, string> = {
    game,
    help,
    account: you,
    about,
  };
  const tabs = settingsTabs();
  if (!tabs.includes(settingsTab)) settingsTab = "game";
  const tabRow = `<div class="settings-tabs" role="tablist" aria-label="${t("settings.title")}" data-dialog-head-tabs>${tabs.map((tab) => `<button type="button" role="tab" class="settings-tab" id="settings-tab-${tab}" data-settings-tab="${tab}" aria-controls="settings-${tab}" aria-selected="${tab === settingsTab}" tabindex="${tab === settingsTab ? 0 : -1}">${SETTINGS_TAB_LABEL[tab]()}</button>`).join("")}</div>`;
  const body = tabs
    .map(
      (tab) =>
        `<div class="settings-pane" id="settings-${tab}" role="tabpanel" aria-labelledby="settings-tab-${tab}"${tab === settingsTab ? "" : " data-pane-off inert"}>${panes[tab]}</div>`,
    )
    .join("");
  const leave = myId
    ? leaveButton()
    : watching
      ? `<button id="exit-room" class="secondary btn-secondary leave-button">${iconLabel("stop-watching", t("settings.stopWatching"))}</button>`
      : "";
  return `<div class="settings-screen st" data-tab="${settingsTab}"><h2>${t("settings.title")}</h2>${tabRow}${body}${leave ? `<div class="settings-actions">${leave}</div>` : ""}</div>`;
}
/** Show one of Settings' tabs (and remember it for the next time). */
function showSettingsTab(tab: SettingsTab, focus = false) {
  const box = $<HTMLDialogElement>("dialog");
  const screen = box.querySelector<HTMLElement>(".settings-screen");
  if (!screen) return;
  settingsTab = tab;
  screen.dataset.tab = tab;
  for (const b of Array.from(
    box.querySelectorAll<HTMLButtonElement>("[data-settings-tab]"),
  )) {
    const on = b.dataset.settingsTab === tab;
    b.setAttribute("aria-selected", String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  }
  for (const pane of Array.from(
    box.querySelectorAll<HTMLElement>(".settings-pane"),
  )) {
    // Out of sight but still taking room (settings-screen.css), and out of
    // reach of taps, the keyboard and screen readers.
    const off = pane.id !== `settings-${tab}`;
    pane.toggleAttribute("data-pane-off", off);
    pane.inert = off;
  }
  box.querySelector(".dialog-content")?.scrollTo({ top: 0 });
}
/** The server's state, for Settings → About (there only while it's off). */
const connection = { text: t("hub.connection.connecting"), online: false };
function setConnection(text = connection.text, online = false) {
  connection.text = text;
  connection.online = online;
  // About open: its line comes, goes or changes in place.
  const about = document.querySelector<HTMLElement>(
    "#settings-about > .st-list",
  );
  if (!about) return;
  about.querySelector("#settings-server")?.remove();
  about.insertAdjacentHTML("afterbegin", serverRow());
}
/** A switch's word: On or Off, in the player's language. */
const onOff = (on: boolean) => t(on ? "common.on" : "common.off");
/**
 * Settings → Display → Language (i18n/index.ts): the language by its own
 * name.
 */
function languageRow() {
  const name = LOCALES.find((l) => l.id === locale())!.name;
  return `<div class="st-row"><span class="st-row-text"><b id="prefs-language">${t("settings.language")}</b><small>${t("settings.language.note")}</small></span><button type="button" id="settings-language" class="secondary btn-secondary st-action" aria-describedby="prefs-language" lang="${locale()}">${iconLabel("language", name)}</button></div>`;
}
/** The Language list, from Settings or the front door's MENU: each
 *  language in its own words, the one in use marked; picking another loads
 *  the game again in it. Only Settings' list has a way back to Settings. */
function showLanguages(from: "settings" | "menu" = "settings") {
  const list = LOCALES.map(
    (l) =>
      `<li><button type="button" class="secondary btn-secondary lang-choice" data-locale="${l.id}" lang="${l.id}" aria-pressed="${l.id === locale()}">${l.name}</button></li>`,
  ).join("");
  dialog(
    `<div class="language-screen" data-dialog-size="s">${from === "settings" ? `<button type="button" class="quiet" id="language-back">${iconLabel("back", t("settings.title"))}</button>` : ""}<h2>${t("settings.language")}</h2><ul class="lang-list">${list}</ul></div>`,
  );
  const back = () =>
    from === "settings" ? showSettings() : $("close-dialog").click();
  if (from === "settings") $("language-back").onclick = back;
  for (const b of Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-locale]"),
  ))
    b.onclick = () => {
      const id = b.dataset.locale as Locale;
      if (id === locale()) return back();
      void setLocale(id); // Kept at once; the reload loads its lines.
      // Every screen in the new language at once, the Lobby behind this
      // one too: the game loads again (offered in the hub and at the front
      // door, never in a match, so nothing is lost).
      location.reload();
    };
}
/**
 * Settings → Sound → Vibration (owner, 25 Nov 2026): the buzz when hits land
 * (and the Plaza's fishing), on or off. In the Sound card so it is there in
 * a match too.
 */
function vibrationRow() {
  const on = vibrationOn();
  return `<div class="st-row"><span class="st-row-text"><b id="prefs-vibration">${t("settings.vibration")}</b><small>${t("settings.vibration.note")}</small></span><button type="button" class="prefs-switch" id="settings-vibration" role="switch" aria-labelledby="prefs-vibration" aria-checked="${on}"><span>${onOff(on)}</span></button></div>`;
}
function bindVibrationRow() {
  const button = document.getElementById("settings-vibration");
  if (!button) return;
  button.onclick = () => {
    const on = !vibrationOn();
    setVibration(on);
    button.setAttribute("aria-checked", String(on));
    button.querySelector("span")!.textContent = onOff(on);
    // A short buzz so you feel it's back on.
    if (on) rumble(40, 0.5);
  };
}
function bindMotionRow() {
  const button = document.getElementById("settings-motion");
  if (!button) return;
  button.onclick = () => {
    const on = !reducedMotionChoice();
    setReducedMotion(on);
    button.setAttribute("aria-checked", String(on));
    button.querySelector("span")!.textContent = onOff(on);
  };
}
function showSettings() {
  setSettingsOpen(true);
  dialog(settingsMarkup(reducedMotion));
  bindGraphicsCard();
  void bindAppIconCard(toast);
  for (const kind of ["music", "effects"] as const)
    $(kind).oninput = () => {
      audio.unlock();
      audio.set(kind, Number($<HTMLInputElement>(kind).value));
    };
  const box = $<HTMLDialogElement>("dialog");
  // Same function each time, so reopening Settings doesn't stack listeners.
  box.addEventListener("input", syncDialogPrefs);
  const practice = document.getElementById("settings-practice");
  if (practice)
    practice.onclick = () => {
      $<HTMLDialogElement>("dialog").close();
      setSettingsOpen(false);
      ($("practice-settings") as HTMLDetailsElement).open = true;
    };
  bindDisplayCard();
  bindVibrationRow();
  bindMotionRow();
  const tabs = box.querySelector<HTMLElement>(".settings-tabs");
  if (tabs) {
    tabs.onclick = (event) => {
      const tab = (event.target as Element).closest<HTMLElement>(
        "[data-settings-tab]",
      );
      if (tab) showSettingsTab(tab.dataset.settingsTab as SettingsTab);
    };
    // Arrow keys move between the tabs (the tablist pattern).
    tabs.onkeydown = (event) => {
      const step =
        event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      const all = settingsTabs();
      const next =
        all[(all.indexOf(settingsTab) + step + all.length) % all.length];
      showSettingsTab(next, true);
    };
  }
  const on = (id: string, run: () => void) => {
    const button = document.getElementById(id);
    if (button) button.onclick = run;
  };
  on("open-controls", showControls);
  on("settings-howto", () => showHowToPlay());
  on("settings-guide", openGuide);
  on("settings-report", () => accountsUI.showReport(reportContext()));
  on("settings-profile", () => {
    $<HTMLDialogElement>("dialog").close();
    void accountsUI.showProfile();
  });
  // The header's own log-out button asks a guest first (accounts.ts).
  on("settings-logout", () => {
    $<HTMLDialogElement>("dialog").close();
    document.getElementById("account-logout")?.click();
  });
  on("settings-instagram", () =>
    window.open(INSTAGRAM_URL, "_blank", "noopener"),
  );
  on("settings-credits", showCredits);
  on("settings-language", () => showLanguages());
  on("settings-privacy", () => window.open(PRIVACY_URL, "_blank", "noopener"));
  on("settings-skills", showSkills);
  on("exit-room", () => void leave());
}
/**
 * Settings → Display → Full screen, only where it applies (owner, 28 Nov
 * 2026): a switch where the browser can hide its bars; on an iPhone's
 * browser, which can't, the way to the Home Screen ("Want fullscreen?",
 * pwa.ts). Nothing in the app or when opened from the Home Screen: those
 * are full screen already (the app shows App icon instead).
 */
const fullscreenSupported = () =>
  !!document.documentElement.requestFullscreen &&
  document.fullscreenEnabled !== false;
function fullscreenRow() {
  if (isNativeApp() || runningStandalone()) return "";
  if (!fullscreenSupported())
    return `<div class="st-row"><span class="st-row-text"><b id="prefs-fullscreen">${t("settings.fullscreen")}</b><small>${t("settings.fullscreen.homeNote")}</small></span><button type="button" id="settings-fullscreen-how" class="secondary btn-secondary st-action" aria-describedby="prefs-fullscreen">${iconLabel("fullscreen", t("settings.fullscreen.how"))}</button></div>`;
  const on = !!document.fullscreenElement;
  // Where the browser offers to install the game (Chrome), the way to the
  // home screen too: it then opens like an app ("Want fullscreen?").
  const install = installAvailable()
    ? `<div class="st-row"><span class="st-row-text"><b id="prefs-install">${t("settings.install")}</b><small>${t("settings.install.note")}</small></span><button type="button" id="settings-install" class="secondary btn-secondary st-action" aria-describedby="prefs-install">${iconLabel("fullscreen", t("common.add"))}</button></div>`
    : "";
  return `<div class="st-row"><span class="st-row-text"><b id="prefs-fullscreen">${t("settings.fullscreen")}</b><small>${t("settings.fullscreen.note")}</small></span><button type="button" class="prefs-switch" id="settings-fullscreen" role="switch" aria-labelledby="prefs-fullscreen" aria-checked="${on}"><span>${onOff(on)}</span></button></div>${install}`;
}
function syncDisplayCard() {
  const button = document.getElementById("settings-fullscreen");
  if (!button) return;
  const on = !!document.fullscreenElement;
  button.setAttribute("aria-checked", String(on));
  button.querySelector("span")!.textContent = onOff(on);
}
document.addEventListener("fullscreenchange", syncDisplayCard);
function bindDisplayCard() {
  for (const id of ["settings-fullscreen-how", "settings-install"]) {
    const how = document.getElementById(id);
    if (how) how.onclick = showFullscreenHelp;
  }
  const button = document.getElementById("settings-fullscreen");
  if (!button) return;
  button.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      toast(t("settings.fullscreen.unavailable"), "warn");
    }
    syncDisplayCard();
  };
}
/** Settings → Your skills: the fighter you play now, with a way back. */
function showSkills() {
  const me = state?.players.find((p) => p.id === myId);
  if (!me) return showSettings();
  const c = CHARACTERS[me.character];
  const kit = kitOf(me.character, me.rites);
  // The icon goes by the English name (ability-icons.ts); the words are the player's.
  const row = (a: Ability, when: string) =>
    `<li class="sk-row"><span class="sk-icon">${abilityIcon(a.name)}</span><span class="sk-text"><b>${escape(skillName(a))}</b><small>${escape(when)}</small><span>${escape(skillText(a))}</span></span></li>`;
  const list = [
    row(c.basic, t("skills.basic")),
    ...kit.skills.map((a, i) =>
      row(
        a,
        i === ULT_SLOT
          ? t("skills.ultimate")
          : t("skills.slot", { n: i + 1, seconds: a.cooldown }),
      ),
    ),
  ].join("");
  dialog(
    `<div class="skills-screen"><button type="button" class="quiet" id="skills-back">${iconLabel("back", t("settings.title"))}</button><h2>${t("skills.title", { name: escape(c.name) })}</h2><ul class="sk-list">${list}</ul></div>`,
  );
  $("skills-back").onclick = showSettings;
}
/** Who and what made the game (opened from Settings, with a way back). */
function showCredits() {
  dialog(
    `<div class="credits-screen" data-dialog-size="m"><button type="button" class="quiet" id="credits-back">${iconLabel("back", t("settings.title"))}</button><h2>${t("misc.credits.title")}</h2><div class="credits-hero"><span class="credits-crest" aria-hidden="true"><svg viewBox="0 0 64 64"><defs><linearGradient id="credits-crest" x2="0" y2="1"><stop stop-color="#fff1a3"/><stop offset="1" stop-color="#d9a340"/></linearGradient></defs><path fill="url(#credits-crest)" fill-rule="evenodd" d="M32 2 42 21 62 32 43 43 32 62 21 43 2 32 21 21Zm0 14L16 32l16 16 16-16Z"/></svg></span><div><b>TussleTails</b><small>${t("misc.credits.tagline")}</small></div></div><div class="credits-grid"><section class="prefs-card"><h3>${menuIcon("user")}${t("misc.credits.world")}</h3><p>${t("misc.credits.worldText", { n: Object.keys(CHARACTERS).length })}</p></section><section class="prefs-card"><h3>${menuIcon("sound")}${t("misc.credits.music")}</h3><p>${t("misc.credits.musicText", { vcsl: '<a href="https://github.com/sgossner/VCSL" target="_blank" rel="noopener noreferrer">Versilian Community Sample Library</a>', vsco: '<a href="https://github.com/sgossner/VSCO-2-CE" target="_blank" rel="noopener noreferrer">VSCO 2 Community Edition</a>' })}</p></section><section class="prefs-card"><h3>${menuIcon("keyboard")}${t("misc.credits.built")}</h3><ul class="credits-tags">${["Phaser", "Socket.IO", "Express", "TypeScript", "Vite", "Supabase"].map((t) => `<li>${t}</li>`).join("")}</ul></section></div></div>`,
  );
  $("credits-back").onclick = showSettings;
}
/** Settings → Controls (see controls-screen.ts). */
function showControls() {
  setSettingsOpen(true);
  showControlsScreen({
    open: dialog,
    box: $<HTMLDialogElement>("dialog"),
    onBack: showSettings,
    padConnected: !!firstPad(),
    touch: touch.available,
  });
}
$("mobile-settings").onclick = showSettings;
$("battle-menu").onclick = showSettings;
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
/** Getting started again (Settings → Help, How to play's footer). */
function openGuide() {
  if (!accountsUI.ensurePlayer()) return;
  if (myId) return toast(t("hub.toast.finishRoomFirst"), "warn");
  $<HTMLDialogElement>("dialog").close();
  guide.reopen();
}
function helpControls(): HelpControls {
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
function showHowToPlay(topic: HelpTopicId = "basics") {
  const controls = helpControls();
  const inHub = !myId && !state && !watching && !!accountsUI?.account;
  helpState = {
    topic,
    device: controls.device,
    canTour: inHub,
    canGo: inHub,
  };
  dialog(howToPlayMarkup(helpState, controls));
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
/** A How to play card's Go: the screen it is about, from the hub. */
function helpGo(to: HelpGo) {
  if (myId) return toast(t("hub.toast.finishRoomFirst"), "warn");
  if (to === "plaza") return setHubScene("plaza");
  if (to === "practice") return void lobbyPlay("practice");
  if (hubScene !== "lobby") setHubScene("lobby");
  // The modes: PLAY's mode screen (play-modes.ts). Raids and the Spire
  // open straight (their cards say "Open Raids"), though the Lobby's only
  // way to them is PLAY's tiles now (6 Dec 2026).
  if (to === "play") return requestAnimationFrame(() => playModes("quick"));
  if (to === "controls") return showControls();
  lobbyAction(to);
}
/** Start it now (replay), or when it is due for a new account. */
function startTour(replay = false) {
  const account = accountsUI?.account?.id;
  if (!account || tour?.open) return;
  if (hubScene !== "lobby") setHubScene("lobby");
  // The Lobby lays itself out first (and glides in); then the tour.
  clearTimeout(tourTimer);
  tourTimer = setTimeout(
    () => {
      tourTimer = undefined;
      // A new guest answers their guest pass warning first; the tour
      // follows (owner, 22 Nov 2026: it opened over the warning).
      if (
        !lobby ||
        myId ||
        $<HTMLDialogElement>("dialog").open ||
        screenInFront() ||
        document.querySelector("[data-ui-confirm]") ||
        accountsUI?.guestWarningPending
      )
        return;
      tour = runTour({
        reduced: reducedMotion,
        onEnd: (result, reached) => {
          tour = undefined;
          saveTour(account, result);
          // Kept with the account too (another device won't show it), and
          // counted for the new-player funnel (docs/player-funnel.md).
          const end: TourEnd = {
            result,
            reached,
            steps: TOUR_STEPS.length,
            replay,
          };
          accountsUI.api("/api/account/tour", end).catch(() => {
            /* Kept on this device; the account learns next time. */
          });
        },
      });
    },
    replay ? 250 : 900,
  );
}
// The guest warning answered (Got it, or Save account and its card closed):
// the tour, if it is still due.
window.addEventListener("guest-warning-done", () => maybeStartTour());
// Save account opens the player card first: the tour once it closes.
document.addEventListener(PANEL_EVENT, () => {
  if (hubScene === "lobby" && !myId) {
    maybeStartTour();
    maybeShowUnlocks();
    maybeShowGift();
  }
});
/** A new account's first Lobby: the tour, once. */
function maybeStartTour() {
  const account = accountsUI?.account?.id;
  if (!account || tour?.open || tourTimer !== undefined) return;
  const journey = accountsUI.economy?.journey;
  const level = journey ? playerLevel(journey.xp).level : undefined;
  if (!tourDue(loadTour(account), level)) return;
  // This browser hasn't seen it end; ask the account (another device may
  // have), once, and decide when it answers. No answer: show it.
  if (tourAsked?.account !== account) {
    tourAsked = { account, answered: false };
    const asked = tourAsked;
    accountsUI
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
  startTour();
}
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

/** A fighter's rig mid-attack (a basic or skill pose); no rig, no attack. */
const attacking = (rig: FighterVisual | undefined) =>
  !!rig &&
  (rig.controller.state === "basic" ||
    rig.controller.state.startsWith("skill"));
function floorBake() {
  return Math.min(2, Math.max(1, Math.round(renderScale() * 4) / 4));
}
/**
 * Canvas pixels per CSS pixel. Phones have 2–3x screens; rendering at that density
 * keeps creatures, effects and text sharp. Capped at 2 to protect frame rate,
 * and at 1.25 at Low battle graphics (battle-quality.ts), below the 1.5
 * iPhones get at every level.
 */
function renderScale() {
  const density = Math.min(rendererDensity(), battleQuality.knobs().density);
  // Drawn by the processor (gpu-check.ts) at Low: every pixel costs CPU
  // time, so a large monitor draws the court a little softer rather than
  // lag. The HUD, names and controls are page elements and stay sharp.
  if (!softwareRendering() || battleQuality.current() !== "low") return density;
  const fit = Math.sqrt(SOFTWARE_BATTLE_PIXELS / Math.max(1, arenaCssArea));
  return Math.max(0.6, Math.min(density, Math.floor(fit * 20) / 20));
}
/**
 * Most battle canvas pixels on a browser without a graphics card at Low: a
 * 1366×768 screen's arena keeps one pixel per CSS pixel, a 1920×1080 one
 * draws at 0.8 (measured: 9.4 → 11.4 fps on a CPU-drawn 1920×1080 browser).
 */
const SOFTWARE_BATTLE_PIXELS = 1_100_000;
/** The arena box's CSS area, measured when the renderer is sized (never per frame). */
let arenaCssArea = 0;
/** Size the drawing buffer to the arena box at device resolution. */
function fitRenderer() {
  if (!gameInstance) return;
  arenaCssArea = $("game").clientWidth * $("game").clientHeight;
  const parent = $("game"),
    dpr = renderScale();
  fitDesktopBattleHud($("battle"));
  // Anchor desktop HUD and controls to the displayed court, including letterboxing.
  const frame = parent.parentElement!.getBoundingClientRect();
  const battle = $("battle").getBoundingClientRect();
  const raidHud = document.getElementById("raid-hud");
  setRaidCameraHudBottom(
    state?.raid && raidHud && !raidHud.hidden
      ? Math.max(0, raidHud.getBoundingClientRect().bottom - frame.top + 6) *
          dpr
      : 0,
  );
  // Measured now, with the page just laid out (the reads above), so no
  // frame has to.
  keepControlSides();
  $("battle").style.setProperty("--desktop-arena-width", `${frame.width}px`);
  $("battle").style.setProperty(
    "--desktop-arena-top",
    `${frame.top - battle.top}px`,
  );
  $("battle").style.setProperty(
    "--desktop-arena-bottom",
    `${battle.bottom - frame.bottom}px`,
  );
  const width = Math.max(1, Math.round(parent.clientWidth * dpr)),
    height = Math.max(1, Math.round(parent.clientHeight * dpr));
  const scale = gameInstance.scale;
  // Outside HUD placement can move the canvas without changing its pixel size.
  // Keep mouse aim aligned with its new position in that case too.
  scale.updateBounds();
  if (
    scale.width === width &&
    scale.height === height &&
    scale.zoom === 1 / dpr
  )
    return;
  scale.setZoom(1 / dpr);
  scale.resize(width, height);
}
/** When this battle renderer started loading (for reportBattleLoad). */
let battleLoadStarted = 0;
/** When a battle began waiting for Phaser to load, if it is waiting (else 0). */
let phaserWaitStarted = 0;
/** When this renderer's scene reached preload() and create() (reportBattleLoad). */
const battleLoadMarks = { preload: 0, create: 0 };
/**
 * How long the briefing holds "I'm ready" back while the arena loads:
 * until nothing new has loaded for ARENA_WAIT_MAX_MS (arena-wait.ts).
 */
const arenaWait = new ArenaWait();
/**
 * What ArenaScene (battle/arena-scene.ts) uses of main.ts, handed over once,
 * here, after the last of them is made and before any battle can start.
 */
const arenaSceneDeps = {
  audio,
  allAbilities,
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
  coach,
  attacking,
  battleLoadMarks,
  arenaWait,
  moundChurn,
  raidAttackKey,
  measureRaidControls,
  desktopFill,
  controlSidesNow,
  scheduleBattleLayout,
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
};
export type ArenaSceneDeps = typeof arenaSceneDeps;
bindArenaScene(arenaSceneDeps);
/**
 * How far this device is with the arena, 0 to 1, for the Reveal's bar: the
 * engine first, then each fighter on the court. 1 once arenaLoading is done.
 */
function arenaProgress(s: Snapshot) {
  if (!arenaLoading(s)) return 1;
  if (!scene) return 0.05;
  const { ready, total } = scene.fighterProgress(s);
  // An illustrated raid floor still on its way counts as one more piece.
  const floor = scene.floorPending.size ? 1 : 0;
  return 0.2 + (0.75 * ready) / Math.max(1, total + floor);
}
/**
 * The battle renderer is still loading these fighters (or Phaser itself,
 * which loads after the first screen), or the rest a fight needs
 * (matchWarm). Never blocks for good: no renderer (nothing to wait for),
 * or nothing new loaded for ARENA_WAIT_MAX_MS, lets the player confirm
 * anyway (arena-wait.ts).
 */
function arenaLoading(s: Snapshot) {
  if (
    (!gameInstance && !phaserWaitStarted) ||
    (scene?.fightersReady(s) && !scene.floorPending.size && matchWarm(s))
  ) {
    arenaWait.done();
    return false;
  }
  // How far the load is: the engine, then the scene's own, then the music.
  const mark = !scene
    ? gameInstance
      ? "engine"
      : "kit"
    : `${scene.loadMark(s)} ${audio.prepared(matchMusic(s))} ${audio.idle}`;
  const loading = arenaWait.holds(performance.now(), mark);
  if (loading) watchArenaLoad();
  return loading;
}
/**
 * The rest of what the fight draws and plays is made too, behind the same
 * loading screen (owner, 8 Dec: nothing may load in a match; a longer load
 * is fine): every facing of an all-fighter Skin restyled, each pet's
 * picture and parts, and the match's music decoded (it is asked for here
 * as well: a room entered straight into its briefing never showed in the
 * Lobby, where the music used to be asked for). arenaLoading's cap covers
 * all of it: none can hold a match back for good.
 */
function matchWarm(s: Snapshot) {
  if (!scene) return true;
  // The match's songs decoded, and none still decoding (one from launch,
  // audio.ts warm): no decode in the fight.
  const music = matchMusic(s);
  const tuned = audio.prepared(music) && audio.idle;
  // (Asked again each time is one request: a load on its way is shared,
  // and one that failed counts as prepared until the next room.)
  if (!tuned) audio.prepare(music);
  if (!scene.restyleAhead(s, 0) || !scene.petsReady()) return false;
  // The match's songs are decoded before it starts, so a fight never opens
  // quiet for a decode still under way (9 Dec). Only arenaLoading's cap
  // (ARENA_WAIT_MAX_MS with nothing new loaded) ends the wait; a song that
  // failed to load counts as ready (that fight is quiet, as on a browser
  // that can't decode AAC).
  return tuned;
}
let arenaLoadWatch = 0;
/**
 * While the arena loads, draw the battle's overlays again a few times a
 * second, and once more when it is ready: a briefing's "I'm ready" and the
 * Reveal say how far the load is and open when it ends. Only the server's
 * next snapshot did that before, and a quiet room sends few of them: with
 * none, the button stayed on "Loading the arena" (the Spire's briefing,
 * when the battle kit arrived after the room opened).
 */
function watchArenaLoad() {
  if (arenaLoadWatch) return;
  arenaLoadWatch = window.setInterval(() => {
    const live = !!state && state.phase !== "lobby";
    // (renderBattle asks arenaLoading again, which keeps this one watch.)
    if (live) renderBattle();
    if (!live || !arenaLoading(state!)) {
      window.clearInterval(arenaLoadWatch);
      arenaLoadWatch = 0;
    }
  }, 250);
}
/**
 * At the end of a match, tell the server how smoothly it ran on this device
 * ("arena-perf" in its log): frame rate, slowest frames, stutter, graphics
 * level. Technical numbers only (battle-perf.ts).
 */
function reportBattlePerf() {
  const summary = battlePerf.summary();
  const detail = battlePerf.detail();
  const net = netMeter.summary();
  battlePerf.reset();
  netMeter.reset();
  const leadMs = leadSeen.frames
    ? Math.round((leadSeen.sum / leadSeen.frames) * 1000)
    : undefined;
  leadSeen.sum = leadSeen.frames = 0;
  const errors = matchErrors;
  setMatchErrors(0);
  drawnSelf.length = 0;
  if (summary.seconds < PERF_MIN_SECONDS || !myId || !connected) return;
  const nav = navigator as Navigator & { deviceMemory?: number };
  socket.emit("battle-perf", {
    ...summary,
    ...net,
    quality: battleQuality.current(),
    setting: graphicsSetting(),
    density: renderScale(),
    ...(typeof nav.deviceMemory === "number"
      ? { memory: nav.deviceMemory }
      : {}),
    ...(nav.hardwareConcurrency ? { cores: nav.hardwareConcurrency } : {}),
    ...(lastPing !== undefined ? { ping: Math.round(lastPing) } : {}),
    ...(leadMs !== undefined ? { lead: leadMs } : {}),
    ...deviceKind(),
    ...connectionKind(),
    build: BUILD,
    errors,
    ...(softwareRendering() ? { gpu: "software" as const } : {}),
    ...(screenHz(battleFrames) ? { hz: screenHz(battleFrames) } : {}),
    shell: appShell(nativePlatform(), deviceKind().app),
    ...deviceModel(nativeDeviceInfo(), {
      width: window.screen.width,
      height: window.screen.height,
      dpr: window.devicePixelRatio,
    }),
    ...detail,
  });
}
/**
 * Tell the server how long the arena took to load on this device, once per
 * renderer, so slow phones show up in the server log ("arena-load").
 */
function reportBattleLoad(fighters: number) {
  const started = battleLoadStarted;
  battleLoadStarted = 0;
  if (!started || !myId || !connected) return;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const now = performance.now();
  socket.emit("battle-loaded", {
    ms: Math.min(600_000, Math.round(now - started)),
    fighters,
    ...(typeof nav.deviceMemory === "number"
      ? { memory: nav.deviceMemory }
      : {}),
    ...(nav.hardwareConcurrency ? { cores: nav.hardwareConcurrency } : {}),
    // Which part was slow, and on what (an Android phone took 0.9-1.8 s
    // where an iPhone took 0.2-0.35 s, Nov 2026).
    ...loadPhases(started, battleLoadMarks, now),
    density: renderScale(),
    build: BUILD,
    ...deviceKind(),
  });
}
/**
 * Opening a battle on an iPhone or a phone with 4 GB or less: forget the
 * Plaza's baked sprites first. The Plaza has closed by now, but its sprite
 * cache lives on (~37 MB of canvases once the Plaza was visited) and would
 * sit beside the battle's floor and textures until the phone ends the page.
 * The sprites are painted again on the next visit (the ground is painted
 * again after a battle on every phone anyway).
 */
function releaseHubArt() {
  if (!memoryShortInBattle()) return;
  // If the Plaza has not loaded this session the cache holds nothing.
  worlds.loaded("plaza")?.hubGfx.release();
}
function ensureBattleRenderer() {
  if (gameInstance || $("game").clientWidth < 1 || $("game").clientHeight < 1)
    return;
  // Phaser loads after the first screen (phaser-runtime.ts); a battle that
  // comes before the hub's warm-up finished waits for it, then asks again.
  if (!phaser()) {
    // The wait counts towards the battle's load time (reportBattleLoad).
    phaserWaitStarted ||= performance.now();
    void loadPhaser().then(
      () => {
        ensureBattleRenderer();
        // No renderer after all (the battle closed meanwhile): a later one
        // starts its own count.
        phaserWaitStarted = 0;
      },
      (error: unknown) => {
        phaserWaitStarted = 0;
        console.error("The battle renderer could not load.", error);
      },
    );
    return;
  }
  const Phaser = Ph;
  battleLoadStarted = phaserWaitStarted || performance.now();
  phaserWaitStarted = 0;
  battleLoadMarks.preload = battleLoadMarks.create = 0;
  releaseHubArt();
  // Effects, rings and auras are Graphics paths redrawn every frame: draw
  // them without Phaser's per-point garbage (graphics-render.ts).
  kit.installGraphicsRenderer(Phaser);
  arenaCssArea = $("game").clientWidth * $("game").clientHeight;
  const dpr = renderScale();
  gameInstance = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    backgroundColor: "#1e3557",
    scale: {
      // Buffer = arena box × device pixel ratio, displayed at CSS size via zoom.
      mode: Phaser.Scale.NONE,
      width: Math.round($("game").clientWidth * dpr),
      height: Math.round($("game").clientHeight * dpr),
      zoom: 1 / dpr,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [ArenaScene],
    // The battle uses no Phaser Pre/Post FX. Left on, Phaser keeps a stack of
    // screen-sized render targets for them anyway (tens of MB of GPU memory,
    // which an older iPhone runs out of).
    disablePreFX: true,
    disablePostFX: true,
    // CSS zoom compensates for DPR; it must not enable Phaser's pixel-art mode.
    render: { pixelArt: false, antialias: true },
    // The camera maps the authoritative 1600x900 world onto the buffer.
    // Several fingers at once: the joystick's thumb takes one of Phaser's
    // pointers, so a court tap to lock a target needs another
    // (tests/visual/tap-target.spec.ts fails with one).
    input: { activePointers: 4 },
    // No Phaser sound: every sound plays through audio.ts. Left on, each
    // battle made a second AudioContext, which on an iPhone suspended and
    // resumed itself on every return from the background (Phaser's own iOS
    // fix) and threw once the battle had closed it (11 Dec).
    audio: { noAudio: true },
    // A 120 Hz phone draws the battle at about 60 frames a second, like
    // every other screen (frame-cap.ts): half the drawing for no visible
    // loss, so its graphics chip stays cool and the battle does not stutter.
    callbacks: {
      postBoot: (game) => {
        battleFrames = capGameFrames(game);
        // The camera's background is the canvas's clear colour, not a
        // full-screen rectangle drawn over it (camera-clear.ts).
        kit.clearWithCameraBackdrop(
          game.renderer as unknown as Parameters<
            typeof kit.clearWithCameraBackdrop
          >[0],
          () => {
            const s = game.scene.scenes[0];
            const status = s?.sys.settings.status ?? -1;
            return s?.sys.settings.visible &&
              status >= Phaser.Scenes.LOADING &&
              status < Phaser.Scenes.SLEEPING
              ? s.cameras?.cameras[0]
              : undefined;
          },
        );
      },
    },
  });
  // Our own work per frame, for the match report (frameWork).
  let stepStart = 0;
  gameInstance.events.on(Phaser.Core.Events.PRE_STEP, () => {
    stepStart = performance.now();
  });
  gameInstance.events.on(Phaser.Core.Events.POST_RENDER, () => {
    if (stepStart) setFrameWork(performance.now() - stepStart);
  });
  // A player can return home while the first texture load is still finishing.
  gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);
  gameInstance.events.on(Phaser.Core.Events.RESUME, syncBattleLoop);
  addEventListener("resize", fitRenderer);
  // The arena box also changes when the HUD or skill bar changes height.
  battleResizeObserver = new ResizeObserver(scheduleBattleLayout);
  battleResizeObserver.observe($("game"));
  kit.watchRendererLifecycle(
    gameInstance,
    () => !$("battle").hidden,
    fitRenderer,
  );
}
/** A hidden battle canvas must not compete with the menu or Shop preview. */
function syncBattleLoop() {
  if (!gameInstance) return;
  const Phaser = Ph;
  scene?.syncInputClock();
  if ($("battle").hidden) {
    scene?.stopInputClock();
    // Sleeping retains every fighter and arena texture. Release them before
    // opening the hub or the Shop so iOS does not have to evict the whole web app.
    const previous = gameInstance;
    gameInstance = undefined;
    setScene(undefined);
    battleResizeObserver?.disconnect();
    battleResizeObserver = undefined;
    window.removeEventListener("resize", fitRenderer);
    // Phaser never releases its WebGL context: hand it back explicitly once
    // the game has torn down (destroy runs on its next step), or every
    // battle leaves a context and its buffers until garbage collection, and
    // Safari limits both. The renderer watcher has detached by then.
    // Something still holds each old battle canvas after Phaser removes it
    // (measured: one more per battle), so shrink it too, as Phaser's own
    // CanvasPool does: whatever keeps it then keeps a 1×1 canvas. Phaser
    // never pools WebGL canvases, so a later battle can't be handed this one.
    const gl = (previous.renderer as { gl?: WebGLRenderingContext | null }).gl;
    if (gl)
      previous.events.once(Phaser.Core.Events.DESTROY, () => {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        const canvas = gl.canvas;
        if (canvas instanceof HTMLCanvasElement)
          canvas.width = canvas.height = 1;
      });
    previous.destroy(true);
    if (previous.isRunning && !previous.loop.running) previous.loop.wake();
  } else if (gameInstance.isRunning && !gameInstance.loop.running)
    gameInstance.loop.wake();
}
// The startup curtain (docs/loading-screens.md): one loading screen from
// the first frame until the first screen is complete underneath.
function startupStage(): StartupStage {
  if (screen.startsWith("gate:")) {
    const status = screen.split(":")[1];
    if (status === "loading")
      return accountsUI?.account ? "profile" : "account";
    return status === "connecting" ? "connecting" : "gate";
  }
  if (screen || document.body.classList.contains("battle-active"))
    return accountsUI?.fromCopy ? "provisional" : "scene";
  return "account";
}
startStartupCurtain(startupStage);
accountsUI = new AccountUI({
  selectedCharacter: () => selected,
  giftState,
  openGift: () => showGift(true),
  reportPhoto: (photo, name) => reportPhoto(photo, name),
  // Match history's "Play the Hard bot again": the bot bar's own start.
  playBot: (level) => void lobbyPlay(`bot-${level}`),
  chooseFighter: (id) => {
    if (id === selected) return;
    setSelected(id);
    rememberHomeFighter(id);
    renderMenu();
    syncHub();
  },
  // Logged in on another device: its last pick, unless a room holds yours.
  restoreFighter: (id) => {
    if (id === selected || state) return;
    setSelected(id);
    rememberHomeFighter(id);
    renderMenu();
    syncHub();
  },
  toLobby: () => setHubScene("lobby"),
  // On the Plaza your card opens over it, not back in the Lobby.
  profileHost: () =>
    hubScene === "plaza" && document.body.dataset.hubScene === "plaza"
      ? (document.querySelector<HTMLElement>(".plaza-layer") ?? undefined)
      : undefined,
  openDialog: dialog,
  startRaid: (boss, options) => void startRaid(boss, options),
  startSpire: (options) => void startSpire(options),
  // Back from Raids or the Spire opened from PLAY: PLAY again, unless it
  // can't open now (a coached first match, a party member who follows).
  playModes: (tab) => {
    const g = guide.view();
    const size = party?.members.length ?? 0;
    if ((g.active && !g.done.bot) || (size > 1 && !partyLeader())) return;
    playModes("quick", tab);
  },
  raidParty: () => {
    const me = accountsUI.account?.id;
    return {
      party:
        party && party.members.length > 1
          ? party.members.map((m) => ({
              id: m.id,
              name: m.name,
              character: (Object.hasOwn(CHARACTERS, m.character)
                ? m.character
                : "voltkit") as CharacterId,
              leader: m.id === party!.leader,
              me: m.id === me,
            }))
          : [],
      leader: !party || party.members.length < 2 || partyLeader(),
      inRoom: !!myId,
    };
  },
  askToJoin: (playerId) => askToJoinParty(playerId),
  inviteToParty: async (playerId) => {
    const reply = await request("party-invite", {
      playerId,
      character: selected,
    });
    if (reply.ok) partyCharacterSent = selected;
    if (inviteStands(reply)) noteInviteSent(playerId, false);
    return { ok: !!reply.ok, error: reply.error };
  },
  invitedFriends,
  startAdventure: (mode) => void startAdventure(mode),
  joinRoom: (code) => void joinByCode(code),
  friendsRoom: () => ({
    code: myId && state?.phase === "lobby" ? state.code : undefined,
    canCreate: !myId && !watching,
    canInvite:
      !!myId &&
      state?.phase === "lobby" &&
      !state.practice &&
      !state.vsBot &&
      state.players.length < ((state.mode ?? "duel") === "duel" ? 2 : 4),
  }),
  inviteFriend: async (playerId) => {
    const reply = await request("room-invite", { playerId });
    if (inviteStands(reply)) noteInviteSent(playerId, true);
    return reply;
  },
  // In a private room Friends takes the picker's place; closing it brings
  // the picker back (UI remodel step 6).
  messageFriend: (id, name) => chat.openFriend(id, name),
  friendsHost: () =>
    myId && !watching
      ? ($("menu").querySelector<HTMLElement>(":scope > .room-screen") ??
        undefined)
      : undefined,
  onFriendsClosed: () => {
    if (myId && !watching && $("menu").querySelector(":scope > .room-screen"))
      renderRoom(false);
  },
  watchRoom: (code) => {
    if (myId) return toast(t("hub.toast.leaveRoomFirst"), "warn");
    void watchRoom(code);
  },
  notify: toast,
  announce: (list) => announcements.receive(list),
  beforeSignOut: async () => {
    roomInvites.clear();
    if (plaza) {
      wantedPlazaClosed = true;
      plaza.close();
      wantedPlazaClosed = false;
    }
    if (myId) await leave(false);
  },
  onSession: (token, accountId) => {
    const attempt = ++authConnectionAttempt;
    if (!token) roomInvites.clear();
    // Signed out: this device stops getting the last player's notifications.
    if (!token) void turnPushOff();
    if (!token || (accountId && accountId !== replacedAccount)) {
      setReplacedAccount(null);
      sessionStorage.removeItem("arena-session-replaced");
    }
    const previous = (
      socket.auth as { accessToken?: string | null } | undefined
    )?.accessToken;
    socket.auth = socketAuth(token);
    if (replacedAccount) return;
    // Already connecting or connected with this login: nothing to do. A
    // second connect() while the first waits for the server sends the
    // CONNECT again on the same connection, which the server once took for
    // another device ("Playing on another device" on the sign-up
    // confirmation link, which announces the login twice; 25 Nov 2026).
    if (previous === token && socket.active) return;
    if (previous !== token) socket.disconnect();
    void waitForServer()
      .then(() => {
        // A sign-out/auth switch cancels older attempts. Token refreshes keep
        // this attempt and connect with the latest token in socket.auth.
        if (!replacedAccount && authConnectionAttempt === attempt)
          socket.connect();
      })
      .catch(() => {
        /* The startup panel owns the retry action. */
      });
  },
  onToken: (token) => {
    // Keep the live connection's login fresh (tokens expire hourly) and use
    // the new token if the socket ever has to reconnect.
    socket.auth = socketAuth(token);
    if (socket.connected) socket.emit("token", { token });
    // A connection the server refused or closed (an hour-old token on a
    // phone waking up) never retries by itself: without this, a player sat
    // in the game offline to their friends until they reloaded.
    // Not while closed for the background: coming back reconnects.
    else if (!replacedAccount && !socket.active && !backgroundExit.away)
      socket.connect();
  },
  onChange: () => {
    loadMastery();
    rosterScreen?.refresh();
    // The account's level arrived: the iPhone beta may be due (from level 2).
    iphoneBeta.sync();
    // Re-render only when something the menu shows actually changed.
    const shown = JSON.stringify([
      accountsUI?.account ?? null,
      !!accountsUI?.session,
      accountsUI?.checked,
      accountsUI?.raidLook ?? null,
      accountsUI?.raidClears ?? null,
      accountsUI?.economy?.looks ?? null,
      accountsUI?.economy?.journey ?? null,
      accountsUI ? (lobbySpire()?.key ?? null) : null,
      // The pet that stands with your fighter (Take along in the Shop).
      accountsUI?.companion ?? null,
    ]);
    // Your den, and the one the server has (accounts.ts chooseDen): only
    // the Lobby's stage and what your party is told follow them, so a den
    // tapped in the picker changes those in place. The whole menu drawn
    // again for it was most of the wait between the tap and the den
    // (owner, 9 Dec: switching dens had a delay).
    const dens = JSON.stringify([
      accountsUI?.dens ?? null,
      accountsUI?.denSaved ?? null,
    ]);
    const denChanged = dens !== densShown;
    densShown = dens;
    // An open den sheet shows your new dens, level and coins.
    refreshDenPicker(denHooks);
    if (shown === accountShown) {
      if (denChanged && (!state || state.phase === "lobby")) renderMenu();
      return;
    }
    accountShown = shown;
    if (!state || state.phase === "lobby") {
      setScreen("");
      renderMenu();
    } else renderBattle();
  },
});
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
