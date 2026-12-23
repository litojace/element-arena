import { MASTERY_TIERS } from "../../../../packages/shared/src/accounts";
import {
  type Ability,
  allySkill,
  type ArenaId,
  arenaInfo,
  ARENAS,
  blocked,
  type CharacterId,
  CHARACTERS,
  COMBOS,
  type CourtLayout,
  CROWN,
  currentObstacles,
  cycloneBlades,
  DEBUFFS,
  EX,
  type Fighter,
  type Input,
  kitOf,
  layoutOf,
  MUTATOR_RULES,
  type Orb,
  PET_SKIN_BY_ID,
  platesOf,
  RING,
  ringRadius,
  RULES,
  RUSH,
  rushGoals,
  shiftingUp,
  SKILL_INPUT_BUFFER,
  skillReady,
  type Snapshot,
  STATUS_RULES,
  ULT_SLOT,
  type Zone,
} from "../../../../packages/shared/src/index";
import { segmentClear } from "../../../../packages/shared/src/raid-volley";
import { SPIRE_PARTY } from "../../../../packages/shared/src/spire";
import {
  groundHeight,
  WORLD_ART,
} from "../../../../packages/shared/src/world-art";
import { AllyBearings } from "../ally-bearings";
import { fighterName } from "./fighter-name";
import {
  ANSWER_REACH,
  AnswerBearing,
  answerOrbit,
  raidAnswer,
} from "./answer-bearing";
import { RIG_TIER, petDepth } from "../animation/rig-depth";
import { rigAssets, skinSuffix } from "../animation/assets";
import {
  FighterLoading,
  type FighterLook,
  neededLooks,
} from "../animation/fighter-loading";
import { fighterPack } from "../animation/pack-config";
import type { FighterVisual } from "../animation/pipeline";
import {
  connected,
  exArmedUntil,
  inputSessionReady,
  local,
  menuOpen,
  myId,
  nextSeq,
  owedSteps,
  pending,
  reducedMotion,
  setExArmedUntil,
  settingsOpen,
  state,
  watching,
} from "../app/app-state";
import type { CourtId } from "../arena-courts";
import type { GroundTextures } from "../court-paint/ground-textures";
import type { PaintJob, WorldJob } from "../court-paint/jobs";
import { PHONE_PVP_ZOOM } from "../arena-viewport";
import { BattleInputClock } from "../battle-input-clock";
import { BUILD, deviceKind, perfMode } from "../battle-perf";
import {
  badgeClear,
  battleDensity,
  battleStill,
  frameWork,
  raidCameraHudBottom,
  raidControlSides,
  setBattleDensity,
  setBattleStill,
  setMatchErrors,
  setRaidControlSides,
  usingPad,
} from "./battle-state";
import {
  eighthButton,
  floorInput,
  nobodyIsHurt,
} from "../story/floor/floor-rules";
import { behindCallout, calloutBox, plateOpacity } from "./callout-cover";
import { pushCamera } from "./camera-push";
import { PredictedDraw } from "./predicted-draw";
import {
  ARENA_BACKGROUND,
  arenaClock,
  drawArenaLive,
  drawComboMark,
  drawnAsChampion,
  fighterDepth,
  type LookedFighter,
  lookOf,
  sceneFighters,
  sceneLooks,
  skillColorOf,
} from "./scene-draw";
import {
  canBasic,
  canCastSkill,
  canDash,
  type CastAction,
} from "../cast-prediction";
import { assistAim, controlPrefs } from "../controls";
import { addPrepaintedLayers, forgetPrepainted } from "../fighter-prepaint";
import {
  type CameraFocus,
  type CameraView,
  FollowCamera,
  outsideView,
  screenToWorld,
} from "../follow-camera";
import { frameTime } from "../frame-time";
import { KO_FEEL } from "../game-feel";
import { softwareRendering } from "../gpu-check";
import { BATTLE_GROUND_FLAT, footprintScale, groundDrop } from "../ground";
import { BATTLE_SHADOW_FLAT, SHADOW_HALF } from "./fighter-shadow";
import { FighterShadows } from "./fighter-shadow-layer";
import { MossRing } from "./moss-ring";
import { drawMossCount, drawPlates } from "./passive-marks";
import { setHudHidden, setHudStyle, setHudText } from "../hud-dom";
import { lowHealthNow } from "../low-health";
import {
  leadProjectile,
  type ShotTarget,
  zoneClock,
} from "../networking/timeline-lead";
import { PerfOverlay } from "../perf-overlay";
import type { PetFollower } from "../pets/pet-follow";
import { kit, whenPhaser } from "../phaser-runtime";
import { legendCast } from "./legend-fx";
import { StickerPops } from "./sticker-pops";
import { updateNameplate, updateNameplateHealth } from "../player-nameplate";
import { PresenceFades } from "../animation/presence-fade";
import { newestStep } from "../predict-fighter";
import { prismatailAim } from "../prismatail-controls";
import { turnMirrorTaps } from "./turn-mirror-taps";
import {
  RaidCamera,
  raidDreaming,
  raidThreatsNear,
  underControls,
} from "../raid-camera";
import {
  keeperHeadroom,
  keeperPlate,
  keeperPlateBelow,
} from "../story/keeper-phase";
import { floorPlate } from "../story/floor/floor-words";
import type { StoryWord } from "../story/floor/story-word";
import { breakWords, plateFitsBreak, type WordsBox } from "./break-banner";
import {
  BODY_ABOVE,
  breakSpots,
  CameraSubject,
  FEET_BELOW,
} from "./camera-subject";
import { StoryShot } from "../story/story-shot";
import { escortOf, eyeToEye } from "../story/escort-aim";
import { knockoutPaused } from "./knockout-pause";
import { PLATE_UNDER, PlateSides } from "./plate-sides";
import { RoundEndShot, punchOverShot, shotTarget } from "./round-end-shot";
import type { PillarRig } from "../raid-grumble-pillars-rig";
import type { LayerAt } from "../raid-layers";
import { raidTargets } from "../raid-targets";
import type { ArtNode } from "../rig-health";
import { battleAuraScale } from "../shop-preview-layout";
import { drawCollectionAura } from "../skins/collection-fx";
import { fighterSkillColor, isMythicArt, wornArt } from "../skins/skin-art";
import {
  drawEliteCrown,
  ECHO_SKILL_COLOR,
  echoShown,
  spireEchoTint,
} from "../spire-art";
import type { SpireCourtRig, SpireCourtView } from "../spire-court-rig";
import { stormTarget } from "../storm-twins-controls";
import { escapeAim } from "../touch-escape-aim";
import { drawTargetReticle, type Targetable } from "../target-lock";
import { skillInSlot } from "./owned-moves";
import { drawRushGems } from "./rush-gems";
import { hiddenFrom, linkedPair, type Viewer } from "./stealth";
import { teamColor } from "./team-colors";
import { RaidPingBadges } from "./raid-ping-badges";
import { CalloutBoard } from "./ult-callout-board";
import { windupArea } from "./windup-area";
import { type UltimateFeel, ultimateZoomAt } from "../ultimate-moment";
import { viewportHeight, viewportLandscape } from "../viewport-size";
import type Phaser from "phaser";
import * as events from "./scene-events";
import {
  audio,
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
  predict,
  floorBake,
  renderScale,
  reportBattlePerf,
  reportBattleLoad,
} from "./scene-deps";

/*
 * The battle scene (docs/code-health-plan.md, step C3): ArenaScene, the
 * Phaser scene that draws a room's battle, moved out of main.ts as it was.
 * Phaser builds it itself, so what it uses of main.ts (its controls,
 * timelines, predictor, layout and report helpers) is handed over once by
 * main.ts (bindArenaScene, scene-deps.ts), before any battle can start, under the names
 * the class always used; nothing writes them again. `scene` (the live
 * scene, set when it is created) and `Ph` (Phaser, once loaded) are owned
 * here.
 */

/** The battle scene while one exists. */
export let scene: ArenaScene | undefined;
export const setScene = (next: ArenaScene | undefined) => (scene = next);
/** What ran a fighter-art check (rig-health.ts, "battle-art"). */
type ArtTrigger = "visible" | "resume" | "renderer" | "context";
export /** A nameplate's box in the arena (x is its middle, placed by its bottom). */
interface PlateBox {
  x: number;
  bottom: number;
  w: number;
  h: number;
  /** How far above the fighter's feet the plate's bottom sits (CSS px), before any floor pushes it down. */
  above: number;
}

/**
 * ArenaScene's base until Phaser has loaded (phaser-runtime.ts), which then
 * puts Phaser.Scene in its place: `super` is looked up when it runs, and no
 * scene exists before a battle, by when Phaser is here.
 */
class SceneUntilPhaser {}
export let Ph!: typeof Phaser;
whenPhaser((lib) => {
  Ph = lib;
  Object.setPrototypeOf(ArenaScene, lib.Scene);
  Object.setPrototypeOf(ArenaScene.prototype, lib.Scene.prototype);
});
/**
 * Until when (performance.now ms) a skill pressed `now` can still read the
 * aim: the server's press buffer, its wind-up, and a tick's slack.
 */
const aimReadUntil = (a: { cast: number }, now: number) =>
  now + (SKILL_INPUT_BUFFER + a.cast + 0.15) * 1000;

export class ArenaScene extends (SceneUntilPhaser as unknown as typeof Phaser.Scene) {
  /** Under the fighters' feet, below everything drawn on `graphics`. */
  private shadows!: FighterShadows;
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
   * The court on show's pictures still being painted across frames
   * (court-paint/): it switches once all are in, and the loading screen's
   * I'm ready waits for them (arenaLoading).
   */
  floorPending = new Set<string>();
  /** Paints the ground across frames (court-paint/). */
  ground?: GroundTextures;
  /** The ultimates' names on show, each ended by real time (ult-callout-board.ts). */
  callouts = new CalloutBoard();
  /**
   * The ground this snapshot's battle shows is painted and on show: not
   * before the scene's next frame has shown it (a new boss's briefing
   * comes with the last boss's court still up). Or that ground stopped
   * moving for a few seconds (GroundTextures.stalled): the loading screen
   * never waits on it for good.
   */
  groundReady(s: Snapshot) {
    const wanted = this.groundOfSnapshot(s).id;
    if (wanted === this.floorArena && this.floorPending.size === 0) return true;
    return !!this.ground?.stalled(
      wanted,
      s.raid ? ` (raid boss ${s.raid.boss})` : "",
    );
  }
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
  private raidWorldKey = "";
  /** The Spire's court: sky, cover, stairs and number (spire-court-rig.ts). */
  spireRig?: SpireCourtRig;
  /** The Spire floor on show, and the next one already painted. */
  spireView?: SpireCourtView;
  spirePrepared = "";
  /**
   * An arena's floor (2x on dense screens): a painted floor's job, painted
   * across frames by `ground` (court-paint/). An old Graphics floor has no
   * job: it is baked here at once.
   */
  floorJob(id: string, layout?: CourtLayout): PaintJob | undefined {
    if (kit.isPaintedFloor(id))
      return { kind: "floor", id, layout, bake: floorBake() };
    const key = `arena-floor-${id}`;
    if (!this.textures.exists(key)) {
      const bake = floorBake();
      this.floorScale.set(key, bake);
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
    return undefined;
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
      // Give WebKit the memory back now, not at some later collection.
      kit.releasePicture(source);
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
  private showRaidWorld(world: WorldJob | undefined) {
    const key = world ? kit.paintJobKey(world) : "";
    if (key === this.raidWorldKey) {
      for (const band of this.raidWorld) band.setVisible(!!key);
      return;
    }
    const old = this.raidWorldKey;
    this.raidWorldKey = key;
    for (const band of this.raidWorld)
      band.setTexture("__DEFAULT").setVisible(false);
    if (old && this.textures.exists(old)) {
      const source = this.textures.get(old).getSourceImage();
      this.textures.remove(old);
      kit.releasePicture(source);
    }
    if (!world) {
      this.cameras.main.setBackgroundColor(ARENA_BACKGROUND);
      return;
    }
    // Painted across frames before showArena shows this court (court-paint/).
    const s = kit.paintJobDensity(world);
    const texture = this.textures.get(key);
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
    this.cameras.main.setBackgroundColor(kit.worldEdge(world));
  }
  /** This court's stands, apron, beyond or surround is already placed. */
  private courtStandsMade(
    court: CourtId,
    kind: "stands" | "apron" | "beyond" | "surround",
  ) {
    const placed = {
      stands: this.stands,
      apron: this.courtAprons,
      beyond: this.courtBeyond,
      surround: this.courtSurrounds,
    }[kind];
    return placed.has(court);
  }
  /** A court's blocks as pictures to paint (once per court and layout). */
  private blockJobs(court: CourtId, layout: CourtLayout): PaintJob[] {
    const layoutKey = kit.courtLayoutKey(court, layout);
    return kit.courtBlocks(layout).map(({ o, shifting }, index) => ({
      kind: "block",
      court,
      layoutKey,
      index,
      foot: o,
      shifting,
      bake: floorBake(),
    }));
  }
  /** Place a court's blocks, painted across frames (once per court and layout). */
  private ensureBlocks(id: CourtId, layout: CourtLayout) {
    const name = kit.courtLayoutKey(id, layout);
    if (this.courtBlocks.has(name)) return this.courtBlocks.get(name)!;
    const made = kit.courtBlocks(layout).map(({ o, shifting }, i) => {
      const frame = kit.courtBlockFrame(o),
        key = `court-block-${name}-${i}`;
      const img = this.add
        .image(frame.x, frame.y, key)
        .setOrigin(0)
        .setScale(1 / (this.floorScale.get(key) ?? 1))
        // Sorts by its front edge, in the same band as the fighters (see fighterDepth).
        .setDepth(fighterDepth(o.y + o.h))
        .setVisible(false);
      return { img, o, shifting };
    });
    this.courtBlocks.set(name, made);
    return made;
  }
  /** Duels play on the painted courts; raids keep their own floors. */
  /**
   * The ground a battle in this arena shows: its id (floorArena once on
   * show), the court it is (a duel court, or the Coliseum under
   * Grumblecrag's raid) and that court as laid out.
   */
  groundOf(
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
      ? `spire-${spire.zone}-${spire.floor}-${spire.kind}${spireCourt?.look ? `-${spireCourt.look}${spire.open ? "-open" : ""}` : ""}`
      : court
        ? `court-${laid || court}${raid ? ":raid" : ""}`
        : `${arena}${raid ? ":raid" : ""}`;
    return { id, court, laid, spireCourt };
  }
  /** The ground this snapshot's battle shows (groundOf, as update shows it). */
  groundOfSnapshot(s: Snapshot) {
    return this.groundOf(
      s.arena ?? "classic",
      !!s.raid,
      kit.spireCourtView(s.raid, s.story?.stageId),
      layoutOf(s),
    );
  }
  showArena(
    arena: ArenaId,
    raid: boolean,
    spire?: SpireCourtView,
    layout?: CourtLayout,
  ) {
    const { id, court, laid, spireCourt } = this.groundOf(
      arena,
      raid,
      spire,
      layout,
    );
    if (id === this.floorArena || !this.floor || !this.ground) return;
    const courtRaid = !!court && raid;
    const standsOn = !!court && !raid;
    const shown = { arena, raid, courtRaid, laid, spire: !!spire, spireCourt };
    const floorId = kit.floorIdOf(shown);
    const world = kit.worldRound(shown);
    const look = spireCourt?.look;
    // A story court is a painting: its pictures load first (story/court/).
    if (look && !kit.storyCourtLoaded(look)) return;
    // Every picture of this ground is painted across frames (court-paint/):
    // until all are in, the last ground stays (under the loading screen,
    // which waits for floorPending), and no frame paints more than one.
    const floorJob = this.floorJob(
      floorId,
      court ? (layout ?? ARENAS[court]) : undefined,
    );
    const jobs: PaintJob[] = floorJob ? [floorJob] : [];
    if (world && kit.paintJobKey(world) !== this.raidWorldKey) jobs.push(world);
    if (standsOn && court)
      for (const kind of ["stands", "apron"] as const)
        if (!this.courtStandsMade(court, kind))
          jobs.push({ kind, court, bake: floorBake() });
    if (standsOn && court)
      for (const kind of ["beyond", "surround"] as const)
        if (!this.courtStandsMade(court, kind)) jobs.push({ kind, court });
    if (standsOn && court && !this.courtBlocks.has(laid))
      jobs.push(...this.blockJobs(court, layout ?? ARENAS[court]));
    if (!this.ground.ready(jobs)) return;
    this.floorArena = id;
    this.spireView = spire;
    this.activeCourt = court;
    this.courtRaid = courtRaid;
    const label = document.querySelector<HTMLElement>(".map-label");
    if (label) {
      label.hidden = !!court || !!spire;
      label.innerHTML =
        arena === "cloud-deck"
          ? "CLOUD DECK <span>SNOOZAKU’S DREAM</span>"
          : `${arenaInfo(arena).name.toUpperCase()} <span>TUSSLETAILS</span>`;
    }
    const key = `arena-floor-${floorId}`;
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
    this.showRaidWorld(world);
    if (look) kit.dropStoryCourt(look);
    // Grumblecrag's raid shows its own pillars, not the court's blocks.
    if (court && !raid) this.ensureBlocks(court, layout ?? ARENAS[court]);
    this.activeBlocks = court && !raid ? laid : undefined;
    for (const [name, list] of this.courtBlocks)
      for (const b of list)
        b.img.setVisible(name === this.activeBlocks && !b.shifting);
    if (standsOn && court && !this.stands.has(court)) {
      const skey = `court-stands-${court}`;
      this.stands.set(
        court,
        this.add
          .image(0, -kit.STANDS, skey)
          .setOrigin(0)
          .setScale(1 / (this.floorScale.get(skey) ?? 1))
          .setDepth(-10),
      );
    }
    for (const [cid, img] of this.stands)
      img.setVisible(standsOn && cid === court);
    if (standsOn && court && !this.courtAprons.has(court)) {
      const akey = `court-apron-${court}`;
      this.courtAprons.set(
        court,
        this.add
          .image(0, RULES.height, akey)
          .setOrigin(0)
          .setScale(1 / (this.floorScale.get(akey) ?? 1))
          .setDepth(-10),
      );
    }
    for (const [cid, img] of this.courtAprons)
      img.setVisible(standsOn && cid === court);
    if (standsOn && court && !this.courtBeyond.has(court)) {
      // Far off and mostly under the badge: baked at 1×, whatever the floor's density.
      const bkey = `court-beyond-${court}`;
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
    // Which ground shows, on the game's frame: the visual tests wait for it
    // (helpers.ts pushUntilBattle), and the inspector shows it.
    $("game").dataset.ground = id;
    // The frame grows to show the stands on desktop (.court-view in CSS); a
    // court on a computer fills the window, the camera following you as on
    // a phone (themes/poster/battle-frame.css, desktopFill below). The
    // HUD's place follows in the same step (hud-layout.ts).
    setCourtLayout(standsOn, desktopFill(standsOn));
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
        if (next.kind === "boss") {
          const job = this.floorJob(kit.spireSummitFloorId(next.zone));
          if (job) this.ground?.ask(job);
        }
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
  ultPunch?: { at: number; feel: UltimateFeel };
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
    const { enemies, bodies, target } = this.aimTargets(local);
    const combatActive = active && local.hp > 0 && !local.out;
    let skill = combatActive ? this.actions.skill : -1;
    // EX skills: the ultimate button before the meter is full arms an EX
    // version of your next skill (costs a third of the meter).
    const meter = local.ult ?? 0;
    let ex = false;
    if (eighthButton(state)) {
      // A story's floor game: only the eighth note's press goes through.
      if (skill !== ULT_SLOT) skill = -1;
    } else if (
      skill === ULT_SLOT &&
      meter < RULES.ultMax &&
      !state.practice?.unlimitedCooldowns
    ) {
      if (meter >= EX.cost) {
        setExArmedUntil(
          exArmedUntil ? 0 : performance.now() + EX.armSeconds * 1000,
        );
        if (exArmedUntil) audio.cue("ex-armed");
      }
      skill = -1;
    } else if (skill >= 0 && skill < ULT_SLOT && exArmedUntil) {
      if (performance.now() < exArmedUntil && meter >= EX.cost) ex = true;
      setExArmedUntil(0);
    } else if (skill >= 0 && skill < ULT_SLOT && practiceExOn()) ex = true;
    if (exArmedUntil && performance.now() >= exArmedUntil) setExArmedUntil(0);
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
    // A dash, leap, blink or Lazy Swap pressed on a phone with the stick
    // pushed away from the enemy escapes that way (touch-escape-aim.ts).
    const escape = touch.enabled
      ? this.touchEscape(local, skill, target)
      : undefined;
    if (escape) aimAt = escape;
    const stormAim = state ? stormTarget(state, local.id) : undefined;
    if (stormAim) aimAt = stormAim;
    const prismAim = state ? prismatailAim(state, local) : undefined;
    if (prismAim) aimAt = prismAim;
    aimAt = (state && eyeToEye(state)) ?? aimAt;
    aimAt = {
      x: Ph.Math.Clamp(aimAt.x, 0, RULES.width),
      y: Ph.Math.Clamp(aimAt.y, 0, RULES.height),
    };
    this.aimPoint = aimAt;
    const input: Input = {
      seq: nextSeq(),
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
    if (combatActive)
      turnMirrorTaps.send(input.seq, (tap) => socket.emit("turn-mirror", tap));
    netMeter.input(input, emittedAt);
    if (combatActive && coach.running) coach.note(input);
    // Show your own cast now (before this step's movement changes the
    // fighter), at the time this input is predicted to run.
    const struck = input.skill === ULT_SLOT || input.basic;
    kit.lastNote.follow(state, struck, audio, () =>
      kit.touchPoint(this, state, myId, this.drawnAt),
    );
    const played = floorInput(state, input);
    this.predictCasts(
      local,
      played,
      state.time + Math.max(1, pending.length + 1 - owedSteps) / RULES.tick,
    );
    pending.push(played);
    if (pending.length > 90) pending.shift();
    const next = newestStep(pending, owedSteps);
    if (next) {
      predict(local, next.input, state.time + next.tick / RULES.tick);
      this.selfDraw.step(local.x, local.y, this.inputClock.stepDue);
    }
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
      (bodies ? bodies[0] : enemies[0]) ??
      (state && escortOf(state));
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
              until: aimReadUntil(a, now),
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
  /** An escape pressed on a phone: where, and until when (ms). */
  private escapeHold?: { at: { x: number; y: number }; until: number };
  /**
   * The aim of a skill pressed on a phone with the stick pushed away from
   * the enemy (touch-escape-aim.ts): picked at the press, kept while the
   * cast can still read it. Undefined: the automatic aim.
   */
  private touchEscape(
    me: Fighter,
    skill: number,
    target: { x: number; y: number } | undefined,
  ) {
    const now = performance.now();
    if (skill >= 0) {
      const a = kitOf(me.character, me.rites).skills[skill];
      const seedlings =
        a?.kind === "swap"
          ? (state?.zones ?? []).filter(
              (z) =>
                z.owner === me.id &&
                z.ability.kind === "seedling" &&
                z.until > (state?.time ?? 0),
            )
          : [];
      const at = escapeAim(
        a,
        me,
        { x: touch.dx, y: touch.dy },
        target,
        seedlings,
      );
      this.escapeHold =
        at && a ? { at, until: aimReadUntil(a, now) } : undefined;
    }
    if (this.escapeHold && now > this.escapeHold.until)
      this.escapeHold = undefined;
    return this.escapeHold?.at;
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
  private drawnAt = (id: string) => this.positions.get(id);
  labels = new Map<string, HTMLElement>();
  constructor() {
    super("arena");
  }
  private rigs = new Map<string, FighterVisual>();
  /** Each player's pet (pets/pet-follow.ts), by fighter id. */
  pets = new Map<string, PetFollower>();
  /**
   * Only the fighters on the court are built and loaded, each in the look
   * it wears (fighter-loading.ts), by look name: `looks` has each one's
   * champion and skin.
   */
  private looks = new Map<string, FighterLook>();
  /** Status marks (shield, counter, roots, empower, combo marks, the pips
   *  over a head) ease in and out by fighter and kind: blinks fade. */
  private statusFades = new PresenceFades(100, 150);
  private mossRing = new MossRing();
  /** Orbs grow in when they appear and fade where they were when taken. */
  private orbFades = new PresenceFades(150, 150);
  private orbsShown = new Map<number, Orb>();
  /** The last combo mark's colour per fighter, so it can fade out. */
  private markColor = new Map<string, { color: number; mine: boolean }>();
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
  /** Every pet in the battle has its picture and parts (PetFollower.ready). */
  petsReady() {
    for (const pet of this.pets.values()) if (!pet.ready) return false;
    return true;
  }
  /** A story's bodies that aren't champions have their art (story/bodies/). */
  bodiesReady(s: Snapshot) {
    return kit.bodiesReady(this, s);
  }
  /**
   * How far this scene's load is, as text that changes whenever something
   * more is in (the loading screen's wait counts from the last change:
   * arena-wait.ts): fighters ready, files loaded, the floor, pets ready.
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
      this.floorArena,
      pets,
      this.bodiesReady(s),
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
    kit.prepareBodies(this, s);
    kit.prepareFloor(this, s);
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
  readyRig(p: LookedFighter) {
    // A raid boss's seat, or a story's body, is drawn by its own art.
    if (!drawnAsChampion(p)) return undefined;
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
  animationLive = false;
  private needsHydration = true;
  private followCamera = new FollowCamera();
  private storyShot = new StoryShot(() => kit.crossFade(this.game));
  /** Your own fighter drawn between its prediction steps (battle/predicted-draw.ts). */
  private selfDraw = new PredictedDraw(1000 / RULES.tick);
  /** Your next step comes in pushed by a hit: draw the push as a shove. */
  shoveSelf(dx: number, dy: number) {
    this.selfDraw.shove(dx, dy);
  }
  private raidCamera = new RaidCamera();
  private cameraSubject = new CameraSubject();
  private roundEndShot = new RoundEndShot();
  private plateSides = new PlateSides();
  /** What the PvP camera last framed; kept as it is through a knockout's pause. */
  private playFocus: CameraFocus | undefined;
  /** The view's zoom in play, before any punch or push-in. */
  private playZoom = 1;
  /** The break's words while a break shows (break-banner.ts). */
  private breakWords: WordsBox | undefined;
  private allyBearings = new AllyBearings(
    () => document.getElementById("game")?.parentElement ?? null,
  );
  /** The raiders' signals, over their name plates (raid-ping-badges.ts). */
  private pingBadges = new RaidPingBadges(
    () => document.getElementById("game")?.parentElement ?? null,
  );
  /** A court-wide attack's answer off a phone's screen (answer-bearing.ts). */
  private answerBearing = new AnswerBearing(
    () => document.getElementById("game")?.parentElement ?? null,
  );
  private enemyBearing = document.createElement("div");
  /** Its arrow and name, found once (they are written every frame). */
  private enemyBearingArrow!: HTMLElement;
  private enemyBearingName!: HTMLElement;
  /** The camera view of the last frame (the target button's on-screen test). */
  aimView: CameraView | undefined;
  /** Where each fighter's nameplate was drawn last frame (the arrow keeps
   * off the followed fighter's). */
  private plates = new Map<string, PlateBox>();
  /** Comic stickers over the fighters' heads. */
  readonly stickers = new StickerPops(this);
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
    // One line where a player's device shows it (no account: the server's
    // "arena-art-blank" log has that).
    console.warn(
      `battle-art: ${character}'s art came back blank (${health.keys.length} of ${health.total} layers, after ${this.artTrigger}); ${repaired ? "loading it again" : "repaired twice already"}`,
    );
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
      setBattleStill(knobs.stillBackground);
      document.body.classList.toggle("battle-still", battleStill);
    }
    // Low draws fewer pixels: resize the canvas on the next frame (the
    // floor keeps the density it was baked at, see floorScale).
    if (battleDensity !== knobs.density) {
      if (battleDensity !== undefined) scheduleBattleLayout();
      setBattleDensity(knobs.density);
    }
  }
  /** Make, keep or drop each player's pet to match the snapshot. */
  /** The snapshot the pets were last matched to. */
  private petsFor?: Snapshot;
  syncPets(next: Snapshot) {
    this.petsFor = next;
    const wanted = new Map<string, string>();
    for (const p of next.players)
      if (p.pet && drawnAsChampion(p)) wanted.set(p.id, p.pet.skin);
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
    audio.observe(next, myId);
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
    setScene(this);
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
    kit.prewarmSpireCourt(
      this,
      kit.spireCourtView(state?.raid, state?.story?.stageId),
    );
    // So are the arena's painted pieces (islands, rune pads and the rest).
    if (state?.raid) {
      kit.prewarmLagoon(this, state);
      kit.prewarmCloudDeck(this, state);
    }
    battleQuality.restart();
    battlePerf.reset();
    netMeter.reset();
    leadSeen.sum = leadSeen.frames = 0;
    setMatchErrors(0);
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
    // The floor picture: showArena has the room's court painted across
    // frames (once per arena, at floorBake's density, court-paint/) and
    // shows it once it is in. No stand-in court is painted first: that was a
    // whole extra full-court canvas per battle.
    this.floor = this.add.image(0, 0, "__DEFAULT").setOrigin(0).setDepth(-10);
    this.floorArena = "";
    $("game").dataset.ground = "";
    this.ground = new kit.GroundTextures(
      this.textures,
      this.floorScale,
      this.floorPending,
    );
    // The ultimates' names: placed after each frame's camera, or ended.
    const calloutFrame = () => this.callouts.frame();
    this.events.on(Ph.Scenes.Events.POST_UPDATE, calloutFrame);
    const clearDom = () => {
      kit.lastNote.leave();
      this.stopInputClock();
      this.events.off(Ph.Scenes.Events.POST_UPDATE, calloutFrame);
      this.callouts.clear();
      this.ground?.destroy();
      this.ground = undefined;
      this.floorPending.clear();
      delete $("game").dataset.ground;
      this.perfOverlay?.remove();
      this.perfOverlay = undefined;
      this.enemyBearing.remove();
      this.allyBearings.clear();
      this.answerBearing.clear();
      this.pingBadges.clear();
      for (const label of this.labels.values()) label.remove();
      this.labels.clear();
      for (const pet of this.pets.values()) pet.destroy();
      this.pets.clear();
      this.petsFor = undefined;
    };
    this.events.once(Ph.Scenes.Events.SHUTDOWN, clearDom);
    this.events.once(Ph.Scenes.Events.DESTROY, clearDom);
    this.shadows = new FighterShadows(this);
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
      const skill = kitOf(local.character, local.rites).skills[input.skill];
      const windUp = skill.cast;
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
          audio.cast(skill.id, local.id);
          if (input.skill !== ULT_SLOT)
            legendCast(kit.fxFor(this), local, skillColorOf(local));
          this.predictCastEffect(local, skill, input);
        } else audio.windUp(skill.id, local.id);
        castPredictor.predict(action, now);
        battlePerf.moment("skill", now);
        if (input.skill !== ULT_SLOT && !free)
          optimisticCooldowns.set(input.skill, {
            until: time + skill.cooldown * cooldownScale(),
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
  effectShown(abilityId: string) {
    const at = this.shownEffects.get(abilityId);
    this.shownEffects.delete(abilityId);
    return (
      at !== undefined &&
      performance.now() - at <=
        Math.max(300, Math.min(1200, castPredictor.rtt + 250))
    );
  }
  predictedEcho(event: Snapshot["events"][number]) {
    return events.predictedEcho.call(this, event);
  }
  /** An echo after the window played the cast again: count it (battle-perf). */
  noteLateEcho(skill: boolean) {
    if (castPredictor.lastLate !== undefined)
      netMeter.lateEcho(castPredictor.lastLate, skill);
  }
  effect(event: Snapshot["events"][number]) {
    return events.effect.call(this, event);
  }
  hazardBurst(event: Snapshot["events"][number]) {
    return events.hazardBurst.call(this, event);
  }
  comboText(event: Snapshot["events"][number], text?: string) {
    return events.comboText.call(this, event, text);
  }
  petPowerText(event: Snapshot["events"][number]) {
    return events.petPowerText.call(this, event);
  }
  ultimateMoment(owner: Fighter) {
    return events.ultimateMoment.call(this, owner);
  }
  ultimateCallout(owner: Fighter, name: string, color: number) {
    return events.ultimateCallout.call(this, owner, name, color);
  }
  surfaceEffect(event: Snapshot["events"][number]) {
    return events.surfaceEffect.call(this, event);
  }
  feelHit(event: Snapshot["events"][number]) {
    return events.feelHit.call(this, event);
  }
  /**
   * Once play stops: where the framed fighter's feet may stand, clear of
   * the break's words (camera-subject.ts, breakSpots). The plate is where
   * the last frame drew it (this.plates), never measured here.
   * `push`: the zoom the round's push-in ends at. Judged at that size from
   * the start: judged as it grew, a spot that fitted at first stopped
   * fitting on the way, and the camera went down, then all the way up.
   */
  private breakSpotsFor(id: string, push: number) {
    if (!this.breakWords) return undefined;
    const css = this.scale.zoom,
      zoom = this.playZoom * push * css,
      plate = this.plates.get(id);
    return breakSpots({
      words: this.breakWords,
      hudBottom: badgeClear?.bottom ?? 0,
      plateAbove: plate?.h ? plate.above + plate.h : undefined,
      bodyAbove: BODY_ABOVE * zoom,
      feetBelow: FEET_BELOW * zoom,
      height: this.scale.height * css,
    });
  }
  update(_time: number, smoothed: number) {
    // The ground is painted across frames (court-paint/ground-textures.ts),
    // a share of the time the frame before really took.
    this.ground?.step(
      this.lastFrameAt ? performance.now() - this.lastFrameAt : 0,
    );
    // Art found blank goes first, so its fighter is asked for again below.
    this.runArtChecks(performance.now());
    // A fighter still loading is drawn as a stand-in (readyRig) while its
    // art loads; nothing else waits for it.
    if (state) this.requestFighters(state);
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
    // A knockout ended play: the camera keeps play's framing until the
    // break's or the results' screen comes in (knockout-pause.ts).
    const paused = knockoutPaused(feelNow);
    this.breakWords = breakWords(
      feelNow,
      state?.phase === "intermission" && !paused,
    );
    // PvP: who the camera frames, in play and once play stops (the round's
    // end, the match's end), one rule for every mode (camera-subject.ts).
    const pvpKey = `${state?.code ?? "menu"}:${state?.round ?? 0}:${myId ?? ""}`;
    const framedId = this.cameraSubject.pick(
      pvpKey,
      state?.phase,
      ((touch.enabled && landscape) || fill || !!spectated) &&
        follow &&
        presented &&
        !state?.raid
        ? follow.id
        : undefined,
    );
    const framed = framedId
      ? state?.players.find((p) => p.id === framedId)
      : undefined;
    const framedAt = framed && (this.positions.get(framed.id) ?? framed);
    const pushTo =
      state && framed
        ? shotTarget(
            { ...state, teams: isTeams() },
            framed.id,
            isTeams() ? teamOf(framed) : undefined,
          )
        : 1;
    if (!paused)
      this.playFocus =
        framed && follow && framed.id === follow.id
          ? { ...follow, x: presented!.x, y: presented!.y }
          : framed && framedAt
            ? // Once play stops, no look-ahead, and the fighter clear of
              // the break's words.
              {
                x: framedAt.x,
                y: framedAt.y,
                vx: 0,
                vy: 0,
                spots:
                  state?.phase === "playing"
                    ? undefined
                    : this.breakSpotsFor(framed.id, reducedMotion ? 1 : pushTo),
              }
            : undefined;
    const pvpFocus = this.playFocus;
    // Once play stops, a slow push-in on the framed fighter when their side
    // won (round-end-shot.ts); it holds still otherwise.
    const shot = this.roundEndShot.zoom(
      pvpKey,
      paused ? "playing" : state?.phase,
      pushTo,
      feelNow,
      reducedMotion,
    );
    let view = state?.raid
      ? this.raidCamera.update(
          this.scale.width,
          this.scale.height,
          raidCameraHudBottom,
          raidFollow,
          (state.phase === "playing" || paused) && raidFocus
            ? {
                x: raidFocus.x,
                y: raidFocus.y,
                vx: (follow ?? me)?.vx ?? 0,
                vy: (follow ?? me)?.vy ?? 0,
              }
            : undefined,
          raidBoss
            ? {
                ...(this.positions.get(raidBoss.id) ?? raidBoss),
                headroom: keeperHeadroom(state.raid),
              }
            : kit.octaveCameraKeeper(state.story),
          `${state.code}:${state.round ?? 0}:${myId ?? ""}`,
          delta,
          reducedMotion,
          raidFollow
            ? (raidControlSides ?? setRaidControlSides(measureRaidControls()))
            : undefined,
          raidDreaming(state.raid, state.time),
          raidFocus ? raidThreatsNear(state.raid.warnings, raidFocus) : [],
          kit.octaveSpan(state.story),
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
          pvpFocus,
          pvpKey,
          delta,
          reducedMotion,
          this.activeCourt && !this.courtRaid ? kit.STANDS : 0,
          // A computer's window shows a match's field of view in practice
          // too: 1.65 there put the fighter a quarter of the screen tall.
          (state?.practice && !fill ? 1.65 : PHONE_PVP_ZOOM) * shot,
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
    if (state?.story)
      view = this.storyShot.view(
        view,
        this.scale,
        raidCameraHudBottom,
        state,
        this.drawnAt,
        delta,
        reducedMotion,
      );
    if (state?.phase === "playing" || paused) this.playZoom = view.zoomY;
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
    // The punch flows into the round's push rather than adding to it.
    const hitZoom =
      state?.raid || ringside ? 1 : punchOverShot(this.koZoom, shot);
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
    let enemyAngle: number | undefined;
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
      if (orbit) enemyAngle = angle;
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
    // A phone raid: an arrow circling your raider toward a court-wide
    // attack's answer when none of it is in sight; any raid: toward a story
    // Keeper's circle the player keeps missing (answer-bearing.ts).
    const answer =
      presented && state?.phase === "playing" && state.raid
        ? raidAnswer(
            state.raid,
            state.time,
            presented,
            {
              view,
              width: this.scale.width,
              height: this.scale.height,
              hudBottom: raidCameraHudBottom,
              sides: raidControlSides,
            },
            raidFollow,
          )
        : undefined;
    if (answer && presented) {
      const css = this.scale.zoom,
        toCss = (x: number, y: number) => ({
          x: ((x - view.x) * view.zoomX + this.scale.width / 2) * css,
          y: ((y - view.y) * view.zoomY + this.scale.height / 2) * css,
        });
      const centre = toCss(presented.x, presented.y - BEARING_LIFT),
        target = toCss(answer.x, answer.y),
        plate = follow ? this.plates.get(follow.id) : undefined;
      // On the inner ring; on the outer one (same line) if that touches your
      // name plate; lifted clear of it as the enemy arrow is, last.
      let at = answerOrbit(centre, target, enemyAngle);
      let spot = bearingSpot(at.x, at.y, plate, ANSWER_REACH);
      if (spot.x !== at.x || spot.y !== at.y) {
        at = answerOrbit(centre, target, enemyAngle, true);
        spot = bearingSpot(at.x, at.y, plate, ANSWER_REACH);
      }
      this.answerBearing.update({ ...spot, angle: at.angle }, feelNow);
    } else this.answerBearing.update(undefined, feelNow);
    this.allyBearings.update(
      raidFollow && me && state?.phase === "playing" && !nobodyIsHurt(state)
        ? state.players
            .filter(
              (p) =>
                p.id !== me.id &&
                drawnAsChampion(p) &&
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
        this.plates.delete(id);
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
      for (const action of refused) {
        audio.refused(action, local.character);
        if (action !== "dash" && action !== "charge")
          this.readyRig(local)?.controller.cancel(action);
      }
    if (!state || state.phase === "lobby") {
      this.rigs.forEach((rig) => rig.setVisible(false));
      this.pets.forEach((pet) => pet.hide());
      this.labels.forEach((label) => (label.hidden = true));
      this.pingBadges.clear();
      return;
    }
    prepareBattlePrediction();
    this.showArena(
      state.arena ?? "classic",
      !!state.raid,
      kit.spireCourtView(state.raid, state.story?.stageId),
      layoutOf(state),
    );
    this.updateBlocks(arenaClock(), state.raid?.pillars);
    const g = this.graphics;
    g.clear();
    this.shadows.clear();
    this.bossGraphics.clear();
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
              drawnAt: this.drawnAt,
              me: myId,
            }
          : undefined,
      ) ?? [];
    for (const [key, layer] of this.layers)
      if (!this.layersUsed.has(key)) layer.clear();
    for (const cue of raidCues) {
      audio.playRaid(cue);
      if (!reducedMotion && ["slam", "crash", "awaken", "fall"].includes(cue))
        pushCamera(
          this.cameras.main,
          cue === "awaken" ? 230 : 150,
          cue === "crash" ? 0.004 : 0.0025,
          { strong: true },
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
    // What a story's floor game and its bodies are both drawn with.
    const storyFrame = {
      fx: kit.fxFor(this),
      state,
      clock: this.feelClock / 1000,
      layerAt: this.layerAt,
      reduced: reducedMotion,
      word: (word: StoryWord) => kit.showStoryWord(this, word, reducedMotion),
    };
    kit.drawFloor({
      ...storyFrame,
      scene: this,
      you: local && { ...(this.drawnAt(myId) ?? local), angle: local.angle },
      time: yourTime,
      depthOf: fighterDepth,
      drawnAt: this.drawnAt,
      audio,
    });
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
    // Each grows in when it appears and fades where it was when taken.
    const orbsNow = state.orbs ?? [];
    for (const orb of orbsNow) this.orbsShown.set(orb.id, orb);
    for (const [id, orb] of this.orbsShown) {
      const here = orbsNow.some((o) => o.id === id);
      const lit = this.orbFades.step(`orb:${id}`, here, _time);
      if (lit <= 0) {
        if (!here) this.orbsShown.delete(id);
        continue;
      }
      const s = 0.6 + 0.4 * lit;
      const pulse = reducedMotion ? 1 : 1 + Math.sin(_time / 220) * 0.12;
      if (orb.kind === "energy") {
        g.fillStyle(0xffd166, 0.2 * lit).fillCircle(
          orb.x,
          orb.y,
          34 * pulse * s,
        );
        g.fillStyle(0xe0a020, 0.92 * lit).fillCircle(orb.x, orb.y, 17 * s);
        g.lineStyle(3, 0xfff1c2, 0.95 * lit).strokeCircle(orb.x, orb.y, 17 * s);
        g.fillStyle(0xffffff, lit).fillPoints(
          [
            [3, -12],
            [-7, 2],
            [-1, 2],
            [-4, 12],
            [7, -3],
            [1, -3],
          ].map(([dx, dy]) => ({ x: orb.x + dx * s, y: orb.y + dy * s })),
          true,
        );
        continue;
      }
      g.fillStyle(0x7dffb0, 0.18 * lit).fillCircle(
        orb.x,
        orb.y,
        34 * pulse * s,
      );
      g.fillStyle(0x3ccf7a, 0.9 * lit).fillCircle(orb.x, orb.y, 17 * s);
      g.lineStyle(3, 0xd9ffe9, 0.9 * lit).strokeCircle(orb.x, orb.y, 17 * s);
      g.fillStyle(0xffffff, lit)
        .fillRect(orb.x - 3 * s, orb.y - 10 * s, 6 * s, 20 * s)
        .fillRect(orb.x - 10 * s, orb.y - 3 * s, 20 * s, 6 * s);
    }
    const viewer: Viewer = {
      id: myId,
      allied: (p) =>
        (isTeams() || !!state!.raid) && !p.echo && teamOf(p) === myTeam,
    };
    // 2v2 team-up: a soft link between partners standing close together.
    if (isTeams() && state.phase === "playing")
      for (const team of [0, 1]) {
        const pair = linkedPair(
          viewer,
          state.players.filter((p) => teamOf(p) === team),
        );
        if (pair)
          g.lineStyle(4, teamColor(team), 0.35).lineBetween(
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
            : teamColor(side);
        g.fillStyle(color, 0.12).fillCircle(goal.x, goal.y, RUSH.goalRadius);
        g.lineStyle(3, color, 0.7).strokeCircle(
          goal.x,
          goal.y,
          RUSH.goalRadius,
        );
      });
      drawRushGems(g, state, viewer, _time, reducedMotion);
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
          ? teamColor(side)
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
      const ability = skillInSlot(local, caster.aiming);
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
          return q.hp > 0 && (isMythicArt(art) || art?.signature);
        })
        .sort((a, b) => Number(b.id === myId) - Number(a.id === myId))
        .slice(0, battleQuality.knobs().mythicAmbient)
        .map((q) => q.id),
    );
    const sampledAt = performance.now();
    // Out of play (a new round, the results), your fighter is drawn where
    // it is, and its first step in play starts from there.
    if (state.phase !== "playing" || !local) this.selfDraw.reset();
    // Marks of fighters no longer drawn (gone, or a new match) are dropped.
    this.statusFades.prune(_time - 3000);
    this.mossRing.prune(_time - 3000);
    for (const serverPlayer of state.players) {
      const p = serverPlayer.id === myId && local ? local : serverPlayer;
      let pos = this.positions.get(p.id);
      if (!pos || state.phase !== "playing") pos = { x: p.x, y: p.y };
      const factor = 1 - Math.exp(-delta / 30);
      const interpolated =
        p.id !== myId && state.phase === "playing"
          ? remoteFrames.sample(p.id, sampledAt)
          : undefined;
      const predicted =
        p === local && state.phase === "playing"
          ? this.selfDraw.sample(sampledAt)
          : undefined;
      if (stopped) {
        // Hit-stop: hold everyone in place for a few frames.
      } else if (interpolated) {
        pos.x = interpolated.x;
        pos.y = interpolated.y;
        p.angle = interpolated.angle;
      } else if (predicted) {
        pos.x = predicted.x;
        pos.y = predicted.y;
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
      if (serverPlayer.body) {
        const time = interpolated ? remoteFrames.lastSampleTime : state.time;
        const at = { x, y, angle: p.angle, time, ground: g };
        kit.drawBody({ ...storyFrame, ...at, body: serverPlayer });
        continue;
      }
      // A climb's Echoes fade out once it ends (not frozen over the results).
      const shown = echoShown(state, serverPlayer, sampledAt);
      if (hiddenFrom(viewer, serverPlayer)) {
        const plate = this.labels.get(p.id);
        if (plate) setHudHidden(plate, true);
        this.plates.set(p.id, { x: 0, bottom: 0, w: 0, h: 0, above: 0 });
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
        plain: !kit.fxFor(this).lavish,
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
      this.shadows.place(x, feetY, wide, jump, shown);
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
                ? // Each fighter in its team's colour, yours or not
                  // (owner, 16 Dec 2026: one colour per team).
                  teamColor(teamOf(p))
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
      // Ink Cloud as an ally or yourself sees it (an enemy's vanish stays a
      // cut, above: no extra frames of sight), and a knocked-out fighter's
      // pet dimming: both ease rather than snap.
      const veil =
        1 -
        0.5 *
          this.statusFades.step(
            `${p.id}:stealth`,
            serverPlayer.statuses.some((s) => s.kind === "stealth"),
            _time,
          );
      const downDim =
        1 -
        0.4 *
          this.statusFades.step(`${p.id}:down`, serverPlayer.hp <= 0, _time);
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
        // First Tussle: your champion leans down and bumps back.
        const lean = kit.bumpBack(state, p, remoteFrames.lastSampleTime);
        rig.render(
          {
            ...pose,
            angle:
              pose.speed > 12 && !casting ? Math.atan2(p.vy, p.vx) : p.angle,
          },
          x + (lean?.x ?? 0),
          y - jump + (lean?.y ?? 0),
          this.feelClock,
          veil * shown,
          reducedMotion,
          // Its floor effects (skin rings, seals, the ultimate-ready ring)
          // stay on the shadow's ground while a jump or glide lifts it.
          feetY,
        );
        if (lean) rig.root.rotation += lean.turn;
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
          // On the shadow's plane (fighter-shadow.ts): same flatness.
          drawCollectionAura(
            g,
            p.raidLook.aura,
            0,
            0,
            _time,
            reducedMotion,
            rig.front,
            BATTLE_SHADOW_FLAT,
            0,
            // Extra layers on High and Medium only, as skills' (fx.lavish).
            kit.fxFor(this).lavish,
          );
          for (const layer of layers) layer.restore();
        }
      } else if (shown > 0) {
        // Its art is still loading (or failed): a plain stand-in in the
        // fighter's colour where the rig would stand, never missing textures.
        const alpha = veil;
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
          // Sorted with the fighters and blocks by where it stands itself
          // (in front when lower), always over its own fighter's halo
          // (rig-depth.ts petDepth).
          depth:
            this.activeCourt || state?.raid
              ? (groundY) => petDepth(groundY, y, fighterDepth)
              : () => 2 + (feetY - y) * 1e-5 + RIG_TIER.pet,
          alpha: Math.min(veil, downDim) * shown,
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
      // Each status mark eases in and out (statusFades), never pops.
      const statusLit = (kind: string, on: boolean) =>
        this.statusFades.step(`${p.id}:${kind}`, on, _time);
      const shieldLit = statusLit(
        "shield",
        serverPlayer.statuses.some((s) => s.kind === "shield"),
      );
      if (shieldLit > 0) {
        g.fillStyle(c.color, 0.1 * shieldLit).fillCircle(x, y - jump - 10, 46);
        g.lineStyle(3, c.color, 0.8 * shieldLit).strokeCircle(
          x,
          y - jump - 10,
          46,
        );
      }
      const counterLit = statusLit(
        "counter",
        serverPlayer.statuses.some((s) => s.kind === "counter"),
      );
      if (counterLit > 0)
        g.lineStyle(
          3,
          0xffffff,
          (0.55 + Math.sin(_time / 60) * 0.25) * counterLit,
        ).strokeCircle(x, y - jump - 10, 40);
      // Rooted: bark roots coil up round the feet until it wears off.
      const rootLit = statusLit(
        "root",
        serverPlayer.statuses.some(
          (s) => s.kind === "root" && s.until > state!.time,
        ),
      );
      if (rootLit > 0) {
        g.lineStyle(3, 0x7fcf6a, 0.7 * rootLit).strokeEllipse(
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
          g.lineStyle(5, 0x2a1a0e, 0.85 * rootLit).lineBetween(
            bx,
            by,
            bx + lean,
            by - 20,
          );
          g.lineStyle(3, 0x8a5a30, rootLit).lineBetween(
            bx,
            by,
            bx + lean,
            by - 20,
          );
          g.fillStyle(0x7fcf6a, rootLit).fillCircle(bx + lean, by - 21, 2.6);
        }
      }
      const empowerLit = statusLit(
        "empower",
        serverPlayer.statuses.some((s) => s.kind === "empower"),
      );
      if (empowerLit > 0)
        g.lineStyle(2, 0xffb347, 0.7 * empowerLit).strokeEllipse(
          x,
          feetY,
          84,
          groundHeight(84),
        );
      if (serverPlayer.channel) {
        const cone = skillInSlot(p, serverPlayer.channel.skill);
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
        const windup = skillInSlot(p, serverPlayer.charge.skill);
        if (windup)
          kit.drawWindup(
            g,
            windupArea(serverPlayer, windup),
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
      // It eases in and out (in its last colour as it goes).
      let mark: { color: number; mine: boolean } | undefined;
      for (const s of serverPlayer.statuses)
        if (s.kind === "mark" && s.until > state.time) {
          const marker = state.players.find((q) => q.id === s.by);
          if (marker)
            mark = {
              color: CHARACTERS[marker.character].color,
              mine: s.by === myId || p.id === myId,
            };
        }
      // A combo that pays off on any harmful status (anyDebuff): show it to them.
      if (
        !mark &&
        me &&
        p.id !== myId &&
        COMBOS[me.character].anyDebuff &&
        (!isTeams() || teamOf(p) !== myTeam) &&
        serverPlayer.statuses.some(
          (s) => s.until > state!.time && DEBUFFS.includes(s.kind),
        )
      )
        mark = { color: CHARACTERS[me.character].color, mine: true };
      if (mark) this.markColor.set(p.id, mark);
      const markLit = statusLit("mark", !!mark);
      const markShown = mark ?? this.markColor.get(p.id);
      if (markLit > 0 && markShown)
        drawComboMark(
          g,
          x,
          y - jump - 84,
          markShown.color,
          _time,
          markShown.mine,
          markLit,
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
        g.fillStyle(
          colors[s.kind],
          statusLit(`pip:${s.kind}`, s.until > state.time),
        ).fillCircle(x - 18 + i * 10, y - 60 - jump, 4);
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
        g.lineStyle(2, 0xd8f4ff, 0.75).strokeEllipse(
          x + skid,
          feetY,
          52,
          52 * BATTLE_SHADOW_FLAT,
        );
        g.fillStyle(0xd8f4ff, 0.15).fillEllipse(
          x,
          feetY,
          44,
          44 * BATTLE_SHADOW_FLAT,
        );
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
      // Passives everyone can read (passive-marks.ts), and the moss itself.
      const passive = CHARACTERS[p.character].passive,
        counter = { x, feetY, echo: !!serverPlayer.echo };
      if (passive === "plates" && serverPlayer.hp > 0)
        drawPlates(g, counter, platesOf(serverPlayer));
      else if (passive === "moss" && serverPlayer.hp > 0) {
        const stacks = serverPlayer.moss ?? 0;
        this.mossRing.draw(g, {
          id: p.id,
          x,
          feetY,
          halfWidth: SHADOW_HALF * wide,
          stacks,
          vx: p.vx,
          vy: p.vy,
          alpha: shown,
          now: _time,
        });
        drawMossCount(g, counter, stacks);
      }
      let label = this.labels.get(p.id);
      if (!label) {
        label = document.createElement("div");
        label.className = `player-nameplate battle-nameplate${p.id === myId ? " is-mine" : ""}`;
        // Quick chat in a battle finds the speaker's plate by this.
        label.dataset.fighter = p.id;
        $("game").parentElement!.append(label);
        this.labels.set(p.id, label);
      }
      updateNameplate(
        label,
        // A bounty on them (3+ wins in a row against people): its flame.
        p.streak && p.streak >= 3 ? `${p.name} 🔥${p.streak}` : fighterName(p),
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
        isTeams() ? teamOf(p) : undefined,
      );
      // Canvas pixels → CSS pixels for the HTML nameplates.
      const css = this.scale.zoom;
      const labelX = ((x - view.x) * view.zoomX + this.scale.width / 2) * css;
      const overHead =
        ((y -
          jump -
          view.y -
          // Leave room below the health row for the status markers.
          (fighterPack(p.character)?.kind === "layered" ? 68 : 90) * giant) *
          view.zoomY +
          this.scale.height / 2) *
        css;
      // (A Keeper's phase may thin a plate: story/keeper-phase.ts.)
      const plateSpot = {
        fighter: { x, y },
        me: p.id === myId ? undefined : this.positions.get(myId),
        px: 1 / (view.zoomX * css),
      };
      const side = this.plateSides.follow(
        p.id,
        keeperPlateBelow(state, p.id, plateSpot),
        feelNow,
      );
      const thinned = keeperPlate(state, p.id, plateSpot) * side.shown;
      const labelY = side.below
        ? ((y + PLATE_UNDER - view.y) * view.zoomY + this.scale.height / 2) *
            css +
          nameplateSize(label, p.title ?? "").h
        : overHead;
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
        shown <= 0 ||
        thinned <= 0;
      // In a round's break a plate shows whole where it stands, clear of
      // the break's words and the score, or not at all (break-banner.ts).
      const breakSize =
        !hidden && this.breakWords
          ? nameplateSize(label, p.title ?? "")
          : undefined;
      // A plate whose size isn't known yet stays hidden for the break
      // rather than show to be measured over the words.
      const hiddenForBreak =
        !!breakSize &&
        (breakSize.h <= 0 ||
          !plateFitsBreak(this.breakWords, badgeClear?.bottom ?? 0, {
            left: labelX - breakSize.w / 2,
            top: labelY - breakSize.h,
            right: labelX + breakSize.w / 2,
            bottom: labelY,
          }));
      setHudHidden(label, hidden || hiddenForBreak);
      // A team match: each plate glows in its fighter's team colour;
      // a Spire Echo in the rivals' red.
      label.classList.toggle(
        "team-blue",
        isTeams() && p.id !== myId && teamOf(p) === 0,
      );
      label.classList.toggle(
        "team-red",
        isTeams() && p.id !== myId && teamOf(p) === 1,
      );
      label.classList.toggle("team-enemy", !!serverPlayer.echo);
      // Where the plate's bottom sits above the fighter's position.
      const above =
        ((y - view.y) * view.zoomY + this.scale.height / 2) * css - labelY;
      if (hidden || hiddenForBreak) {
        // Takes no room: the off-screen arrow ignores a plate with no width.
        // Hidden for a break it keeps its height for the camera's spots
        // (breakSpots), which would otherwise change as it shows and hides.
        this.plates.set(p.id, {
          x: labelX,
          bottom: labelY,
          w: 0,
          h: breakSize?.h ?? 0,
          above,
        });
        continue;
      }
      const plateBottom = Math.max(
        nameplateFloor(label, p.title ?? "", labelX),
        labelY,
      );
      label.style.transform = `translate3d(${labelX}px, ${plateBottom}px, 0) translate(-50%, -100%)`;
      const plateSize = nameplateSize(label, p.title ?? "");
      const plate = {
        x: labelX,
        bottom: plateBottom,
        w: plateSize.w,
        h: plateSize.h,
        above,
      };
      this.plates.set(p.id, plate);
      setHudStyle(
        label,
        "opacity",
        plateOpacity(
          p.hp > 0,
          behindCallout(calloutBox(), plate),
          thinned * floorPlate(state, labelX, plateBottom, plateSize),
        ),
      );
    }
    // The raiders' signals over the plates just placed.
    this.pingBadges.update(
      {
        pings: state.raid?.pings ?? [],
        time: state.time,
        plates: this.plates,
        bounds: {
          top: raidCameraHudBottom * this.scale.zoom,
          width: this.scale.width * this.scale.zoom,
        },
        phone: touch.enabled,
        still: reducedMotion,
      },
      feelNow,
    );
    for (const [id, label] of this.labels)
      label.classList.toggle("has-ping", this.pingBadges.isAbove(id));
    const css = this.scale.zoom;
    this.stickers.step(
      this.plates,
      (px, py) => ({
        x: (px / css - this.scale.width / 2) / view.zoomX + view.x,
        y: (py / css - this.scale.height / 2) / view.zoomY + view.y,
      }),
      1 / (css * view.zoomX),
      // Over a signal on the same name, as a chat bubble is.
      (id) => this.pingBadges.roomOver(id),
    );
    if (touch.enabled) return;
    g.lineStyle(1, 0xffffff, 0.6).strokeCircle(aim.x, aim.y, 10);
    g.lineBetween(aim.x - 15, aim.y, aim.x - 6, aim.y);
    g.lineBetween(aim.x + 6, aim.y, aim.x + 15, aim.y);
  }
}

/** Paint a fighter solid white for this frame (the rig resets tint each render). */
function flashWhite(root: Phaser.GameObjects.Container) {
  for (const child of root.list) {
    if (child instanceof Ph.GameObjects.Container) flashWhite(child);
    else (child as Phaser.GameObjects.Image).setTintFill?.(0xffffff);
  }
}
