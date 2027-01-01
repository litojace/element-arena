import { onVisibilityChange } from "./app/lifecycle";
import { LiveShade } from "./art/stage-shade";
import { JOURNEY_ITEM_BY_ID } from "../../../packages/shared/src/journey";
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  CHAMPION_SKIN_BY_ID,
  LOOK_ITEM_BY_ID,
} from "../../../packages/shared/src/shop";
import {
  endingAssets,
  rigAssets,
  skinSuffix,
  type RigAsset,
} from "./animation/assets";
import { FighterRig } from "./animation/rig";
import { loadRigTextures, setRigTextureScale } from "./animation/rig-textures";
import { keepRigPartsAsPixels, type RigPixels } from "./animation/rig-raster";
import { roundStrokeCorners } from "./animation/canvas-corners";
import { drawCollectionAura } from "./skins/collection-fx";
import type { SceneBox } from "./shop-stage/held-box";
import { sceneBox } from "./skins/scene-box";
import { auraScale as auraSizeFor } from "./aura-size";
import { liftedViewBox, stageLift } from "./fighter-art";
import {
  MENU_GROUND_FLAT,
  LOBBY_FLOOR_Y,
  STAGE_FLOOR_Y,
  boxShare,
  menuFootprint,
  menuFootprintScale,
} from "./ground";
import { previewFrameTime } from "./frame-time";
import { capGameFrames } from "./frame-cap";
import { lowGraphics } from "./graphics-quality";
import { reducedMotionQuery } from "./reduced-motion";
import { previewDensity } from "./render-budget";
import { t } from "./i18n";
import { PreviewPerf, type PreviewPerfStats } from "./preview-perf";
import type { AnimationPose, AnimationState } from "./animation/controller";
import type { SkinLook } from "./creature-design";
import {
  SELECTION_PREVIEW,
  lobbyBounds,
  lobbyFraming,
  lobbyPad,
  SHOP_PREVIEW,
  previewZoom,
  previewAuraScale,
  stageGroundPoint,
  previewCanvas,
  type PreviewCanvas,
  previewTextureScale,
  type LobbyPad,
} from "./shop-preview-layout";
import {
  cameraBetween,
  cameraViewBox,
  restCamera,
  stageCamera,
  stageView,
  STAGE_MOVE_MS,
  type StageCamera,
  type StageView,
} from "./shop-stage/camera";
import { RIG_TIER } from "./animation/rig-depth";
import { SceneCanvas, type FighterCanvas } from "./stage-scene/scene-canvas";

/** "lobby": the selection framing with room around the fighter (LOBBY_PREVIEW). */
export type PreviewPlacement = "shop" | "selection" | "lobby";
export interface ShopPreviewHandle {
  (): void;
  /**
   * Show in `panel`. `keepPose`: the panel shows the look already drawn (the
   * Lobby built again around a parked rig), so the last frame stays on
   * screen and the idle carries on, instead of hiding until it is posed.
   */
  update(
    panel: HTMLElement,
    placement?: PreviewPlacement,
    keepPose?: boolean,
  ): void;
  suspend(value: boolean): void;
  /** Keep the size the stage has now while it is moved (screens/wide-stage.ts);
   *  let go, it is measured again. */
  holdSize(on: boolean): void;
  replay(): void;
  /** Plays one move now (a Lobby tap); false while the rig is not ready.
   *  `sceneSize`: how large a scene of its skin's own is drawn round it. */
  play(state: AnimationState, ms: number, sceneSize?: number): boolean;
  /**
   * Holds one move from now on (a match's end: "victory" or "beaten"), from
   * the moment the rig is ready; undefined lets go. With Reduce motion it is
   * the move's settled pose, as one still frame. `from`: how far into the
   * move it already is (s); `turn`: how much later than its team's first it
   * waves (s).
   */
  hold(
    state: AnimationState | undefined,
    at?: { from?: number; turn?: number },
  ): void;
  /**
   * Make these looks' textures ahead, in quiet moments, one look at a time
   * (the Lobby's neighbours on its arrows): showing one later takes no
   * building, and the last frame stays up until it is posed. Replaces the
   * previous list; they are kept beside the look on show.
   */
  prepare(looks: readonly PreparedLook[]): void;
  /**
   * The top of the fighter's drawn pixels in its middle third (viewport
   * px), from the last frame; undefined before the rig is drawn.
   */
  inkTop(): number | undefined;
  /**
   * Where the fighter's rig stands on the screen and how big one of its
   * units is there (px), measured now; undefined before the rig is drawn.
   */
  stagePoint(): { x: number; y: number; unit: number } | undefined;
  /** The time everything on this stage plays by, in ms (frame-time.ts): it
   *  falls behind the wall's clock where frames are few, and starts anew with
   *  another look. */
  clock(): number;
  /** Frame measurements for the frame-rate line (perf-hud.ts). */
  perf(): PreviewPerfStats & {
    /** Why it shows still artwork ("" while it draws). */
    failed: string;
    canvas: string;
    resolution: number;
    textures: number;
  };
}

/** Over the rig's own front effects (it stands at depth 2, animation/rig.ts),
 *  under its aura's near items. */
const WORN_FRONT_DEPTH = 2 + 2 * RIG_TIER.front;

/** A champion in a Shop skin (or none), as a stage shows it. */
export interface PreparedLook {
  champion: CharacterId;
  skin: SkinLook | null;
}

type Framing = {
  width: number;
  height: number;
  x: number;
  y: number;
  scale: number;
  cameraY: number;
};
/** Before a look is known: the Lobby's then fits how the fighter moves. */
const framingFor = (placement: PreviewPlacement): Framing =>
  placement === "lobby"
    ? lobbyFraming()
    : placement === "selection"
      ? SELECTION_PREVIEW
      : SHOP_PREVIEW;

/**
 * The box an element shows in (CSS px), or undefined before it has one. Its
 * laid-out size, not the one on screen: a panel still opening is scaled
 * down, the Lobby's row making room for a friend slides its stages down from
 * their old size, and nothing tells when that ends.
 */
function shownBox(element: HTMLElement | undefined) {
  if (!element) return undefined;
  const seen = element.getBoundingClientRect();
  if (!(seen.width > 0 && seen.height > 0)) return undefined;
  const style =
      typeof getComputedStyle === "function"
        ? getComputedStyle(element)
        : undefined,
    width = parseFloat(style?.width ?? ""),
    height = parseFloat(style?.height ?? "");
  return width > 0 && height > 0
    ? { width, height }
    : { width: seen.width, height: seen.height };
}

/** Shared idle rig for Shop and Home. Keep decoded textures when browsing. */
export function mountShopPreview(
  initialPanel: HTMLElement,
  placement: PreviewPlacement = "shop",
  /** `ending`: the results' stage. A floating champion stands on the ground,
   *  and a beaten one has its face ready. */
  { ending = false }: { ending?: boolean } = {},
): ShopPreviewHandle {
  let selection = placement !== "shop";
  let framing: Framing = framingFor(placement);
  /** On the Lobby's stage: the room its canvas holds around the fighter,
   *  whether a tap moves it, and the edges of that canvas and of its worn
   *  entrance's (rig.fadeBounds, rig.worn), in the rig's world. */
  /** The page's shadow under the Lobby's or the results' fighter. */
  let shade: LiveShade | undefined;
  let lobby:
    | {
        held: LobbyPad;
        moves: boolean;
        edges: ReturnType<typeof lobbyBounds>;
        wornEdges: ReturnType<typeof lobbyBounds>;
      }
    | undefined;
  /** The fighter's canvas as it shows on the Lobby (scene-canvas.ts). */
  let shown: Pick<FighterCanvas, "box" | "unit" | "density"> | undefined;
  let suspended = false;
  let panel: HTMLElement;
  let host: HTMLElement;
  let champion: CharacterId;
  /** How far the fighter is raised onto its stage's floor line (art
   * units): the Lobby's shadows, or the stage light's rings elsewhere
   * (ground.ts). Its floor and aura stay on that line. */
  const raise = () =>
    champion
      ? stageLift(
          champion,
          placement === "lobby" ? LOBBY_FLOOR_Y : STAGE_FLOOR_Y,
        )
      : 0;
  let id: string;
  let worn: SkinLook | null;
  let piece: { slot: string } | undefined;
  let look: NonNullable<AnimationPose["look"]> = {};
  let action: string;
  let originalLabel: string;
  let compare: HTMLButtonElement | null;
  let layers: RigAsset[] = [];
  // Settings → Reduce motion (reduced-motion.ts), not the device's setting.
  const motion = reducedMotionQuery;
  const portraitCover = matchMedia(
    "(orientation: portrait) and (pointer: coarse) and (hover: none)",
  );
  let paused = motion.matches;
  let visible = true;
  let disposed = false;
  let failedSelection = false;
  /** Why the preview fell back to its still artwork (the read-out). */
  let failReason = "";
  let ready = false;
  let dirty = true;
  let drawn = false;
  let clock = 0;
  let cycle = 0;
  /** The move it holds (`hold`), started again on each new rig. */
  let held: AnimationState | undefined;
  /** How far into it that began (ms). */
  let heldFrom = 0;
  let heldTurn = 0;
  const startHeld = () => {
    if (held) rig?.trigger(held, clock - heldFrom, Infinity);
  };
  /** The champion on show, in the move it holds. */
  const newRig = (on: Phaser.Scene) => {
    const made = new FighterRig(on, champion, layers);
    made.groundFollows = ending;
    if (held) made.trigger(held, clock - heldFrom, Infinity);
    return made;
  };
  let original = false;
  let revision = 0;
  let rig: FighterRig | undefined;
  let game: Phaser.Game | undefined;
  let scene: PreviewScene | undefined;
  let viewportHeight: number = framing.height;
  /**
   * Canvas pixels per framing pixel. The framing is small (400 or 480 px
   * wide) and the canvas is shown much larger on a big stage or a sharp
   * screen, which blurred the fighter. The canvas draws exactly the screen's
   * pixels where it is shown (previewCanvas): one more or fewer, and the
   * browser resamples the whole picture, which softens every line. Low
   * graphics stays at 1×. World coordinates don't change: only the camera
   * zooms by this much.
   */
  let resolution = 1;
  /** The frame-rate line's measurements (perf), once it asks. */
  let measure: PreviewPerf | undefined;
  /** The texture scale the last looks were loaded at. */
  let loadedScale = 1;
  const canvasFor = (height: number): PreviewCanvas => {
    const plain = { width: framing.width, height, resolution: 1 };
    if (lowGraphics() || typeof window === "undefined") return plain;
    const box = shownBox(game?.canvas) ?? shownBox(host);
    return box
      ? previewCanvas(
          { width: framing.width, height },
          box,
          previewDensity(window.devicePixelRatio || 1),
        )
      : plain;
  };
  /**
   * How much bigger than its art each rig texture is rasterized, so the
   * canvas's extra pixels show detail rather than a stretched bitmap. A part
   * is drawn at half its art size times the framing's scale (2 canvas pixels
   * per art unit in the 480 px framing at 1×), times the canvas resolution
   * (previewTextureScale). Low graphics stays at 1×.
   */
  const textureScaleFor = () =>
    lowGraphics()
      ? 1
      : // Measured now: the first look can load before the canvas has been
        // resized to its stage.
        previewTextureScale(
          framing.scale *
            Math.max(resolution, canvasFor(viewportHeight).resolution),
        );
  /** The stage's rig parts as pixels, painted finer when it grows. */
  let pixels: RigPixels | undefined;
  /**
   * The look on show drawn as fine as its canvas is now: its parts may have
   * been painted for a smaller stage (a turned iPad, a wider window), or
   * come from the cache of one.
   */
  const sharpen = () => {
    const scale = textureScaleFor();
    if (!ready || disposed || scale <= 1) return;
    loadedScale = Math.max(loadedScale, scale);
    void pixels?.sharpen([...layers, ...(worn ? assets(worn) : [])], scale);
  };
  /** The Shop's stage as it is laid out (shop-stage/camera.ts), measured on
   *  resize, and the room its look's entrance or victory takes while it plays. */
  let stage: StageView | undefined;
  let playing: SceneBox | undefined;
  /** The framing the camera comes from, and since when: it eases to a scene's
   *  and back (not where the whole stage is moved, holdSize). */
  let easing: { from: StageCamera; since: number } | undefined;
  const framed = (): StageCamera =>
    selection
      ? {
          zoom: previewZoom(action),
          centerX: framing.x,
          centerY: framing.cameraY,
        }
      : stage
        ? stageCamera(stage, playing)
        : restCamera(viewportHeight);
  const camera = (): StageCamera => {
    if (!easing) return framed();
    const t = performance.now() - easing.since;
    if (t >= STAGE_MOVE_MS) easing = undefined;
    return easing ? cameraBetween(easing.from, framed(), t) : framed();
  };
  /** The still fighter and the stage light (stage-light.ts) follow the
   *  camera's frame, so the light's disc stays under the rig's feet. The still
   *  fighter is raised onto the light's floor as the rig is (fighter-art.ts
   *  stageLift); the light stays. */
  const aimStill = () => {
    const frame = cameraViewBox(camera(), viewportHeight);
    host.querySelector(":scope > .stage-light")?.setAttribute("viewBox", frame);
    host
      .querySelector(".shop-preview-fallback > svg")
      ?.setAttribute("viewBox", liftedViewBox(frame, raise()));
  };
  /** Moved into a new panel (updatePanel's keepPose): drawing waits for
   *  its first paint, and Phaser re-reads its parent at the first measure. */
  let settling = false,
    refreshScale = false,
    settleFrame = 0;
  /** Its stage is being moved: a size read now is the movement's
   *  (holdSize). */
  let sizeHeld = false;
  /** Draw the same moment again now, outside the loop (set once it boots). */
  let redraw = () => {};
  /** The loop slept until the frame now being drawn (previewFrameTime). */
  let woke = false;
  /** Replayed, and not drawn since: the next frame is the piece's first. */
  let replayed = false;
  const resizeStage = () => {
    // Scene.create has a ready scale manager/renderer, but Game.start has
    // not set isRunning yet. WebKit can deliver its only initial resize
    // observation before that point: skipping create's resize then leaves
    // a 400×260 buffer stretched into the stage until another look is chosen.
    if (
      disposed ||
      sizeHeld ||
      !game ||
      !scene ||
      host.classList.contains("is-frame") ||
      host.classList.contains("is-item")
    )
      return;
    const { width, height } = host.getBoundingClientRect();
    if (width <= 0 || height <= 0) return;
    if (refreshScale) {
      refreshScale = false;
      game.scale.refresh();
    }
    const nextHeight = selection
      ? framing.height
      : Math.max(1, Math.round((framing.width * height) / width));
    if (!selection) stage = stageView(host);
    const next = canvasFor(nextHeight);
    let emptied = false;
    if (
      viewportHeight !== nextHeight ||
      resolution !== next.resolution ||
      game.scale.width !== next.width ||
      game.scale.height !== next.height
    ) {
      viewportHeight = nextHeight;
      resolution = next.resolution;
      game.scale.resize(next.width, next.height);
      emptied = true;
      sharpen();
    }
    if (lobby) {
      const box = shownBox(game.canvas);
      shown = box && {
        box,
        unit: (next.resolution * box.width) / next.width,
        density: previewDensity(window.devicePixelRatio || 1),
      };
    }
    if (!selection) aimStill();
    scene.paintFloor();
    scene.pointCamera();
    dirty = true;
    syncLoop();
    // A new size empties the canvas, and the page tells of one after this
    // frame's drawing: waiting for the next frame showed no fighter at all in
    // this one, each time a friend joined or left (23 Dec 2026). (Waking a
    // sleeping loop draws at once: it isn't dirty any more then.)
    if (emptied && dirty && ready && visible && !suspended) redraw();
  };
  const sizeObserver = new ResizeObserver(resizeStage);
  let selectionFrame: number | undefined;
  let selectionTask: ReturnType<typeof setTimeout> | undefined;
  const cancelSelection = () => {
    if (selectionFrame !== undefined) cancelAnimationFrame(selectionFrame);
    if (selectionTask !== undefined) clearTimeout(selectionTask);
    selectionFrame = undefined;
    selectionTask = undefined;
  };
  // Bounded to eight complete looks, including originals (three once the
  // textures are rasterized 3× or more: a look is then 8–14 MB, not 1–2).
  // No catalog-sized texture cache, and all of it is released when the
  // preview is disposed.
  const cached = new Map<string, RigAsset[]>();
  const assets = (skin: SkinLook | null, id: CharacterId = champion) => {
    const key = id + skinSuffix(id, skin);
    const found = cached.get(key);
    cached.delete(key);
    const value = found ?? [
      ...rigAssets(id, skin, ["down"]),
      ...(ending ? endingAssets(id, skin, "down") : []),
    ];
    cached.set(key, value);
    return value;
  };
  /** The cache entries a look draws from: its champion's own parts, and
   *  its skin's (a skin draws over the champion's own rig). */
  const lookKeys = ({ champion: id, skin }: PreparedLook) =>
    skin ? [id, id + skinSuffix(id, skin)] : [id];
  /** Looks to make ahead (prepare), and the quiet moment that makes the next. */
  let prepared: readonly PreparedLook[] = [];
  let prepareTask: number | undefined;
  const cancelPrepare = () => {
    if (prepareTask === undefined) return;
    if (typeof cancelIdleCallback === "function")
      cancelIdleCallback(prepareTask);
    else clearTimeout(prepareTask);
    prepareTask = undefined;
  };
  /** Next quiet moment (a timer where the browser has no idle callback). */
  const schedulePrepare = () => {
    if (prepareTask !== undefined || disposed || !prepared.length) return;
    const run = () => {
      prepareTask = undefined;
      scene?.prepareNext();
    };
    prepareTask =
      typeof requestIdleCallback === "function"
        ? requestIdleCallback(run, { timeout: 2000 })
        : window.setTimeout(run, 400);
  };
  const syncControls = () => {
    if (compare) compare.disabled = !ready;
    host.dataset.playing = String(!paused);
  };
  const syncLoop = () => {
    if (!game?.isRunning || disposed) return;
    const running =
      visible &&
      !suspended &&
      !settling &&
      !document.hidden &&
      !portraitCover.matches &&
      !failedSelection &&
      !(
        host.classList.contains("is-frame") ||
        host.classList.contains("is-item")
      ) &&
      (!paused || dirty || !drawn);
    host.dataset.rendering = String(running);
    if (running && !game.loop.running) {
      // Phaser's wake steps at once, with the time slept as that frame's.
      woke = true;
      game.loop.wake();
    } else if (!running && game.loop.running) game.loop.sleep();
  };
  const reset = () => {
    clock = 0;
    cycle = -1;
    dirty = true;
    if (rig && scene) {
      rig.destroy();
      rig = newRig(scene);
    }
    syncLoop();
  };
  const onMotion = () => {
    paused = motion.matches;
    dirty = true;
    if (ready) syncControls();
    syncLoop();
  };
  motion.addEventListener("change", onMotion);
  portraitCover.addEventListener("change", syncLoop);
  const stopVisibility = onVisibilityChange(syncLoop);
  const observer = new IntersectionObserver(
    (entries) => {
      // The last word on it: a slow phone tells of several changes at once.
      const entry = entries.filter(({ target }) => target === host).at(-1);
      if (!entry) return;
      visible = entry.isIntersecting;
      if (visible) resizeStage();
      dirty = true;
      syncLoop();
    },
    { threshold: 0 },
  );
  const failed = (reason: string) => {
    if (disposed) return;
    failReason = reason;
    ready = false;
    failedSelection = true;
    rig?.destroy();
    rig = undefined;
    scene?.endWornScene();
    scene?.trimCache();
    host.removeAttribute("aria-busy");
    host.classList.remove("is-ready");
    if (compare) compare.disabled = true;
    syncLoop();
  };
  /** What a stage shows: champion, item, skin, stage, look and move. */
  const lookOf = (stage: HTMLElement | undefined) =>
    stage
      ? [
          "previewChampion",
          "previewItem",
          "previewSkin",
          "previewStage",
          "previewLook",
          "previewAction",
        ]
          .map((k) => stage.dataset[k] ?? "")
          .join("|")
      : "";
  const updatePanel = (
    next: HTMLElement,
    nextPlacement = placement,
    keepPose = false,
  ) => {
    if (disposed) return;
    // Keep the last fully posed rig visible while the next look decodes. Hiding
    // it first caused a static-art flash on every skin/champion switch.
    const samePanel = panel === next;
    const showing = !!rig && !!host?.classList.contains("is-ready");
    const retainPose =
      ((placement === "shop" && nextPlacement === "shop") ||
        (keepPose && placement === nextPlacement)) &&
      showing;
    const lobbyStep =
      showing && placement === "lobby" && nextPlacement === "lobby";
    // The same look in a new panel (the Lobby built again around a parked
    // rig): only the canvas moves. The rig, its pose and its clock carry on,
    // with no rebuild before the new panel's first frame.
    const nextHost = next.querySelector<HTMLElement>(
      nextPlacement !== "shop" ? ".fighter-rig-stage" : ".shop-live-stage",
    );
    if (
      keepPose &&
      retainPose &&
      ready &&
      nextHost &&
      game?.canvas &&
      lookOf(nextHost) === lookOf(host)
    ) {
      panel = next;
      observer.disconnect();
      sizeObserver.disconnect();
      const pad = ["--pad-x", "--pad-top", "--pad-bottom"].map((k) =>
        host.style.getPropertyValue(k),
      );
      host = nextHost;
      // The same look: the same room around the fighter on the new stage.
      ["--pad-x", "--pad-top", "--pad-bottom"].forEach((k, i) => {
        if (pad[i]) host.style.setProperty(k, pad[i]);
      });
      observer.observe(host);
      sizeObserver.observe(host);
      visible = true;
      compare = panel.querySelector<HTMLButtonElement>(
        "[data-preview-compare]",
      );
      originalLabel = host.getAttribute("aria-label")!;
      host.appendChild(game.canvas);
      game.scale.parent = host;
      host.classList.add("is-ready");
      host.removeAttribute("aria-busy");
      syncControls();
      // The canvas still holds its last frame. Nothing is measured or drawn
      // until the panel has been laid out and painted once: measuring here,
      // in the middle of building the panel, laid it out twice, and a frame
      // drawn now held back its first paint (0.25 s at a phone's speed).
      // The size observer measures after layout; drawing resumes the frame
      // after the first paint.
      settling = true;
      refreshScale = true;
      cancelAnimationFrame(settleFrame);
      settleFrame = requestAnimationFrame(() => {
        settleFrame = requestAnimationFrame(() => {
          settling = false;
          dirty = true;
          syncLoop();
        });
      });
      return;
    }
    cancelAnimationFrame(settleFrame);
    settling = false;
    const previousChampion = champion,
      previousAction = action;
    placement = nextPlacement;
    scene?.endWornScene();
    selection = placement !== "shop";
    framing = framingFor(placement);
    revision++;
    cancelSelection();
    panel = next;
    observer.disconnect();
    sizeObserver.disconnect();
    host?.classList.remove("is-ready");
    host = panel.querySelector<HTMLElement>(
      selection ? ".fighter-rig-stage" : ".shop-live-stage",
    )!;
    host.classList.remove("is-ready");
    observer.observe(host);
    sizeObserver.observe(host);
    visible = true;
    champion = host.dataset.previewChampion as CharacterId;
    id = host.dataset.previewItem!;
    const modelSkin = host.dataset.previewSkin ?? id;
    worn = CHAMPION_SKIN_BY_ID[modelSkin]
      ? { skin: modelSkin, stage: Number(host.dataset.previewStage) }
      : null;
    // The Lobby's arrows onto a look made ahead (prepare): it is posed
    // within a frame or two, so the last frame stays up until then and the
    // still art stays out of the way (lobby.css), instead of being styled
    // and drawn for those frames (about 85 ms on a 4× slowed CPU, 15 Dec
    // 2026). A look not made yet shows the still art while it loads.
    const madeAhead =
      lobbyStep && !!scene?.loaded({ champion, skin: worn ?? null });
    piece = LOOK_ITEM_BY_ID[id] ?? JOURNEY_ITEM_BY_ID[id];
    look =
      selection || host.dataset.previewLook !== undefined
        ? JSON.parse(decodeURIComponent(host.dataset.previewLook ?? "%7B%7D"))
        : piece
          ? { [piece.slot]: id }
          : {};
    action = host.dataset.previewAction!;
    const before = samePanel && stage && !paused ? camera() : undefined,
      wasPlaying = playing;
    playing = selection ? undefined : sceneBox(action, champion, look, worn);
    easing =
      before && (playing || wasPlaying)
        ? { from: before, since: performance.now() }
        : undefined;
    if (easing) aimStill();
    // The Lobby's canvas makes room for how this fighter moves; its box grows
    // to match (lobby.css reads the pad). The size observer, observing the
    // new host, resizes the canvas.
    lobby = undefined;
    shade = undefined;
    if (placement === "lobby") {
      // (A stage elsewhere may have no shadow of the page's under it.)
      const floor = ending
        ? panel
        : panel.querySelector<HTMLElement>(".lobby-floor, .lobby-podium");
      if (floor)
        shade = new LiveShade(floor, ending ? "results" : "lobby", champion);
      const moves = host.dataset.previewMoves !== undefined,
        stage = lobbyFraming(moves);
      framing = stage;
      lobby = {
        held: stage.pad,
        moves,
        edges: lobbyBounds(stage.pad),
        wornEdges: lobbyBounds(lobbyPad({ entrance: look.entrance }, moves)),
      };
      host.style.setProperty("--pad-x", String(stage.pad.x));
      host.style.setProperty("--pad-top", String(stage.pad.top));
      host.style.setProperty("--pad-bottom", String(stage.pad.bottom));
    }
    originalLabel = host.getAttribute("aria-label")!;
    compare = panel.querySelector<HTMLButtonElement>("[data-preview-compare]");
    original = false;
    // Browsing skins on one champion should not restart its idle bob.
    if (
      !retainPose ||
      previousChampion !== champion ||
      previousAction !== action ||
      action !== "idle"
    )
      clock = 0;
    cycle = Math.floor(clock / 4400);
    ready = false;
    failedSelection = false;
    drawn = false;
    dirty = true;
    const showOriginal = (on: boolean, hold: boolean) => {
      if (on === original) return;
      original = on;
      compare!.setAttribute("aria-pressed", String(original));
      if (!hold)
        compare!.textContent = original
          ? t("shop.preview.showSelected")
          : t("shop.preview.compare");
      host.dataset.original = String(original);
      host.setAttribute(
        "aria-label",
        original
          ? t("shop.preview.original", { name: CHARACTERS[champion].name })
          : originalLabel,
      );
      reset();
    };
    if (compare?.dataset?.previewCompare === "hold") {
      // The fitting room's "Hold to compare": the original look only while
      // the button is held down (pointer, Space or Enter).
      const on = () => showOriginal(true, true),
        off = () => showOriginal(false, true);
      compare.onclick = null;
      compare.onpointerdown = (event) => {
        event.preventDefault();
        compare!.setPointerCapture?.(event.pointerId);
        on();
      };
      compare.onpointerup = compare.onpointercancel = off;
      compare.onlostpointercapture = off;
      compare.onblur = off;
      compare.oncontextmenu = (event) => event.preventDefault();
      compare.onkeydown = (event) => {
        if ((event.key === " " || event.key === "Enter") && !event.repeat) {
          event.preventDefault();
          on();
        }
      };
      compare.onkeyup = (event) => {
        if (event.key === " " || event.key === "Enter") off();
      };
    } else if (compare) compare.onclick = () => showOriginal(!original, false);
    // Item-only effects use their own canvas; retain the fighter renderer
    // asleep, outside the DOM, for switching back to skins or Colors.
    if (
      host.classList.contains("is-frame") ||
      host.classList.contains("is-item")
    ) {
      rig?.destroy();
      rig = undefined;
      host.removeAttribute("aria-busy");
      game?.canvas?.remove();
    } else {
      if (retainPose || madeAhead) host.classList.add("is-ready");
      host.setAttribute("aria-busy", "true");
      if (game?.canvas) {
        host.appendChild(game.canvas);
        // Phaser also keeps its own parent for resize/bounds calculations.
        game.scale.parent = host;
        // Measured once the page is laid out: the size observer, observing
        // the new host, calls resizeStage, which refreshes Phaser's scale
        // first. Measuring here, in the middle of a switch (a Lobby arrow,
        // a Shop card), made the browser restyle and lay out the page
        // inside the tap: about 100 ms of a 4× slowed CPU's 200–300 ms
        // switch (15 Dec 2026).
        refreshScale = true;
      }
      // Let the selected card and matching fallback paint before generating
      // any uncached SVG parts. Rapid taps coalesce into the newest selection.
      if (scene)
        selectionFrame = requestAnimationFrame(() => {
          selectionFrame = undefined;
          selectionTask = setTimeout(() => {
            selectionTask = undefined;
            scene?.select();
          }, 0);
        });
    }
    syncControls();
    syncLoop();
  };
  class PreviewScene extends Phaser.Scene {
    private floor!: Phaser.GameObjects.Graphics;
    private aura!: Phaser.GameObjects.Graphics;
    /** The aura's near items, over the fighter. */
    private auraFront!: Phaser.GameObjects.Graphics;
    /** What the fighter wears plays here, on the Lobby's stage. */
    private wornScene?: SceneCanvas;
    private loading = false;
    private selection = -1;
    create() {
      if (disposed) return;
      scene = this;
      // A canvas renders an SVG image's vectors on every draw: each part
      // is painted once and drawn from its pixels (animation/rig-raster.ts).
      pixels = keepRigPartsAsPixels(this);
      roundStrokeCorners(this);
      this.floor = this.add.graphics().setDepth(0);
      this.aura = this.add
        .graphics()
        .setDepth(1)
        .setScale(previewAuraScale(framing));
      this.auraFront = this.add
        .graphics()
        .setDepth(4)
        .setScale(previewAuraScale(framing));
      this.game.canvas.setAttribute("aria-hidden", "true");
      resizeStage();
      // Selection may have changed while Phaser was booting.
      if (
        host.classList.contains("is-frame") ||
        host.classList.contains("is-item")
      )
        this.game.canvas.remove();
      else {
        host.appendChild(this.game.canvas);
        this.select();
      }
      syncLoop();
    }
    select() {
      if (
        disposed ||
        this.loading ||
        this.selection === revision ||
        host.classList.contains("is-frame") ||
        host.classList.contains("is-item")
      )
        return;
      const selected = (this.selection = revision);
      layers = assets(null);
      const requested = [...layers, ...(worn ? assets(worn) : [])];
      const missing = requested.filter((a) => !this.textures.exists(a.key));
      const complete = () => {
        if (disposed) return;
        if (selected !== revision) {
          this.select();
          return;
        }
        const lost = requested.filter((a) => !this.textures.exists(a.key));
        if (lost.length) {
          failed(
            `${lost.length} of ${requested.length} parts did not load at ${loadedScale}x`,
          );
          return;
        }
        // Only replace the visible rig once the entire selected look is ready.
        rig?.destroy();
        rig = undefined;
        this.trimCache();
        this.paintFloor();
        rig = newRig(this);
        ready = true;
        dirty = true;
        sharpen();
        syncLoop();
      };
      if (!missing.length) {
        complete();
        return;
      }
      this.loading = true;
      loadedScale = textureScaleFor();
      setRigTextureScale(this, loadedScale);
      loadRigTextures(this, missing);
      this.load.once("complete", () => {
        this.loading = false;
        complete();
      });
      this.load.start();
    }
    /** Whether a look's parts are all textures already (no building). */
    loaded(look: PreparedLook) {
      return lookKeys(look).every((key) =>
        cached.get(key)?.every((a) => this.textures.exists(a.key)),
      );
    }
    /**
     * Make the next prepared look not made yet: its parts' SVG and their
     * textures, at the scale the look on show was loaded at. Only while
     * that look is on show and nothing else loads; a selection made
     * meanwhile is shown once this load ends.
     */
    prepareNext() {
      if (
        disposed ||
        this.loading ||
        !ready ||
        !drawn ||
        !visible ||
        suspended ||
        document.hidden
      )
        return schedulePrepare();
      // How many are made, on the stage for the visual tests.
      host.dataset.prepared = String(
        prepared.filter((l) => this.loaded(l)).length,
      );
      const look = prepared.find((l) => !this.loaded(l));
      if (!look) return;
      const missing = [
        ...assets(null, look.champion),
        ...(look.skin ? assets(look.skin, look.champion) : []),
      ].filter((a) => !this.textures.exists(a.key));
      if (!missing.length) return schedulePrepare();
      this.loading = true;
      loadRigTextures(this, missing);
      this.load.once("complete", () => {
        this.loading = false;
        if (disposed) return;
        if (this.selection !== revision) this.select();
        else schedulePrepare();
      });
      this.load.start();
    }
    /** A discarded rig no longer pins textures, even if image decoding failed. */
    trimCache() {
      // The look on show and the looks made ahead stay; the oldest others
      // go once the cache holds more than its cap.
      const keep = new Set(
        [{ champion, skin: worn }, ...prepared].flatMap(lookKeys),
      );
      const cap = Math.max(loadedScale >= 3 ? 3 : 8, keep.size);
      for (const key of [...cached.keys()]) {
        if (cached.size <= cap) break;
        if (keep.has(key)) continue;
        for (const asset of cached.get(key)!)
          if (this.textures.exists(asset.key)) this.textures.remove(asset.key);
        cached.delete(key);
      }
    }
    /** The rig's layers for the entrance and the victory it wears or its
     *  skin brings. */
    private wornLayers(): FighterRig["worn"] {
      if (!lobby) return undefined;
      this.wornScene ??= new SceneCanvas(
        this,
        new Phaser.Cameras.Scene2D.Camera(0, 0, 1, 1),
        WORN_FRONT_DEPTH,
      );
      return { ...this.wornScene.layers, bounds: lobby.wornEdges };
    }
    /** Show what this frame drew of them, on their own canvas. */
    private showWornScene() {
      if (!this.wornScene || !lobby || !shown || !rig) return;
      const playing = rig.playing(look, worn?.skin);
      this.wornScene.show(
        {
          ...shown,
          host,
          element: this.game.canvas,
          framing,
          held: lobby.held,
          scene: lobbyPad(playing, lobby.moves),
          // It steps back for a scene of the skin's own alone.
          camera: !!playing.own,
        },
        !paused && !!(playing.entrance || playing.victory || playing.own),
      );
    }
    endWornScene() {
      this.wornScene?.clear();
    }
    /** A move aside takes its aura along, and its shadow, which the results'
     *  stage draws: --aside, in shares of the fighter's box. */
    carryGround({ aside }: FighterRig) {
      this.aura.setX(aside * framing.scale);
      this.auraFront.setX(aside * framing.scale);
      const share = boxShare(aside).toFixed(3);
      if (panel.style.getPropertyValue("--aside") !== share)
        panel.style.setProperty("--aside", share);
    }
    paintFloor() {
      this.floor.clear();
      if (selection) return;
      // The light itself (glow, lit disc and ring) is the stage's own layer
      // behind the canvas (stage-light.ts, owner's option C): the rig draws
      // only the fighter's contact shadow, the champion's ground ellipse
      // (ground.ts) as the Lobby and the still art draw it. The rig draws
      // an art unit at half the framing's scale.
      const art = framing.scale / 2,
        width = 2 * menuFootprint(champion) * art;
      // The rig stands raised onto the stage's floor line (stageLift), so
      // its ground lies there too (stageGroundPoint).
      const ground = stageGroundPoint(framing, champion, raise(), false);
      this.floor
        .fillStyle(0x040d20, 0.4)
        .fillEllipse(ground.x, ground.y, width, width * MENU_GROUND_FLAT);
    }
    /** The camera for the stage's size and what it shows: also as the size
     *  changes, for the frames drawn while a look is still being set up. */
    pointCamera() {
      const view = camera();
      this.cameras.main
        .setZoom(view.zoom * resolution)
        .centerOn(view.centerX, view.centerY);
    }
    update(_time: number, delta: number) {
      if (
        !rig ||
        !ready ||
        disposed ||
        !visible ||
        suspended ||
        document.hidden ||
        portraitCover.matches ||
        (paused && !dirty)
      )
        return;
      // What really passed since the frame before (frame-time.ts): a slow
      // phone plays a greeting or a move in its own time, not slowed.
      // A replayed piece starts with the first frame that draws it, so what
      // passed before that frame isn't counted: up to 250 ms on a slow phone,
      // by which the wide stage (wide-stage.ts) went back too early, its
      // scene's last clouds cut at the small stage's edges.
      clock += paused || replayed ? 0 : previewFrameTime(delta, woke);
      woke = replayed = false;
      if (easing) {
        this.pointCamera();
        aimStill();
      }
      const nextCycle = action === "idle" ? 0 : Math.floor(clock / 4400);
      if (nextCycle !== cycle) {
        rig.controller.reset();
        startHeld();
        cycle = nextCycle;
      }
      const t = (clock % 4400) / 1000;
      // Raised or lowered onto the stage's floor line (fighter-art.ts
      // stageLift), as its still art is: the rig draws an art unit at half
      // the framing's scale.
      const { x } = framing,
        y = framing.y - (raise() * framing.scale) / 2;
      const pose: AnimationPose = {
        hp: 100,
        speed: 0,
        angle: Math.PI / 2,
        dash: false,
        jump: false,
        skin: original ? null : worn,
        look: original ? {} : look,
        ambient: true,
        landed: ending,
        settles: ending ? { then: "waves", turn: heldTurn } : undefined,
        greet: action === "entrance" && t < 3.5,
        victory: action === "victory" && t < 3.5,
        oneFrame: paused,
      };
      this.pointCamera();
      this.aura.clear();
      this.auraFront.clear();
      const auraId = look.aura;
      // The stage's one ground point, the shadow's centre: the aura and
      // the skin's floor effects lie on it (stageGroundPoint).
      const ground = stageGroundPoint(framing, champion, raise(), selection);
      // The aura lies on the fighter's own shadow: same centre, same
      // flatness, a ring a little wider than the shadow.
      let auraScale = previewAuraScale(framing),
        flat = MENU_GROUND_FLAT,
        lift: number | undefined;
      if (selection) {
        // The game's one aura size (aura-size.ts) at two canvas pixels per
        // art unit, against this fighter's shadow.
        auraScale = auraSizeFor(2) * menuFootprintScale(champion);
        lift = 0;
      } else {
        // The Shop's stage: the same footprint.
        auraScale *= menuFootprintScale(champion);
      }
      const auraX = ground.x,
        auraY = ground.y;
      this.aura.setScale(auraScale);
      this.auraFront.setScale(auraScale);
      if (auraId)
        drawCollectionAura(
          this.aura,
          auraId,
          auraX / auraScale,
          auraY / auraScale,
          clock,
          paused,
          this.auraFront,
          flat,
          lift,
        );
      // Skin rings (Mythical Awakening) lie on the same floor as the aura.
      rig.groundFlat = flat;
      // The Lobby's canvas edges: particles fade out before them.
      rig.fadeBounds = lobby?.edges;
      rig.worn = this.wornLayers();
      rig.root.setScale(framing.scale);
      rig.render(pose, x, y, clock, 1, paused && motion.matches, ground.y);
      if (ending) this.carryGround(rig);
      shade?.follow(rig, delta / 1000);
      this.showWornScene();
      if (!drawn) {
        drawn = true;
        const selected = revision;
        // Reveal only a fully posed frame belonging to the latest selection.
        this.game.events.once(Phaser.Core.Events.POST_RENDER, () => {
          if (disposed || selected !== revision) return;
          host.classList.add("is-ready");
          host.removeAttribute("aria-busy");
          syncControls();
          // Shown: now the looks around it, in quiet moments.
          schedulePrepare();
        });
      }
      host.dataset.animationTime = String(Math.round(clock));
      // The move it plays (a Lobby tap's gesture), for the visual tests.
      const state = rig.controller.state;
      if (host.dataset.rigState !== state) host.dataset.rigState = state;
      dirty = false;
      // A still frame needs one complete render, then no timer or canvas work.
      if (paused)
        this.game.events.once(Phaser.Core.Events.POST_RENDER, syncLoop);
    }
  }
  updatePanel(initialPanel);
  // A static frame can be the first item on reopening the Shop. Boot once;
  // no fighter textures are decoded until an animated item is selected.
  try {
    game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: host!,
      width: framing.width,
      height: framing.height,
      transparent: true,
      banner: false,
      audio: { noAudio: true },
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      // Paced by the display (requestAnimationFrame). A 30 fps setTimeout
      // clock is not in step with a 60/120 Hz screen: frames were held for
      // uneven times, which reads as a jerky idle. The loop still sleeps
      // whenever the preview is hidden, covered or paused.
      // Real frame times, not smoothed: Phaser's smoothStep moves each frame
      // by the average of the last ten, so on uneven frames (a dropped one,
      // a 120 Hz screen mixing 8 and 16 ms) every step was 3–4 ms off the
      // time it is shown at, up to a whole frame, and the aura's fast orbits
      // stuttered while the slow idle hid it (owner, iPhone 17 Pro Max,
      // 17 Nov 2026). The rAF timestamps are the display's, so raw is exact.
      fps: { target: 60, smoothStep: false },
      scene: PreviewScene,
      callbacks: {
        // Measures each frame for the frame-rate line once it asks.
        postBoot: (booted) => {
          const step = booted.step.bind(booted);
          redraw = () => step(performance.now(), 0);
          // Our drawing, timed: only the frames the cap lets through.
          booted.step = (time: number, delta: number) => {
            if (!measure) return step(time, delta);
            const start = performance.now();
            step(time, delta);
            measure.draw(time, performance.now() - start);
          };
          // About 60 a second on any screen, evenly (frame-cap.ts), as the
          // Plaza and battles are. Uncapped, Phaser drew at every refresh:
          // on a 164 Hz screen the browser then dropped frames unevenly,
          // and the fighter came at 59 a second with a quarter of its
          // frames late (owner's PC read-out, 15 Dec 2026). Skipped
          // frames' time goes to the next frame drawn.
          capGameFrames(booted);
          // Every refresh, drawn or not: the screen's own rate.
          const capped = booted.step;
          booted.step = (time: number, delta: number) => {
            measure?.frame(time);
            capped(time, delta);
          };
        },
      },
    });
  } catch (error) {
    failed(
      `renderer: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const dispose: ShopPreviewHandle = Object.assign(
    () => {
      disposed = true;
      cancelPrepare();
      cancelAnimationFrame(settleFrame);
      host.classList.remove("is-ready");
      cancelSelection();
      scene?.endWornScene();
      observer.disconnect();
      sizeObserver.disconnect();
      motion.removeEventListener("change", onMotion);
      portraitCover.removeEventListener("change", syncLoop);
      stopVisibility();
      game?.destroy(true);
      // Phaser completes destruction on its next tick, including when asleep.
      if (game?.isRunning && !game.loop.running) game.loop.wake();
      cached.clear();
    },
    {
      update: updatePanel,
      replay() {
        clock = 0;
        cycle = -1;
        replayed = true;
        dirty = true;
        rig?.restart();
        syncLoop();
      },
      holdSize(on: boolean) {
        easing = undefined;
        sizeHeld = false;
        resizeStage();
        sizeHeld = on;
      },
      suspend(value: boolean) {
        suspended = value;
        syncLoop();
      },
      inkTop() {
        const canvas = game?.canvas;
        if (!canvas || !ready || !drawn || disposed) return undefined;
        const box = canvas.getBoundingClientRect();
        if (!box.height) return undefined;
        try {
          const ctx = canvas.getContext("2d");
          if (!ctx) return undefined;
          const x0 = Math.floor(canvas.width * 0.3);
          const w = Math.ceil(canvas.width * 0.4);
          const { data } = ctx.getImageData(x0, 0, w, canvas.height);
          for (let y = 0; y < canvas.height; y++) {
            let ink = 0;
            for (let x = 0; x < w; x++)
              if (data[(y * w + x) * 4 + 3] > 60 && ++ink >= 3)
                return box.top + (y * box.height) / canvas.height;
          }
        } catch {
          // A canvas that can't be read: the caller's fallback.
        }
        return undefined;
      },
      stagePoint() {
        const canvas = game?.canvas;
        if (!canvas || !ready || disposed) return undefined;
        const box = canvas.getBoundingClientRect(),
          { zoom, centerX, centerY } = camera(),
          px = (box.width / framing.width) * zoom;
        if (!px) return undefined;
        return {
          x: box.left + box.width / 2 + (framing.x - centerX) * px,
          y: box.top + box.height / 2 + (framing.y - centerY) * px,
          unit: framing.scale * px,
        };
      },
      clock: () => clock,
      perf() {
        measure ??= new PreviewPerf();
        const canvas = game?.canvas;
        return {
          ...measure.stats(),
          failed: failedSelection ? failReason || "failed" : "",
          canvas: canvas ? `${canvas.width}x${canvas.height}` : "-",
          resolution,
          textures: loadedScale,
        };
      },
      prepare(looks: readonly PreparedLook[]) {
        // As a stage names its skin (updatePanel): a Shop skin or none.
        prepared = looks.map((l) => ({
          champion: l.champion,
          skin: l.skin && CHAMPION_SKIN_BY_ID[l.skin.skin] ? l.skin : null,
        }));
        cancelPrepare();
        host.dataset.prepared = "0";
        if (ready && drawn) schedulePrepare();
      },
      play(state: AnimationState, ms: number, sceneSize = 1) {
        // Reduced motion: a still fighter (the clock does not run).
        if (!rig || !ready || disposed || paused) return false;
        rig.controller.reset();
        rig.sceneSize = sceneSize;
        rig.trigger(state, clock, ms);
        dirty = true;
        syncLoop();
        return true;
      },
      hold(state: AnimationState | undefined, { from = 0, turn = 0 } = {}) {
        held = state;
        heldFrom = from * 1000;
        heldTurn = turn;
        rig?.controller.reset();
        startHeld();
        dirty = true;
        syncLoop();
      },
    },
  );
  return dispose;
}
