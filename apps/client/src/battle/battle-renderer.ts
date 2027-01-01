import { storyScreensAllowed } from "../story/story-flag";
import { lastPage } from "../story/finale/last-page";
import type { Snapshot } from "../../../../packages/shared/src/index";
import {
  connected,
  myId,
  onStateChange,
  reducedMotion,
  state,
} from "../app/app-state";
import { ArenaWait } from "../arena-wait";
import { pictureBytes } from "../art/picture-download";
import { briefingDrawn } from "../briefing/show";
import { matchMusic, matchSounds } from "../battle-music";
import {
  appShell,
  BUILD,
  connectionKind,
  deviceKind,
  deviceModel,
  loadPhases,
  PERF_MIN_SECONDS,
} from "../battle-perf";
import { ArenaScene, Ph, scene, setScene } from "./arena-scene";
import {
  frameWork,
  matchErrors,
  setFrameWork,
  setMatchErrors,
  setRaidCameraHudBottom,
} from "./battle-state";
import { clearPlates } from "./clear-plates";
import { soundedChampions } from "./scene-draw";
import { matchRecordings } from "./match-recordings";
import { fitDesktopBattleHud } from "../desktop-battle-layout";
import { capGameFrames, type FrameCap, screenHz } from "../frame-cap";
import { softwareRendering } from "../gpu-check";
import { graphicsSetting } from "../graphics-quality";
import { nativeDeviceInfo, nativePlatform } from "../native";
import { trialAsked } from "../perf/trial/asked";
import { lightsOn } from "../skill-light/asked";
import { kit, loadPhaser, phaser } from "../phaser-runtime";
import { memoryShortInBattle, rendererDensity } from "../render-budget";
import {
  prepareStage,
  stageCovers,
  stageMark,
  stageReady,
} from "../results/screen/stage-keeper";
import { dealtTilesReady, movesOf, skillTilesReady } from "../skill-tiles";
import type Phaser from "phaser";
import { lastPing } from "../app/app-state";
import type { BattleRendererDeps as Deps } from "../main";

/*
 * The battle renderer (docs/code-health-plan.md, step C4): the one
 * Phaser.Game a battle draws with, made when a battle first needs it
 * (ensureBattleRenderer), sized to the arena (fitRenderer, renderScale),
 * its frame loop (syncBattleLoop), the loading wait behind the loading
 * screen (arenaLoading, matchWarm) and the match's performance reports.
 * Moved out of main.ts as it was. What it uses of main.ts is handed over
 * once by main.ts (bindBattleRenderer), under the names it always used,
 * and nothing writes them again.
 */

// main.ts's part, bound once by bindBattleRenderer.
let audio!: Deps["audio"],
  drawnSelf!: Deps["drawnSelf"],
  leadSeen!: Deps["leadSeen"],
  battleQuality!: Deps["battleQuality"],
  battlePerf!: Deps["battlePerf"],
  netMeter!: Deps["netMeter"],
  socket!: Deps["socket"],
  $!: Deps["$"],
  worlds!: Deps["worlds"],
  keepControlSides!: Deps["keepControlSides"],
  scheduleBattleLayout!: Deps["scheduleBattleLayout"],
  renderBattle!: Deps["renderBattle"];
export function bindBattleRenderer(deps: Deps) {
  ({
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
  } = deps);
}

/** The battle's frame cap: it also knows the screen's refresh (reports). */
let battleFrames: FrameCap | undefined;
/** The one Phaser.Game a battle draws with, made on first need. */
let gameInstance: Phaser.Game | undefined;
let battleResizeObserver: ResizeObserver | undefined;

export function floorBake() {
  return Math.min(2, Math.max(1, Math.round(renderScale() * 4) / 4));
}
/**
 * Canvas pixels per CSS pixel. Phones have 2–3x screens; rendering at that density
 * keeps creatures, effects and text sharp. Capped at 2 to protect frame rate,
 * and at 1.25 at Low battle graphics (battle-quality.ts), below the 1.5
 * iPhones get at every level.
 */
export function renderScale() {
  if (heldDensity !== undefined) return heldDensity;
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
/** A density held whatever the level says (perf/trial), else undefined. */
let heldDensity: number | undefined;
/** The arena box's CSS area, measured when the renderer is sized (never per frame). */
let arenaCssArea = 0;
/**
 * Where the arena's frame sits in the battle, written for the desktop HUD's
 * CSS (--desktop-arena-top, -width and -bottom, .desktop-hud-outside) and
 * kept for the camera (the raid HUD's bottom, the controls' sides). The
 * page's layout only, so it can run where the frame moves (hud-layout.ts,
 * setCourtLayout); the renderer's buffer is fitRenderer's.
 */
export function placeArenaFrame() {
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
}
/** Size the drawing buffer to the arena box at device resolution. */
export function fitRenderer() {
  if (!gameInstance) return;
  arenaCssArea = $("game").clientWidth * $("game").clientHeight;
  const parent = $("game"),
    dpr = renderScale();
  placeArenaFrame();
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
export const battleLoadMarks = { preload: 0, create: 0 };
/**
 * How long the briefing holds "I'm ready" back while the arena loads:
 * until nothing new has loaded for ARENA_WAIT_MAX_MS (arena-wait.ts).
 */
export const arenaWait = new ArenaWait();
/**
 * How far this device is with the arena, 0 to 1, for the Reveal's bar: the
 * engine first, then each fighter on the court. 1 once arenaLoading is done.
 */
export function arenaProgress(s: Snapshot) {
  if (!arenaLoading(s)) return 1;
  if (!scene) return 0.05;
  const { ready, total } = scene.fighterProgress(s);
  // The ground still being painted counts as one more piece.
  const floor = scene.groundReady(s) ? 0 : 1,
    // And the effects still being rehearsed as another.
    effects = scene.effectsReady(s) ? 0 : 1;
  return 0.2 + (0.75 * ready) / Math.max(1, total + floor + effects);
}
/**
 * The battle renderer is still loading these fighters (or Phaser itself,
 * which loads after the first screen), or the rest a fight needs
 * (matchWarm). Never blocks for good: no renderer (nothing to wait for),
 * or nothing new loaded for ARENA_WAIT_MAX_MS, lets the player confirm
 * anyway (arena-wait.ts).
 */
export function arenaLoading(s: Snapshot) {
  if (
    (!gameInstance && !phaserWaitStarted) ||
    (scene?.fightersReady(s) && scene.groundReady(s) && matchWarm(s))
  ) {
    arenaWait.done();
    return false;
  }
  // How far the load is: the engine, then the scene's own, then the music.
  const mark = !scene
    ? gameInstance
      ? "engine"
      : "kit"
    : [
        scene.loadMark(s),
        audio.prepared(matchMusic(s)),
        audio.idle,
        audio.soundsPrepared(matchSounds(s)),
        audio.bossPrepared(s.raid?.boss),
        audio.skillsPrepared(soundedChampions(s)),
        stageMark(),
        // A modeled court still downloading on a slow connection.
        pictureBytes(),
      ].join(" ");
  const loading = arenaWait.holds(
    performance.now(),
    mark,
    !scene || scene.groundReady(s),
  );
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
  // Then every recorded sound it plays.
  const recorded = matchRecordings(audio, s);
  if (!scene.petsReady() || !scene.effectsReady(s)) return false;
  if (!scene.bodiesReady(s) || scene.floorWaitsFor(s) > 0) return false;
  const you = s.players.find(({ id }) => id === myId)?.character;
  // The pictures on your own buttons.
  if (you && !skillTilesReady(movesOf(you))) return false;
  // And those on the cards a raid or the Spire deals between fights.
  if (s.raid && !dealtTilesReady(!!s.raid.spire)) return false;
  // The page First Tussle's last press opens.
  if (!lastPage.readyFor(s, you, { audio, redraw: renderBattle })) return false;
  // The court and the fighters the match ends on (results/screen/).
  prepareStage(s, myId);
  if (!stageReady()) return false;
  // Comic stickers: anyone in the match may send one (docs/story-stickers.md).
  if (storyScreensAllowed() && !scene.stickers.warm()) return false;
  // The briefing's own pictures: asked last, so nothing above waits to begin.
  if (!briefingDrawn()) return false;
  // The match's songs are decoded before it starts, so a fight never opens
  // quiet for a decode still under way (9 Dec). Only arenaLoading's cap
  // (ARENA_WAIT_MAX_MS with nothing new loaded) ends the wait; a song that
  // failed to load counts as ready (that fight is quiet, as on a browser
  // that can't decode AAC).
  return tuned && recorded;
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
/** On Auto: the level this match started at, and why (battle-quality.ts),
 *  so a report shows whether Auto began Low or stepped down to it. */
function autoStartFields() {
  if (graphicsSetting() !== "auto") return {};
  const { level, why } = battleQuality.matchStart;
  return { start: level, startWhy: why };
}
export function reportBattlePerf() {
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
  // A trial's battle had parts missing: its pace says nothing of the game's.
  if (trialAsked()) return;
  const nav = navigator as Navigator & { deviceMemory?: number };
  socket.emit("battle-perf", {
    ...summary,
    ...net,
    quality: battleQuality.current(),
    setting: graphicsSetting(),
    ...autoStartFields(),
    density: renderScale(),
    // Settings → Reduce motion: no shake, fewer particles.
    reducedMotion,
    skillLight: lightsOn(),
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
export function reportBattleLoad(fighters: number) {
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
export function ensureBattleRenderer() {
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
    restUnderResults();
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
  if (trialAsked()) void startTrial(gameInstance);
}
/** The fight's loop sleeps under the results, which hide the whole court. It
 *  may sleep mid-fade (an Echo's), so the plates go with it. */
let resting = false;
function restUnderResults() {
  if (!stageCovers()) return;
  resting = true;
  gameInstance?.loop.sleep();
  if (scene) clearPlates(scene);
}
/** Another round, a rematch or the way out: it goes on from there. */
onStateChange(() => {
  if (!resting || stageCovers()) return;
  resting = false;
  syncBattleLoop();
});
/** `?perf=1&try=1`: switch parts of the drawing off in turn (perf/trial). */
async function startTrial(game: Phaser.Game) {
  const { tryBattle } = await import("../perf/trial/battle-trial");
  if (game !== gameInstance) return;
  tryBattle(game, {
    state: () => state,
    work: () => frameWork ?? 0,
    holdDensity: (density) => {
      heldDensity = density;
      fitRenderer();
    },
    holdLevel: () => battleQuality.pause(),
    about: () =>
      `${BUILD} · ${battleQuality.current()} ${renderScale()}× · ${$("game").clientWidth}×${$("game").clientHeight}@${window.devicePixelRatio.toFixed(2)} · ${screenHz(battleFrames) ?? "?"} Hz`,
  });
}
/** A hidden battle canvas must not compete with the menu or Shop preview. */
export function syncBattleLoop() {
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
