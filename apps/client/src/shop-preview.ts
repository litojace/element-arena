import { onVisibilityChange } from "./app/lifecycle";
import { WORLD_ART } from "../../../packages/shared/src/world-art";
import { JOURNEY_ITEM_BY_ID } from "../../../packages/shared/src/journey";
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  CHAMPION_SKIN_BY_ID,
  LOOK_ITEM_BY_ID,
} from "../../../packages/shared/src/shop";
import { rigAssets, skinSuffix, type RigAsset } from "./animation/assets";
import { PreviewCutout, type WorldBox } from "./pets/lobby-pet-cutout";
import { RIG_TIER } from "./animation/rig-depth";
import { FighterRig } from "./animation/rig";
import { loadRigTextures, setRigTextureScale } from "./animation/rig-textures";
import { SKINS } from "./animation/cosmetics";
import { DRAWN_ENTRANCES, drawCollectionAura } from "./skins/collection-fx";
import { auraScale as auraSizeFor } from "./aura-size";
import { liftedViewBox, menuShadow, stageLift } from "./fighter-art";
import {
  MENU_GROUND_FLAT,
  LOBBY_FLOOR_Y,
  STAGE_FLOOR_Y,
  groundDrop,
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
  lobbyFraming,
  SHOP_PREVIEW,
  previewZoom,
  shopPreviewCamera,
  fitDrop,
  previewViewBox,
  previewAuraScale,
  stageSideRoom,
  stageSideZoom,
} from "./shop-preview-layout";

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
  replay(): void;
  /** Plays one move now (a Lobby tap); false while the rig is not ready. */
  play(state: AnimationState, ms: number): boolean;
  /**
   * Cut this canvas's picture out of what is drawn behind the fighter (the
   * Lobby's pet, under the fighter's canvas: pets/lobby-pet-cutout.ts), so no halo
   * or glow covers it. Null: nothing.
   */
  cutOut(el: HTMLCanvasElement | null): void;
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
  /** Frame measurements for the frame-rate line (perf-hud.ts). */
  perf(): PreviewPerfStats & {
    /** Why it shows still artwork ("" while it draws). */
    failed: string;
    canvas: string;
    resolution: number;
    textures: number;
  };
}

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
/** The Lobby's framing fits the entrance the fighter wears (lobbyFraming). */
const framingFor = (
  placement: PreviewPlacement,
  entrance?: string | null,
): Framing =>
  placement === "lobby"
    ? lobbyFraming(entrance)
    : placement === "selection"
      ? SELECTION_PREVIEW
      : SHOP_PREVIEW;

/** Shared idle rig for Shop and Home. Keep decoded textures when browsing. */
/**
 * Dev builds: the live rig on its stage element (`__rig`), for the visual
 * tests that look at the fighter without its effect layers
 * (lobby-pet-layer.spec.ts).
 */
function exposeRig(host: HTMLElement, rig: FighterRig) {
  if (import.meta.env.DEV)
    (host as HTMLElement & { __rig?: FighterRig }).__rig = rig;
}

/** The most canvas pixels a preview draws: 1600 × 2500, a big 2× stage. */
const PIXEL_BUDGET = 4_000_000;

export function mountShopPreview(
  initialPanel: HTMLElement,
  placement: PreviewPlacement = "shop",
): ShopPreviewHandle {
  let selection = placement !== "shop";
  let framing: Framing = framingFor(placement);
  /** The Lobby canvas's edges in the rig's world (rig.fadeBounds). */
  let lobbyBounds: FighterRig["fadeBounds"];
  let suspended = false;
  let panel: HTMLElement;
  let host: HTMLElement;
  /** What is cut out of the layers behind the fighter (the Lobby's pet). */
  let cutoutEl: HTMLCanvasElement | null = null;
  let cutout: PreviewCutout | undefined;
  /** The fighter's contact shadow on the floor, in the scene's world. */
  let shadow: WorldBox | null = null;
  /** Made once there is something to cut out (only the Lobby has a pet). */
  const syncCutout = () => {
    if (!cutout && scene && cutoutEl)
      // Between the layers behind the rig (its depth 2 + RIG_TIER.under)
      // and the rig itself.
      cutout = new PreviewCutout(
        scene,
        2 + RIG_TIER.under / 2,
        Phaser.BlendModes.ERASE,
      );
    cutout?.set(cutoutEl);
  };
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
  /** The rig and cycle the ultimate preview last cast in. */
  let ultimateCast: { rig?: FighterRig; cycle: number } = { cycle: -1 };
  let original = false;
  let revision = 0;
  let rig: FighterRig | undefined;
  let game: Phaser.Game | undefined;
  let scene: PreviewScene | undefined;
  let viewportHeight: number = framing.height;
  /**
   * Canvas pixels per framing pixel. The framing is small (400 or 480 px
   * wide) and the canvas is shown much larger on a big stage or a sharp
   * screen, which blurred the fighter. The canvas draws at the size it is
   * shown times the screen's density (up to 3×, 2× on iPhones: see
   * previewDensity), in quarter steps,
   * within a generous pixel budget (a 4K screen's worth would be a waste);
   * Low graphics stays at 1×. World coordinates don't change: only the
   * camera zooms by this much.
   */
  let resolution = 1;
  /** The frame-rate line's measurements (perf), once it asks. */
  let measure: PreviewPerf | undefined;
  /** The texture scale the last looks were loaded at. */
  let loadedScale = 1;
  const resolutionFor = (height: number) => {
    if (lowGraphics() || typeof window === "undefined") return 1;
    const shown =
      game?.canvas?.getBoundingClientRect().width ||
      host.getBoundingClientRect().width;
    // Up to 3×, at most 2× on iPhones (render-budget.ts).
    const density = previewDensity(window.devicePixelRatio || 1);
    const wanted = (shown * density) / framing.width,
      budget = Math.sqrt(PIXEL_BUDGET / (framing.width * height));
    // Rounded up to a quarter (never fewer canvas pixels than shown), and
    // down to fit the budget.
    const quarters = (n: number, round: (x: number) => number) =>
      round(n * 4) / 4;
    return Math.max(
      1,
      Math.min(quarters(wanted, Math.ceil), quarters(budget, Math.floor), 3),
    );
  };
  /**
   * How much bigger than its art each rig texture is rasterized, so the
   * canvas's extra pixels show detail rather than a stretched bitmap. A part
   * is drawn at half its art size times the framing's scale (2 canvas pixels
   * per art unit in the 480 px framing at 1×), times the canvas resolution.
   * Up to 4×; Low graphics stays at 1×.
   */
  const textureScaleFor = () => {
    if (lowGraphics()) return 1;
    // Measured now: the first look can load before the canvas has been
    // resized to its stage.
    const r = Math.max(resolution, resolutionFor(viewportHeight));
    const wanted = framing.scale * 0.5 * r;
    // A little stretch (the Shop's 1.05 at 1×) isn't worth more memory.
    return wanted <= 1.25 ? 1 : Math.min(4, Math.ceil(wanted * 2) / 2);
  };
  /** The band at the canvas's top the fighter keeps clear of, in viewport
   *  units (the stage's --fit-drop: a phone's Entrance and Victory buttons;
   *  shop-preview-layout.ts shopPreviewCamera). Measured on resize. */
  let topBand = 0;
  /** How far the stage shows on the fighter's narrower side, in viewport
   *  units (stageSideRoom: a phone's stage hides the canvas's sides).
   *  Measured on resize. */
  let sideRoom = Infinity;
  /** The zoom that keeps a drawn entrance's width on the stage (Rainbow's
   *  arch on a phone; stageSideZoom). */
  const sideZoom = () =>
    stageSideZoom(
      sideRoom,
      action === "entrance" && look.entrance
        ? (DRAWN_ENTRANCES[look.entrance]?.reach.w ?? 0) / 2
        : 0,
    );
  const camera = () =>
    selection
      ? { zoom: previewZoom(action), centerY: framing.cameraY }
      : shopPreviewCamera(action, viewportHeight, topBand, sideZoom());
  /** Moved into a new panel (updatePanel's keepPose): drawing waits for
   *  its first paint, and Phaser re-reads its parent at the first measure. */
  let settling = false,
    refreshScale = false,
    settleFrame = 0;
  /** The loop slept until the frame now being drawn (previewFrameTime). */
  let woke = false;
  const resizeStage = () => {
    // Scene.create has a ready scale manager/renderer, but Game.start has
    // not set isRunning yet. WebKit can deliver its only initial resize
    // observation before that point: skipping create's resize then leaves
    // a 400×260 buffer stretched into the stage until another look is chosen.
    if (
      disposed ||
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
    if (!selection) {
      topBand = (fitDrop(host) * framing.width) / width;
      sideRoom = stageSideRoom(host, host.closest(".fit-stage"));
    }
    const nextResolution = resolutionFor(nextHeight);
    if (
      viewportHeight !== nextHeight ||
      resolution !== nextResolution ||
      game.scale.width !== Math.round(framing.width * nextResolution)
    ) {
      viewportHeight = nextHeight;
      resolution = nextResolution;
      game.scale.resize(
        Math.round(framing.width * resolution),
        Math.round(viewportHeight * resolution),
      );
    }
    // The still fighter and the stage light (stage-light.ts) follow the
    // camera's frame, so the light's disc stays under the rig's feet.
    // The still fighter is raised onto the light's floor as the rig is
    // (fighter-art.ts stageLift); the light stays.
    if (!selection) {
      const frame = previewViewBox(action, viewportHeight, topBand, sideZoom());
      host
        .querySelector(":scope > .stage-light")
        ?.setAttribute("viewBox", frame);
      host
        .querySelector(".shop-preview-fallback > svg")
        ?.setAttribute("viewBox", liftedViewBox(frame, raise()));
    }
    scene.paintFloor();
    cutout?.measure();
    dirty = true;
    syncLoop();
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
    const value = found ?? rigAssets(id, skin, ["down"]);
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
    ultimateCast = { cycle: -1 };
    dirty = true;
    if (rig && scene) {
      rig.destroy();
      rig = new FighterRig(scene, champion, layers);
      exposeRig(host, rig);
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
      const entry = entries.find((entry) => entry.target === host);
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
    // The Lobby's canvas makes room for this look's entrance; its box grows
    // to match (lobby.css reads the pad). The size observer, observing the
    // new host, resizes the canvas.
    lobbyBounds = undefined;
    if (placement === "lobby") {
      const lobby = lobbyFraming(
        look.entrance,
        host.dataset.previewMoves !== undefined,
      );
      framing = lobby;
      lobbyBounds = {
        x0: lobby.x - lobby.width / 2,
        x1: lobby.x + lobby.width / 2,
        y0: lobby.cameraY - lobby.height / 2,
        y1: lobby.cameraY + lobby.height / 2,
      };
      host.style.setProperty("--pad-x", String(lobby.pad.x));
      host.style.setProperty("--pad-top", String(lobby.pad.top));
      host.style.setProperty("--pad-bottom", String(lobby.pad.bottom));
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
    private loading = false;
    private selection = -1;
    create() {
      if (disposed) return;
      scene = this;
      this.floor = this.add.graphics().setDepth(0);
      syncCutout();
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
        rig = new FighterRig(this, champion, layers);
        exposeRig(host, rig);
        ready = true;
        dirty = true;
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
        for (const asset of cached.get(key)!) {
          for (const texture of [
            asset.key,
            ...SKINS.map((skin) => `${skin}:${asset.key}`),
          ])
            if (this.textures.exists(texture)) this.textures.remove(texture);
        }
        cached.delete(key);
      }
    }
    paintFloor() {
      this.floor.clear();
      shadow = null;
      if (selection) return;
      const feet = framing.y + WORLD_ART.fighterFeet * framing.scale;
      // The light itself (glow, lit disc and ring) is the stage's own layer
      // behind the canvas (stage-light.ts, owner's option C): the rig draws
      // only the fighter's contact shadow, the champion's ground ellipse
      // (ground.ts) as the Lobby and the still art draw it. The rig draws
      // an art unit at half the framing's scale.
      const art = framing.scale / 2,
        width = 2 * menuFootprint(champion) * art;
      // The rig stands raised onto the stage's floor line (stageLift), so
      // its ground lies there too: the standard feet line, moved only by
      // how far that line lies from it.
      const height = width * MENU_GROUND_FLAT,
        ground = feet + (groundDrop(champion) - raise()) * art;
      this.floor
        .fillStyle(0x040d20, 0.4)
        .fillEllipse(framing.x, ground, width, height);
      shadow = {
        x: framing.x - width / 2,
        y: ground - height / 2,
        w: width,
        h: height,
      };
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
      clock += paused ? 0 : previewFrameTime(delta, woke);
      woke = false;
      const nextCycle = action === "idle" ? 0 : Math.floor(clock / 4400);
      if (nextCycle !== cycle) {
        rig.controller.reset();
        cycle = nextCycle;
      }
      const t = (clock % 4400) / 1000;
      // A Mythical's ultimate, early in each cycle (its Stage III effect
      // plays as the cast lands; skin-fx). A rig rebuilt mid-cycle, once its
      // textures load, casts again.
      if (
        action === "ultimate" &&
        t < 3 &&
        (ultimateCast.rig !== rig || ultimateCast.cycle !== cycle)
      ) {
        rig.trigger("skill3", clock, 1300);
        ultimateCast = { rig, cycle };
      }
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
        greet: action === "entrance" && t < 3.5,
        victory: action === "victory" && t < 3.5,
      };
      const view = camera();
      this.cameras.main
        .setZoom(view.zoom * resolution)
        .centerOn(framing.x, view.centerY);
      this.aura.clear();
      this.auraFront.clear();
      const auraId = look.aura;
      // The aura lies on the fighter's own shadow: same centre, same
      // flatness, a ring a little wider than the shadow.
      let auraScale = previewAuraScale(framing),
        auraX = x,
        auraY = y + WORLD_ART.fighterFeet * framing.scale,
        flat = MENU_GROUND_FLAT,
        lift: number | undefined;
      if (selection) {
        const shadow = menuShadow(champion);
        // SVG frame (-20 -40 240 250) at two canvas pixels per art unit;
        // the size is the game's one aura size (aura-size.ts), against this
        // fighter's shadow.
        auraX = (shadow.cx + 20) * 2;
        auraY = (shadow.cy - raise() + 40) * 2;
        auraScale = auraSizeFor(2) * menuFootprintScale(champion);
        lift = 0;
      } else {
        // The Shop's stage: the same ground point and footprint.
        auraY += (groundDrop(champion) * framing.scale) / 2;
        auraScale *= menuFootprintScale(champion);
      }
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
      rig.fadeBounds = lobbyBounds;
      rig.root.setScale(framing.scale);
      rig.render(pose, x, y, clock, 1, paused && motion.matches);
      // The pet is cut out of what this frame drew behind the fighter
      // (pets/lobby-pet-cutout.ts): an aura, or anything on the rig's own
      // layer behind, can lie anywhere; its contact shadow only in its box.
      cutout?.sync(auraId || rig.drewBehind ? "anywhere" : shadow);
      if (!drawn) {
        drawn = true;
        const selected = revision;
        // Reveal only a fully posed frame belonging to the latest selection.
        this.game.events.once(Phaser.Core.Events.POST_RENDER, () => {
          if (disposed || selected !== revision) return;
          host.classList.add("is-ready");
          // Shown, the Lobby's fighter stops floating (lobby.css): the pet
          // beside it is somewhere else against the stage now.
          cutout?.remeasure();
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
      observer.disconnect();
      sizeObserver.disconnect();
      motion.removeEventListener("change", onMotion);
      portraitCover.removeEventListener("change", syncLoop);
      stopVisibility();
      cutout?.destroy();
      cutout = undefined;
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
        ultimateCast = { cycle: -1 };
        dirty = true;
        rig?.restart();
        syncLoop();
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
      cutOut(el: HTMLCanvasElement | null) {
        cutoutEl = el;
        syncCutout();
        dirty = true;
        syncLoop();
      },
      play(state: AnimationState, ms: number) {
        // Reduced motion: a still fighter (the clock does not run).
        if (!rig || !ready || disposed || paused) return false;
        rig.controller.reset();
        rig.trigger(state, clock, ms);
        dirty = true;
        syncLoop();
        return true;
      },
    },
  );
  return dispose;
}
