import {
  cosmeticTier,
  type CosmeticTier,
} from "../../../packages/shared/src/cosmetic-tier";
import { JOURNEY_ITEM_BY_ID } from "../../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../../packages/shared/src/raid";
import { LOOK_ITEM_BY_ID } from "../../../packages/shared/src/shop";
import {
  DRAWN_ENTRANCES,
  drawCollectionAura,
  drawCollectionEntrance,
  drawCollectionVictory,
  entranceReach,
  playCollectionEntrance,
  victoryReach,
  victoryStill,
} from "./skins/collection-fx";
import { AURAS, auraFrame, CARD_FLAT } from "./skins/auras";
import { canvasGraphics } from "./skins/fx-canvas";
import { MENU_GROUND_FLAT } from "./ground";
import { reducedMotionQuery } from "./reduced-motion";
import "./cosmetic-fx.css";
import {
  drawAnyParticle,
  stepParticle,
  type FxParticle,
} from "./skins/skin-fx";
import { entranceLoopSeconds } from "./skins/entrance-loop";
import {
  ownScenePicture,
  paintScenePicture,
  piecePicture,
  type ScenePicture,
} from "./art/scene-picture";
import { ownSceneOfKey } from "./skins/own-scene";

/**
 * Every item thumbnail (Shop, Wardrobe, Raid Hub, Journey, rewards) shows
 * what the item really does: auras circle, entrances burst and victories
 * play, looping, drawn by the same code as in a match. Each thumbnail also
 * gets its tier (data-tier) so frames and cards can dress up by rarity.
 * Only thumbnails on screen animate, at 30 frames a second.
 *
 * Lists of items are the exception (STILL_TILES): dozens of tiles at once
 * cost phones' GPUs too much, so each tile there draws one still moment
 * picked to show the effect clearly (a scene's own, art/scene-picture.ts; an
 * aura's, AURA_AT) and never animates. The
 * item a player chooses plays for real, large: the Shop and Wardrobe show
 * it on their stage, the Raid Hub and Journey open its preview window
 * (item-preview.ts; owner, 2 Dec 2026: a big window, not the chosen tile
 * playing in its small cell). The reward reveal keeps its card still too.
 */
type Kind = "aura" | "entrance" | "victory";
/** What a thumbnail shows, beside its canvases. */
interface Shows {
  kind: Kind;
  /** Its still moment as a tile's picture; an aura has none. */
  picture?: ScenePicture;
  /** A skin's own scene, no item (ownSceneKey): it never plays in a tile. */
  own?: boolean;
}
interface Live extends Shows {
  el: HTMLElement;
  id: string;
  back: HTMLCanvasElement;
  front: HTMLCanvasElement;
  particles: (FxParticle & { age: number })[];
  start: number;
  last: number;
  cycle: number;
  /** A catalogue tile: drawn once, one moment of it, never animated. */
  frozen: boolean;
  /** The canvas size the still was drawn at ("w x h"), "" when not drawn. */
  drawnAt: string;
  /** In view (the IntersectionObserver's last word). */
  shown: boolean;
}
/**
 * Where thumbnails keep still: the Shop and Wardrobe catalogue (the room
 * but its stage), the Raid Hub's reward cards, the Journey and the reward
 * reveal. Kept in step with the same list in cosmetic-fx.css.
 */
const STILL_TILES =
  ".fit-room > .ui-split-main, .rh-reward, .journey-room, #reward-reveal";
const isFrozen = (el: HTMLElement) => !!el.closest(STILL_TILES);
/** The moment of an aura a catalogue tile shows, in milliseconds: mid turn. */
const AURA_AT = 1200;
const slotOf = (id: string) =>
  LOOK_ITEM_BY_ID[id]?.slot ??
  RAID_COSMETICS[id as keyof typeof RAID_COSMETICS]?.slot ??
  JOURNEY_ITEM_BY_ID[id]?.slot;

/** An item's tier; a skin's own scene is as rare as the skin. */
const tierOf = (id: string, stars: number) =>
  cosmeticTier(ownSceneOfKey(id)?.skin ?? id, stars);

function showsOf(id: string, slot = slotOf(id)): Shows | undefined {
  if (slot === "aura") return { kind: slot };
  if (slot === "entrance" || slot === "victory")
    return { kind: slot, picture: piecePicture(id) };
  const own = ownSceneOfKey(id);
  return (
    own && { kind: own.kind, picture: ownScenePicture(own.own), own: true }
  );
}

const lives = new Map<HTMLElement, Live>();
const visible = new Set<Live>();
// Settings → Reduce motion (reduced-motion.ts), not the device's setting.
const reduced = reducedMotionQuery;
let frame = 0;
let lastTick = 0;

/**
 * The thumbnail's size in canvas pixels. A still is drawn once, so it reads
 * the layout size: a box measured while the panel scales in would leave it
 * drawn small and blurry for good.
 */
function sizeOf(live: Live) {
  const r = live.frozen
    ? { width: live.el.offsetWidth, height: live.el.offsetHeight }
    : live.el.getBoundingClientRect();
  const dpr = Math.min(2, devicePixelRatio || 1);
  return {
    w: Math.max(1, Math.round(r.width * dpr)),
    h: Math.max(1, Math.round(r.height * dpr)),
  };
}
function size(canvas: HTMLCanvasElement, { w, h }: { w: number; h: number }) {
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return { w, h };
}

/** The room an item's effect takes round the fighter's feet. */
const reachOf = ({ kind, id }: Live) =>
  kind === "entrance"
    ? entranceReach(id)
    : kind === "victory"
      ? victoryReach(id)
      : auraFrame(id);

/** One frame of the effect at `now`. */
function draw(live: Live, now: number) {
  const { w, h } = size(live.front, sizeOf(live));
  size(live.back, { w, h });
  const back = live.back.getContext("2d")!,
    front = live.front.getContext("2d")!;
  back.setTransform(1, 0, 0, 1, 0, 0);
  front.setTransform(1, 0, 0, 1, 0, 0);
  back.clearRect(0, 0, w, h);
  front.clearRect(0, 0, w, h);
  if (live.frozen && live.picture) {
    const tier = live.el.dataset.tier as CosmeticTier;
    paintScenePicture(live.picture, tier, back, front);
    return;
  }
  // World units around the fighter's feet, fitted to the thumbnail: an
  // effect alone fills it (the Shop's tiles drew it round a figure of the
  // fighter at the fighter's scale until 25 Nov 2026).
  // An entrance says how much room it takes (Rainbow's arch, Skyfall's
  // column of light: entranceReach).
  const reach = reachOf(live);
  const scale = Math.min(w / reach.w, h / reach.h);
  // An aura that doesn't fill its box's height stays in its middle.
  const feetY =
    live.kind === "aura" && live.id in AURAS
      ? h / 2 + (reach.feet - 0.5) * reach.h * scale
      : h * reach.feet;
  for (const c of [back, front])
    c.setTransform(scale, 0, 0, scale, w / 2, feetY);
  const gb = canvasGraphics(back),
    gf = canvasGraphics(front);
  const dt = Math.min(0.05, Math.max(0, (now - live.last) / 1000));
  live.last = now;
  const still = reduced.matches;
  const emit = (p: FxParticle) => live.particles.push({ ...p, age: 0 });
  if (live.kind === "aura") {
    drawCollectionAura(
      gb,
      live.id,
      0,
      0,
      still ? 0 : now,
      still,
      gf,
      live.id in AURAS ? CARD_FLAT : MENU_GROUND_FLAT,
      3,
    );
  } else if (live.kind === "entrance") {
    const period = entranceLoopSeconds(live.id);
    const cycle = Math.floor((now - live.start) / 1000 / period);
    if (cycle !== live.cycle || (still && !live.particles.length)) {
      live.cycle = cycle;
      live.particles = [];
      playCollectionEntrance(emit, live.id, 0, 0, 1);
      if (still) for (let s = 0; s < 7; s++) step(live, 0.05);
    }
    const drawn = DRAWN_ENTRANCES[live.id];
    if (drawn)
      drawCollectionEntrance(
        gb,
        live.id,
        0,
        0,
        1,
        still ? drawn.still : ((now - live.start) / 1000) % period,
      );
  } else {
    const period = 3.6;
    const t = still
      ? (victoryStill(live.id) ?? 1)
      : ((now - live.start) / 1000) % period;
    const cycle = Math.floor((now - live.start) / 1000 / period);
    const first = cycle !== live.cycle;
    if (first) {
      live.cycle = cycle;
      live.particles = [];
    }
    const chance = (rate: number, d: number) => Math.random() < rate * d;
    drawCollectionVictory(gf, gb, emit, chance, live.id, 0, 0, 1, t, dt, first);
  }
  if (!still) step(live, dt);
  // Particles a finale emits behind the fighter stay on the back canvas.
  for (const p of live.particles)
    drawAnyParticle(p.behind ? gb : gf, p, 1 - p.age / p.life);
}
/** A catalogue tile's still. */
function drawFrozen(live: Live) {
  draw(live, AURA_AT);
  live.drawnAt = `${live.front.width}x${live.front.height}`;
}
/**
 * Stills waiting to be drawn, a few per frame so opening a tab of tiles
 * never stalls one frame.
 */
const frozenQueue = new Set<Live>();
let frozenFrame = 0;
function drawFrozenQueue() {
  frozenFrame = 0;
  const until = performance.now() + 6;
  for (const live of frozenQueue) {
    frozenQueue.delete(live);
    if (!live.el.isConnected) {
      release(live);
      continue;
    }
    drawFrozen(live);
    if (performance.now() > until) break;
  }
  if (frozenQueue.size) frozenFrame = requestAnimationFrame(drawFrozenQueue);
}
function queueFrozen(live: Live) {
  // Already drawn at this size: nothing to do.
  const { w, h } = sizeOf(live);
  if (live.drawnAt === `${w}x${h}`) return;
  frozenQueue.add(live);
  if (!frozenFrame) frozenFrame = requestAnimationFrame(drawFrozenQueue);
}
function step(live: Live, dt: number) {
  for (const p of live.particles) stepParticle(p, dt);
  live.particles = live.particles.filter((p) => p.age < p.life);
}

function tick(now: number) {
  frame = 0;
  if (!visible.size) return;
  frame = requestAnimationFrame(tick);
  if (reduced.matches || now - lastTick < 33) return;
  lastTick = now;
  for (const live of visible) {
    if (!live.el.isConnected) {
      release(live);
      continue;
    }
    draw(live, now);
  }
}
function release(live: Live) {
  visible.delete(live);
  frozenQueue.delete(live);
  lives.delete(live.el);
  onScreen.unobserve(live.el);
  resized.unobserve(live.el);
}
/** A still tile that changes size (a turned phone) is drawn again. */
const resized = new ResizeObserver((entries) => {
  for (const e of entries) {
    const live = lives.get(e.target as HTMLElement);
    if (live?.frozen && live.drawnAt && live.el.isConnected) queueFrozen(live);
  }
});
const onScreen = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const live = lives.get(e.target as HTMLElement);
    if (!live) continue;
    if (!live.el.isConnected) {
      release(live);
      continue;
    }
    live.shown = e.isIntersecting;
    if (live.frozen) {
      if (e.isIntersecting) queueFrozen(live);
      continue;
    }
    if (e.isIntersecting) {
      visible.add(live);
      live.last = performance.now();
      draw(live, live.last);
    } else visible.delete(live);
  }
  if (visible.size && !frame && !reduced.matches)
    frame = requestAnimationFrame(tick);
  // Stills come in now, as live thumbnails do (within the same budget):
  // waiting a frame left a newly opened tab blank for that frame.
  if (frozenQueue.size) {
    cancelAnimationFrame(frozenFrame);
    drawFrozenQueue();
  }
});

/**
 * How many pictures of its own a boss frame may move beside its still art
 * (PARTS in scripts/boss-frames/css.mjs). boss-frames.css says what each one
 * shows at each star level; one with nothing to show is not displayed.
 */
export const FRAME_PARTS = 4;
function addFrameParts(el: HTMLElement) {
  if (el.querySelector(":scope > .frame-part")) return;
  for (let part = 1; part <= FRAME_PARTS; part++) {
    const layer = document.createElement("i");
    layer.className = "frame-part";
    layer.dataset.part = String(part);
    layer.setAttribute("aria-hidden", "true");
    el.append(layer);
  }
}

function attach(el: HTMLElement) {
  const id = el.dataset.cosmetic;
  if (!id || el.dataset.fxReady === id) return;
  el.dataset.fxReady = id;
  const stars = Number(el.dataset.frameStars ?? 0);
  el.dataset.tier = tierOf(id, stars);
  const slot = slotOf(id);
  if (slot === "frame" && !el.querySelector(":scope > .tier-fx"))
    // A still halo behind, then the glossy edge (cosmetic-fx.css): frames
    // shine by rarity, nothing orbits (owner, 18 Nov 2026).
    for (const name of ["tier-glow", "tier-fx"]) {
      const fx = document.createElement("i");
      fx.className = name;
      fx.setAttribute("aria-hidden", "true");
      el.append(fx);
    }
  if (slot === "frame" && id in RAID_COSMETICS) addFrameParts(el);
  const shows = showsOf(id, slot);
  if (!shows) return;
  // Small identity portraits (headers, nameplates) keep still.
  if (
    el.closest(
      ".account-avatar, .player-avatar, .fr-avatar, .raid-party-avatar, .raid-score-avatar",
    )
  )
    return;
  const back = document.createElement("canvas"),
    front = document.createElement("canvas");
  back.className = "fx-live fx-back";
  front.className = "fx-live fx-front";
  back.setAttribute("aria-hidden", "true");
  front.setAttribute("aria-hidden", "true");
  el.prepend(back);
  el.append(front);
  const now = performance.now();
  const live: Live = {
    el,
    id,
    ...shows,
    back,
    front,
    particles: [],
    start: now,
    last: now,
    cycle: -1,
    frozen: !!shows.own || isFrozen(el),
    drawnAt: "",
    shown: false,
  };
  lives.set(el, live);
  onScreen.observe(el);
  resized.observe(el);
}
function scan(root: ParentNode) {
  if (
    root instanceof HTMLElement &&
    root.matches(".raid-cosmetic-preview[data-cosmetic]")
  )
    attach(root);
  root
    .querySelectorAll<HTMLElement>(".raid-cosmetic-preview[data-cosmetic]")
    .forEach(attach);
}

let watching = false;
export function watchCosmeticPreviews(root: HTMLElement = document.body) {
  if (watching) return;
  watching = true;
  scan(root);
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "attributes" && r.attributeName === "data-frame-stars") {
        const el = r.target as HTMLElement;
        if (el.dataset.cosmetic)
          el.dataset.tier = cosmeticTier(
            el.dataset.cosmetic,
            Number(el.dataset.frameStars ?? 0),
          );
        continue;
      }
      if (r.type === "attributes") {
        const el = r.target as HTMLElement;
        if (el.matches?.(".raid-cosmetic-preview[data-cosmetic]")) {
          // A reused thumbnail switched item: rebuild its effect.
          if (el.dataset.fxReady !== el.dataset.cosmetic) {
            el.querySelectorAll(
              ":scope > .fx-live, :scope > .tier-fx, :scope > .tier-glow, :scope > .frame-part",
            ).forEach((n) => n.remove());
            const live = lives.get(el);
            if (live) release(live);
            attach(el);
          }
        }
        continue;
      }
      r.addedNodes.forEach((n) => {
        if (n instanceof HTMLElement) scan(n);
      });
    }
    // Offscreen thumbnails have already left `visible`, so the animation
    // loop cannot release them. Drop their canvases/observer references as
    // soon as a tab, preview or dialog removes them.
    if (records.some((r) => r.removedNodes.length))
      for (const live of lives.values())
        if (!live.el.isConnected) release(live);
  }).observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-cosmetic", "data-frame-stars"],
  });
  reduced.addEventListener("change", () => {
    for (const live of visible) draw(live, performance.now());
    for (const live of lives.values())
      if (live.frozen && live.drawnAt) {
        live.drawnAt = "";
        if (live.el.isConnected) queueFrozen(live);
      }
    if (!reduced.matches && visible.size && !frame)
      frame = requestAnimationFrame(tick);
  });
}
