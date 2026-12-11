// First: before any schema parses (zod-jitless.ts).
import { windChevrons } from "./wind-band";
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
import {
  RaidCamera,
  raidFrame,
  underControls,
  controlSidesRetry,
  type ControlSides,
  type ScreenRect,
} from "./raid-camera";
import { AllyBearings } from "./ally-bearings";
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
import { BattleInputClock } from "./battle-input-clock";
import { correctionCause } from "./networking/correction-cause";
import { PerfOverlay } from "./perf-overlay";
import { syncPerfHud } from "./perf-hud";
import { addCanvasTexture } from "./canvas-texture";
import {
  setHudText,
  setHudAttribute,
  setHudStyle,
  setHudHidden,
  sweepPercent,
} from "./hud-dom";
import { roundLabel } from "./round-label";
import { viewportHeight, viewportLandscape } from "./viewport-size";
import { RoomInvites } from "./room-invites";
import { AnnouncementBanner } from "./announcements";
import { moveTo, newAddress } from "./domain-move";
import { serverNow } from "./server-clock";
import { PvpSpectator } from "./pvp-spectator";
import {
  carryCurrent,
  newestStep,
  predictFighter,
  raidCarry,
  serverSteps,
  stepRaidCarry,
  type RaidCarry,
} from "./predict-fighter";
import { startPingBadge } from "./ping-badge";
import { TargetLock, drawTargetReticle, type Targetable } from "./target-lock";
import {
  aimPoint,
  aimSpec,
  courtDirection,
  drawAimGuide,
  pickNear,
  SKILL_INPUT_BUFFER,
  type AimSpec,
} from "./touch-aim";
import {
  CastPredictor,
  canBasic,
  canCastSkill,
  canDash,
  type CastAction,
} from "./cast-prediction";
import {
  isIOSDevice,
  memoryShortInBattle,
  rendererDensity,
} from "./render-budget";
import {
  groundHeight,
  WORLD_ART,
} from "../../../packages/shared/src/world-art";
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
import { segmentClear } from "../../../packages/shared/src/raid-volley";
import { arcadeWeek, ARCADE_EVENTS } from "../../../packages/shared/src/arcade";
import { stormTarget } from "./storm-twins-controls";
import { raidTargets } from "./raid-targets";
import { prismatailAim } from "./prismatail-controls";
import { dreamRuneKey } from "./somnara-controls";
import { battleMusic, matchMusic } from "./battle-music";
import { closeOnOutsideTap, setDialogContent } from "./dialog";
import { updateMenuShell } from "./menu-shell";
import { parse, patch } from "./ui/patch";
import { pickRoomMarkup, type PickPet } from "./screens/pick-room-view";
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
import { LobbySelection, shownPick } from "./lobby-selection";
import { setupBattleDock } from "./battle-dock";
import type { FighterVisual } from "./animation/pipeline";
import type { PetFollower } from "./pets/pet-follow";
import { petSvgById } from "./pets/pet-art";
import { rigAssets, skinSuffix } from "./animation/assets";
import {
  addPrepaintedLayers,
  forgetPrepainted,
  holdFighterPrepaint,
  syncFighterPrepaint,
} from "./fighter-prepaint";
import type { ArtNode } from "./rig-health";
import type { PillarRig } from "./raid-grumble-pillars-rig";
import {
  FighterLoading,
  neededFighters,
  neededLooks,
  type FighterLook,
} from "./animation/fighter-loading";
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
import { fighterSkillColor, wornArt } from "./skins/skin-art";
import { drawCollectionAura } from "./skins/collection-fx";
import { battleAuraScale } from "./shop-preview-layout";
import { lowHealthNow } from "./low-health";
import { BATTLE_GROUND_FLAT, footprintScale, groundDrop } from "./ground";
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
import {
  afterPhaser,
  kit,
  loadPhaser,
  phaser,
  whenPhaser,
} from "./phaser-runtime";
import { io } from "socket.io-client";
import {
  CHARACTERS,
  OBSTACLES,
  RING,
  ringRadius,
  CROWN,
  TEAMUP,
  giftFrom,
  RUSH,
  rushGoals,
  EX,
  MUTATORS,
  MUTATOR_RULES,
  roundsNeeded,
  introRounds,
  RULES,
  STATUS_RULES,
  ULT_SLOT,
  PET_POWERS,
  PET_SKIN_BY_ID,
  PETS,
  ARENAS,
  COMBOS,
  DEBUFFS,
  hazardIn,
  inHazard,
  windBlowing,
  type Hazard,
  wallsAt,
  layoutOf,
  arenaInfo,
  type CourtLayout,
  ABILITY_IDS,
  shiftingRisesIn,
  shiftingUp,
  currentObstacles,
  blocked,
  useObstacles,
  useSpeedScale,
  type ArenaId,
  RITE_BY_ID,
  RITE_RULES,
  kitOf,
  allySkill,
  cycloneBlades,
  skillReady,
  unpackSnapshot,
  MetaCache,
  type SnapshotMeta,
  type WireSnapshot,
  type Ability,
  type AbilityKind,
  type CharacterId,
  type Fighter,
  type Input,
  type Reply,
  type FillMode,
  type Snapshot,
  type Zone,
  maxHealth,
  basicInterval,
  MOSS,
  PLATES,
  platesOf,
} from "../../../packages/shared/src/index";
import { AudioManager } from "./audio";
import { InterpolationBuffer } from "./networking/interpolation";
import { followSnapshots } from "./networking/snapshot-stream";
import { socketAuth } from "./networking/client-caps";
import {
  LocalTimeline,
  ShotTimeline,
  ImpactPrediction,
  leadProjectile,
  type ShotTarget,
  zoneClock,
} from "./networking/timeline-lead";
import { rankChip, rankChipKey, rankNews } from "./rank-chip";
import {
  AccountUI,
  forgetKeptSession,
  keptSession,
  remembersSession,
} from "./accounts";
import { canvasBody } from "./canvas-fonts";
import { FRAME_MS_MAX, frameTime } from "./frame-time";
import { ArenaWait, restyleBudget } from "./arena-wait";
import { framedAvatar, identityPortrait, portraitAvatar } from "./portraits";
import {
  calloutX,
  ultimateFeel,
  ultimateRole,
  ultimateZoomAt,
  type UltimateFeel,
} from "./ultimate-moment";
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
import {
  FollowCamera,
  screenToWorld,
  outsideView,
  type CameraView,
} from "./follow-camera";
import { updateNameplate, updateNameplateHealth } from "./player-nameplate";
import { fighterPack } from "./animation/pack-config";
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
import type { RosterData } from "./screens/roster-view";
import { showRewardReveal, takeNewRewards } from "./reward-reveal";
import {
  SKILL_ACTIONS,
  SkillCaster,
  actionFor,
  actionLabel,
  assistAim,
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
import {
  KO_FEEL,
  hitFeel,
  hitStrength,
  rumble,
  setVibration,
  vibrationOn,
} from "./game-feel";
import { battleNumber } from "./battle-numbers";
import {
  reducedMotion as reducedMotionChoice,
  reducedMotionQuery,
  setReducedMotion,
} from "./reduced-motion";
import { captureInvite, clearInvite, pendingInvite } from "./invite";
import { lockScrollWhileOpen, setScrollLock } from "./scroll-lock";
import { watchMenuMotion } from "./menu-motion";
import {
  HONOR_REWARDS,
  MASTERY_TIERS,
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
  ECHO_SKILL_COLOR,
  spireEchoTint,
  drawEliteCrown,
  echoShown,
} from "./spire-art";
import {
  SPIRE_PARTY,
  SPIRE_ZONES,
  spireZoneStart,
} from "../../../packages/shared/src/spire";
import { spireCourtWalls } from "../../../packages/shared/src/spire-court";
import type { SpireCourtView, SpireCourtRig } from "./spire-court-rig";
import { loadSpireSeen, spireLobbyCard } from "./spire-nudge";
import type { IllustratedRaidFloor } from "./raid-arena-art";
import type { LayerAt } from "./raid-layers";
import type { CourtId } from "./arena-courts";
import {
  RITE_EFFECTS,
  riteEffect,
  riteEffectLabel,
  riteIcon,
} from "./rite-icons";
import { ConnectionWatch, dropMessage } from "./connection-loss";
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
/** Script errors during the match, for its battle-perf report. */
let matchErrors = 0;
addEventListener("error", () => matchErrors++);
addEventListener("unhandledrejection", () => matchErrors++);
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
let battleStill: boolean | undefined;
/** The canvas density the battle quality allowed last frame. */
let battleDensity: number | undefined;
/** How smoothly this match runs on this device (battle-perf.ts). */
const battlePerf = new BattlePerfMeter();
/**
 * Our own work in the last frame (ms): Phaser's step from its start to the
 * end of rendering (createGame). In a long frame, short work means the
 * graphics chip set the pace (battle-perf FrameSample.work).
 */
let frameWork: number | undefined;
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
      menuOpen = false;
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
      menuOpen = false;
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
      quickSearchStopped = true;
    }
  },
});
/** Quick Match stopped when the game went to the background. */
let quickSearchStopped = false;
// Keep a displaced tab paused across reloads. Only an explicit button press
// may reclaim the game; token refresh/focus must not kick the other device.
let replacedAccount = sessionStorage.getItem("arena-session-replaced");
let gameInstance: Phaser.Game | undefined;
let battleResizeObserver: ResizeObserver | undefined;
let raidCameraHudBottom = 0;
/** Phones: how far the joystick and the skill buttons reach in from each side
 * of the arena (game px). Measured when the battle is laid out
 * (keepControlSides, from fitRenderer and the touch layout), never in a frame
 * once the controls show. */
let raidControlSides: ControlSides | undefined;
/** Phones: each touch control's box over the arena (game px), measured with
 * raidControlSides: a court-wide moment's warnings stay clear of them. */
let raidControlBoxes: ScreenRect[] = [];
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
  raidControlBoxes = [...buttons, ...(joystick?.offsetWidth ? [joystick] : [])]
    .map((e) => e.getBoundingClientRect())
    .map((r) => ({
      x0: (r.left - frame.left) * dpr,
      y0: (r.top - frame.top) * dpr,
      x1: (r.right - frame.left) * dpr,
      y1: (r.bottom - frame.top) * dpr,
    }));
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
const retryControlSides = controlSidesRetry(
  measureRaidControls,
  (sides) => (raidControlSides = sides),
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
  raidControlSides =
    !touch.enabled || (sides.left > 0 && sides.right > 0) ? sides : undefined;
}
let state: Snapshot | undefined,
  myId = "",
  selected: CharacterId = lastHomeFighter(),
  seq = 0,
  local: Fighter | undefined,
  pending: Input[] = [],
  scene: ArenaScene | undefined;
/** What ran a fighter-art check (rig-health.ts, "battle-art"). */
type ArtTrigger = "visible" | "resume" | "renderer" | "context";
/** Ticks the server held for your late inputs (Fighter.held). */
let owedSteps = 0;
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
/** EX skills: armed until this time (ms), 0 when not armed. */
let exArmedUntil = 0;
/** Solo test mode: skills 1-3 cast as their EX version (free with No skill
 * cooldowns, a third of the meter otherwise). This device only. */
let practiceEx = false;
const practiceExOn = () => practiceEx && !!state?.practice;
/** Solo test mode's last hit and damage per second. */
let practiceDamage = practiceMeter();
/** An invite is waiting for sign-in: say so once. */
let inviteHinted = true;
/** Render key for menu, lobby and battle state changes. */
let screen = "",
  eventId = 0,
  settingsOpen = false,
  menuOpen = false,
  connected = false,
  inputSessionReady = false;
// Settings → Reduce motion (reduced-motion.ts): the player's own choice, off
// by default, never the device's setting. It can change in a match.
let reducedMotion = reducedMotionChoice();
reducedMotionQuery.addEventListener("change", () => {
  reducedMotion = reducedMotionChoice();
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
      badgeClear = {
        left: Math.min(panel.left, note.left) - frame.left,
        right: Math.max(panel.right, note.right) - frame.left,
        bottom: Math.max(panel.bottom, note.bottom) - frame.top + 4,
      };
    } else badgeClear = null;
    fitRenderer();
  });
}
/** The arena area under the PvP badge (scheduleBattleLayout keeps it). */
let badgeClear: { left: number; right: number; bottom: number } | null = null;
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
/** A nameplate's box in the arena (x is its middle, placed by its bottom). */
interface PlateBox {
  x: number;
  bottom: number;
  w: number;
  h: number;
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
  myId = reply.id!;
  seq = 0;
  pending = [];
  owedSteps = 0;
  eventId = 0;
  scene?.hydrateNextSnapshot();
  // A resumed connection (often after the page was in the background):
  // check the fighters' art is still there (rig-health.ts).
  scene?.checkArtSoon("resume");
  local = undefined;
  inputSessionReady = true;
  stopControls();
  remoteFrames.clear();
  timeline.clear();
  shotTimeline.clear();
  impacts.clear();
  sessionStorage.setItem("arena-token", reply.token!);
}
/** The local fighter's skills' drag-to-aim specs (touch-aim.ts), by slot. */
let aimSpecs: AimSpec[] = [];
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
/** The controller was used last (aim from the right stick, pad labels). */
let usingPad = false;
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
    usingPad = false;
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
  usingPad = false;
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
$("game").addEventListener("mousemove", () => (usingPad = false));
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
  if (frame.active) usingPad = true;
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
let savingRoomPick = "";
let lockAttempt = 0;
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
function seatPick(p: Fighter, scope: string): RoomSeat["pick"] {
  if (p.veiled) return { hidden: true, locked: !!p.locked };
  const mine = p.id === myId;
  const shown = mine
    ? pickShown()
    : p.locked
      ? p.character
      : (p.browse ?? undefined);
  const locked = mine ? myLocked() : !!p.locked;
  if (!shown) return { locked };
  return {
    locked,
    character: shown,
    // In the skin (or Colors) they wear, as their fighter will be.
    art: portraitAvatar(identityOf(p, shown), `${scope}-pick`),
  };
}
/** Your pick in this PvP room is locked in (the server's word). */
function myLocked() {
  const me = state?.players.find((p) => p.id === myId);
  return !!me?.locked && me.character === selected;
}
/** 2v2: your teammate's fighter (looking at, or locked in) for the picker. */
function mateData() {
  if (!isTeams() || state?.phase !== "lobby") return undefined;
  const me = state.players.find((p) => p.id === myId);
  if (!me) return undefined;
  const out: NonNullable<NonNullable<RosterData["room"]>["mates"]> = {};
  for (const p of state.players) {
    if (p.id === myId || p.veiled || teamOf(p) !== teamOf(me)) continue;
    const c = p.locked ? p.character : p.browse;
    if (c) out[c] = { name: p.name, locked: !!p.locked };
  }
  return out;
}
/**
 * A raid: what each teammate is playing, on its tile. Never "taken": a raid
 * party may bring the same fighter twice (the server's pickTakenBy is 2v2's
 * rule only).
 */
function raidMates() {
  if (!state?.raid || state.phase !== "lobby") return undefined;
  const out: NonNullable<ReturnType<typeof mateData>> = {};
  for (const p of state.players)
    if (p.id !== myId && isRaider(p))
      out[p.character] = { name: p.name, locked: false };
  return out;
}
/**
 * The pets your side brings into this PvP match (owner, 6 Dec 2026): yours,
 * and a 2v2 teammate's, from the room's own snapshot (the server read each
 * at join: arena_my_pet). Its power works only when no enemy is a person
 * (Arena.petAwake, docs/pets.md): the empty seats fill with bots when the
 * match starts, so a side whose enemies are all still empty seats keeps it.
 * The faces' art loads here, before the match, never during it.
 */
function pickPets(): Record<string, PickPet> {
  const s = state;
  const me = s?.players.find((p) => p.id === myId);
  if (!s || !me || s.raid) return {};
  const out: Record<string, PickPet> = {};
  const seated = s.players.filter((p) => isRaider(p));
  for (const p of seated) {
    if (p.id !== myId && (!isTeams() || p.veiled || teamOf(p) !== teamOf(me)))
      continue;
    const skin = p.pet ? PET_SKIN_BY_ID[p.pet.skin] : undefined;
    if (!p.pet || !skin || skin.species !== p.pet.species) continue;
    const powered =
      p.pet.power && (p.pet.until === undefined || Date.now() < p.pet.until);
    const people = seated.some((o) => o !== p && teamOf(o) !== teamOf(p));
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
      state: !powered ? "asleep" : people ? "company" : "on",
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
  const attempt = ++lockAttempt;
  savingRoomPick = `${roomCode}:${choice}`;
  selected = choice;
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
    savingRoomPick = "";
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
    selected = mine.character;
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
const teamOf = (p: Fighter) =>
  p.team ??
  (state?.mode === "ffa"
    ? (state?.players.indexOf(p) ?? 0)
    : (state?.players.indexOf(p) ?? 0) % 2 === 0
      ? 0
      : 1);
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
    menuOpen = false;
    settingsOpen = false;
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

/** Room code being watched (no seat), or "". */
let watching = "";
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
  watching = code;
  screen = "";
  toast(t("hub.watch.started", { code }));
  return true;
}
async function stopWatching(notice?: string) {
  if (watching) await request("unwatch");
  watching = "";
  state = undefined;
  screen = "";
  document.body.classList.remove("spectating");
  renderMenu();
  $<HTMLDialogElement>("dialog").close();
  menuOpen = false;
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
  settingsOpen = false;
  menuOpen = false;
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
  screen = "";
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
  screen = key;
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
        replacedAccount = null;
        sessionStorage.removeItem("arena-session-replaced");
        socket.connect();
        screen = "";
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
      selected = id;
      rememberHomeFighter(id);
      renderMenu();
      syncHub();
    },
    skins: (id) => void accountsUI.showShop("skins", id),
    // Test skills: this fighter becomes yours, then Solo test starts with it.
    practice: (id) => {
      if (id !== selected) {
        selected = id;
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
  selected = next;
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
  settingsOpen = false;
  menuOpen = false;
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
  settingsOpen = false;
  menuOpen = false;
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
  screen = key;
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
  audio.setAmbience(null);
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
  inputSessionReady = false;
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
      inputSessionReady = inputBeforeLeave;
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
  savingRoomPick = "";
  lockAttempt++;
  state = undefined;
  myId = "";
  local = undefined;
  pending = [];
  owedSteps = 0;
  screen = "";
  renderMenu();
  $<HTMLDialogElement>("dialog").close();
  menuOpen = false;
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
    screen = key;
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
    aimSpecs = kitOf(me.character, me.rites).skills.map((a) => aimSpec(a));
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
socket.on("connect", () => {
  if (replacedAccount) {
    socket.disconnect();
    return;
  }
  connected = true;
  inputSessionReady = false;
  // A fresh connection lands on the server that takes new ones now; if a
  // deploy is replacing that one too, it says so again (server-update).
  moveToNewServer = updateSaid.moving = updateSaid.draining = false;
  clearTimeout(restartReminder);
  if (quickSearchStopped) {
    quickSearchStopped = false;
    toast(t("hub.quick.stopped"));
  }
  // Tell the server what this browser saw when it last dropped (once).
  const dropReport = connectionWatch.reconnected();
  if (dropReport) socket.emit("connection-report", dropReport);
  // Reconnected while watching: take the ringside seat again.
  if (watching && !myId)
    void request("watch", { code: watching }).then((reply) => {
      if (!reply.ok)
        void stopWatching(reply.error ?? t("hub.toast.roomClosed"));
    });
  // Invite link opened before the connection was up: try joining now.
  if (pendingInvite() && !myId && !sessionStorage.getItem("arena-token")) {
    screen = "";
    renderMenu();
  }
  if (!myId && !watching && !state) {
    screen = "";
    renderMenu();
  }
  syncHub();
  setConnection(t("hub.connection.connected"), true);
  const token = sessionStorage.getItem("arena-token");
  // After a move to a new server (server-update): its own words, not the
  // resume's "Room expired." (the room stayed on the old server).
  const note = resumeNote;
  resumeNote = undefined;
  if (token)
    void request("resume", { token }, note !== undefined).then((reply) => {
      if (reply.ok) identity(reply);
      else {
        if (note) toast(note);
        sessionStorage.removeItem("arena-token");
        lobbySelection.reset();
        state = undefined;
        myId = "";
        screen = "";
        renderMenu();
      }
    });
});
socket.on("disconnect", (reason: string) => {
  const drop = connectionWatch.dropped({
    reason,
    transport: socket.io.engine?.transport?.name ?? "unknown",
    hiddenNow: document.hidden,
    offlineNow: !navigator.onLine,
    // Only drops from inside a room are worth reporting to the server.
    report: reason !== "io client disconnect" && !replacedAccount && !!myId,
  });
  lobbySelection.reset();
  connected = false;
  inputSessionReady = false;
  local = undefined;
  stopControls();
  if (!myId && !watching && !state) {
    screen = "";
    renderMenu();
  }
  setConnection(
    replacedAccount
      ? t("hub.connection.paused")
      : t("hub.connection.reconnecting"),
  );
  pending = [];
  owedSteps = 0;
  const message = dropMessage(drop);
  if (message && !replacedAccount) toast(message);
});
socket.on("session-replaced", () => {
  replacedAccount =
    accountsUI.session?.user.id ?? accountsUI.account?.id ?? "paused";
  sessionStorage.setItem("arena-session-replaced", replacedAccount);
  // Stop inputs, stale snapshots, room reservations and automatic rejoining.
  socket.disconnect();
  sessionStorage.removeItem("arena-token");
  roomInvites.clear();
  lobbySelection.reset();
  savingRoomPick = "";
  lockAttempt++;
  state = undefined;
  myId = watching = "";
  local = undefined;
  pending = [];
  owedSteps = 0;
  remoteFrames.clear();
  timeline.clear();
  shotTimeline.clear();
  impacts.clear();
  touch.reset();
  document
    .querySelectorAll<HTMLDialogElement>("dialog[open]")
    .forEach((panel) => panel.close());
  screen = "";
  renderMenu();
});
socket.on(
  "connect_error",
  (error: Error & { data?: { code?: string; status?: number } }) => {
    if (replacedAccount) return;
    setConnection();
    if (error.data?.code === "ACCOUNT_ERROR") {
      // An expired login: get a fresh token (onToken connects with it). Only
      // a second refusal soon after says something is really wrong.
      if (error.data.status === 401 && renewLogin()) return;
      toast(error.message);
      setConnection(
        error.data.status === 401
          ? t("hub.connection.login")
          : t("hub.connection.unavailable"),
      );
    } else {
      // Socket.IO retries temporary transport failures. During sign-in these
      // are not evidence that the account login failed.
      setConnection(t("hub.connection.reconnecting"));
    }
  },
);
socket.on("account-changed", () => void accountsUI.refresh());
// Announcements from the admins (announcements.ts): at once to every open game.
socket.on("announcement", (data: unknown) => announcements.receive(data));
socket.on("announcement-ended", (data: unknown) => announcements.end(data));
// A deploy is replacing the server (docs/server-updates.md). A newer server
// already takes new connections: this one moves there as soon as it is out
// of a room (a match, its results, a watched one), so every new match starts
// on the new server. A match in progress plays on here, and once Render asks
// this server to stop, the player reads how long it still has.
let moveToNewServer = false;
/** What was already said about this update (each said once). */
const updateSaid = { moving: false, draining: false };
let restartReminder: ReturnType<typeof setTimeout> | undefined;
/** Said instead of a failed resume's own error after a move (connect). */
let resumeNote: string | undefined;
/** In a room: a match, its results, or watching one. */
const inRoom = () => !!state || !!watching;
function moveToNewServerNow() {
  moveToNewServer = false;
  clearTimeout(restartReminder);
  if (!socket.connected) return;
  // A room lobby can't start here any more (the server refuses Ready); on
  // the new server it no longer exists.
  if (state?.phase === "lobby") resumeNote = t("misc.moved.room");
  socket.disconnect().connect();
}
// Out of the match (back in the Lobby, or in the room's lobby, where nothing
// can start on this server any more): move now. Results stay up until left.
setInterval(() => {
  if (
    moveToNewServer &&
    socket.connected &&
    (!inRoom() || state?.phase === "lobby")
  )
    moveToNewServerNow();
}, 2000);
socket.on("server-update", (data: unknown) => {
  pwa.serverUpdating();
  const notice = (data ?? {}) as {
    reconnect?: boolean;
    draining?: boolean;
    left?: number;
    closing?: boolean;
  };
  if (notice.closing) {
    // The time ran out with this match still going: the connection drops
    // next, and the room isn't on the new server.
    toast(t("hub.update.restarted"));
    resumeNote = ""; // said already: the failed resume adds nothing
    return;
  }
  if (notice.reconnect || notice.draining) moveToNewServer = true;
  if (!inRoom() || state?.phase === "lobby") return moveToNewServerNow();
  if (notice.draining && !updateSaid.draining) {
    updateSaid.draining = updateSaid.moving = true;
    const left = Math.max(0, notice.left ?? 0);
    toast(
      t("hub.update.soon", {
        minutes: Math.max(1, Math.round(left / 60000)),
      }),
      "warn",
    );
    clearTimeout(restartReminder);
    if (left > 75_000)
      restartReminder = setTimeout(() => {
        if (state && state.phase !== "finished")
          toast(t("hub.update.minute"), "warn");
      }, left - 60_000);
  } else if (!updateSaid.moving) {
    updateSaid.moving = true;
    toast(t("hub.update.ready"));
  }
});
// Coins, missions or Awakening changed after a match or raid.
socket.on("economy-changed", () => void accountsUI.loadEconomy());
// Someone said GG after your match (migration 20261202130000).
socket.on("honored", (m: { from?: unknown; count?: unknown }) => {
  const from =
    typeof m?.from === "string" ? m.from.slice(0, 40) : t("hub.honor.someone");
  const n = typeof m?.count === "number" ? m.count : 0;
  const next = HONOR_REWARDS.find((r) => r.at > n);
  toast(
    next
      ? t("hub.honor.next", {
          from,
          n,
          left: next.at - n,
          coins: next.coins,
        })
      : t("hub.honor", { from, n }),
    "ok",
  );
  if (HONOR_REWARDS.some((r) => r.at === n)) void accountsUI.loadEconomy();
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
socket.on("watch-ended", ({ reason }: { reason?: string }) => {
  if (watching) void stopWatching(reason ?? t("hub.toast.roomClosed"));
});
socket.on("token-expired", () => {
  // The server's copy of our login expired: send the current one, refreshing
  // it first if the browser's copy has also run out.
  const token = accountsUI.session?.access_token;
  const expires = accountsUI.session?.expires_at ?? 0;
  if (token && expires * 1000 > Date.now() + 30_000)
    socket.emit("token", { token });
  else void accountsUI.client?.auth.refreshSession();
});
/**
 * Ask Supabase for a fresh token after the server refused an expired one;
 * its refresh reaches onToken, which reconnects. At most once in 30 s, so a
 * login that can't be renewed is reported instead of retried forever.
 */
let loginRenewedAt = 0;
function renewLogin() {
  const auth = accountsUI.client?.auth;
  if (!auth || !accountsUI.session || Date.now() - loginRenewedAt < 30_000)
    return false;
  loginRenewedAt = Date.now();
  void auth.refreshSession().catch(() => {
    /* Signed out: the gate asks for a login. */
  });
  return true;
}
socket.on("access-revoked", ({ error }: { error: string }) => {
  sessionStorage.removeItem("arena-token");
  lobbySelection.reset();
  savingRoomPick = "";
  lockAttempt++;
  state = undefined;
  myId = "";
  local = undefined;
  pending = [];
  owedSteps = 0;
  screen = "";
  renderMenu();
  toast(error);
  // Reconnects too (onSession); a refused expired token is then renewed.
  void accountsUI.refresh();
});
// Whole snapshots and deltas alike arrive here as whole snapshots.
followSnapshots(socket, (snapshot: WireSnapshot) => {
  if (replacedAccount) return;
  const spectator = !myId && !!watching;
  // A stale room (we left it) can still send a last snapshot: ignore it.
  if (spectator && snapshot.code !== watching) return;
  if (state?.phase !== snapshot.phase || state?.round !== snapshot.round) {
    scene?.clearActions();
    scene?.stopInputClock();
    remoteFrames.clear();
    timeline.clear();
    shotTimeline.clear();
    impacts.clear();
  }
  const previous = state;
  // No rite choice mid-fight: at each new chapter the rites grow a step.
  if (
    snapshot.raid &&
    previous?.raid &&
    previous.code === snapshot.code &&
    snapshot.raid.phase > previous.raid.phase &&
    (snapshot.raid.rites[myId ?? ""] ?? []).length
  )
    toast(t("match.raid.chapter", { n: snapshot.raid.phase }));
  if (
    snapshot.phase === "lobby" &&
    (previous?.phase !== "lobby" || previous.code !== snapshot.code)
  ) {
    savingRoomPick = "";
    lockAttempt++;
  }
  state = unpackSnapshot(snapshot, snapshotMeta);
  if (
    snapshot.metaRev !== undefined &&
    !snapshotMeta.current(snapshot.code, snapshot.metaRev)
  )
    recoverSnapshotMeta(snapshot.code, snapshot.metaRev);
  scene?.observeSnapshot(state, previous);
  pwa.sync();
  const receivedAt = performance.now();
  remoteFrames.add(state, receivedAt);
  netMeter.snapshot(receivedAt, state.phase === "playing" && !document.hidden);
  const me = state.players.find((p) => p.id === myId);
  if (!me) {
    timeline.snapshot(0, receivedAt, state.time);
    if (!spectator) return;
    for (const event of state.events)
      if (event.id > eventId) {
        if (scene && state.phase !== "lobby") scene.effect(event);
        eventId = Math.max(eventId, event.id);
      }
    if (state.phase === "lobby") renderMenu();
    else renderBattle();
    return;
  }
  selected = lobbySelection.reconcile(
    shownPick(state, me, selected),
    state.phase === "lobby",
  );
  if (state.phase === "lobby") {
    syncFlair(me);
    syncStreak();
  }
  seq = Math.max(seq, me.ack);
  pending = pending.filter((i) => i.seq > me.ack);
  // Outside play the server drops inputs without answering them (Arena.
  // submit): the ones sent as a round ended would be replayed on your
  // fighter at every snapshot, and it ran on the spot through the round's
  // end and the next countdown (owner, 20 Nov 2026).
  if (state.phase !== "playing") pending = [];
  if (me.hp <= 0 || me.out) {
    pending = [];
    owedSteps = 0;
    if (previous?.players.some((p) => p.id === myId && p.hp > 0 && !p.out)) {
      stopControls();
      exArmedUntil = 0;
    }
  }
  // Where your fighter was predicted to be, to measure how far this
  // snapshot moves it (a correction you see as a jerk).
  const predicted =
    local &&
    previous?.code === state.code &&
    previous.round === state.round &&
    state.phase === "playing" &&
    me.hp > 0
      ? { x: local.x, y: local.y }
      : undefined;
  // Every unanswered input is a step; late ones for ticks the server held
  // step at those ticks' times (serverSteps, Fighter.held).
  owedSteps = me.held ?? 0;
  if (state.phase === "playing" && !document.hidden) netMeter.held(owedSteps);
  const steps = serverSteps(pending, owedSteps);
  timeline.snapshot(
    Math.max(0, pending.length - owedSteps),
    receivedAt,
    state.time,
  );
  local = structuredClone(me);
  prepareBattlePrediction();
  carryCurrent(local, state.time);
  // Tidelotl's Undertow, Bubble Prison and roots move you before your input
  // does: predicted from this snapshot on (stepRaidCarry in predict()).
  raidCarryNow = raidCarry(
    me,
    state.raid,
    state.players.find((p) => p.raidBoss),
    state.time,
  );
  for (const { input, tick } of steps)
    predict(local, input, state.time + tick / RULES.tick);
  if (predicted)
    netMeter.correction(
      Math.hypot(local.x - predicted.x, local.y - predicted.y),
      correctionCause(
        me,
        previous?.players.find((p) => p.id === myId),
        state.events.filter((e) => e.id > eventId),
        state.time,
      ).cause,
    );
  for (const event of state.events)
    if (event.id > eventId) {
      if (scene && state.phase !== "lobby") scene.effect(event);
      if (
        event.kind === "hit" &&
        event.target === myId &&
        state.phase === "playing"
      )
        measureHitGap(event, state.time);
      eventId = Math.max(eventId, event.id);
    }
  if (
    state.phase === "finished" &&
    state.matchId &&
    !state.practice &&
    !state.arcade
  )
    void reportMatch(state.matchId);
  scene?.syncInputClock();
  if (phaser()) kit.syncBossPrepaint(state);
  syncFighterArt();
  if (state.phase === "lobby") renderMenu();
  else renderBattle();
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
        screen = "";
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
/** What Tidelotl does to your fighter between snapshots (predict-fighter.ts). */
let raidCarryNow: RaidCarry | undefined;
function predict(p: Fighter, input: Input, time: number) {
  const run = p === local ? stepRaidCarry(p, raidCarryNow, input, time) : input;
  predictFighter(p, run, time, !!state?.raid);
}

function dialog(html: string) {
  menuOpen = true;
  // Pin the page before showModal moves focus, rather than after its mutation.
  setScrollLock(true);
  setDialogContent($<HTMLDialogElement>("dialog"), html);
  // Switching screens inside an open dialog (Settings → Controls) keeps it open.
  if (!$<HTMLDialogElement>("dialog").open)
    $<HTMLDialogElement>("dialog").showModal();
  $("close-dialog").onclick = () => {
    $<HTMLDialogElement>("dialog").close();
    settingsOpen = false;
    menuOpen = false;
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
      menuOpen = false;
      const reply = await request("rematch", { character: id });
      if (!reply.ok)
        return toast(reply.error ?? t("hub.toast.tryAgain"), "error");
      // It is your fighter from now on, in the Lobby too.
      selected = id;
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
  settingsOpen = true;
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
      settingsOpen = false;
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
  settingsOpen = true;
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
  menuOpen = false;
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
  settingsOpen = false;
  menuOpen = false;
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
/**
 * ArenaScene's base until Phaser has loaded (phaser-runtime.ts), which then
 * puts Phaser.Scene in its place: `super` is looked up when it runs, and no
 * scene exists before a battle, by when Phaser is here.
 */
class SceneUntilPhaser {}
let Ph!: typeof Phaser;
whenPhaser((lib) => {
  Ph = lib;
  Object.setPrototypeOf(ArenaScene, lib.Scene);
  Object.setPrototypeOf(ArenaScene.prototype, lib.Scene.prototype);
});
class ArenaScene extends (SceneUntilPhaser as unknown as typeof Phaser.Scene) {
  graphics!: Phaser.GameObjects.Graphics;
  /** A raid boss, sorted with the fighters by where it stands. */
  bossGraphics!: Phaser.GameObjects.Graphics;
  /** Standing raid scenery and multi-bodied bosses (see LayerAt). */
  layers = new Map<string, Phaser.GameObjects.Graphics>();
  layersUsed = new Set<string>();
  layerAt: LayerAt = (key, groundY) => {
    let layer = this.layers.get(key);
    if (!layer) {
      layer = kit.battleCurves(this.add.graphics());
      this.layers.set(key, layer);
    }
    if (!this.layersUsed.has(key)) {
      layer.clear();
      this.layersUsed.add(key);
    }
    return layer.setDepth(fighterDepth(groundY));
  };
  /** World point the local fighter is aiming at (for the skill preview). */
  aimPoint = { x: 800, y: 450 };
  /** Presentation clock (ms): pauses during hit-stop; rigs and auras use it. */
  feelClock = 0;
  /** performance.now() at the last frame (frame-time.ts; 0 before the first). */
  lastFrameAt = 0;
  /** Your own fighter is low on health (low-health.ts), kept between frames. */
  lowHealth = false;
  /** performance.now() until which fighters freeze (hit-stop). */
  stopUntil = 0;
  /** Fighter id → performance.now() until which it flashes white. */
  flashUntil = new Map<string, number>();
  comboShown = new Map<string, number>();
  floor?: Phaser.GameObjects.Image;
  /** The floor on show: an arena id, or "court-<id>" for the duel courts. */
  floorArena: string = "classic";
  floorScale = new Map<string, number>();
  /**
   * Illustrated raid floors still downloading (their stand-in floor shows
   * meanwhile): the briefing's I'm ready waits for them (arenaLoading).
   */
  floorPending = new Set<string>();
  /**
   * Each duel court's stone blocks, as pictures that sort with the fighters
   * by where they stand (so you can be in front of or behind one). The
   * Shifting Ruins centre block is flagged so it can rise and sink.
   */
  courtBlocks = new Map<
    string,
    {
      img: Phaser.GameObjects.Image;
      o: { x: number; y: number; w: number; h: number };
      shifting?: boolean;
    }[]
  >();
  activeCourt?: CourtId;
  /** The active court's layout key (courtLayoutKey): which baked blocks are on show. */
  activeBlocks?: string;
  /** What lies beyond each court's back edge, shown above it (world y < 0). */
  stands = new Map<CourtId, Phaser.GameObjects.Image>();
  courtAprons = new Map<CourtId, Phaser.GameObjects.Image>();
  /** Further back, above the stands: a phone's camera reaches it past the PvP badge. */
  courtBeyond = new Map<CourtId, Phaser.GameObjects.Image>();
  /** Each court's plain ground past its walls and apron (phones look there). */
  courtSurrounds = new Map<CourtId, Phaser.GameObjects.Image[]>();
  /** Grumblecrag's raid plays on the Coliseum court (no stands strip). */
  courtRaid = false;
  /** Its pillars, shadows, rubble and crumbles (raid-grumble-pillars-rig.ts). */
  pillarRig?: PillarRig;
  /** Shared floor textures continue into dim, non-playable scenery around the court. */
  /** The world round a raid court (world-art/), painted once per arena. */
  raidWorld: Phaser.GameObjects.Image[] = [];
  private raidWorldId = "";
  /** The Spire's court: sky, cover, stairs and number (spire-court-rig.ts). */
  spireRig?: SpireCourtRig;
  /** The Spire floor on show, and the next one already painted. */
  spireView?: SpireCourtView;
  spirePrepared = "";
  /** Bake an arena's floor once (2x on dense screens); returns its texture key. */
  floorTexture(id: string, layout?: CourtLayout) {
    const key = `arena-floor-${id}`;
    const bake = floorBake();
    if (!this.textures.exists(key)) {
      this.floorScale.set(key, bake);
      // A court's floor: `court-<courtLayoutKey>`, painted as laid out.
      const court = id.startsWith("court-") ? id.slice(6).split("~")[0] : "";
      if (kit.isCourt(court)) {
        const canvas = document.createElement("canvas");
        canvas.width = RULES.width * bake;
        canvas.height = RULES.height * bake;
        const ctx = canvas.getContext("2d")!;
        ctx.scale(bake, bake);
        kit.paintCourtFloor(ctx, court, layout ?? ARENAS[court]);
        addCanvasTexture(this.textures, key, canvas);
      } else if (kit.isSpireFloorId(id)) {
        const canvas = document.createElement("canvas");
        canvas.width = RULES.width * bake;
        canvas.height = RULES.height * bake;
        const ctx = canvas.getContext("2d")!;
        ctx.scale(bake, bake);
        kit.paintSpireFloorId(ctx, id);
        addCanvasTexture(this.textures, key, canvas);
      } else if (
        kit.isIllustratedRaidFloor(id) ||
        kit.isSpireSummitFloorId(id)
      ) {
        // The Spire's boss floor: its raid's court with the summit grade.
        const summit = kit.isSpireSummitFloorId(id)
          ? kit.spireSummitArt(id)
          : null;
        const picture: IllustratedRaidFloor = summit
          ? summit.picture
          : (id as IllustratedRaidFloor);
        const canvas = document.createElement("canvas");
        canvas.width = RULES.width * bake;
        canvas.height = RULES.height * bake;
        const ctx = canvas.getContext("2d")!;
        ctx.scale(bake, bake);
        // Painted in code (world-art/): ready at once, nothing to fetch.
        kit.paintIllustratedRaidFloor(ctx, picture);
        summit?.grade(ctx);
        canvas.dataset.raidArtwork = id;
        addCanvasTexture(this.textures, key, canvas);
      } else {
        const g = this.make.graphics({}, false);
        kit.paintArenaFloor(kit.scaledPainter(g, bake), ARENAS[id as ArenaId]);
        kit.generateGraphicsTexture(
          g,
          key,
          RULES.width * bake,
          RULES.height * bake,
        );
        g.destroy();
      }
    }
    return key;
  }
  /**
   * Drop a floor no picture shows any more (the stand-in "classic" floor
   * baked when the scene starts, or the last arena's): each is a full-court
   * canvas plus its GPU copy, 13–23 MB apiece, which a phone can't spare.
   * It is baked again if that arena comes back.
   */
  private releaseFloor(key: string) {
    if (!key.startsWith("arena-floor-")) return;
    // A raid floor's illustrated copy (":art") shares the stand-in's canvas:
    // both go, and only when no picture shows either.
    const base = key.replace(/:art$/, "");
    const keys = [base, `${base}:art`];
    const shown = [this.floor].some(
      (img) => !!img && keys.includes(img.texture.key),
    );
    if (shown) return;
    for (const k of keys) {
      if (!this.textures.exists(k)) continue;
      const source = this.textures.get(k).getSourceImage();
      this.textures.remove(k);
      this.floorScale.delete(k);
      // Give WebKit the canvas memory back now, not at some later collection.
      if (source instanceof HTMLCanvasElement) source.width = source.height = 0;
    }
  }
  /**
   * Show the painted world round this raid court (undefined: none). Only one
   * is kept, like the floor: the last arena's goes. It is one canvas, shown
   * as four bands round the court (above, below, left, right) and never
   * under it: the court's own floor covers the middle, so drawing the world
   * there too would paint most of the screen twice every frame (+11–15%
   * frame time on every raid, measured at Low on 844×390). The camera's
   * background takes the painting's edge colour, so a view even wider than
   * the painting (a tall portrait screen) carries on in the same tone.
   */
  private showRaidWorld(id: IllustratedRaidFloor | undefined) {
    if (id === this.raidWorldId) {
      for (const band of this.raidWorld) band.setVisible(!!id);
      return;
    }
    const old = this.raidWorldId ? `raid-world-${this.raidWorldId}` : "";
    this.raidWorldId = id ?? "";
    for (const band of this.raidWorld)
      band.setTexture("__DEFAULT").setVisible(false);
    if (old && this.textures.exists(old)) {
      const source = this.textures.get(old).getSourceImage();
      this.textures.remove(old);
      if (source instanceof HTMLCanvasElement) source.width = source.height = 0;
    }
    if (!id) {
      this.cameras.main.setBackgroundColor(ARENA_BACKGROUND);
      return;
    }
    const key = `raid-world-${id}`;
    const s = kit.WORLD_DENSITY;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(kit.WORLD.width * s);
    canvas.height = Math.round(kit.WORLD.height * s);
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(s, 0, 0, s, -kit.WORLD.x * s, -kit.WORLD.y * s);
    kit.paintRaidWorld(ctx, id, "all");
    const texture = addCanvasTexture(this.textures, key, canvas);
    // The four bands, in world px: everything in WORLD but the court.
    const { width: W, height: H } = RULES;
    const right = kit.WORLD.x + kit.WORLD.width,
      bottom = kit.WORLD.y + kit.WORLD.height;
    const bands: [string, number, number, number, number][] = [
      ["top", kit.WORLD.x, kit.WORLD.y, kit.WORLD.width, -kit.WORLD.y],
      ["bottom", kit.WORLD.x, H, kit.WORLD.width, bottom - H],
      ["left", kit.WORLD.x, 0, -kit.WORLD.x, H],
      ["right", W, 0, right - W, H],
    ];
    bands.forEach(([name, x, y, w, h], i) => {
      texture?.add(
        name,
        0,
        Math.round((x - kit.WORLD.x) * s),
        Math.round((y - kit.WORLD.y) * s),
        Math.round(w * s),
        Math.round(h * s),
      );
      this.raidWorld[i] ??= this.add
        .image(0, 0, key, name)
        .setOrigin(0)
        .setDepth(-12);
      this.raidWorld[i]
        .setTexture(key, name)
        .setPosition(x, y)
        .setDisplaySize(w, h)
        .setName(`raid-world-${name}`)
        .setVisible(true);
    });
    this.cameras.main.setBackgroundColor(kit.RAID_WORLDS[id].edge);
  }
  /** Bake and place a court's blocks (once per court and layout). */
  private ensureBlocks(id: CourtId, layout: CourtLayout) {
    const name = kit.courtLayoutKey(id, layout);
    if (this.courtBlocks.has(name)) return this.courtBlocks.get(name)!;
    const bake = floorBake();
    const made = kit.courtBlocks(layout).map(({ o, shifting }, i) => {
      const frame = kit.courtBlockFrame(o),
        key = `court-block-${name}-${i}`;
      if (!this.textures.exists(key)) {
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(frame.w * bake);
        canvas.height = Math.ceil(frame.h * bake);
        const ctx = canvas.getContext("2d")!;
        ctx.scale(bake, bake);
        kit.paintCourtBlock(ctx, o, i, id, shifting);
        addCanvasTexture(this.textures, key, canvas);
      }
      const img = this.add
        .image(frame.x, frame.y, key)
        .setOrigin(0)
        .setScale(1 / bake)
        // Sorts by its front edge, in the same band as the fighters (see fighterDepth).
        .setDepth(fighterDepth(o.y + o.h))
        .setVisible(false);
      return { img, o, shifting };
    });
    this.courtBlocks.set(name, made);
    return made;
  }
  /** Duels play on the painted courts; raids keep their own floors. */
  showArena(
    arena: ArenaId,
    raid: boolean,
    spire?: SpireCourtView,
    layout?: CourtLayout,
  ) {
    // The Spire's wave and elite floors have their own court; its boss
    // floor keeps the raid's (with the summit grade and the Spire's sky).
    const spireCourt = spire && spire.kind !== "boss" ? spire : undefined;
    // Every raid but Grumblecrag's brings its own arena; its pillars are the
    // Coliseum's blocks, so it fights on that court.
    const court =
      !spireCourt && kit.isCourt(arena) && (!raid || arena === "classic")
        ? arena
        : undefined;
    // A court as laid out (a room with an older build plays the old layout).
    const laid =
      court && !raid ? kit.courtLayoutKey(court, layout ?? ARENAS[court]) : "";
    const id = spire
      ? `spire-${spire.zone}-${spire.floor}-${spire.kind}`
      : court
        ? `court-${laid || court}${raid ? ":raid" : ""}`
        : `${arena}${raid ? ":raid" : ""}`;
    if (id === this.floorArena || !this.floor) return;
    this.floorArena = id;
    this.spireView = spire;
    this.activeCourt = court;
    this.courtRaid = !!court && raid;
    const standsOn = !!court && !raid;
    const label = document.querySelector<HTMLElement>(".map-label");
    if (label) {
      label.hidden = !!court || !!spire;
      label.innerHTML =
        arena === "cloud-deck"
          ? "CLOUD DECK <span>SNOOZAKU’S DREAM</span>"
          : `${arenaInfo(arena).name.toUpperCase()} <span>TUSSLETAILS</span>`;
    }
    const key = this.floorTexture(
      spireCourt
        ? kit.spireFloorId(spireCourt)
        : spire && (this.courtRaid || kit.hasSpireSummitArena(arena))
          ? kit.spireSummitFloorOf(arena)
          : this.courtRaid
            ? "raid-coliseum"
            : court
              ? `court-${laid}`
              : arena,
      court ? (layout ?? ARENAS[court]) : undefined,
    );
    const previous = this.floor.texture.key;
    this.floor
      .setTexture(key)
      .setScale(1 / (this.floorScale.get(key) ?? 1))
      // The Spire's platform takes the light of its height.
      .setTint(
        spireCourt
          ? kit.spireFloorTint(spireCourt.floor, spireCourt.zone)
          : 0xffffff,
      );
    this.releaseFloor(previous);
    // Round the Spire's courts: its sky, not the raid's dimmed floor.
    if (spire) this.spireRig ??= new kit.SpireCourtRig(this, fighterDepth);
    this.spireRig?.show(spire);
    // Round a raid court: its own painted world, out past anything the
    // camera shows. The Spire keeps its sky instead.
    this.showRaidWorld(
      raid && !spire
        ? this.courtRaid
          ? "raid-coliseum"
          : kit.isIllustratedRaidFloor(arena)
            ? arena
            : undefined
        : undefined,
    );
    // Grumblecrag's raid shows its own pillars, not the court's blocks.
    if (court && !raid) this.ensureBlocks(court, layout ?? ARENAS[court]);
    this.activeBlocks = court && !raid ? laid : undefined;
    for (const [name, list] of this.courtBlocks)
      for (const b of list)
        b.img.setVisible(name === this.activeBlocks && !b.shifting);
    if (standsOn && court && !this.stands.has(court)) {
      const bake = floorBake(),
        skey = `court-stands-${court}`;
      if (!this.textures.exists(skey)) {
        const canvas = document.createElement("canvas");
        canvas.width = RULES.width * bake;
        canvas.height = kit.STANDS * bake;
        const ctx = canvas.getContext("2d")!;
        ctx.scale(bake, bake);
        kit.paintCourtStands(ctx, court);
        addCanvasTexture(this.textures, skey, canvas);
      }
      this.stands.set(
        court,
        this.add
          .image(0, -kit.STANDS, skey)
          .setOrigin(0)
          .setScale(1 / bake)
          .setDepth(-10),
      );
    }
    for (const [cid, img] of this.stands)
      img.setVisible(standsOn && cid === court);
    if (standsOn && court && !this.courtAprons.has(court)) {
      const bake = floorBake(),
        akey = `court-apron-${court}`;
      if (!this.textures.exists(akey)) {
        const canvas = document.createElement("canvas");
        canvas.width = RULES.width * bake;
        canvas.height = kit.COURT_APRON * bake;
        const ctx = canvas.getContext("2d")!;
        ctx.scale(bake, bake);
        kit.paintCourtApron(ctx, court);
        addCanvasTexture(this.textures, akey, canvas);
      }
      this.courtAprons.set(
        court,
        this.add
          .image(0, RULES.height, akey)
          .setOrigin(0)
          .setScale(1 / bake)
          .setDepth(-10),
      );
    }
    for (const [cid, img] of this.courtAprons)
      img.setVisible(standsOn && cid === court);
    if (standsOn && court && !this.courtBeyond.has(court)) {
      // Far off and mostly under the badge: baked at 1×, whatever the floor's density.
      const bkey = `court-beyond-${court}`;
      if (!this.textures.exists(bkey)) {
        const canvas = document.createElement("canvas");
        canvas.width = RULES.width;
        canvas.height = kit.COURT_BEYOND;
        kit.paintCourtBeyond(canvas.getContext("2d")!, court);
        addCanvasTexture(this.textures, bkey, canvas);
      }
      this.courtBeyond.set(
        court,
        this.add
          .image(0, -kit.STANDS - kit.COURT_BEYOND, bkey)
          .setOrigin(0)
          .setDepth(-10),
      );
    }
    for (const [cid, img] of this.courtBeyond)
      img.setVisible(standsOn && cid === court);
    if (standsOn && court && !this.courtSurrounds.has(court)) {
      // Plain and mostly off screen: baked at half density.
      const r = kit.SURROUND_RECT,
        d = kit.SURROUND_DENSITY,
        key = `court-surround-${court}`;
      if (!this.textures.exists(key)) {
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(r.w * d);
        canvas.height = Math.ceil(r.h * d);
        const ctx = canvas.getContext("2d")!;
        ctx.scale(d, d);
        kit.paintCourtSurround(ctx, court);
        addCanvasTexture(this.textures, key, canvas);
      }
      // Only round the court, never under its own pictures (a phone's
      // whole screen filled once more each frame): one baked picture shown
      // as cropped strips.
      this.courtSurrounds.set(
        court,
        kit.SURROUND_STRIPS.map((s) =>
          this.add
            .image(r.x, r.y, key)
            .setOrigin(0)
            .setScale(1 / d)
            .setCrop((s.x - r.x) * d, (s.y - r.y) * d, s.w * d, s.h * d)
            .setDepth(-11),
        ),
      );
    }
    for (const [cid, imgs] of this.courtSurrounds)
      for (const img of imgs) img.setVisible(standsOn && cid === court);

    if (this.courtRaid)
      this.pillarRig ??= new kit.PillarRig(this, fighterDepth);
    this.pillarRig?.setVisible(this.courtRaid);
    // The frame grows to show the stands on desktop (see .court-view in CSS).
    document.body.classList.toggle("court-view", standsOn);
    // A court on a computer fills the window, the camera following you as
    // on a phone (themes/poster/battle-frame.css, desktopFill below).
    document.body.classList.toggle("court-fill", desktopFill(standsOn));
  }
  /**
   * Blocks on show each frame: the Shifting Ruins block only while it's up,
   * Grumblecrag's pillars crumbling and rising, and the cover effects sort
   * behind (see Fx.at).
   */
  private updateBlocks(t: number, pillars?: readonly { broken: boolean }[]) {
    const spire = this.spireView;
    if (spire && this.spireRig) {
      const s = state?.raid?.spire;
      const cleared = !!s && s.clearedAt !== undefined && s.kind !== "boss";
      this.spireRig.update(
        this.time.now,
        cleared,
        reducedMotion,
        battleQuality.current() === "low",
        kit.fxFor(this),
      );
      // While the stairs are open, the next floor is painted (never mid-fight).
      const after =
        s && s.clearedAt !== undefined
          ? kit.nextSpireCourtView(spire)
          : undefined;
      // (Only a floor this party may climb to.)
      const next =
        after && after.floor <= (s?.ceiling ?? 0) ? after : undefined;
      const ahead = next ? `${next.floor}` : "";
      if (next && ahead !== this.spirePrepared) {
        this.spirePrepared = ahead;
        this.spireRig.prepare(next);
        if (next.kind === "boss")
          this.floorTexture(kit.spireSummitFloorId(next.zone));
      }
      if (spire.kind !== "boss") {
        kit.fxFor(this).setOccluders(this.spireRig.fronts, fighterDepth);
        return;
      }
    }
    if (this.courtRaid && this.pillarRig) {
      const fronts = this.pillarRig.update(
        this.time.now,
        pillars ?? [],
        reducedMotion,
        battleQuality.current() === "low",
      );
      kit.fxFor(this).setOccluders(fronts, fighterDepth);
      return;
    }
    const list = this.activeBlocks && this.courtBlocks.get(this.activeBlocks);
    // Effects pass behind the blocks on show (see Fx.at); none off the courts.
    kit
      .fxFor(this)
      .setOccluders(
        list
          ? list.filter(({ img }) => img.visible).map(({ o }) => o.y + o.h)
          : [],
        fighterDepth,
      );
    if (!list) return;
    for (const { img, shifting } of list) {
      if (shifting) img.setVisible(shiftingUp(layoutOf(state ?? {}), t));
      // The stone fills its footprint, so whatever stands behind it is clear
      // of the picture: blocks stay solid.
      img.setAlpha(1);
    }
  }
  /** Knockout moment: camera push-in multiplier and its end time. */
  koZoom = 1;
  /** Your own ultimate's camera punch: when it went off, and its feel. */
  private ultPunch?: { at: number; feel: UltimateFeel };
  koUntil = 0;
  private inputClock = new BattleInputClock(
    () => this.sendInput(),
    () =>
      scene === this &&
      connected &&
      socket.connected &&
      inputSessionReady &&
      !!state &&
      state.phase === "playing" &&
      !!local &&
      !!this.aimView &&
      !$("battle").hidden &&
      !document.hidden &&
      !backgroundExit.away,
    RULES.tick,
  );
  syncInputClock() {
    this.inputClock.sync();
  }
  stopInputClock() {
    this.inputClock.stop();
    netMeter.pauseInput();
  }
  clearActions() {
    this.actions = { skill: -1, dash: false, jump: false, basic: false };
    netMeter.clearPresses();
  }
  /** One input, one pending entry and one predicted step, on the input clock. */
  private sendInput() {
    if (!state || !local) return;
    const pad = pollPad();
    this.keepTargetLock();
    if (!this.canControl()) this.clearActions();
    prepareBattlePrediction();
    const aim = this.aimView
      ? screenToWorld(
          this.input.activePointer.x,
          this.input.activePointer.y,
          this.scale.width,
          this.scale.height,
          this.aimView,
        )
      : this.aimPoint;
    const active =
      this.canControl() &&
      !settingsOpen &&
      !menuOpen &&
      !$<HTMLDialogElement>("dialog").open &&
      (touch.enabled ? touch.focused : document.hasFocus()) &&
      !document.hidden;
    const { enemies, extra, bodies, target } = this.aimTargets(local);
    const combatActive = active && local.hp > 0 && !local.out;
    let skill = combatActive ? this.actions.skill : -1;
    // EX skills: the ultimate button before the meter is full arms an EX
    // version of your next skill (costs a third of the meter).
    const meter = local.ult ?? 0;
    let ex = false;
    if (
      skill === ULT_SLOT &&
      meter < RULES.ultMax &&
      !state.practice?.unlimitedCooldowns
    ) {
      if (meter >= EX.cost) {
        exArmedUntil = exArmedUntil
          ? 0
          : performance.now() + EX.armSeconds * 1000;
        if (exArmedUntil) audio.cue("ex-armed");
      }
      skill = -1;
    } else if (skill >= 0 && skill < ULT_SLOT && exArmedUntil) {
      if (performance.now() < exArmedUntil && meter >= EX.cost) ex = true;
      exArmedUntil = 0;
    } else if (skill >= 0 && skill < ULT_SLOT && practiceExOn()) ex = true;
    if (exArmedUntil && performance.now() >= exArmedUntil) exArmedUntil = 0;
    const keyX = heldAxis("left", "right"),
      keyY = heldAxis("up", "down");
    // Aim: touch and an idle right stick follow the nearest opponent;
    // the right stick aims by direction and tilt; otherwise the mouse.
    let aimAt = { x: aim.x, y: aim.y };
    if (touch.enabled && target) aimAt = target;
    else if (usingPad && pad?.aim) {
      const tilt = Math.hypot(pad.aim.x, pad.aim.y),
        reach = 90 + 410 * tilt;
      aimAt = {
        x: local.x + (pad.aim.x / tilt) * reach,
        y: local.y + (pad.aim.y / tilt) * reach,
      };
    } else if (usingPad && target) aimAt = target;
    else if (usingPad) aimAt = this.aimPoint;
    else if (controlPrefs().aimAssist && skill < 0)
      aimAt = assistAim(aimAt, bodies ?? enemies);
    // Warm Spring and Sunlink tapped on a phone (or cast on a controller)
    // go to a teammate, not the enemy, for as long as the cast reads the aim.
    const healAim = this.healAim(local, skill, touch.enabled || usingPad);
    if (healAim) aimAt = healAim;
    // A skill dragged on a phone aims where it was dragged, for as long as
    // its cast reads the aim (touch-aim.ts).
    const dragged = touch.enabled
      ? this.draggedAim(
          local,
          touch.drag &&
            allySkill(
              kitOf(local.character, local.rites).skills[touch.drag.slot],
            )
            ? this.allyTargets(local)
            : (extra ?? enemies),
        )
      : undefined;
    if (dragged) aimAt = dragged;
    const stormAim = state ? stormTarget(state, local.id) : undefined;
    if (stormAim) aimAt = stormAim;
    const prismAim = state ? prismatailAim(state, local) : undefined;
    if (prismAim) aimAt = prismAim;
    aimAt = {
      x: Ph.Math.Clamp(aimAt.x, 0, RULES.width),
      y: Ph.Math.Clamp(aimAt.y, 0, RULES.height),
    };
    this.aimPoint = aimAt;
    const input: Input = {
      seq: ++seq,
      dx: active ? (touch.enabled ? touch.dx : keyX || (pad?.dx ?? 0)) : 0,
      dy: active ? (touch.enabled ? touch.dy : keyY || (pad?.dy ?? 0)) : 0,
      aimX: aimAt.x,
      aimY: aimAt.y,
      basic:
        combatActive &&
        (prismAim
          ? prismAim.basic
          : (touch.enabled
              ? touch.basic
              : heldAction("basic") || !!pad?.held.has("basic")) ||
            this.actions.basic),
      skill,
      ...(ex ? { ex: true } : {}),
      dash: combatActive && this.actions.dash,
      jump: combatActive && this.actions.jump,
    };
    this.actions = { skill: -1, dash: false, jump: false, basic: false };
    const emittedAt = performance.now();
    socket.emit("input", input);
    netMeter.input(input, emittedAt);
    if (combatActive && coach.running) coach.note(input);
    // Show your own cast now (before this step's movement changes the
    // fighter), at the time this input is predicted to run.
    this.predictCasts(
      local,
      input,
      state.time + Math.max(1, pending.length + 1 - owedSteps) / RULES.tick,
    );
    pending.push(input);
    if (pending.length > 90) pending.shift();
    const next = newestStep(pending, owedSteps);
    if (next) predict(local, next.input, state.time + next.tick / RULES.tick);
  }
  actions = { skill: -1, dash: false, jump: false, basic: false };
  /**
   * What the automatic aim can pick, and what it picks: a locked enemy
   * (touch or controller) before the nearest one. Gloomshade's bodies are
   * aimed at alike (real or copy), and its unlit lanterns and Tidewyrm's
   * bubbles holding teammates can be locked on to (raid-targets.ts).
   */
  private aimTargets(me: Fighter) {
    const enemies = visibleEnemies(me, me);
    const extra = state ? raidTargets(state, me) : undefined;
    const found = extra?.filter((t) => t.kind === "shade" || t.kind === "boss");
    const bodies = found?.length ? found : undefined;
    const target =
      targetLock.resolve<Targetable>(extra ?? enemies) ??
      (bodies ? bodies[0] : enemies[0]);
    return { enemies, extra, bodies, target };
  }
  /** Warm Spring or Sunlink cast with no cursor: whom, and until when (ms). */
  private healHold?: { slot: number; for: string; until: number };
  /**
   * The aim of Warm Spring or Sunlink cast with no cursor (allyToHeal):
   * picked when the skill is pressed and kept on that fighter while the cast
   * can still read it (a buffered press). Undefined for anything else.
   */
  private healAim(me: Fighter, skill: number, noCursor: boolean) {
    const now = performance.now();
    if (skill >= 0) {
      const a = kitOf(me.character, me.rites).skills[skill];
      this.healHold =
        noCursor && a && allySkill(a)
          ? {
              slot: skill,
              for: allyToHeal(me, a.range).id,
              until: now + (SKILL_INPUT_BUFFER + a.cast + 0.15) * 1000,
            }
          : undefined;
    }
    const hold = this.healHold;
    if (!hold || now > hold.until) {
      this.healHold = undefined;
      return undefined;
    }
    const who = state?.players.find((p) => p.id === hold.for);
    return who && who.hp > 0 ? { x: who.x, y: who.y } : undefined;
  }
  /** Teammates a dragged ally skill can pick (Sunlink), the caster last. */
  private allyTargets(me: Fighter): Targetable[] {
    const team = teamOf(me);
    return (state?.players ?? []).filter(
      (p) =>
        p.id !== me.id &&
        teamOf(p) === team &&
        p.hp > 0 &&
        !p.out &&
        !p.raidBoss,
    );
  }
  /** The drag being honoured: its aim, for `steps` more inputs. */
  private dragged?: {
    from: NonNullable<TouchControls["drag"]>;
    dir: { x: number; y: number };
    /**
     * Inputs left that carry it, counted in inputs (the server's ticks),
     * not time: a janky phone's late inputs are still the ticks a
     * buffered or winding-up cast reads.
     */
    steps: number;
    /** A target skill's pick (its id), chosen at the first input. */
    pick?: string;
  };
  /**
   * The aim of a skill dragged on a phone (touch-aim.ts), kept after the
   * finger lifts for as long as its cast reads the aim: a buffered tap's
   * wait, a wind-up, a storm's waves. A target skill stays on the enemy the
   * drag picked. Undefined: the automatic aim.
   */
  private draggedAim(me: Fighter, candidates: Targetable[]) {
    const drag = touch.drag;
    if (!drag) {
      this.dragged = undefined;
      return undefined;
    }
    const spec = aimSpecs[drag.slot];
    if (this.dragged?.from !== drag) {
      const view = this.aimView;
      this.dragged = {
        from: drag,
        dir: courtDirection(drag.dx, drag.dy, view?.zoomX, view?.zoomY),
        // The input that carries the cast, then the hold's ticks. A drag
        // released long ago (another match) carries nothing.
        steps:
          performance.now() - drag.at < 1000
            ? 1 + Math.ceil((spec?.hold ?? 0) * RULES.tick)
            : 0,
      };
    }
    const held = this.dragged;
    if (!spec || spec.kind === "self" || held.steps <= 0) return undefined;
    held.steps--;
    const point = aimPoint(spec, me, held.dir, drag.t);
    if (spec.kind !== "target") return point;
    held.pick ??= pickNear(candidates, point, me, spec.range)?.id ?? "";
    const picked = candidates.find((c) => c.id === held.pick);
    return picked ? { x: picked.x, y: picked.y } : point;
  }
  /** The guide on the court while a skill is held on a phone (touch-aim.ts). */
  private drawTouchAim(g: Phaser.GameObjects.Graphics, me: Fighter) {
    const guide = touch.aimGuide;
    const spec = guide && aimSpecs[guide.slot];
    if (!guide || !spec || spec.kind === "self") return;
    const drawn = this.positions.get(me.id);
    const from = { x: drawn?.x ?? me.x, y: drawn?.y ?? me.y };
    const aims = this.aimTargets(me);
    // Warm Spring and Sunlink: a tap goes to a teammate (healAim), and a
    // drag picks among teammates.
    const ally = allySkill(kitOf(me.character, me.rites).skills[guide.slot]);
    const target = ally ? allyToHeal(me, spec.range) : aims.target;
    const candidates = ally
      ? this.allyTargets(me)
      : (aims.extra ?? aims.enemies);
    const view = this.aimView;
    let at: { x: number; y: number };
    if (guide.firm)
      at = aimPoint(
        spec,
        from,
        courtDirection(guide.dx, guide.dy, view?.zoomX, view?.zoomY),
        guide.t,
      );
    else if (target) {
      // Not dragged yet: where a tap would aim (the reach caps a spot).
      const d = Math.hypot(target.x - from.x, target.y - from.y) || 1;
      const k = spec.kind === "point" ? Math.min(1, spec.range / d) : 1;
      at = {
        x: from.x + (target.x - from.x) * k,
        y: from.y + (target.y - from.y) * k,
      };
    } else
      at = aimPoint(
        spec,
        from,
        { x: Math.cos(me.angle), y: Math.sin(me.angle) },
        1,
      );
    const picked =
      spec.kind !== "target"
        ? undefined
        : guide.firm
          ? pickNear<Targetable>(candidates, at, from, spec.range)
          : target;
    drawAimGuide(g, spec, from, at, {
      firm: guide.firm,
      cancel: guide.cancel,
      pxPerUnit: this.cameras.main.zoomX * this.scale.zoom,
      picked,
    });
  }
  /** Reused each frame for the enemies' places on the screen (setCovered). */
  private coverXs: number[] = [];
  private coverYs: number[] = [];
  /**
   * Phones: the buttons an enemy stands behind fade (touch-controls.ts
   * setCovered). The camera of the last frame, the canvas box Phaser keeps:
   * no layout read.
   */
  private markCovered(me: Fighter | undefined) {
    if (!touch.enabled) return;
    let n = 0;
    if (me && state?.phase === "playing") {
      const cam = this.cameras.main,
        box = this.scale.canvasBounds,
        k = box.width / Math.max(1, this.scale.width);
      for (const e of visibleEnemies(me, me)) {
        const at = this.positions.get(e.id) ?? e;
        // The body, a little above the feet.
        this.coverXs[n] = box.x + (at.x - cam.worldView.x) * cam.zoomX * k;
        this.coverYs[n] = box.y + (at.y - 36 - cam.worldView.y) * cam.zoomY * k;
        n++;
      }
    }
    touch.setCovered(this.coverXs, this.coverYs, n);
  }
  canControl(): boolean {
    return (
      connected &&
      socket.connected &&
      inputSessionReady &&
      state?.phase === "playing" &&
      !!local &&
      !local.out &&
      (local.hp > 0 || !!state.raid) &&
      !($("practice-settings") as HTMLDetailsElement | null)?.open &&
      !$<HTMLDialogElement>("dialog").open &&
      (touch.enabled ? touch.focused : document.hasFocus()) &&
      !document.hidden &&
      !backgroundExit.away &&
      !["INPUT", "TEXTAREA", "SELECT"].includes(
        document.activeElement?.tagName ?? "",
      )
    );
  }
  positions = new Map<string, { x: number; y: number }>();
  labels = new Map<string, HTMLElement>();
  constructor() {
    super("arena");
  }
  private rigs = new Map<string, FighterVisual>();
  /** Each player's pet (pets/pet-follow.ts), by fighter id. */
  private pets = new Map<string, PetFollower>();
  /**
   * Only the fighters on the court are built and loaded, each in the look
   * it wears (fighter-loading.ts), by look name: `looks` has each one's
   * champion and skin.
   */
  private looks = new Map<string, FighterLook>();
  private fighters = new FighterLoading<string>({
    build: (name) => {
      const f = this.looks.get(name)!;
      return rigAssets(f.character, f.look);
    },
    keys: (name, layers) =>
      kit.fighterTextureKeys(this.looks.get(name)!.character, layers),
    exists: (key) => this.textures.exists(key),
  });
  /** The looks this snapshot's fighters are drawn in, by name, once each. */
  private sceneLooks(s: Snapshot) {
    const looks = neededLooks(sceneLooks(s), skinSuffix);
    for (const [name, f] of looks) this.looks.set(name, f);
    return [...looks.keys()];
  }
  /** The name of the look a fighter is drawn in (see sceneLooks). */
  private lookName(p: LookedFighter) {
    const [[name, f]] = neededLooks(
      [{ character: p.character, look: lookOf(p) }],
      skinSuffix,
    );
    this.looks.set(name, f);
    return name;
  }
  private loadReported = false;
  private perfOverlay?: PerfOverlay;
  /** Every fighter in this snapshot has its textures (or gave up loading). */
  fightersReady(s: Snapshot) {
    return this.fighters.allReady(this.sceneLooks(s));
  }
  /** Looks whose all-fighter Skin is restyled on every layer (restyleAhead). */
  private restyled = new Set<string>();
  /** Layers restyleAhead has made: how far it is (loadMark). */
  restyledLayers = 0;
  /**
   * An all-fighter Skin (a raid clear's colours: Cragbound, Galaxy...) is a
   * restyled copy of each layer of the wearer's rig, made the first time
   * the layer is drawn (cosmeticLayer: a canvas read, a pass over its
   * pixels, a write). Only the facing on screen was ever drawn, so each
   * fighter's first turn to another side made a dozen copies in that frame
   * of the fight. Here every facing's layers are restyled ahead, a share of
   * each frame (`budgetMs`, restyleBudget; 0 only asks), while the battle
   * loads. Returns true once nothing is left for this snapshot's fighters.
   */
  restyleAhead(s: Snapshot, budgetMs: number) {
    const start = performance.now();
    let done = true;
    for (const p of s.players) {
      const skin = p.raidLook?.skin;
      // A champion skin wins over an all-fighter Skin (FighterRig.update).
      if (!skin || p.raidBoss || skinSuffix(p.character, lookOf(p))) continue;
      const name = this.lookName(p),
        id = `${name}|${skin}`;
      if (this.restyled.has(id)) continue;
      // Its art first (fightersReady); art that gave up has none to restyle.
      if (!this.fighters.hasArt(name)) {
        if (!this.fighters.isReady(name)) done = false;
        continue;
      }
      let left = false;
      for (const key of kit.fighterTextureKeys(
        p.character,
        this.fighters.assetsFor(name),
      )) {
        if (!this.textures.exists(key)) continue;
        const styled = kit.cosmeticLayerKey(key, skin);
        if (styled === key || this.textures.exists(styled)) continue;
        if (performance.now() - start >= budgetMs) {
          left = true;
          break;
        }
        kit.restyleLayer(this, key, skin);
        this.restyledLayers++;
      }
      if (left) return false;
      this.restyled.add(id);
    }
    return done;
  }
  /** Every pet in the battle has its picture and parts (PetFollower.ready). */
  petsReady() {
    for (const pet of this.pets.values()) if (!pet.ready) return false;
    return true;
  }
  /**
   * How far this scene's load is, as text that changes whenever something
   * more is in (the loading screen's wait counts from the last change:
   * arena-wait.ts): fighters ready, files loaded, the floor, Skin layers
   * restyled, pets ready.
   */
  loadMark(s: Snapshot) {
    const { ready, total } = this.fighterProgress(s);
    let pets = 0;
    for (const pet of this.pets.values()) if (pet.ready) pets++;
    return [
      ready,
      total,
      this.load.totalComplete + this.load.totalFailed,
      this.floorPending.size,
      this.restyledLayers,
      pets,
    ].join(" ");
  }
  /** How many of this snapshot's fighters are ready, of how many. */
  fighterProgress(s: Snapshot) {
    const ids = this.sceneLooks(s);
    return {
      ready: ids.filter((id) => this.fighters.isReady(id)).length,
      total: ids.length,
    };
  }
  /** Queue whichever of this snapshot's fighters are still missing. */
  private requestFighters(s: Snapshot) {
    if (this.fightersReady(s)) return;
    // Layers rasterized ahead (fighter-prepaint.ts) are added at once.
    const looks = this.sceneLooks(s);
    for (const name of looks)
      addPrepaintedLayers(this, this.fighters.assetsFor(name));
    const names = this.fighters.toRequest(looks);
    if (!names.length) return;
    for (const name of names) this.queueLook(name);
    // Files added mid-load join the running load, whoever started it (a
    // skin, boss art), and settle with its COMPLETE (listener in preload).
    if (!this.load.isLoading()) this.load.start();
  }
  /**
   * A fighter's rig, or undefined while its art is loading (a fighter that
   * turns up later: Fighter roulette, a new seat) or after it failed to
   * load: that fighter is drawn as a plain stand-in meanwhile, and the rest
   * of the battle (other fighters, your controls and input, attack warnings)
   * carries on. A rig of the fighter it was before is removed.
   */
  private readyRig(p: LookedFighter) {
    // A raid boss's seat is drawn as the boss (its own art), never as a rig.
    if (p.raidBoss) return undefined;
    const old = this.rigs.get(p.id);
    // A rig keeps its look until a new one it is given has loaded
    // (FighterRig.wear); its art going blank removes it (runArtChecks).
    if (old?.character === p.character) return old;
    const name = this.lookName(p);
    if (this.fighters.hasArt(name)) return this.getRig(p.id, p.character, name);
    if (old) {
      old.destroy();
      this.rigs.delete(p.id);
    }
    return undefined;
  }
  /** Queue a look's layers for the loader. */
  private queueLook(name: string) {
    const f = this.looks.get(name)!;
    kit.queueFighterAssets(this, f.character, this.fighters.assetsFor(name));
  }
  private animationLive = false;
  private needsHydration = true;
  private followCamera = new FollowCamera();
  private raidCamera = new RaidCamera();
  private allyBearings = new AllyBearings(
    () => document.getElementById("game")?.parentElement ?? null,
  );
  private enemyBearing = document.createElement("div");
  /** Its arrow and name, found once (they are written every frame). */
  private enemyBearingArrow!: HTMLElement;
  private enemyBearingName!: HTMLElement;
  /** The camera view of the last frame (the target button's on-screen test). */
  private aimView: CameraView | undefined;
  /** Where each fighter's nameplate was drawn last frame (the arrow keeps
   * off the followed fighter's). */
  private plates = new Map<string, PlateBox>();
  hydrateNextSnapshot() {
    this.needsHydration = true;
  }
  /** Art checks to run (rig-health.ts), at these times (performance.now). */
  private artChecks: { at: number; trigger: ArtTrigger }[] = [];
  /** Fighters still to look at in the current check, one a frame. */
  private artQueue: string[] = [];
  private artTrigger: ArtTrigger = "renderer";
  /** Fighters whose art was loaded again in this renderer, and how often. */
  private artRepairs = new Map<CharacterId, number>();
  /**
   * After a moment that can lose a canvas's pixels (the page shown again, a
   * resumed connection, a new renderer, a restored WebGL context), look at
   * every fighter's art twice, soon and a little later (a reload settles).
   */
  checkArtSoon(trigger: ArtTrigger) {
    const now = performance.now();
    this.artChecks.push(
      { at: now + 700, trigger },
      { at: now + 3000, trigger },
    );
  }
  /**
   * A fighter drawn as nothing: every texture its rig uses came back blank.
   * Its rig and textures go, its art is forgotten and loads again (the
   * fighter is a plain stand-in meanwhile), and the server hears of it
   * ("arena-art-blank"). Twice per fighter per renderer at most: art that
   * keeps coming back blank is only reported.
   */
  private runArtChecks(now: number) {
    if (document.hidden) return;
    // Due: queue every fighter on the court, then look at one per frame
    // (reading canvases back costs; a court of eight in one frame stalled).
    if (this.artChecks.some((c) => c.at <= now)) {
      const due = this.artChecks.filter((c) => c.at <= now);
      this.artChecks = this.artChecks.filter((c) => c.at > now);
      this.artTrigger = due[due.length - 1].trigger;
      for (const id of this.rigs.keys())
        if (!this.artQueue.includes(id)) this.artQueue.push(id);
    }
    const id = this.artQueue.shift();
    const rig = id === undefined ? undefined : this.rigs.get(id);
    if (!id || !rig) return;
    const health = kit.rigArtHealth(rig.root as unknown as ArtNode);
    if (!health.blank) return;
    const character = rig.character;
    const times = this.artRepairs.get(character) ?? 0;
    const repaired = times < 2;
    if (repaired) {
      this.artRepairs.set(character, times + 1);
      // Every rig drawing from the same art goes too (a teammate on the
      // same fighter): its textures are about to be removed.
      for (const [other, r] of this.rigs)
        if (r.character === character) {
          r.destroy();
          this.rigs.delete(other);
        }
      for (const key of health.keys) {
        forgetPrepainted(key);
        if (this.textures.exists(key)) this.textures.remove(key);
      }
      for (const [name, f] of this.looks)
        if (f.character === character) this.fighters.forget(name);
    }
    if (connected)
      socket.emit("battle-art", {
        character,
        mine: id === myId,
        textures: health.total,
        blank: health.keys.length,
        trigger: this.artTrigger,
        repaired,
        build: BUILD,
        ...deviceKind(),
      });
  }

  private getRig(id: string, character: CharacterId, look: string) {
    let rig = this.rigs.get(id);
    if (rig && rig.character !== character) {
      rig.destroy();
      this.rigs.delete(id);
      rig = undefined;
    }
    if (!rig) {
      rig = kit.createFighterVisual(
        this,
        character,
        this.fighters.assetsFor(look),
      );
      this.rigs.set(id, rig);
    }
    return rig;
  }
  /**
   * Feed live-play frame times to the quality governor (never menus, hidden
   * tabs or rounds not being played) and apply its decoration knobs.
   */
  private applyBattleQuality(now: number) {
    const live =
      state?.phase === "playing" &&
      !document.hidden &&
      !menuOpen &&
      !settingsOpen &&
      !$<HTMLDialogElement>("dialog").open;
    // A slow battle trims only its own decorations (battle-quality.ts). It
    // used to switch the Lobby and the Plaza to Low for good as well, so a
    // heavy raid on an iPad Pro 13" M4 left it on Low everywhere (owner,
    // 17 Nov 2026); the Plaza measures itself.
    if (live) {
      netMeter.frame(performance.now());
      battleQuality.frame(now);
    } else battleQuality.pause();
    const fx = kit.fxFor(this);
    const raid = state?.raid;
    battlePerf.frame(
      now,
      live,
      live
        ? {
            work: frameWork,
            glow: fx.stats.glowCover,
            soft: fx.stats.softCover,
            particles: fx.stats.particles,
            objects: this.children.length,
            ...(raid
              ? { phase: raid.phase, attacks: raidAttackKey(raid.warnings) }
              : {}),
          }
        : undefined,
    );
    const knobs = battleQuality.knobs();
    fx.density = knobs.particles;
    fx.trailScale = knobs.trails;
    fx.glowBudget = knobs.glowBudget;
    kit.setRaidMapLow(knobs.stillBackground);
    this.perfOverlay?.update(
      now,
      battlePerf.summary(1000),
      // "cpu": drawn without the graphics card (gpu-check.ts).
      `${battleQuality.current()}${softwareRendering() ? " cpu" : ""}`,
      renderScale(),
      fx.stats,
    );
    if (battleStill !== knobs.stillBackground) {
      battleStill = knobs.stillBackground;
      document.body.classList.toggle("battle-still", battleStill);
    }
    // Low draws fewer pixels: resize the canvas on the next frame (the
    // floor keeps the density it was baked at, see floorScale).
    if (battleDensity !== knobs.density) {
      if (battleDensity !== undefined) scheduleBattleLayout();
      battleDensity = knobs.density;
    }
  }
  /** Make, keep or drop each player's pet to match the snapshot. */
  /** The snapshot the pets were last matched to. */
  private petsFor?: Snapshot;
  syncPets(next: Snapshot) {
    this.petsFor = next;
    const wanted = new Map<string, string>();
    for (const p of next.players)
      if (p.pet && !p.raidBoss) wanted.set(p.id, p.pet.skin);
    for (const [id, pet] of this.pets)
      if (wanted.get(id) !== pet.skin.id) {
        pet.destroy();
        this.pets.delete(id);
      }
    if (!wanted.size) return;
    kit.preparePets([...wanted.values()]);
    for (const [id, skin] of wanted)
      if (!this.pets.has(id) && PET_SKIN_BY_ID[skin])
        this.pets.set(id, new kit.PetFollower(this, skin, id));
  }
  observeSnapshot(next: Snapshot, previous?: Snapshot) {
    this.requestFighters(next);
    // The match is over: tell the server how smoothly it ran here.
    if (
      next.phase === "finished" &&
      previous?.code === next.code &&
      previous.phase !== "finished"
    )
      reportBattlePerf();
    this.animationLive = !this.needsHydration && previous?.code === next.code;
    this.needsHydration = false;
    const reset = !this.animationLive || previous?.round !== next.round;
    if (reset) {
      this.followCamera = new FollowCamera();
      this.raidCamera = new RaidCamera();
    }
    const alive = new Set(
      next.players.flatMap((p) => [
        p.id,
        ...(p.clone ? [`${p.id}:clone`] : []),
      ]),
    );
    for (const [id, rig] of this.rigs)
      if (!alive.has(id)) {
        rig.destroy();
        this.rigs.delete(id);
      }
    this.syncPets(next);
    for (const p of next.players) {
      const rig = this.readyRig(p);
      if (!rig) continue;
      if (reset) rig.controller.reset();
      const old = previous?.players.find((other) => other.id === p.id);
      if (!reset && old) {
        if (p.hp < old.hp) rig.trigger("hurt", this.feelClock, 160);
        if (old.jumpUntil > previous!.time && p.jumpUntil <= next.time)
          rig.trigger("land", this.feelClock, 130);
      }
    }
  }
  preload() {
    battleLoadMarks.preload ||= performance.now();
    if (state?.raid) {
      kit.queueBossArt(this, state.raid.boss);
      kit.queueBossSpellArt(this);
    }
    // Only the fighters in this room: the rest load if they ever appear.
    // Their layers rasterized ahead (fighter-prepaint.ts) are added now;
    // the loader skips those and loads only what's missing.
    // Each in the look it wears: a Shop skin's layers load here, behind the
    // loading screen (a rig asking for them on its first frame stalled
    // mid-battle while they rasterized, then the skin popped in), and the
    // champion's own look only for someone who shows it.
    if (state) {
      const looks = this.sceneLooks(state);
      for (const name of looks)
        addPrepaintedLayers(this, this.fighters.assetsFor(name));
      for (const name of this.fighters.toRequest(looks)) this.queueLook(name);
    }
    // Every load that finishes (this one, and later ones started for a new
    // fighter, a skin or boss art) settles what was requested: art still
    // missing may be asked for again. The scene's loader drops its
    // listeners when the scene shuts down.
    this.load.on(Ph.Loader.Events.COMPLETE, () => this.fighters.settled());
  }
  create() {
    battleLoadMarks.create ||= performance.now();
    scene = this;
    // A new renderer, often rebuilt mid-fight after a reconnect, and a
    // WebGL context given back: check the fighters' art (rig-health.ts).
    this.checkArtSoon("renderer");
    this.game.canvas?.addEventListener("webglcontextrestored", () =>
      this.checkArtSoon("context"),
    );
    // The boss's pieces are drawn once into an atlas: now, not on its first frame.
    if (state?.raid)
      kit.prewarmBossAtlas(
        this,
        state.raid.boss,
        state.raid.phase,
        kit.bossLookOf(state.raid),
      );
    // So are the arena's pieces (lanterns, conductor posts, light, marks).
    if (state?.raid) kit.prewarmRaidArena(this, state.raid);
    // So are its arena's (pillars, braziers and burning ground).
    if (state?.raid?.boss === "grumblecrag") kit.prewarmPillars(this);
    if (state?.raid?.boss === "emberwing") kit.prewarmTerrace(this);
    // The Spire's court: the floor it starts on (the next one is painted
    // while its stairs are open; the boss floor's pillars just above).
    kit.prewarmSpireCourt(this, kit.spireCourtView(state?.raid));
    // So are the arena's painted pieces (islands, rune pads and the rest).
    if (state?.raid) {
      kit.prewarmLagoon(this, state);
      kit.prewarmCloudDeck(this, state);
    }
    battleQuality.restart();
    battlePerf.reset();
    netMeter.reset();
    leadSeen.sum = leadSeen.frames = 0;
    matchErrors = 0;
    drawnSelf.length = 0;
    // Read at each match: Settings → Graphics can turn it on or off.
    if (perfMode()) {
      this.perfOverlay = new PerfOverlay($("game").parentElement!);
      // The same numbers for the budget tests (tests/visual/effect-budget).
      (window as unknown as Record<string, unknown>).__arenaPerf = {
        fx: () => ({ ...kit.fxFor(this).stats }),
        summary: (ms?: number) => battlePerf.summary(ms),
        quality: () => battleQuality.current(),
        density: () => renderScale(),
      };
    }
    this.enemyBearing.className = "enemy-bearing";
    this.enemyBearing.hidden = true;
    this.enemyBearing.innerHTML =
      '<span aria-hidden="true">➜</span><strong></strong>';
    this.enemyBearingArrow = this.enemyBearing.querySelector("span")!;
    this.enemyBearingName = this.enemyBearing.querySelector("strong")!;
    $("game").parentElement!.append(this.enemyBearing);
    this.cameras.main.setBackgroundColor("#142746");
    // Effect sprites are painted now, not when they first appear mid-fight
    // (the first hit, the first skill, the first pillar to crumble).
    kit.fxFor(this);
    kit.prepareSurfaceTextures(this);
    // The floor picture: showArena bakes the room's court (once per arena,
    // at floorBake's density) on the first frame. No stand-in court is
    // painted first: that was a whole extra full-court canvas per battle.
    this.floor = this.add.image(0, 0, "__DEFAULT").setOrigin(0).setDepth(-10);
    this.floorArena = "";
    const clearDom = () => {
      this.stopInputClock();
      this.perfOverlay?.remove();
      this.perfOverlay = undefined;
      this.enemyBearing.remove();
      this.allyBearings.clear();
      for (const label of this.labels.values()) label.remove();
      this.labels.clear();
      for (const pet of this.pets.values()) pet.destroy();
      this.pets.clear();
      this.petsFor = undefined;
    };
    this.events.once(Ph.Scenes.Events.SHUTDOWN, clearDom);
    this.events.once(Ph.Scenes.Events.DESTROY, clearDom);
    this.graphics = kit.battleCurves(this.add.graphics());
    this.bossGraphics = this.add.graphics();
    // Keys and mouse buttons are read through the player's bindings (see pressAction).
    this.input.mouse!.disableContextMenu();
    // Phones: tap an enemy on the court to aim at it; tap it again for
    // automatic aiming. A tap on empty ground keeps the current lock.
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (!touch.enabled || state?.phase !== "playing" || !local) return;
      const hit = targetLock.pickAt(
        pointer.worldX,
        pointer.worldY,
        (raidTargets(state, local) as Targetable[] | undefined) ??
          visibleEnemies(local, local),
      );
      if (hit) targetLock.toggle(hit.id);
    });
    // The target button by Dash: the next enemy on screen, then none.
    touch.onTarget = () => {
      if (state?.phase !== "playing" || !local) return;
      targetLock.cycle(this.targetsOnScreen(local));
      // Lit (or not) at once, not a frame later.
      touch.setTarget(true, !!targetLock.id);
    };
    this.scale.refresh();
  }
  /**
   * The enemies the target button can pick: the ones a tap could lock (a
   * raid's bodies, lanterns and bubbles, else living visible enemies) that
   * stand on screen, nearest first. On screen as the off-screen arrow
   * judges it (outsideView), from the camera view of the last frame: the
   * camera's own worldView cut off fighters standing at the court's edge.
   */
  targetsOnScreen(me: Fighter) {
    const view = this.aimView;
    if (!state || !view) return [];
    const all =
      (raidTargets(state, me) as Targetable[] | undefined) ??
      visibleEnemies(me, me);
    return all
      .filter(
        (t) =>
          !outsideView(t.x, t.y, this.scale.width, this.scale.height, view),
      )
      .sort(
        (a, b) =>
          Math.hypot(a.x - me.x, a.y - me.y) -
          Math.hypot(b.x - me.x, b.y - me.y),
      )
      .map((t) => t.id);
  }
  /** The tap-to-target lock's lifetime: it ends when its target dies or
   * leaves (a defeated fighter, a popped copy or bubble, a relit lantern). */
  keepTargetLock() {
    if (targetLock.id === undefined) return;
    const me = state?.players.find((p) => p.id === myId);
    const extra = state && me ? raidTargets(state, me) : undefined;
    targetLock.keepIf(
      (id) =>
        !!state?.players.some((p) => p.id === id && !p.out && p.hp > 0) ||
        !!extra?.some((t) => t.id === id),
    );
  }
  /** Start your own basic, skill or dash feedback on the press (see cast-prediction). */
  predictCasts(local: Fighter, input: Input, time: number) {
    if (!this.animationLive || !state) return;
    const now = performance.now();
    const c = CHARACTERS[local.character];
    const free = !!state.practice?.unlimitedCooldowns;
    // The server takes a skill over a basic in the same step.
    // Casting Tunnel again underground surfaces (the server allows it on cooldown).
    if (input.skill >= 0 && local.burrow && input.skill === local.burrow.slot) {
      // Nothing to flash: the server will surface.
    } else if (input.skill >= 0) {
      const windUp = c.skills[input.skill].cast;
      // A wind-up skill shows its charging pose now (as the server's charge
      // will); its cast arrives from the server when the charge ends, so it
      // is not marked as already shown.
      const action: CastAction =
        windUp > 0 ? "charge" : (`skill${input.skill}` as CastAction);
      if (castPredictor.waiting(action, now)) {
        // Already shown; the server has it.
      } else if (canCastSkill(local, input.skill, time, free)) {
        this.readyRig(local)?.trigger(
          windUp > 0 ? "skill3" : (action as "skill0"),
          this.feelClock,
          windUp > 0 ? windUp * 1000 : castDuration(c, input.skill),
        );
        if (windUp <= 0) {
          audio.cast(c.skills[input.skill].id, local.id);
          this.predictCastEffect(local, c.skills[input.skill], input);
        }
        castPredictor.predict(action, now);
        if (input.skill !== ULT_SLOT && !free)
          optimisticCooldowns.set(input.skill, {
            until:
              time +
              kitOf(local.character, local.rites).skills[input.skill].cooldown *
                cooldownScale(),
            at: now,
          });
        flashSkillButton(input.skill, true);
      } else if (!skillReady(local, input.skill, time, free))
        flashSkillButton(input.skill, false);
    } else if (
      input.basic &&
      !castPredictor.waiting("basic", now) &&
      canBasic(local, time)
    ) {
      this.readyRig(local)?.trigger(
        "basic",
        this.feelClock,
        castDuration(c, -1),
      );
      audio.cast(c.basic.id, local.id);
      this.predictCastEffect(local, c.basic, input);
      castPredictor.predict("basic", now);
    }
    if (
      input.dash &&
      !castPredictor.waiting("dash", now) &&
      canDash(local, time)
    ) {
      audio.cue("dash");
      castPredictor.predict("dash", now);
    }
  }
  /** Your own casts whose effect already played on the press (ability id → when). */
  private shownEffects = new Map<string, number>();
  /**
   * Play your own cast's effect on the press, one round trip before the
   * server confirms it: only moves whose cast effect depends on nothing but
   * where you stand and face (a strike, a shot leaving, a shield going up).
   * Moves the server places or resolves (a blink, a rush, a beam's path, a
   * zone at the aim, a nova's burst) still play when the server says so.
   */
  private predictCastEffect(local: Fighter, ability: Ability, input: Input) {
    if (!this.animationLive || !PREDICTED_CAST_KINDS.has(ability.kind)) return;
    // Facing as the server will set it from this very input (predictFighter
    // runs after this, so local.angle is still the last step's).
    const angle = Math.atan2(input.aimY - local.y, input.aimX - local.x);
    const color = fighterSkillColor(local) ?? CHARACTERS[local.character].color;
    kit.playCast(
      this,
      ability,
      local.x,
      local.y,
      angle,
      color,
      reducedMotion,
      () => this.positions.get(local.id),
    );
    this.shownEffects.set(ability.id, performance.now());
  }
  /** The server's cast of a move whose effect already played on the press. */
  private effectShown(abilityId: string) {
    const at = this.shownEffects.get(abilityId);
    this.shownEffects.delete(abilityId);
    return (
      at !== undefined &&
      performance.now() - at <=
        Math.max(300, Math.min(1200, castPredictor.rtt + 250))
    );
  }
  /** Is this server event the echo of a cast or dash already shown? */
  predictedEcho(event: Snapshot["events"][number]) {
    const now = performance.now();
    if (event.kind === "dash") return castPredictor.confirm("dash", now);
    if (event.kind !== "cast" || !event.abilityId) return false;
    const me = state?.players.find((p) => p.id === myId);
    if (!me) return false;
    const c = CHARACTERS[me.character];
    const slot = c.skills.findIndex((a) => a.id === event.abilityId);
    if (slot < 0 && event.abilityId !== c.basic.id) return false;
    const shown = castPredictor.confirm(
      slot >= 0 ? (`skill${slot}` as CastAction) : "basic",
      now,
    );
    // How long a skill press waited for the server (basics aside).
    if (shown && slot >= 0 && castPredictor.lastWait !== undefined)
      netMeter.confirmed(castPredictor.lastWait);
    return shown;
  }
  effect(event: Snapshot["events"][number]) {
    // Effects pose only fighters whose art has loaded (readyRig); sounds,
    // impacts and the other fighters' poses play as usual meanwhile.
    // Somnara's correct steps and Nightmare are drawn with its arena's pieces.
    const deck = kit.noteCloudDeckEvent(event, state);
    if (
      event.kind === "raid-impact" &&
      this.courtRaid &&
      this.pillarRig &&
      event.raidRadius === kit.IMPACT_RADIUS &&
      event.color === 0xffd65b
    )
      // A pillar breaking: its ring is drawn with the pillars.
      this.pillarRig.impact(event.x, event.y, this.time.now, reducedMotion);
    else if (
      event.kind === "raid-impact" &&
      !deck &&
      // A mirror turning rings its own chime (raid-prismatail-atrium.ts).
      !kit.isMirrorTurnImpact(state?.raid, event)
    ) {
      const ring = this.add
        .circle(event.x, event.y, event.raidRadius ?? 90, event.color, 0.12)
        .setStrokeStyle(4, event.color, 0.9);
      this.tweens.add({
        targets: ring,
        alpha: 0,
        scale: reducedMotion ? 1 : 1.25,
        duration: 400,
        onComplete: () => ring.destroy(),
      });
    }

    // Your own cast or dash that was already shown on the key press (a
    // predicted cast) is not played a second time when the server confirms.
    const echo = event.owner === myId && this.predictedEcho(event);
    // Which sound, how loud and where: battle-sounds.ts.
    const listener = state?.players.find((p) => p.id === myId);
    audio.event(event, { me: myId, x: listener?.x, y: listener?.y, echo });
    if (
      this.animationLive &&
      event.kind === "cast" &&
      event.owner &&
      event.abilityId &&
      !echo
    ) {
      const p = state?.players.find((p) => p.id === event.owner);
      if (p) {
        const c = CHARACTERS[p.character];
        const slot = c.skills.findIndex((a) => a.id === event.abilityId);
        if (slot >= 0 || event.abilityId === c.basic.id)
          this.readyRig(p)?.trigger(
            slot >= 0
              ? (`skill${slot}` as "skill0" | "skill1" | "skill2" | "skill3")
              : "basic",
            this.feelClock,
            castDuration(c, slot),
            event.id,
          );
      }
    }
    if (
      this.animationLive &&
      event.owner &&
      (event.kind === "dash" || event.kind === "jump" || event.kind === "land")
    ) {
      const p = state?.players.find((p) => p.id === event.owner);
      if (p)
        this.readyRig(p)?.trigger(
          event.kind,
          this.feelClock,
          event.kind === "dash"
            ? RULES.dashDuration * 1000
            : event.kind === "jump"
              ? RULES.jumpDuration * 1000
              : 130,
          event.id,
        );
    }
    const ability = event.abilityId
      ? allAbilities.get(event.abilityId)
      : undefined;
    const owner = state?.players.find((p) => p.id === event.owner);
    const skinColor = owner ? skillColorOf(owner) : undefined;
    if (skinColor !== undefined) event = { ...event, color: skinColor };
    if (
      event.kind === "beam" &&
      ability &&
      event.tx !== undefined &&
      event.ty !== undefined
    )
      kit.playBeam(
        this,
        ability,
        event.x,
        event.y,
        event.tx,
        event.ty,
        event.color,
        reducedMotion,
      );
    // A blink's landing, a rush's contact, a tunnel surfacing, a storm bursting, a
    // seedling going off and a swap's landing play the move's impact effect.
    if (
      ability &&
      event.kind === "burst" &&
      [
        "blink",
        "rush",
        "tunnel",
        "cyclone",
        "seedling",
        "swap",
        "rewind",
        "pound",
        "clamp",
        "throw",
        "wave",
        "hunt",
        "lure",
        "leap",
        "garden",
        // Shell Up bursting open.
        "rest",
      ].includes(ability.kind)
    ) {
      kit.playImpact(
        this,
        ability,
        event.x,
        event.y,
        event.color,
        reducedMotion,
      );
      // Halcyon Rewind: the dive back from where it left.
      if (
        ability.kind === "rewind" &&
        event.tx !== undefined &&
        event.ty !== undefined &&
        !reducedMotion
      )
        kit.playRewindDive(
          this,
          event.tx,
          event.ty,
          event.x,
          event.y,
          event.color,
        );
    }
    // Novas play on their burst event; every other move plays on cast.
    else if (ability && event.kind === "burst") {
      const combo = owner && COMBOS[owner.character];
      const shown =
        event.combo && combo?.radius
          ? { ...ability, radius: ability.radius * combo.radius }
          : ability;
      kit.playCast(
        this,
        shown,
        event.x,
        event.y,
        0,
        event.color,
        reducedMotion,
      );
    }
    if (event.kind === "hazard") this.hazardBurst(event);
    // Pangrove's plates break and grow back.
    if (event.kind === "burst" && !reducedMotion) {
      if (event.abilityId === "plate-break" || event.abilityId === "plate-grow")
        kit.plateFx(this, event.x, event.y, event.abilityId === "plate-grow");
    }
    if (event.combo && (event.kind === "burst" || event.kind === "hit"))
      this.comboText(event);
    // A pet's power went off: its pet hops, and its name pops up.
    if (event.kind === "pet" && event.power && event.owner)
      this.petPowerText(event);
    // An ultimate: the moment every ultimate shares (ultimate-moment.ts),
    // before its own art plays.
    if (
      event.kind === "cast" &&
      owner &&
      event.abilityId &&
      event.abilityId === CHARACTERS[owner.character].skills[ULT_SLOT]?.id
    )
      this.ultimateMoment(owner);
    // The first hit out of stealth, and a charge that drives into a wall.
    if (event.kind === "hit" && event.ambush)
      this.comboText(event, t("battle.float.ambush"));
    // A blinded fighter's basic attack (Ink Jet) misses.
    if (event.kind === "hit" && event.miss)
      this.comboText(event, t("battle.float.miss"));
    // Mochi Pound: which pound of the chain.
    if (event.kind === "burst" && event.step && event.step > 1)
      this.comboText(
        event,
        event.step >= 3 ? t("battle.float.pound") : `×${event.step}`,
      );
    if (event.kind === "burst" && event.slam) {
      this.comboText(event, t("battle.float.wallSlam"));
      if (!reducedMotion) this.cameras.main.shake(140, 0.004);
    }
    if (
      ability &&
      event.kind === "cast" &&
      ability.kind !== "nova" &&
      !(echo && event.abilityId && this.effectShown(event.abilityId))
    ) {
      const caster = event.owner;
      kit.playCast(
        this,
        ability,
        event.x,
        event.y,
        owner?.angle ?? 0,
        event.color,
        reducedMotion,
        // Where the caster is drawn now (smoothed, and predicted for you).
        caster ? () => this.positions.get(caster) : undefined,
      );
    }
    // Your shot's blast may already have played when the drawn shot reached
    // its target (ImpactPrediction): the server's impact is the same one.
    if (
      ability &&
      event.kind === "impact" &&
      !(
        event.owner === myId &&
        impacts.confirm(event.abilityId, event.x, event.y, performance.now())
      )
    )
      kit.playImpact(
        this,
        ability,
        event.x,
        event.y,
        event.color,
        reducedMotion,
      );
    if (event.kind === "hit" && event.target) this.feelHit(event);
    this.surfaceEffect(event);
    if (event.kind === "hit")
      kit.playHit(
        this,
        ability?.element ?? "",
        event.x,
        event.y,
        skinColor ?? (ability && abilityColor.get(ability.id)) ?? event.color,
        reducedMotion,
      );
    if (
      !reducedMotion &&
      (event.kind === "dash" || event.kind === "jump" || event.kind === "land")
    ) {
      const ring = this.add
        .circle(event.x, event.y, 22, event.color, 0.15)
        .setStrokeStyle(2, event.color, 0.7);
      this.tweens.add({
        targets: ring,
        scale: 2.2,
        alpha: 0,
        duration: 300,
        onComplete: () => ring.destroy(),
      });
    }
    // Damage, healing, ultimate charge and banked gems only: other events'
    // values are not numbers to show (battle-numbers.ts).
    const number = battleNumber(event);
    if (number) {
      const bank = number.kind === "bank",
        heal = number.kind !== "damage",
        energy = number.kind === "ult";
      const strength = hitStrength(event.value ?? 0, event.ko);
      const label = kit
        .addBattleText(
          this,
          event.x,
          event.y - 45,
          number.text,
          {
            fontFamily: canvasBody(),
            fontStyle: "bold",
            fontSize: heal
              ? "26px"
              : strength === "critical"
                ? "38px"
                : strength === "strong"
                  ? "32px"
                  : "26px",
            color: bank
              ? "#d8b4ff"
              : energy
                ? "#ffd166"
                : heal
                  ? "#7dffb0"
                  : strength === "critical"
                    ? "#ffd65b"
                    : "#eef2ff",
            stroke: "#0b1020",
            strokeThickness: 5,
          },
          renderScale(),
        )
        .setOrigin(0.5)
        .setDepth(45);
      this.tweens.add({
        targets: label,
        y: reducedMotion ? event.y - 45 : event.y - 95,
        alpha: 0,
        duration: 650,
        onComplete: () => label.destroy(),
      });
    }
  }
  /** A hazard going off: a ring the size of its reach (dust for the wall). */
  hazardBurst(event: Snapshot["events"][number]) {
    const hazard = layoutOf(state ?? {}).hazards.find(
      (h) => Math.hypot(h.x - event.x, h.y - event.y) < 2,
    );
    const radius = hazard?.radius ?? 90;
    // A sand band's gust draws itself (drawWind) and needs no burst.
    if (reducedMotion || hazard?.kind === "wind") return;
    const strip = hazard?.rect;
    if (strip) {
      // A rail zaps: its strip flashes white-hot and spreads a little.
      const flash = this.add
        .rectangle(
          strip.x + strip.w / 2,
          strip.y + strip.h / 2,
          strip.w + 12,
          strip.h + 12,
          0xffffff,
          0.55,
        )
        .setStrokeStyle(4, event.color, 0.95)
        .setDepth(5);
      // Two jagged arcs crackle along it.
      const bolt = this.add.graphics().setDepth(6);
      for (const [width, color, alpha] of [
        [7, event.color, 0.55],
        [2.5, 0xffffff, 0.95],
      ] as const)
        for (let arc = 0; arc < 2; arc++) {
          bolt.lineStyle(width, color, alpha).beginPath();
          const mid = strip.y + strip.h / 2;
          for (let x = strip.x, k = 0; x <= strip.x + strip.w; x += 24, k++) {
            // Fixed per zap (its id), so both strokes share one path.
            const n =
              Math.sin((event.id + arc * 7) * 12.9898 + k * 78.233) * 43758.5;
            const jag = (n - Math.floor(n)) * 2 - 1;
            const y = mid + (jag * strip.h) / 1.6;
            if (k === 0) bolt.moveTo(x, y);
            else bolt.lineTo(x, y);
          }
          bolt.strokePath();
        }
      this.tweens.add({
        targets: flash,
        scaleY: 2.4,
        alpha: 0,
        duration: 360,
        onComplete: () => flash.destroy(),
      });
      this.tweens.add({
        targets: bolt,
        alpha: 0,
        duration: 320,
        onComplete: () => bolt.destroy(),
      });
      const me = state?.players.find((p) => p.id === myId);
      if (me && hazard && inHazard(hazard, me.x, me.y, 60))
        this.cameras.main.shake(140, 0.004, false);
      return;
    }
    const ring = this.add
      .circle(event.x, event.y, radius * 0.4, event.color, 0.35)
      .setStrokeStyle(4, event.color, 0.9)
      .setDepth(5);
    this.tweens.add({
      targets: ring,
      scale: 2.6,
      alpha: 0,
      duration: 420,
      onComplete: () => ring.destroy(),
    });
    const me = state?.players.find((p) => p.id === myId);
    if (me && Math.hypot(me.x - event.x, me.y - event.y) < radius + 60)
      this.cameras.main.shake(140, 0.004, false);
  }
  /** "SOAKED!" over a combo payoff, at most once per fighter per moment. */
  comboText(event: Snapshot["events"][number], text?: string) {
    const key = `${event.source ?? event.owner}:${text ?? event.combo}`;
    const now = performance.now();
    if ((this.comboShown.get(key) ?? 0) > now) return;
    this.comboShown.set(key, now + 600);
    const label = kit
      .addBattleText(
        this,
        event.x,
        event.y - 75,
        text ?? comboWords(event.abilityId, event.combo!),
        {
          fontFamily: canvasBody(),
          fontStyle: "900",
          fontSize: "24px",
          color: "#ffe27a",
          stroke: "#3a1f00",
          strokeThickness: 5,
        },
        renderScale(),
      )
      .setOrigin(0.5)
      .setDepth(40);
    if (reducedMotion) {
      this.time.delayedCall(800, () => label.destroy());
      return;
    }
    label.setScale(0.6);
    this.tweens.add({
      targets: label,
      scale: 1,
      duration: 140,
      ease: "Back.Out",
    });
    this.tweens.add({
      targets: label,
      y: event.y - 120,
      alpha: 0,
      delay: 450,
      duration: 500,
      onComplete: () => label.destroy(),
    });
  }
  /**
   * A pet's power went off (packages/shared/src/pets.ts): its pet hops and
   * glows, and the power's name pops over it in its colour, so the player
   * sees what saved them. Once per pet per 400 ms.
   */
  petPowerText(event: Snapshot["events"][number]) {
    const power = event.power!,
      owner = event.owner!;
    const rule = PET_POWERS[power];
    if (!rule) return;
    const now = performance.now();
    const key = `pet:${owner}`;
    if ((this.comboShown.get(key) ?? 0) > now) return;
    this.comboShown.set(key, now + 400);
    const pet = this.pets.get(owner);
    pet?.proc(power, this.feelClock);
    const at = pet?.where() ?? { x: event.x, y: event.y };
    // Over the pet, leaning away from its champion, so the word never
    // covers the champion it saved.
    const champ = this.positions.get(owner);
    const lean = champ ? Math.sign(at.x - champ.x || -1) * 18 : 0;
    const color = kit.PET_POWER_COLORS[power];
    const css = `#${color.toString(16).padStart(6, "0")}`;
    const label = kit
      .addBattleText(
        this,
        at.x + lean,
        at.y - 58,
        t("battle.float.pet", {
          power: translated(
            `progress.pets.power.${power}`,
            rule.word,
          ).toUpperCase(),
        }),
        {
          fontFamily: canvasBody(),
          fontStyle: "900",
          fontSize: "22px",
          color: css,
          stroke: "#10142a",
          strokeThickness: 6,
        },
        renderScale(),
      )
      .setOrigin(0.5)
      .setDepth(46);
    if (reducedMotion) {
      this.time.delayedCall(900, () => label.destroy());
      return;
    }
    // A ring of its colour where the pet stands.
    const ring = this.add
      .circle(at.x, at.y - 12, 12, color, 0.18)
      .setStrokeStyle(3, color, 0.9)
      .setDepth(45);
    this.tweens.add({
      targets: ring,
      scale: 2.4,
      alpha: 0,
      duration: 420,
      ease: "Cubic.Out",
      onComplete: () => ring.destroy(),
    });
    label.setScale(0.3).setAngle(-8);
    this.tweens.add({
      targets: label,
      scale: 1,
      angle: 0,
      duration: 260,
      ease: "Back.Out",
    });
    this.tweens.add({
      targets: label,
      y: at.y - 92,
      alpha: 0,
      delay: 620,
      duration: 420,
      ease: "Cubic.In",
      onComplete: () => label.destroy(),
    });
  }
  /**
   * The moment every ultimate shares (ultimate-moment.ts): its name over
   * the caster, a colour flash, a harder shake, and for your own a punch of
   * the camera and a buzz. Nothing waits for it: the fight runs on.
   */
  ultimateMoment(owner: Fighter) {
    const ult = CHARACTERS[owner.character].skills[ULT_SLOT];
    const key = `ult:${owner.id}`;
    const now = performance.now();
    // The same cast seen twice (your prediction, then the server's).
    if (!ult || (this.comboShown.get(key) ?? 0) > now) return;
    this.comboShown.set(key, now + 1500);
    const me = state?.players.find((p) => p.id === myId);
    const role = ultimateRole(
      owner.id,
      myId,
      !!me && (isTeams() || !!state?.raid) && teamOf(me) === teamOf(owner),
    );
    const feel = ultimateFeel(
      role,
      reducedMotion,
      battleQuality.knobs().ultimateFlash,
    );
    const color = skillColorOf(owner) ?? CHARACTERS[owner.character].color;
    this.ultimateCallout(owner, skillName(ult), color);
    // Its own art's shake comes after and doesn't cut this one short.
    if (feel.shakeMs) this.cameras.main.shake(feel.shakeMs, feel.shake, true);
    kit.fxFor(this).flash(color, feel.flashMs, feel.flash);
    rumble(feel.rumbleMs, feel.rumble);
    if (feel.zoom > 1) this.ultPunch = { at: now, feel };
  }
  /**
   * An ultimate's name over its caster, in the champion's colour: it
   * sweeps in, holds a beat and rises away in about a second. Drawn in the
   * world above the fighter, never over the controls or the middle of the
   * screen, and nothing waits for it.
   */
  ultimateCallout(owner: Fighter, name: string, color: number) {
    const pos = this.positions.get(owner.id) ?? { x: owner.x, y: owner.y };
    // Above the name plate and its health row, which it must not cover:
    // the plate's foot (as the plates are placed) plus the plate itself,
    // about 46 CSS px at any zoom, and half the word.
    const zoom = (this.aimView?.zoomY ?? 1) * (this.scale.zoom || 1);
    const plate = fighterPack(owner.character)?.kind === "layered" ? 68 : 90;
    const y = pos.y - plate - 46 / Math.max(0.2, zoom) - 16;
    const dark = Ph.Display.Color.IntegerToColor(color).darken(55).color;
    const css = (n: number) => `#${n.toString(16).padStart(6, "0")}`;
    const label = kit
      .addBattleText(
        this,
        0,
        0,
        name.toUpperCase(),
        {
          fontFamily: canvasBody(),
          fontStyle: "italic 900",
          fontSize: "26px",
          color: "#ffffff",
          stroke: css(dark),
          strokeThickness: 7,
        },
        renderScale(),
      )
      .setOrigin(0.5);
    // The name, its band and its tag move as one, kept inside the view
    // every frame (they reach 28 past the word): over a caster at the
    // court's edge it would be cut in half, the more as a knockout's
    // push-in or your ultimate's punch narrows the view while it shows.
    const half = label.width / 2 + 28;
    const box = this.add
      .container(calloutX(pos.x, half, this.cameras.main.worldView), y)
      .setDepth(47);
    const keep = () =>
      box.setX(calloutX(pos.x, half, this.cameras.main.worldView));
    this.events.on(Ph.Scenes.Events.POST_UPDATE, keep);
    box.once(Ph.GameObjects.Events.DESTROY, () =>
      this.events.off(Ph.Scenes.Events.POST_UPDATE, keep),
    );
    box.add(label);
    if (reducedMotion) {
      this.time.delayedCall(1000, () => box.destroy());
      return;
    }
    // A band of its colour behind the name, drawn across and then away.
    const band = this.add
      .rectangle(0, 2, label.width + 36, label.height * 0.7, color, 0.42)
      .setScale(0, 1);
    const tag = this.add
      .rectangle(-label.width / 2 - 22, 2, 6, label.height * 0.7, 0xffffff, 0.9)
      .setAlpha(0);
    box.addAt([band, tag], 0);
    label.setAlpha(0).setPosition(-36, 0).setScale(1.35, 0.8);
    this.tweens.add({
      targets: band,
      scaleX: 1,
      duration: 180,
      ease: "Cubic.Out",
    });
    this.tweens.add({
      targets: tag,
      alpha: 0.9,
      x: -label.width / 2 - 14,
      duration: 220,
      ease: "Cubic.Out",
    });
    this.tweens.add({
      targets: label,
      x: 0,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 240,
      ease: "Back.Out",
    });
    this.tweens.add({
      targets: box,
      y: `-=26`,
      alpha: 0,
      delay: 820,
      duration: 360,
      ease: "Cubic.In",
      onComplete: () => box.destroy(),
    });
  }
  /** On a painted court, hits, landings and dashes kick up its ground. */
  surfaceEffect(event: Snapshot["events"][number]) {
    if (!this.activeCourt) return;
    let x = event.x,
      y = event.y;
    let kind: "hit" | "ko" | "land" | "dash";
    if (event.kind === "hit" && event.target) {
      const target = state?.players.find((p) => p.id === event.target);
      // Bosses are big; their hits don't need a puff at their feet.
      if (!target || target.raidBoss) return;
      ({ x, y } = target);
      kind = event.ko ? "ko" : "hit";
    } else if (event.kind === "land") kind = "land";
    else if (event.kind === "dash") kind = "dash";
    else return;
    kit.surfaceBurst(
      this,
      this.activeCourt,
      x,
      y + 6,
      kind,
      fighterDepth(y) - 0.0001,
      reducedMotion,
      layoutOf(state ?? {}).hazards,
    );
  }
  /** Freeze, shake, flash and rumble for one hit, scaled by its size. */
  feelHit(event: Snapshot["events"][number]) {
    const role =
      event.target === myId
        ? "victim"
        : event.source === myId
          ? "attacker"
          : "spectator";
    const strength = hitStrength(event.value ?? 0, event.ko);
    const feel = hitFeel(
      event.combo && strength === "weak" ? "strong" : strength,
      role,
      reducedMotion,
      state?.phase === "playing",
    );
    const now = performance.now();
    // Burn ticks and other chip damage don't flash, or burning fighters strobe.
    if ((event.value ?? 0) >= 4)
      this.flashUntil.set(event.target!, now + feel.flashMs);
    if (feel.stopMs)
      this.stopUntil = Math.max(this.stopUntil, now + feel.stopMs);
    if (feel.shakeMs) this.cameras.main.shake(feel.shakeMs, feel.shake, false);
    rumble(feel.rumbleMs, feel.rumble);
    if (event.ko) audio.cheer();
    if (event.ko && !reducedMotion && state?.phase !== "playing") {
      // Knockout: hold the moment and push the camera in, then ease back.
      this.koUntil = now + KO_FEEL.holdMs;
      if (!this.cameras.main.flashEffect.isRunning) {
        // Phaser captures the initial alpha when the effect starts.
        this.cameras.main.flashEffect.alpha = 0.12;
        this.cameras.main.flash(KO_FEEL.holdMs, 255, 214, 91);
      }
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: KO_FEEL.zoomMs,
        onUpdate: (tween) => {
          this.koZoom =
            1 + (KO_FEEL.zoom - 1) * Math.sin(tween.getValue()! * Math.PI);
        },
        onComplete: () => (this.koZoom = 1),
      });
    }
  }
  update(_time: number, smoothed: number) {
    // Art found blank goes first, so its fighter is asked for again below.
    this.runArtChecks(performance.now());
    // A fighter still loading is drawn as a stand-in (readyRig) while its
    // art loads; nothing else waits for it.
    if (state) this.requestFighters(state);
    // All-fighter Skins restyled for every facing, a share of each frame,
    // while the battle loads and between rounds: never while a round is
    // played (unless this device is still loading it: practice, behind its
    // cover).
    if (state && (state.phase !== "playing" || arenaWait.waiting)) {
      // A share of the time the frame before really took (arena-wait.ts).
      const at = performance.now();
      this.restyleAhead(
        state,
        restyleBudget(
          this.lastFrameAt ? Math.min(FRAME_MS_MAX, at - this.lastFrameAt) : 0,
        ),
      );
    }
    if (!this.loadReported && state && this.fightersReady(state)) {
      this.loadReported = true;
      reportBattleLoad(sceneFighters(state).length);
    }
    const feelNow = performance.now();
    // The time this frame really covers, not Phaser's smoothed delta
    // (frame-time.ts: it reads 16.7 ms for 120 frames after every start,
    // focus and return, however slow the phone).
    const delta = frameTime(feelNow, this.lastFrameAt, smoothed);
    this.lastFrameAt = feelNow;
    this.applyBattleQuality(feelNow);
    const stopped = feelNow < this.stopUntil;
    if (!stopped) this.feelClock += delta;
    this.tweens.timeScale = stopped
      ? 0.05
      : feelNow < this.koUntil
        ? KO_FEEL.tweenSlowdown
        : 1;
    const me = state?.players.find((p) => p.id === myId);
    const partner =
      me && (isTeams() || !!state?.raid) && me.hp <= 0
        ? state!.players.find(
            (p) => p.id !== myId && teamOf(p) === teamOf(me) && p.hp > 0,
          )
        : undefined;
    const spectated = state && pvpSpectator.target(state, myId);
    const tracked = spectated ?? partner ?? me;
    const myTeam = me ? teamOf(me) : 0;
    const follow =
      state?.phase === "playing" && tracked && tracked.hp > 0
        ? tracked === me
          ? (local ?? tracked)
          : tracked
        : undefined;
    const presented = follow
      ? (this.positions.get(follow.id) ?? follow)
      : undefined;
    // Raids: the whole court on desktop; landscape phones follow the raider
    // (or, downed, stay on them) and pull out for court-wide mechanics.
    // Phones only (the CSS's landscape phone breakpoint): a tablet already
    // shows the whole court large enough.
    // Watching (no seat): always the whole court, never a follow or a zoom.
    const ringside = !myId && !!watching;
    // Kept, not read from the window each frame (viewport-size.ts): a read
    // here made the browser restyle the page in the middle of the frame.
    const landscape = viewportLandscape();
    const fill = desktopFill(!!this.activeCourt && !this.courtRaid);
    const raidFollow =
      !ringside &&
      !!state?.raid &&
      touch.enabled &&
      landscape &&
      viewportHeight() <= 600 &&
      !controlPrefs().raidCourt;
    const raidFocus =
      state?.raid && me && state.raid.downed[me.id]
        ? (this.positions.get(me.id) ?? me)
        : presented;
    const raidBoss =
      state?.raid && raidFocus
        ? state.players
            .filter((p) => p.raidBoss && p.hp > 0 && !p.out)
            .sort(
              (a, b) =>
                Math.hypot(a.x - raidFocus.x, a.y - raidFocus.y) -
                Math.hypot(b.x - raidFocus.x, b.y - raidFocus.y),
            )[0]
        : undefined;
    let view = state?.raid
      ? this.raidCamera.update(
          this.scale.width,
          this.scale.height,
          raidCameraHudBottom,
          raidFollow,
          state.phase === "playing" && raidFocus
            ? {
                x: raidFocus.x,
                y: raidFocus.y,
                vx: (follow ?? me)?.vx ?? 0,
                vy: (follow ?? me)?.vy ?? 0,
              }
            : undefined,
          raidBoss ? (this.positions.get(raidBoss.id) ?? raidBoss) : undefined,
          raidFrame(
            state.raid,
            state.time,
            state.players
              .filter(
                (p) => !p.out && (p.hp > 0 || !!state!.raid!.downed[p.id]),
              )
              .map((p) => this.positions.get(p.id) ?? p),
          ),
          `${state.code}:${state.round ?? 0}:${myId ?? ""}`,
          delta,
          feelNow / 1000,
          reducedMotion,
          raidFollow ? (raidControlSides ??= measureRaidControls()) : undefined,
          raidFollow ? raidControlBoxes : undefined,
        )
      : this.followCamera.update(
          this.scale.width,
          this.scale.height,
          // Watching fits the whole court (a phone fills the box only when
          // its camera follows your own fighter).
          (!ringside &&
            touch.enabled &&
            !state?.raid &&
            document.body.classList.contains("battle-active") &&
            landscape) ||
            fill,
          ((touch.enabled && landscape) || fill || !!spectated) &&
            follow &&
            presented &&
            !state?.arcade &&
            !state?.raid
            ? {
                ...follow,
                x: presented.x,
                y: presented.y,
                attacking: attacking(this.readyRig(follow)),
              }
            : undefined,
          `${state?.code ?? "menu"}:${state?.round ?? 0}:${myId ?? ""}`,
          delta,
          reducedMotion,
          this.activeCourt && !this.courtRaid ? kit.STANDS : 0,
          // A computer's window shows a match's field of view in practice
          // too: 1.65 there put the fighter a quarter of the screen tall.
          state?.practice && !fill ? 1.65 : 1.2,
          (!ringside &&
            touch.enabled &&
            landscape &&
            this.activeCourt &&
            !this.courtRaid) ||
            fill
            ? kit.COURT_APRON
            : 0,
          // The PvP badge covers the top of a phone's arena: the court may
          // scroll below it (badge pixels → game pixels).
          !ringside && (touch.enabled || fill) && badgeClear
            ? badgeClear.bottom / this.scale.zoom
            : 0,
          // On a court, no further up than its painted world goes.
          this.activeCourt && !this.courtRaid ? kit.COURT_BEYOND : Infinity,
          // A phone on a court: look past the walls, as a raid does, so a
          // fighter by a wall stands clear of the joystick and the skills.
          !ringside &&
            touch.enabled &&
            landscape &&
            this.activeCourt &&
            !this.courtRaid
            ? controlSidesNow()
            : undefined,
        );
    // Your ultimate's punch: in the view itself, so the aim, the name
    // plates and the off-screen arrow follow what the camera shows.
    const sincePunch = this.ultPunch ? feelNow - this.ultPunch.at : Infinity;
    if (this.ultPunch && sincePunch >= this.ultPunch.feel.zoomMs)
      this.ultPunch = undefined;
    const punch =
      this.ultPunch && !state?.raid && !ringside
        ? ultimateZoomAt(this.ultPunch.feel, sincePunch)
        : 1;
    if (punch !== 1)
      view = { ...view, zoomX: view.zoomX * punch, zoomY: view.zoomY * punch };
    // No knockout push-in while watching either: the view stays whole.
    const hitZoom = state?.raid || ringside ? 1 : this.koZoom;
    this.cameras.main
      .setZoom(view.zoomX * hitZoom, view.zoomY * hitZoom)
      .centerOn(view.x, view.y);
    this.aimView = view;
    this.syncInputClock();
    this.markCovered(local);
    const aim = screenToWorld(
      this.input.activePointer.x,
      this.input.activePointer.y,
      this.scale.width,
      this.scale.height,
      view,
    );
    const opponent =
      tracked && presented ? nearestEnemy(presented, tracked) : undefined;
    setHudHidden(
      this.enemyBearing,
      !follow ||
        !opponent ||
        // A downed raider's phone camera stays on them, not on the partner.
        (raidFollow && raidFocus !== presented) ||
        (!outsideView(
          opponent.x,
          opponent.y,
          this.scale.width,
          this.scale.height,
          view,
        ) &&
          // On a phone raid, a boss under the skill buttons or the joystick
          // counts as off screen too: the arrow says where it is.
          !(
            raidFollow &&
            raidControlSides &&
            underControls(
              (opponent.x - view.x) * view.zoomX + this.scale.width / 2,
              this.scale.width,
              raidControlSides,
            )
          )),
    );
    // PvP and phone raids: an arrow circling the fighter you follow, in the
    // nearest off-screen opponent's colour (owner, 7 Nov 2026: no chip at
    // the top, where the score badge is; on phones the raid HUD is there).
    // Desktop raids show the whole court, so their named chip rarely shows.
    const orbit = !state?.raid || raidFollow;
    this.enemyBearing.classList.toggle("is-orbit", orbit);
    if (opponent && presented && !this.enemyBearing.hidden) {
      // Every frame: the same name must not become a new text node
      // (hud-dom.ts).
      setHudText(
        this.enemyBearingName,
        opponent.raidBoss && state?.raid
          ? state.raid.boss === "storm-twins"
            ? opponent.name
            : state.raid.name
          : CHARACTERS[opponent.character].name,
      );
      const css = this.scale.zoom;
      const from = {
        x: ((presented.x - view.x) * view.zoomX + this.scale.width / 2) * css,
        // The middle of the fighter, above the feet.
        y:
          ((presented.y - BEARING_LIFT - view.y) * view.zoomY +
            this.scale.height / 2) *
          css,
      };
      const angle = orbit
        ? Math.atan2(
            (opponent.y - presented.y) * view.zoomY,
            (opponent.x - presented.x) * view.zoomX,
          )
        : Math.atan2(
            (opponent.y - view.y) * view.zoomY,
            (opponent.x - view.x) * view.zoomX,
          );
      // A hundredth of a degree: the arrow does not turn for less.
      setHudStyle(
        this.enemyBearingArrow,
        "transform",
        `rotate(${angle.toFixed(4)}rad)`,
      );
      const spot = bearingSpot(
        from.x + Math.cos(angle) * BEARING_RADIUS,
        from.y + Math.sin(angle) * BEARING_RADIUS,
        this.plates.get(follow!.id),
      );
      setHudStyle(
        this.enemyBearing,
        "transform",
        orbit ? `translate(${spot.x}px, ${spot.y}px)` : "",
      );
      setHudStyle(
        this.enemyBearing,
        "--bearing-color",
        `#${CHARACTERS[opponent.character].color.toString(16).padStart(6, "0")}`,
      );
    }
    this.allyBearings.update(
      raidFollow && me && state?.phase === "playing"
        ? state.players
            .filter(
              (p) =>
                p.id !== me.id &&
                !p.raidBoss &&
                !p.out &&
                teamOf(p) === myTeam &&
                (p.hp > 0 || !!state!.raid!.downed[p.id]) &&
                outsideView(
                  p.x,
                  p.y,
                  this.scale.width,
                  this.scale.height,
                  view,
                ),
            )
            .map((p) => {
              const at = this.positions.get(p.id) ?? p,
                css = this.scale.zoom;
              return {
                id: p.id,
                x: ((at.x - view.x) * view.zoomX + this.scale.width / 2) * css,
                y:
                  ((at.y - BEARING_LIFT - view.y) * view.zoomY +
                    this.scale.height / 2) *
                  css,
                downed: !!state!.raid!.downed[p.id],
              };
            })
        : [],
      {
        left: 18,
        top: raidCameraHudBottom * this.scale.zoom + 18,
        // Right-side arrows sit by the skill buttons, never under them or
        // over the clock in the corner.
        right:
          (this.scale.width - (raidControlSides?.right ?? 0)) *
            this.scale.zoom -
          18,
        bottom: this.scale.height * this.scale.zoom - 18,
      },
    );
    for (const [id, label] of this.labels)
      if (!state?.players.some((p) => p.id === id)) {
        label.remove();
        this.labels.delete(id);
        this.positions.delete(id);
      }
    pollPad();
    this.keepTargetLock();
    if (!this.canControl()) {
      this.clearActions();
      caster.cancel();
      touch.reset();
      castPredictor.clear();
      optimisticCooldowns.clear();
    }
    // A predicted cast the server never confirmed (it refused) ends early.
    const refused = castPredictor.expired(performance.now());
    if (refused.length && local)
      for (const action of refused)
        if (action !== "dash" && action !== "charge")
          this.readyRig(local)?.controller.cancel(action);
    if (!state || state.phase === "lobby") {
      this.rigs.forEach((rig) => rig.setVisible(false));
      this.pets.forEach((pet) => pet.hide());
      this.labels.forEach((label) => (label.hidden = true));
      audio.setAmbience(null);
      return;
    }
    prepareBattlePrediction();
    this.showArena(
      state.arena ?? "classic",
      !!state.raid,
      kit.spireCourtView(state.raid),
      layoutOf(state),
    );
    // Duel courts have their own background sound (crowd, sea, forge, wind).
    audio.setAmbience(
      this.activeCourt && !this.courtRaid ? this.activeCourt : null,
    );
    this.updateBlocks(arenaClock(), state.raid?.pillars);
    const g = this.graphics;
    g.clear();
    this.bossGraphics.clear();
    // A skill held on a phone: where it will go (touch-aim.ts).
    if (touch.enabled && local && state.phase === "playing")
      this.drawTouchAim(g, local);
    kit.retainBossArt(this, state.raid?.boss);
    // In raids the boss and standing scenery sort with the raiders by where they stand.
    const boss = state.raid ? state.players.find((p) => p.raidBoss) : undefined;
    this.bossGraphics.setDepth(boss ? fighterDepth(boss.y) : 0);
    this.layersUsed.clear();
    // The target button: on while an enemy stands on screen in play, lit
    // while a lock holds.
    if (touch.enabled)
      touch.setTarget(
        state.phase === "playing" &&
          !!local &&
          local.hp > 0 &&
          !local.out &&
          this.targetsOnScreen(local).length > 0,
        !!targetLock.id,
      );
    // A locked Gloomshade body (real or copy, alike), unlit lantern or
    // Tidewyrm bubble (phones).
    if (touch.enabled && targetLock.id && local) {
      const locked = raidTargets(state, local)?.find(
        (t) => t.id === targetLock.id,
      );
      if (locked)
        drawTargetReticle(
          g,
          locked.x,
          locked.feetY,
          reducedMotion ? 0 : _time / 1000,
          this.cameras.main.zoomX * this.scale.zoom,
        );
    }
    const raidCues =
      kit.drawRaidArena(
        g,
        state,
        reducedMotion,
        _time / 1000,
        state.raid
          ? {
              boss: this.bossGraphics,
              at: this.layerAt,
              court: this.courtRaid,
              drawnAt: (id) => this.positions.get(id),
            }
          : undefined,
      ) ?? [];
    for (const [key, layer] of this.layers)
      if (!this.layersUsed.has(key)) layer.clear();
    for (const cue of raidCues) {
      audio.playRaid(cue);
      if (!reducedMotion && ["slam", "crash", "awaken", "fall"].includes(cue))
        this.cameras.main.shake(
          cue === "awaken" ? 230 : 150,
          cue === "crash" ? 0.004 : 0.0025,
          false,
        );
    }
    this.rigs.forEach((rig) => rig.setVisible(false));
    // The pets of this snapshot (once per snapshot): a scene started after
    // the last one arrived has none yet.
    if (this.petsFor !== state) this.syncPets(state);
    this.pets.forEach((pet) => pet.hide());
    drawArenaLive(g, layoutOf(state), arenaClock(), _time, !!this.activeCourt);
    // Shots, zone timers and wind-ups are drawn on your timeline: where the
    // server will have them when it runs the inputs it has not answered yet,
    // as your own fighter is (networking/timeline-lead.ts). Then a shot you
    // see miss you is one the server sees miss you.
    const frameNow = performance.now();
    const live = state.phase === "playing";
    const lead = live ? timeline.lead(frameNow) : 0,
      snapshotAge = live ? timeline.age(frameNow) : 0;
    const yourTime = state.time + lead;
    if (live) {
      leadSeen.sum += lead;
      leadSeen.frames++;
    }
    // Epic and Mythical skins recolour their wearer's moves (shapes never change).
    const tints = new Map(
      state.players.map((p) => [p.id, skillColorOf(p)] as const),
    );
    const tinted = <T extends { owner: string; color: number }>(o: T): T => {
      const color = tints.get(o.owner);
      return color === undefined ? o : { ...o, color };
    };
    // A zone that follows its caster is drawn where the caster is drawn (its
    // smoothed, and for you predicted, position), not at the last snapshot,
    // so it moves with the fighter instead of trailing in steps.
    const followed = (z: Zone) => {
      const at = z.ability.follow ? this.positions.get(z.owner) : undefined;
      return at ? { ...z, x: at.x, y: at.y } : z;
    };
    const ownerOf = new Map(state.players.map((p) => [p.id, p] as const));
    const rivals = (a: string, b: string) => {
      const pa = ownerOf.get(a),
        pb = ownerOf.get(b);
      return a !== b && (!pa || !pb || teamOf(pa) !== teamOf(pb));
    };
    // An opponent's zone counts down on your timeline (the time you have to
    // get out); yours and your allies' on the snapshot's clock, so their
    // blast lands with the damage it deals (timeline-lead.ts zoneClock).
    const spectating = !ownerOf.has(myId);
    for (const z of state.zones) {
      const clock = zoneClock(
        state.time,
        !spectating && rivals(z.owner, myId),
        lead,
        snapshotAge,
      );
      kit.drawZone(
        g,
        followed(tinted(z)),
        1 - Math.max(0, z.until - clock) / Math.max(0.01, z.ability.duration),
        _time,
        reducedMotion,
      );
    }
    const walls = currentObstacles();
    const bubbles = state.zones.filter(
      (z) => z.ability.kind === "timewarp" && z.until > yourTime,
    );
    // The fighters (and decoys) a shot can strike, where they are drawn: a
    // shot drawn ahead of the server stops on the first it touches, as the
    // server's does (timeline-lead.ts leadProjectile).
    const targetsOf = new Map<string, ShotTarget[]>();
    const fighters = state.players;
    const shotTargets = (owner: string) => {
      let list = targetsOf.get(owner);
      if (list) return list;
      list = [];
      for (const p of fighters) {
        if (!rivals(owner, p.id) || p.hp <= 0 || p.out) continue;
        // A shot stopping in the air would give away a fighter in stealth.
        if (p.id !== myId && p.statuses.some((s) => s.kind === "stealth"))
          continue;
        const at = this.positions.get(p.id) ?? p;
        list.push({
          x: at.x,
          y: at.y,
          r: p.raidBoss ? 70 : RULES.radius,
          // Drawn where the server has it: a shot reaching it hits there too.
          steady: Math.hypot(at.x - p.x, at.y - p.y) <= 8,
        });
        if (p.clone)
          list.push({
            x: p.clone.x,
            y: p.clone.y,
            r: RULES.radius,
            steady: true,
          });
      }
      targetsOf.set(owner, list);
      return list;
    };
    for (const pr of state.projectiles) {
      const seconds = shotTimeline.seconds(
        pr,
        pr.owner === myId,
        frameNow,
        lead,
        snapshotAge,
      );
      // A time bubble slows the shots of whoever it works against.
      const bubble = bubbles.find(
        (z) =>
          rivals(z.owner, pr.owner) &&
          Math.hypot(pr.x - z.x, pr.y - z.y) < z.radius,
      );
      const slow = bubble
        ? (bubble.ability.warp ?? STATUS_RULES.warpMultiplier)
        : 1;
      const hits = shotTargets(pr.owner);
      const drawn = leadProjectile(pr, seconds, walls, slow, hits);
      // Your shot reaching a fighter standing still: its blast plays now,
      // not a round trip later with the server's impact (ImpactPrediction).
      if (
        pr.owner === myId &&
        drawn.struck?.steady &&
        impacts.predict(pr.id, pr.ability.id, drawn.x, drawn.y, frameNow)
      )
        kit.playImpact(
          this,
          pr.ability,
          drawn.x,
          drawn.y,
          tinted(drawn).color,
          reducedMotion,
        );
      if (impacts.hidden(pr.id, frameNow)) continue;
      kit.drawProjectile(g, tinted(drawn), _time, reducedMotion);
    }
    shotTimeline.keep(state.projectiles.map((pr) => pr.id));
    // Healing orbs: a soft green glow with a white cross, gently pulsing.
    // Energy orbs: gold with a lightning bolt (they charge the ultimate).
    for (const orb of state.orbs ?? []) {
      const pulse = reducedMotion ? 1 : 1 + Math.sin(_time / 220) * 0.12;
      if (orb.kind === "energy") {
        g.fillStyle(0xffd166, 0.2).fillCircle(orb.x, orb.y, 34 * pulse);
        g.fillStyle(0xe0a020, 0.92).fillCircle(orb.x, orb.y, 17);
        g.lineStyle(3, 0xfff1c2, 0.95).strokeCircle(orb.x, orb.y, 17);
        g.fillStyle(0xffffff, 1).fillPoints(
          [
            { x: orb.x + 3, y: orb.y - 12 },
            { x: orb.x - 7, y: orb.y + 2 },
            { x: orb.x - 1, y: orb.y + 2 },
            { x: orb.x - 4, y: orb.y + 12 },
            { x: orb.x + 7, y: orb.y - 3 },
            { x: orb.x + 1, y: orb.y - 3 },
          ],
          true,
        );
        continue;
      }
      g.fillStyle(0x7dffb0, 0.18).fillCircle(orb.x, orb.y, 34 * pulse);
      g.fillStyle(0x3ccf7a, 0.9).fillCircle(orb.x, orb.y, 17);
      g.lineStyle(3, 0xd9ffe9, 0.9).strokeCircle(orb.x, orb.y, 17);
      g.fillStyle(0xffffff, 1)
        .fillRect(orb.x - 3, orb.y - 10, 6, 20)
        .fillRect(orb.x - 10, orb.y - 3, 20, 6);
    }
    // 2v2 team-up: a soft link between partners standing close together.
    if (isTeams() && state.phase === "playing")
      for (const team of [0, 1]) {
        const pair = state.players.filter(
          (p) => teamOf(p) === team && p.hp > 0 && !p.out,
        );
        if (
          pair.length === 2 &&
          Math.hypot(pair[0].x - pair[1].x, pair[0].y - pair[1].y) <=
            TEAMUP.range
        )
          g.lineStyle(4, team === 0 ? 0x5ab0ff : 0xff5d6c, 0.35).lineBetween(
            pair[0].x,
            pair[0].y + 12,
            pair[1].x,
            pair[1].y + 12,
          );
      }
    // Orb Rush: goals (in each side's colour), gems, and gems being carried.
    if (state.gems) {
      const goals = state.rushGoals ?? rushGoals(state.mode);
      goals.forEach((goal, side) => {
        if (state!.mode === "ffa" && side >= state!.players.length) return;
        const owner = state!.players.find((p) => teamOf(p) === side);
        const color =
          state!.mode === "ffa" && owner
            ? CHARACTERS[owner.character].color
            : side === 0
              ? 0x5ab0ff
              : 0xff5d6c;
        g.fillStyle(color, 0.12).fillCircle(goal.x, goal.y, RUSH.goalRadius);
        g.lineStyle(3, color, 0.7).strokeCircle(
          goal.x,
          goal.y,
          RUSH.goalRadius,
        );
      });
      const bob = reducedMotion ? 0 : Math.sin(_time / 200) * 3;
      const diamond = (x: number, y: number, r: number) => [
        { x, y: y - r },
        { x: x + r * 0.7, y },
        { x, y: y + r },
        { x: x - r * 0.7, y },
      ];
      for (const gem of state.gems) {
        const y = gem.y + bob;
        g.fillStyle(0xc58cff, 0.22).fillCircle(gem.x, y, 22);
        g.fillStyle(0xb06cff, 1).fillPoints(diamond(gem.x, y, 14), true);
        g.lineStyle(2, 0xf1e2ff, 0.9).strokePoints(diamond(gem.x, y, 14), true);
      }
      for (const p of state.players) {
        const n = Math.min(p.gems ?? 0, 6);
        for (let i = 0; i < n; i++)
          g.fillStyle(0xb06cff, 1).fillPoints(
            diamond(p.x - ((n - 1) * 9) / 2 + i * 9, p.y - 62, 6),
            true,
          );
      }
    }
    // Crown Hill: the circle to hold, with each side's progress as an arc.
    kit.drawArcade(g, state, reducedMotion);
    if (state.crown) {
      const hill = state.arcade?.hill ?? CROWN;
      const targetSeconds = state.arcade?.hill?.target ?? CROWN.holdSeconds;
      const pulse = reducedMotion ? 0.6 : 0.5 + Math.sin(_time / 260) * 0.2;
      g.fillStyle(0xffd166, 0.07).fillCircle(hill.x, hill.y, hill.radius);
      g.lineStyle(3, 0xffd166, pulse).strokeCircle(hill.x, hill.y, hill.radius);
      state.crown.forEach((held, side) => {
        if (held <= 0) return;
        const holder = state!.players.find((p) => teamOf(p) === side);
        const color = isTeams()
          ? side === 0
            ? 0x5ab0ff
            : 0xff5d6c
          : holder
            ? CHARACTERS[holder.character].color
            : 0xffffff;
        const r = hill.radius + 8 + side * 7;
        g.lineStyle(5, color, 0.95);
        g.beginPath();
        g.arc(
          hill.x,
          hill.y,
          r,
          -Math.PI / 2,
          -Math.PI / 2 + (Math.PI * 2 * held) / targetSeconds,
        );
        g.strokePath();
      });
    }
    // The closing ring: shade everything outside the safe circle.
    const ring =
      state.phase === "playing" && !state.practice && !state.raid
        ? ringRadius(state.remaining, state.overtime)
        : null;
    if (ring !== null) {
      const beat = reducedMotion ? 0.5 : 0.5 + Math.sin(_time / 180) * 0.5;
      // Shade outside the ring as edge-to-edge wedges (no overlaps, so the
      // translucent shade stays even).
      g.fillStyle(0x6b1030, 0.32);
      const far = 2200,
        steps = 72;
      for (let i = 0; i < steps; i++) {
        const a0 = (i / steps) * Math.PI * 2,
          a1 = ((i + 1) / steps) * Math.PI * 2;
        g.fillPoints(
          [
            {
              x: RING.x + Math.cos(a0) * ring,
              y: RING.y + Math.sin(a0) * ring,
            },
            {
              x: RING.x + Math.cos(a1) * ring,
              y: RING.y + Math.sin(a1) * ring,
            },
            { x: RING.x + Math.cos(a1) * far, y: RING.y + Math.sin(a1) * far },
            { x: RING.x + Math.cos(a0) * far, y: RING.y + Math.sin(a0) * far },
          ],
          true,
        );
      }
      g.lineStyle(5, 0xff5d73, 0.55 + 0.4 * beat).strokeCircle(
        RING.x,
        RING.y,
        ring,
      );
    }
    // Aim preview: where the held skill lands if released now (dim while recharging).
    const previewer = state.players.find((p) => p.id === myId);
    if (caster.aiming >= 0 && local && previewer && this.canControl()) {
      const ability = CHARACTERS[local.character].skills[caster.aiming];
      if (ability)
        kit.drawPreview(
          g,
          kit.previewShape(ability, local, this.aimPoint),
          CHARACTERS[local.character].color,
          skillReady(
            previewer,
            caster.aiming,
            state.time,
            !!state.practice?.unlimitedCooldowns,
          ),
        );
    }
    // Ambient costume effects for at most two living fighters (you first).
    // Mythical ornaments and the compact Epic signatures still animate
    // outside this budget.
    const ambient = new Set(
      [...state.players]
        .filter((q) => {
          const art = wornArt(q.character, q.championLooks?.[q.character]);
          return q.hp > 0 && (art?.mythic || art?.signature);
        })
        .sort((a, b) => Number(b.id === myId) - Number(a.id === myId))
        .slice(0, battleQuality.knobs().mythicAmbient)
        .map((q) => q.id),
    );
    const sampledAt = performance.now();
    for (const serverPlayer of state.players) {
      const p = serverPlayer.id === myId && local ? local : serverPlayer;
      let pos = this.positions.get(p.id);
      if (!pos || state.phase !== "playing") pos = { x: p.x, y: p.y };
      const factor = 1 - Math.exp(-delta / 30);
      const interpolated =
        p.id !== myId && state.phase === "playing"
          ? remoteFrames.sample(p.id, sampledAt)
          : undefined;
      if (stopped) {
        // Hit-stop: hold everyone in place for a few frames.
      } else if (interpolated) {
        pos.x = interpolated.x;
        pos.y = interpolated.y;
        p.angle = interpolated.angle;
      } else {
        pos.x += (p.x - pos.x) * factor;
        pos.y += (p.y - pos.y) * factor;
      }
      this.positions.set(p.id, pos);
      if (p.id === myId && state.phase === "playing") {
        drawnSelf.push({ t: sampledAt, x: pos.x, y: pos.y });
        if (drawnSelf.length > 150) drawnSelf.splice(0, 30);
      }
      const x = pos.x,
        y = pos.y,
        c = CHARACTERS[p.character];
      if (serverPlayer.raidBoss) continue;
      // A climb's Echoes fade out once it ends (not frozen over the results).
      const shown = echoShown(state, serverPlayer, sampledAt);
      // Ink Cloud: an enemy in stealth is not drawn at all, not its shadow,
      // ring, status markers nor nameplate (owner, 18 Nov 2026: a faint
      // outline still gave it away). You and your allies see a ghost of it.
      if (
        p.id !== myId &&
        !(
          (isTeams() || !!state.raid) &&
          !serverPlayer.echo &&
          teamOf(p) === myTeam
        ) &&
        serverPlayer.statuses.some((s) => s.kind === "stealth")
      ) {
        const plate = this.labels.get(p.id);
        if (plate) setHudHidden(plate, true);
        this.plates.set(p.id, { x: 0, bottom: 0, w: 0, h: 0 });
        continue;
      }
      const serverTime = state.time;
      // Nobody moves outside play: a round that ended mid-run, mid-dash or
      // mid-jump leaves those in the snapshot (the server stops, it doesn't
      // reset them until the next round), which held fighters in a run on
      // the spot through the round's end and the result.
      const live = state.phase === "playing";
      const airborne = live ? serverPlayer.jumpUntil - serverTime : 0;
      // Static Glide keeps a fighter airborne longer than a jump: it lifts,
      // sails at a steady height and settles, instead of following the jump arc.
      let glide = gliding.get(p.id);
      if (
        airborne > RULES.jumpDuration + 0.05 &&
        glide?.until !== serverPlayer.jumpUntil
      )
        gliding.set(
          p.id,
          (glide = { until: serverPlayer.jumpUntil, start: state.time }),
        );
      const isGliding =
        !!glide && glide.until === serverPlayer.jumpUntil && airborne > 0;
      const jump = isGliding
        ? 34 *
            Math.min(1, (state.time - glide!.start) / 0.2) *
            Math.min(1, airborne / 0.3) +
          Math.sin(state.time * 9) * 2
        : airborne > 0
          ? Math.sin((1 - airborne / RULES.jumpDuration) * Math.PI) * 45
          : 0;
      // Its side won the match (or the round): it celebrates, its pet too.
      const victory =
        isTeams() || !!state.raid
          ? (state.phase === "finished"
              ? state.winnerTeam
              : state.phase === "intermission"
                ? state.roundWinnerTeam
                : null) === teamOf(p) && p.hp > 0
          : (state.phase === "finished"
              ? state.winner
              : state.phase === "intermission"
                ? state.roundWinner
                : null) === p.id;
      const pose = {
        hp: p.hp,
        // Spire Echoes: the champion in a dark violet shade (pale on
        // zone 3's dark court).
        ...(serverPlayer.echo ? spireEchoTint(this.spireView?.zone) : {}),
        look: p.raidLook,
        skin: p.championLooks?.[p.character] ?? null,
        ambient: ambient.has(p.id),
        speed: live ? Math.hypot(p.vx, p.vy) : 0,
        angle: p.angle,
        // A glide spreads the glider membranes (the dash pose).
        dash: (live && serverPlayer.dashUntil > state.time) || isGliding,
        jump: live && serverPlayer.jumpUntil > state.time && !isGliding,
        // Shell Up, or Shell Ricochet's roll: tucked into the shell.
        shell:
          serverPlayer.statuses.some(
            (s) => s.kind === "shell" && s.until > serverTime,
          ) ||
          (!!serverPlayer.ricochet &&
            serverPlayer.ricochet.until > serverTime &&
            serverPlayer.dashUntil > serverTime),
        // Underground (Tunnel): only its mound of dirt shows, churning as it goes.
        mound:
          serverPlayer.burrow && serverPlayer.burrow.until > serverTime
            ? moundChurn(p.id, Math.hypot(p.vx, p.vy), Math.atan2(p.vy, p.vx))
            : undefined,
        charging: !!serverPlayer.charge,
        ultReady:
          (serverPlayer.ult ?? 0) >= RULES.ultMax && serverPlayer.hp > 0,
        greet: state.phase === "countdown",
        victory,
      };
      const clone =
        serverPlayer.clone && this.readyRig({ ...p, id: `${p.id}:clone` });
      if (serverPlayer.clone && clone) {
        clone.root.setScale(view.fighterX * 0.7, view.fighterY * 0.7);
        clone.setVisible(true);
        clone.render(
          {
            ...pose,
            hp: 1,
            speed: 0,
            dash: false,
            jump: false,
            charging: false,
            victory: false,
            ultReady: false,
            greet: false,
          },
          serverPlayer.clone.x,
          serverPlayer.clone.y,
          this.feelClock,
          0.3,
          reducedMotion,
        );
      }
      // The Spire's elite captain stands bigger than a champion (its hit
      // area grows the same on the server: SpireArena.hitRadius).
      // Mountain Wake: half again as big while it lasts, shrinking back over
      // its last quarter second (the server's hit area grows the same).
      const wake = serverPlayer.statuses.find(
        (s) => s.kind === "giant" && s.until > serverTime,
      );
      const giant =
        (state.mutators?.includes("giants") ? MUTATOR_RULES.giants : 1) *
        (serverPlayer.elite ? SPIRE_PARTY.eliteScale : 1) *
        (wake
          ? 1 +
            (STATUS_RULES.giantSize - 1) *
              Math.min(1, (wake.until - serverTime) / 0.25)
          : 1);
      // The champion's ground point and footprint (ground.ts), as in the
      // menus: a rig unit is two art units.
      const wide = footprintScale(p.character);
      const feetY =
        y +
        (WORLD_ART.fighterFeet + groundDrop(p.character) / 2) *
          view.fighterY *
          0.7 *
          giant;
      g.fillStyle(0x081f19, 0.45 * shown).fillEllipse(
        x,
        feetY,
        (48 - jump * 0.2) * wide,
        (48 * BATTLE_GROUND_FLAT - jump * 0.1) * wide,
      );
      // Your own fighter low on health (low-health.ts): its ring turns a
      // thick red band. The equipped aura is drawn after, over it.
      if (p.id === myId)
        this.lowHealth = lowHealthNow(
          this.lowHealth,
          serverPlayer.hp,
          fullHealth(state, serverPlayer),
        );
      if (p.id === myId && this.lowHealth)
        g.lineStyle(4, 0xff2e4d, 0.95 * shown).strokeEllipse(
          x,
          feetY,
          76,
          groundHeight(76),
        );
      else
        g.lineStyle(
          2,
          p.id === myId
            ? 0xffffff
            : serverPlayer.echo
              ? 0xff5d6c
              : isTeams()
                ? teamOf(p) === myTeam
                  ? 0x5ab0ff
                  : 0xff5d6c
                : c.color,
          (isTeams() || serverPlayer.echo ? 0.8 : 0.55) * shown,
        ).strokeEllipse(x, feetY, 72, groundHeight(72));
      if (serverPlayer.echo && serverPlayer.hp > 0 && shown >= 1) {
        // An Echo: a violet ring (the captain's doubled) and a dark wisp
        // under it, through the effects engine (Low's budget sees it).
        g.lineStyle(
          serverPlayer.elite ? 4 : 2,
          ECHO_SKILL_COLOR,
          0.7,
        ).strokeEllipse(x, feetY, 84, groundHeight(84));
        const fx = kit.fxFor(this);
        fx.glow(
          x,
          feetY,
          serverPlayer.elite ? 42 : 30,
          ECHO_SKILL_COLOR,
          0.3,
          true,
        );
        fx.soft(x, y - jump - 28, 30, 0x160c2c, 0.22);
      }
      // The enemy you locked on to (phones): turning corner brackets.
      if (
        p.id === targetLock.id &&
        touch.enabled &&
        p.hp > 0 &&
        !serverPlayer.statuses.some((s) => s.kind === "stealth")
      )
        drawTargetReticle(
          g,
          x,
          feetY,
          reducedMotion ? 0 : _time / 1000,
          this.cameras.main.zoomX * this.scale.zoom,
        );
      // Mastery flair: an outer ring in the tier's colour (Crystal shimmers).
      if (serverPlayer.flair) {
        const tier = MASTERY_TIERS.find((t) => t.name === serverPlayer.flair);
        if (tier) {
          const colour =
            tier.name === "Crystal" && !reducedMotion
              ? Ph.Display.Color.HSVToRGB((_time / 2400) % 1, 0.45, 1).color
              : Number.parseInt(tier.color.slice(1), 16);
          g.lineStyle(2, colour, 0.75).strokeEllipse(
            x,
            feetY,
            86,
            groundHeight(86),
          );
          if (tier.name === "Gold" || tier.name === "Crystal")
            g.lineStyle(6, colour, 0.18).strokeEllipse(
              x,
              feetY,
              90,
              groundHeight(90),
            );
        }
      }
      if (p.dashUntil > state.time && !reducedMotion) {
        g.fillStyle(c.color, 0.18).fillEllipse(
          x - p.vx * 0.035,
          y - p.vy * 0.035,
          48,
          38,
        );
      }
      const rig = shown > 0 ? this.readyRig(p) : undefined;
      if (rig) {
        // The rig keeps this as its base scale (squash and stretch multiply it).
        rig.root.setScale(
          view.fighterX * 0.7 * giant,
          view.fighterY * 0.7 * giant,
        );
        rig.setVisible(true);
        // On the coliseum court fighters sort with the blocks by where they stand.
        rig.setDepth(this.activeCourt || state?.raid ? fighterDepth(y) : 2);
        const casting =
          rig.controller.state === "basic" ||
          rig.controller.state.startsWith("skill") ||
          pose.charging;
        rig.render(
          {
            ...pose,
            angle:
              pose.speed > 12 && !casting ? Math.atan2(p.vy, p.vx) : p.angle,
          },
          x,
          y - jump,
          this.feelClock,
          (serverPlayer.statuses.some((s) => s.kind === "stealth") ? 0.5 : 1) *
            shown,
          reducedMotion,
        );
        if ((this.flashUntil.get(p.id) ?? 0) > feelNow) flashWhite(rig.root);
        // The captain: a crown of violet crystals over its head (in front
        // of the rig) and a small halo through the effects engine.
        if (
          serverPlayer.elite &&
          serverPlayer.hp > 0 &&
          shown >= 1 &&
          rig.front
        )
          drawEliteCrown(
            rig.front,
            kit.fxFor(this),
            x,
            y -
              jump -
              (fighterPack(p.character)?.kind === "layered" ? 30 : 46) * giant,
            giant,
            reducedMotion ? 0 : _time / 1000,
          );
        // After render (it clears the rig's layers): the aura's near items
        // pass in front of the fighter, the rest go round behind. Sized to
        // the fighter as in the Lobby, Shop and Wardrobe (battleAuraScale),
        // a giant's too: drawn at the feet on scaled layers.
        if (p.raidLook?.aura) {
          const layers = rig.front ? [g, rig.front] : [g];
          for (const layer of layers)
            layer
              .save()
              .translateCanvas(x, feetY)
              .scaleCanvas(
                battleAuraScale(view.fighterX * 0.7 * giant) * wide,
                battleAuraScale(view.fighterY * 0.7 * giant) * wide,
              );
          // On the shadow's plane (ground.ts): same flatness.
          drawCollectionAura(
            g,
            p.raidLook.aura,
            0,
            0,
            _time,
            reducedMotion,
            rig.front,
            BATTLE_GROUND_FLAT,
            0,
          );
          for (const layer of layers) layer.restore();
        }
      } else if (shown > 0) {
        // Its art is still loading (or failed): a plain stand-in in the
        // fighter's colour where the rig would stand, never missing textures.
        const alpha = serverPlayer.statuses.some((s) => s.kind === "stealth")
          ? 0.5
          : 1;
        const r = 24 * giant * view.fighterX;
        g.fillStyle(c.color, 0.85 * alpha).fillEllipse(
          x,
          y - jump - r * 1.1,
          r * 1.6,
          r * 2.2,
        );
        g.lineStyle(2, 0xffffff, 0.7 * alpha).strokeEllipse(
          x,
          y - jump - r * 1.1,
          r * 1.6,
          r * 2.2,
        );
      }
      // Its pet trots after it (hidden with it in stealth: never a tell).
      const pet = this.pets.get(p.id);
      if (pet && shown > 0) {
        const fx = kit.fxFor(this);
        pet.update({
          x,
          feetY,
          angle: pose.speed > 12 ? Math.atan2(p.vy, p.vx) : p.angle,
          speed: pose.speed,
          now: this.feelClock,
          delta,
          // Sorted with the fighters by where it stands (in front when lower).
          depth:
            this.activeCourt || state?.raid
              ? fighterDepth(feetY)
              : 2 + (feetY - y) * 1e-5,
          alpha:
            (serverPlayer.statuses.some((s) => s.kind === "stealth")
              ? 0.5
              : serverPlayer.hp > 0
                ? 1
                : 0.6) * shown,
          reduced: reducedMotion,
          fx,
          ambient: fx.density >= 0.6,
          ground: g,
          flat: BATTLE_GROUND_FLAT,
          // Its wanders keep to open ground: the court's walls and pillars
          // (the rules' own ground, its feet as deep below as its champion's).
          free: (px, py) => !blocked(px, py - (feetY - y), 14),
          // Its side took the round: it celebrates over the round's break.
          // Not the match's win: the results sheet covers the arena then
          // (owner, 4 Dec).
          victory: victory && state.phase === "intermission",
        });
      }
      if (serverPlayer.statuses.some((s) => s.kind === "shield")) {
        g.fillStyle(c.color, 0.1).fillCircle(x, y - jump - 10, 46);
        g.lineStyle(3, c.color, 0.8).strokeCircle(x, y - jump - 10, 46);
      }
      if (serverPlayer.statuses.some((s) => s.kind === "counter"))
        g.lineStyle(
          3,
          0xffffff,
          0.55 + Math.sin(_time / 60) * 0.25,
        ).strokeCircle(x, y - jump - 10, 40);
      // Rooted: bark roots coil up round the feet until it wears off.
      if (
        serverPlayer.statuses.some(
          (s) => s.kind === "root" && s.until > state!.time,
        )
      ) {
        g.lineStyle(3, 0x7fcf6a, 0.7).strokeEllipse(
          x,
          feetY,
          70,
          groundHeight(70),
        );
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + 0.3,
            bx = x + Math.cos(a) * 30,
            by = feetY + Math.sin(a) * groundHeight(30),
            lean = -Math.cos(a) * 8;
          g.lineStyle(5, 0x2a1a0e, 0.85).lineBetween(
            bx,
            by,
            bx + lean,
            by - 20,
          );
          g.lineStyle(3, 0x8a5a30, 1).lineBetween(bx, by, bx + lean, by - 20);
          g.fillStyle(0x7fcf6a, 1).fillCircle(bx + lean, by - 21, 2.6);
        }
      }
      if (serverPlayer.statuses.some((s) => s.kind === "empower"))
        g.lineStyle(2, 0xffb347, 0.7).strokeEllipse(
          x,
          feetY,
          84,
          groundHeight(84),
        );
      if (serverPlayer.channel) {
        const cone = c.skills[serverPlayer.channel.skill];
        // Crest Flare: the flame reaches further as the breath goes on.
        const grow = cone?.cone?.grow;
        const shown =
          cone && grow
            ? {
                ...cone,
                range:
                  cone.range +
                  grow *
                    Math.min(
                      1,
                      Math.max(
                        0,
                        1 -
                          (serverPlayer.channel.until - state.time) /
                            cone.duration,
                      ),
                    ),
              }
            : cone;
        if (shown)
          kit.drawChannel(
            g,
            shown,
            x,
            y,
            p.angle,
            c.color,
            _time,
            reducedMotion,
          );
      }
      if (serverPlayer.charge) {
        // Wind-up telegraph showing the real area of the incoming move.
        const windup = c.skills[serverPlayer.charge.skill];
        if (windup)
          kit.drawWindup(
            g,
            windup,
            x,
            y,
            p.angle,
            serverPlayer.lastInput.aimX,
            serverPlayer.lastInput.aimY,
            c.color,
            1 -
              (serverPlayer.charge.at - yourTime) / Math.max(0.01, windup.cast),
            _time,
          );
      }
      // Combo marks: a spinning target over whoever is primed for a payoff.
      for (const s of serverPlayer.statuses)
        if (s.kind === "mark" && s.until > state.time) {
          const marker = state.players.find((q) => q.id === s.by);
          if (marker)
            drawComboMark(
              g,
              x,
              y - jump - 84,
              CHARACTERS[marker.character].color,
              _time,
              s.by === myId || p.id === myId,
            );
        }
      // A combo that pays off on any harmful status (anyDebuff): show it to them.
      if (
        me &&
        p.id !== myId &&
        COMBOS[me.character].anyDebuff &&
        (!isTeams() || teamOf(p) !== myTeam) &&
        serverPlayer.statuses.some(
          (s) => s.until > state!.time && DEBUFFS.includes(s.kind),
        )
      )
        drawComboMark(
          g,
          x,
          y - jump - 84,
          CHARACTERS[me.character].color,
          _time,
          true,
        );
      for (const [i, s] of serverPlayer.statuses.entries()) {
        const colors = {
          burn: 0xff795a,
          slow: 0x63dce8,
          freeze: 0x9fefff,
          stun: 0xffd65b,
          paralysis: 0xffd65b,
          sleep: 0x8fa6d8,
          drowsy: 0xc9a3ff,
          shell: 0xc79a5b,
          shield: 0xc77dff,
          counter: 0x78c7ef,
          empower: 0xffb347,
          haste: 0x8ee6ad,
          stealth: 0xa98be6,
          root: 0x7fcf6a,
          warp: 0xc9b6ff,
          taunt: 0xff5a5a,
          brace: 0xb08850,
          leash: 0x9fb4ff,
          blind: 0x3a2a5a,
          clamp: 0x9fe8ff,
          cage: 0xbfe6ff,
          current: 0x4fc3f7,
          lure: 0xfff3b0,
          silence: 0xd9c7ff,
          grounded: 0xffd7a8,
          float: 0xe8e0ff,
          confuse: 0xff9de2,
          mark: 0xffffff,
          giant: 0xc79a5b,
        };
        g.fillStyle(colors[s.kind]).fillCircle(
          x - 18 + i * 10,
          y - 60 - jump,
          4,
        );
      }
      // Leaf Storm: the blades circling it (down with it while it tunnels).
      if (
        serverPlayer.cyclone &&
        serverPlayer.cyclone.until > serverTime &&
        !(serverPlayer.burrow && serverPlayer.burrow.until > serverTime)
      ) {
        const storm = kitOf(p.character, p.rites).skills[
          serverPlayer.cyclone.slot
        ];
        if (storm)
          kit.drawLeafStorm(
            this,
            p.id,
            x,
            y - jump,
            cycloneBlades(
              { x, y: y - jump, cyclone: serverPlayer.cyclone },
              storm,
              serverTime,
            ),
            storm,
            serverPlayer.cyclone.until - serverTime,
            reducedMotion,
          );
      }
      // Lightning Rod: the line from this fighter to each rod it planted
      // (faint while out of reach or behind a wall, as on the server).
      for (const z of state.zones) {
        const rod = z.ability.rod;
        if (!rod || z.owner !== p.id) continue;
        const live =
          Math.hypot(z.x - x, z.y - y) <= rod.reach &&
          segmentClear({ x, y }, z);
        kit.drawRodLine(
          this,
          x,
          y - jump,
          z.x,
          z.y,
          reducedMotion ? 0 : _time,
          CHARACTERS[p.character].color,
          live,
        );
      }
      // Gill Siphon: the stream to the enemy it holds; Live Wire: the wire;
      // Sunlink: the ray of sun to the ally it heals.
      const linked =
        serverPlayer.tether &&
        CHARACTERS[p.character].skills[serverPlayer.tether.skill]?.tether;
      const wire = linked?.yank;
      if (serverPlayer.tether && linked?.ally) {
        const to =
          serverPlayer.tether.target === p.id
            ? { x, y: y - jump }
            : this.positions.get(serverPlayer.tether.target);
        if (to)
          kit.drawSunlink(
            this,
            x,
            y - jump,
            to.x,
            to.y,
            reducedMotion ? 0 : _time,
            CHARACTERS[p.character].color,
          );
      } else if (serverPlayer.tether && wire) {
        const to = this.positions.get(serverPlayer.tether.target);
        if (to)
          kit.drawLiveWire(
            this,
            x,
            y - jump,
            to.x,
            to.y,
            reducedMotion ? 0 : _time,
            CHARACTERS[p.character].color,
            Math.hypot(to.x - x, to.y - y) / wire.at,
          );
      } else if (serverPlayer.tether) {
        const to = this.positions.get(serverPlayer.tether.target);
        if (to)
          kit.drawSiphon(
            this,
            x,
            y - jump,
            to.x,
            to.y,
            reducedMotion ? 0 : _time,
            CHARACTERS[p.character].color,
          );
      }
      // Mind Maze: little question marks circling its head while confused.
      if (
        serverPlayer.statuses.some(
          (s) => s.kind === "confuse" && s.until > serverTime,
        )
      ) {
        const spin = reducedMotion ? 0 : _time / 260;
        for (let k = 0; k < 3; k++) {
          const a0 = spin + (k * Math.PI * 2) / 3,
            qx = x + Math.cos(a0) * 20,
            qy = y - 66 - jump + Math.sin(a0) * 6;
          g.lineStyle(3, 0xff9de2, 0.95);
          g.beginPath();
          g.arc(qx, qy - 4, 4, Math.PI, Math.PI * 0.4, false);
          g.lineTo(qx, qy + 2);
          g.strokePath();
          g.fillStyle(0xff9de2, 0.95).fillCircle(qx, qy + 6, 1.6);
        }
      }
      // Black Ice: a sliding fighter skids on a glint of ice.
      if (
        serverPlayer.statuses.some(
          (s) => s.kind === "float" && s.until > serverTime,
        )
      ) {
        const skid = reducedMotion ? 0 : Math.sin(_time / 90) * 3;
        g.lineStyle(2, 0xd8f4ff, 0.75).strokeEllipse(x + skid, y + 14, 52, 16);
        g.fillStyle(0xd8f4ff, 0.15).fillEllipse(x, y + 14, 44, 12);
      }
      // Static Clamp: a crackling ring that tightens as the charge runs out.
      const clamp = serverPlayer.statuses.find(
        (s) => s.kind === "clamp" && s.until > serverTime,
      );
      if (clamp) {
        const left = Math.max(0, clamp.until - serverTime),
          flick = reducedMotion ? 1 : 0.7 + 0.3 * Math.sin(_time / 30);
        const r = 22 + 16 * Math.min(1, left / 1.5);
        // The charge sizzles, faster as it runs out.
        if (!reducedMotion)
          kit
            .fxFor(this)
            .trail(`clamp-${p.id}`, 0.05 + 0.1 * Math.min(1, left), () =>
              kit.fxFor(this).burst({
                x,
                y,
                z: 30,
                count: 1,
                kind: "spark",
                color: [0xffffff, 0x9fe8ff],
                speed: [60, 160],
                up: [60, 180],
                life: [0.2, 0.4],
                size: [0.8, 1.4],
                grav: 1000,
                bounce: 0.4,
              }),
            );
        g.lineStyle(7, 0x2b6f8f, 0.35 * flick).strokeCircle(
          x,
          y - 18 - jump,
          r,
        );
        g.lineStyle(3.5, 0x9fe8ff, 0.95 * flick).strokeCircle(
          x,
          y - 18 - jump,
          r,
        );
        for (let k = 0; k < 4; k++) {
          const a0 = (reducedMotion ? 0 : _time / 160) + (k * Math.PI) / 2;
          g.lineStyle(2, 0xffffff, 0.8 * flick).lineBetween(
            x + Math.cos(a0) * r,
            y - 18 - jump + Math.sin(a0) * r,
            x + Math.cos(a0 + 0.35) * (r - 7),
            y - 18 - jump + Math.sin(a0 + 0.35) * (r - 7),
          );
        }
      }
      // Kraken Grasp: a tentacle round the enemy it holds.
      if (serverPlayer.grab) {
        const to = this.positions.get(serverPlayer.grab.target);
        if (to) {
          const wob = reducedMotion ? 0 : Math.sin(_time / 60) * 8;
          const mx = (x + to.x) / 2 + wob,
            my = (y + to.y) / 2 - 24;
          const curve = new Ph.Curves.QuadraticBezier(
            new Ph.Math.Vector2(x, y - 14 - jump),
            new Ph.Math.Vector2(mx, my),
            new Ph.Math.Vector2(to.x, to.y - 14),
          );
          g.lineStyle(9, 0x2a1240, 0.9);
          curve.draw(g, 16);
          g.lineStyle(5, 0x9a6ad8, 1);
          curve.draw(g, 16);
          g.lineStyle(3, 0x9a6ad8, 1).strokeCircle(to.x, to.y - 16, 20);
          // Suckers along the arm, and ink dripping from it.
          for (let k = 2; k < 15; k += 3) {
            const q = curve.getPoint(k / 16);
            g.fillStyle(0xe4d6ff, 0.9).fillCircle(q.x, q.y + 2, 2);
          }
          if (!reducedMotion)
            kit.fxFor(this).trail(`grasp-${p.id}`, 0.08, () => {
              const q = curve.getPoint(0.3 + Math.random() * 0.6);
              kit.fxFor(this).burst({
                x: q.x,
                y: q.y + 14,
                z: 14,
                count: 1,
                kind: "drop",
                color: [0x150b26, 0x2a1450],
                speed: [5, 25],
                up: [0, 30],
                life: [0.3, 0.5],
                size: [1.6, 2.6],
                grav: 1100,
              });
            });
        }
      }
      // Pinning Quill: a taut line back to the quill that pins it.
      const pin = serverPlayer.statuses.find(
        (s) => s.kind === "leash" && s.until > serverTime && s.tx !== undefined,
      );
      if (pin) {
        g.lineStyle(2, 0x9fb4ff, 0.8).lineBetween(
          x,
          y - jump,
          pin.tx!,
          pin.ty!,
        );
        g.fillStyle(0xffe58f, 1).fillCircle(pin.tx!, pin.ty!, 4);
        g.lineStyle(2, 0x9fb4ff, 0.55).strokeCircle(
          pin.tx!,
          pin.ty!,
          pin.amount ?? 110,
        );
      }
      // Passives everyone can read: Pangrove's plates (lit leaves, dim when
      // broken) and Mossloth's moss (tufts, and a green ring at its feet).
      const passive = CHARACTERS[p.character].passive;
      // (Under the feet: the nameplate covers the space above the head.)
      if (passive === "plates" && serverPlayer.hp > 0) {
        const n = platesOf(serverPlayer);
        for (let i = 0; i < PLATES.max; i++) {
          const px = x - 14 + i * 14,
            py = y + 42;
          const leafPts = [
            { x: px, y: py - 6 },
            { x: px + 5, y: py },
            { x: px, y: py + 6 },
            { x: px - 5, y: py },
          ];
          if (i < n) g.fillStyle(0x9be37a, 1).fillPoints(leafPts, true);
          g.lineStyle(1.5, 0x2a1a0e, i < n ? 0.9 : 0.5).strokePoints(
            leafPts,
            true,
          );
        }
      } else if (passive === "moss" && serverPlayer.hp > 0) {
        const moss = serverPlayer.moss ?? 0;
        if (moss > 0)
          g.lineStyle(2 + moss, 0x6fbf5a, 0.18 + 0.07 * moss).strokeEllipse(
            x,
            y + 26,
            50,
            18,
          );
        for (let i = 0; i < MOSS.max; i++)
          g.fillStyle(
            i < moss ? 0x8fd36a : 0x2f4a2a,
            i < moss ? 1 : 0.6,
          ).fillCircle(x - 16 + i * 8, y + 42, 3);
      }
      let label = this.labels.get(p.id);
      if (!label) {
        label = document.createElement("div");
        label.className = "player-nameplate battle-nameplate";
        // Quick chat in a battle finds the speaker's plate by this.
        label.dataset.fighter = p.id;
        $("game").parentElement!.append(label);
        this.labels.set(p.id, label);
      }
      updateNameplate(
        label,
        // A bounty on them (3+ wins in a row against people): its flame.
        p.streak && p.streak >= 3 ? `${p.name} 🔥${p.streak}` : p.name,
        p.title,
        p.titleColor,
        p.id === myId,
        reducedMotion,
      );
      updateNameplateHealth(
        label,
        serverPlayer.hp,
        fullHealth(state, serverPlayer),
        p.id === myId
          ? "self"
          : (state.raid && !serverPlayer.echo) ||
              (isTeams() && teamOf(p) === myTeam)
            ? "ally"
            : "enemy",
        p.id === myId && this.lowHealth,
      );
      // Canvas pixels → CSS pixels for the HTML nameplates.
      const css = this.scale.zoom;
      const labelX = ((x - view.x) * view.zoomX + this.scale.width / 2) * css;
      const labelY =
        ((y -
          jump -
          view.y -
          // Leave room below the health row for the status markers.
          (fighterPack(p.character)?.kind === "layered" ? 68 : 90) * giant) *
          view.zoomY +
          this.scale.height / 2) *
        css;
      // Decide first whether the plate shows: a hidden plate is never
      // measured or moved. A plate not yet measured on screen (a fighter
      // off screen from the start, or joining there) measured 0, which is
      // not cached, so it forced a page layout every frame until it showed.
      const hidden =
        labelX < 0 ||
        labelX > this.scale.width * css ||
        labelY > this.scale.height * css ||
        // Off screen, a fighter shows no name or health (only the arrow
        // says which way): where they are and how hurt they are stays a
        // guess (owner, 8 Nov 2026). Before, a name above the screen hung
        // under the badge with no one beneath it.
        (p.id !== myId &&
          outsideView(x, y, this.scale.width, this.scale.height, view)) ||
        serverPlayer.statuses.some(
          (s) => s.kind === "stealth" && p.id !== myId,
        ) ||
        shown <= 0;
      setHudHidden(label, hidden);
      setHudStyle(label, "opacity", p.hp > 0 ? "1" : "0.4");
      label.classList.toggle(
        "team-ally",
        isTeams() && p.id !== myId && teamOf(p) === myTeam,
      );
      label.classList.toggle(
        "team-enemy",
        (isTeams() && teamOf(p) !== myTeam) || !!serverPlayer.echo,
      );
      if (hidden) {
        // Takes no room: the off-screen arrow ignores a plate with no width.
        this.plates.set(p.id, { x: labelX, bottom: labelY, w: 0, h: 0 });
        continue;
      }
      const plateBottom = Math.max(
        nameplateFloor(label, p.title ?? "", labelX),
        labelY,
      );
      label.style.transform = `translate3d(${labelX}px, ${plateBottom}px, 0) translate(-50%, -100%)`;
      const plateSize = nameplateSize(label, p.title ?? "");
      this.plates.set(p.id, {
        x: labelX,
        bottom: plateBottom,
        w: plateSize.w,
        h: plateSize.h,
      });
    }
    if (touch.enabled) return;
    g.lineStyle(1, 0xffffff, 0.6).strokeCircle(aim.x, aim.y, 10);
    g.lineBetween(aim.x - 15, aim.y, aim.x - 6, aim.y);
    g.lineBetween(aim.x + 6, aim.y, aim.x + 15, aim.y);
  }
}
/**
 * The champions a battle needs loaded: those on the court, and a Spire
 * climb's whole roster (its Echoes appear mid-fight, their art must not).
 */
function sceneFighters(s: Snapshot) {
  return neededFighters([
    ...s.players,
    ...(s.raid?.spire?.roster ?? []).map((character) => ({ character })),
  ]);
}
/** A fighter whose rig the battle draws. */
type LookedFighter = Pick<
  Fighter,
  "id" | "character" | "championLooks" | "raidBoss"
>;
/** The Shop skin a fighter's rig wears (as its pose does), or none. */
function lookOf(p: Pick<Fighter, "character" | "championLooks">) {
  return p.championLooks?.[p.character] ?? null;
}
/**
 * The looks a battle draws: sceneFighters, each in its skin. Not a raid
 * boss's seat: the boss is drawn from its own art (a seat on "terradon",
 * apps/server/src/raid.ts), and its rig was 68 textures, 4.2 MB, in every
 * raid that nothing showed (26 Nov 2026).
 */
function sceneLooks(s: Snapshot): FighterLook[] {
  return [
    ...s.players
      .filter((p) => !p.raidBoss)
      .map((p) => ({ character: p.character, look: lookOf(p) })),
    // A Spire climb's Echoes appear mid-fight, in the champion's own look.
    ...(s.raid?.spire?.roster ?? []).map((character) => ({
      character,
      look: null,
    })),
  ];
}
/** A fighter's skill colour: a worn skin's, or the Echoes' violet. */
function skillColorOf(p: Fighter) {
  return p.echo ? ECHO_SKILL_COLOR : fighterSkillColor(p);
}
/** Floors are baked at 2x on dense screens so they stay sharp when zoomed. */
/**
 * Depth for things standing on the court: a narrow band around the rigs'
 * usual depth (2), ordered by ground y, so effects drawn above (3+) and
 * floor marks below (<1) keep their places.
 */
function fighterDepth(y: number) {
  return 2 + y / 10000;
}
/**
 * Floor (and court block) pixels per world pixel: the battle canvas's own
 * density, in quarter steps. A phone's camera zooms in at most 1.65× on a
 * screen at most ~930 CSS px wide, so the court never needs more texels than
 * that; a flat 2× cost an iPhone two 23 MB copies of a 3200×1800 floor.
 */
/** The battle canvas's background, where nothing is painted (the scene sets it at create). */
const ARENA_BACKGROUND = "#142746";
function floorBake() {
  return Math.min(2, Math.max(1, Math.round(renderScale() * 4) / 4));
}
/** Seconds into the live round on the server's clock (-1 when not live). */
function arenaClock() {
  return state?.phase === "playing"
    ? state.time - (state.hazardClock ?? 0)
    : -1;
}
/** The moving parts of an arena: the shifting block and hazard telegraphs. */
/**
 * A sand band: dust gathers in its strip with arrows the way it will blow,
 * then streaks of sand race along it while it blows.
 */
function drawWind(
  g: Phaser.GameObjects.Graphics,
  h: Hazard,
  t: number,
  time: number,
) {
  const r = h.rect;
  if (!r || !h.push) return;
  const dir = Math.sign(h.push.x) || 1;
  const sand = 0xe0a060,
    light = 0xf6dcae;
  const chevrons = (alpha: number, shift: number) => {
    g.lineStyle(4, light, alpha);
    const cy = r.y + r.h / 2;
    for (const cx of windChevrons(r, shift)) {
      g.beginPath();
      g.moveTo(cx - dir * 14, cy - 16);
      g.lineTo(cx + dir * 6, cy);
      g.lineTo(cx - dir * 14, cy + 16);
      g.strokePath();
    }
  };
  if (windBlowing(h, t)) {
    const since = (t - h.offset) % h.period,
      fade = Math.max(
        0,
        Math.min(1, since / 0.25, ((h.blow ?? 0) - since) / 0.4),
      );
    // Blowing reads at least as clearly as the warning did: the strip stays
    // filled and edged while it carries anyone in it.
    g.fillStyle(sand, 0.3 * fade).fillRect(r.x, r.y, r.w, r.h);
    g.lineStyle(2, light, 0.55 * fade).strokeRect(r.x, r.y, r.w, r.h);
    const speed = Math.abs(h.push.x) * 2.2;
    for (let i = 0; i < 26; i++) {
      const lane = r.y + 8 + ((i * 37) % (r.h - 16)),
        len = 40 + ((i * 53) % 60);
      const off = reducedMotion
        ? (i * 151) % r.w
        : (i * 151 + (time / 1000) * speed * (0.7 + (i % 3) * 0.2)) % r.w;
      const head = dir > 0 ? r.x + off : r.x + r.w - off;
      const tail = Math.max(r.x, Math.min(r.x + r.w, head - dir * len));
      g.lineStyle(2 + (i % 2), light, 0.75 * fade).lineBetween(
        head,
        lane,
        tail,
        lane,
      );
    }
    chevrons(
      0.55 * fade,
      reducedMotion ? 0 : ((time / 1000) * speed * dir + r.w * 4) % (r.w - 60),
    );
    return;
  }
  const next = hazardIn(h, t);
  if (next > h.warn) return;
  // Dust rising: the strip fills and its arrows show which way it will blow.
  const k = 1 - next / h.warn;
  const flicker = reducedMotion
    ? 1
    : 0.8 + 0.2 * Math.sin(time / (90 - 50 * k));
  g.fillStyle(sand, (0.08 + 0.16 * k) * flicker).fillRect(r.x, r.y, r.w, r.h);
  g.lineStyle(2, light, 0.3 + 0.5 * k).strokeRect(r.x, r.y, r.w, r.h);
  chevrons(0.25 + 0.6 * k, 0);
}

function drawArenaLive(
  g: Phaser.GameObjects.Graphics,
  /** The court being played (the state's own, see layoutOf). */
  arena: CourtLayout,
  t: number,
  time: number,
  /** On a painted court the risen block is its own picture (see updateBlocks). */
  painted = false,
) {
  const wobble = reducedMotion ? 0 : Math.sin(time / 40) * 2;
  if (arena.shifting) {
    const r = arena.shifting.rect;
    if (shiftingUp(arena, t)) {
      if (painted) {
        // Nothing to draw: the block picture stands in its pit.
      } else {
        g.fillStyle(0x10170f, 0.35).fillEllipse(
          r.x + r.w / 2 + 10,
          r.y + r.h + 6,
          r.w + 40,
          34,
        );
        g.fillStyle(0x7f6f55).fillRoundedRect(r.x, r.y, r.w, r.h, 12);
        g.fillStyle(0x968566).fillRoundedRect(
          r.x + 5,
          r.y + 5,
          r.w - 10,
          r.h - 22,
          9,
        );
        g.fillStyle(0xc9b892).fillRoundedRect(
          r.x + 6,
          r.y + 4,
          r.w - 12,
          22,
          8,
        );
        g.lineStyle(2, 0x5e523d, 0.8)
          .lineBetween(r.x + 20, r.y + 40, r.x + 34, r.y + 66)
          .lineBetween(r.x + 34, r.y + 66, r.x + 26, r.y + 86);
      }
    } else {
      const rising = shiftingRisesIn(arena, t);
      if (t >= 0 && rising <= arena.shifting.warn) {
        // About to rise: rumbling outline and dust.
        const a = 0.5 + 0.4 * Math.sin(time / 60);
        g.lineStyle(4, 0xffd65b, a).strokeRoundedRect(
          r.x + wobble,
          r.y,
          r.w,
          r.h,
          12,
        );
        g.fillStyle(0xc9b892, 0.25).fillRoundedRect(r.x, r.y, r.w, r.h, 12);
      }
    }
  }
  if (t < 0) return;
  for (const h of arena.hazards) {
    if (h.kind === "wind") {
      drawWind(g, h, t, time);
      continue;
    }
    const next = hazardIn(h, t);
    if (next > h.warn) continue;
    const k = 1 - next / h.warn; // 0 → 1 as it fires
    const strip = h.rect;
    if (strip) {
      // A rail about to zap: its strip charges up, flickering faster.
      const flicker = reducedMotion
        ? 1
        : 0.75 + 0.25 * Math.sin(time / (70 - 40 * k));
      g.fillStyle(0x7df9ff, (0.14 + 0.3 * k) * flicker).fillRect(
        strip.x - 6,
        strip.y - 6,
        strip.w + 12,
        strip.h + 12,
      );
      g.lineStyle(3, 0x7df9ff, 0.55 + 0.45 * k).strokeRect(
        strip.x - 6,
        strip.y - 6,
        strip.w + 12,
        strip.h + 12,
      );
      g.lineStyle(2, 0xffffff, 0.35 + 0.5 * k).strokeRect(
        strip.x,
        strip.y,
        strip.w,
        strip.h,
      );
      continue;
    }
    const color = h.kind === "vent" ? 0xff7a3d : 0x9fefff;
    g.fillStyle(color, 0.12 + 0.25 * k).fillCircle(h.x, h.y, h.radius);
    g.lineStyle(3, color, 0.5 + 0.5 * k).strokeCircle(
      h.x,
      h.y,
      h.radius * (0.4 + 0.6 * k),
    );
    g.lineStyle(2, 0xffffff, 0.35 + 0.4 * k).strokeCircle(h.x, h.y, h.radius);
  }
}
/** A small spinning target: "this fighter is primed for a combo". */
function drawComboMark(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  color: number,
  time: number,
  mine: boolean,
) {
  const spin = reducedMotion ? 0 : time / 380;
  const r = mine ? 11 : 9;
  const alpha = mine ? 0.95 : 0.6;
  g.lineStyle(2.5, color, alpha).strokeCircle(x, y, r);
  g.fillStyle(0xffffff, alpha).fillCircle(x, y, 2.5);
  for (let k = 0; k < 4; k++) {
    const a = spin + (k * Math.PI) / 2;
    g.lineBetween(
      x + Math.cos(a) * (r - 3),
      y + Math.sin(a) * (r - 3),
      x + Math.cos(a) * (r + 5),
      y + Math.sin(a) * (r + 5),
    );
  }
}
/** Paint a fighter solid white for this frame (the rig resets tint each render). */
function flashWhite(root: Phaser.GameObjects.Container) {
  for (const child of root.list) {
    if (child instanceof Ph.GameObjects.Container) flashWhite(child);
    else (child as Phaser.GameObjects.Image).setTintFill?.(0xffffff);
  }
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
  raidCameraHudBottom =
    state?.raid && raidHud && !raidHud.hidden
      ? Math.max(0, raidHud.getBoundingClientRect().bottom - frame.top + 6) *
        dpr
      : 0;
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
  matchErrors = 0;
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
    if (stepStart) frameWork = performance.now() - stepStart;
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
    scene = undefined;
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
    selected = id;
    rememberHomeFighter(id);
    renderMenu();
    syncHub();
  },
  // Logged in on another device: its last pick, unless a room holds yours.
  restoreFighter: (id) => {
    if (id === selected || state) return;
    selected = id;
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
      replacedAccount = null;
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
      screen = "";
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
