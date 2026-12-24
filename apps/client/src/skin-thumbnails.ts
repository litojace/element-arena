import type { CharacterId } from "@arena/shared";
import { fighterArt } from "./fighter-art";
import { pictureReady } from "./art/picture-ready";
import { canvasPng, idle, sizedSvg } from "./svg-raster";
import { fighterFrame, frameViewBox } from "./animation/fighter-frame";

/**
 * Skin thumbnails (the Shop and Wardrobe catalogue, Roster → Skins, reward
 * cards) and a fighter's Original look beside them, as pictures painted
 * once. The Original look is drawn in the skins' frame, so it shows at
 * their size: in the fighter's portrait frame it stood about 1.4× larger
 * than the skins beside it, and its preview cut off its ears (owner,
 * 3 Dec 2026).
 *
 * A thumbnail starts as an `<img>` of its SVG, so a screen renders at once.
 * But the SVGs carry masks and filters, and the browser records and rasters
 * every one of them again each time a screen with them is built: on a 4×
 * slowed CPU, Roster → Skins spent 67 ms painting where the Skills tab spent
 * 17 ms (Nov 2026). So once a thumbnail has shown, it is
 * drawn into a bitmap in a quiet moment (svg-raster.ts), and from then on
 * the screen shows that bitmap; a screen built again (a tab switch, a patch)
 * takes it straight away. Not on phones (keepsSvg): there, drawing a bitmap
 * cost far more than it saved.
 *
 * Looking the same:
 * - A skin's bitmap keeps the frame's exact shape (THUMB_FRAME, grown to a
 *   whole number of size steps: STEP divides its width and height), so the picture lays out exactly as the SVG did (in some
 *   boxes the picture's own shape sets the row's height), and
 *   `object-fit: contain` (`.skin-thumb`) puts it where the SVG's own
 *   fitting put the drawing.
 * - Bitmaps are drawn larger than the device pixels they show at: the
 *   browser doesn't snap a picture to device pixels, so one shown at about
 *   its own size is resampled, a little softer than the SVG. How much
 *   depends on the size ratio, unevenly; measured at 2× and 3× screens:
 *   skins 1.5× (in whole 53×54 steps) were within 1% of the SVG's sharpness
 *   (1× 2–4% softer, 2× softer again).
 * - Never smaller than it shows: each place a thumbnail appears (its
 *   "slot", e.g. the Roster's look cards) remembers the largest size it was
 *   seen at, and a bitmap is used there only if it is at least that big.
 *   A thumbnail that grows past its bitmap (a resized window) goes back to
 *   its SVG until a bigger bitmap is ready.
 * - Anything that fails stays an SVG.
 */

/**
 * The frame a skin's thumbnail is drawn in: every skin and Awakening stage
 * whole, from the front. Measured, never set by hand (animation/fighter-frame.ts):
 * every look's measured rig parts and every champion's ground shadow. The
 * fighter's usual frame (0 -12 200 202) cut the crests and crowns of some.
 */
/**
 * Sizes go in steps of device pixels per art unit: quarters (a bitmap is
 * then the frame's size over STEP, in px, times a whole number).
 */
const STEP = 4;
/**
 * The measured frame grown evenly round to a multiple of STEP units a side,
 * so every size step is whole pixels and a bitmap has the SVG's exact shape.
 */
export function thumbFrame(frame: Readonly<Frame>, step = STEP): Frame {
  const grow = (v: number) => Math.ceil(v / step) * step - v;
  const gw = grow(frame[2]),
    gh = grow(frame[3]);
  return [
    frame[0] - Math.floor(gw / 2),
    frame[1] - Math.floor(gh / 2),
    frame[2] + gw,
    frame[3] + gh,
  ];
}
type Frame = [x: number, y: number, w: number, h: number];
const FRAME = thumbFrame(fighterFrame(["down"]));
const THUMB_FRAME = frameViewBox(FRAME);
/** Device pixels drawn per device pixel shown (see above). */
const OVERSAMPLE = 1.5;
/** At most 648 px a side (1.6 MB once decoded); bigger stays SVG. */
const MAX_SIDE = 648;
/**
 * Bitmaps kept, least recently used dropped first: a long stretch of the
 * catalogue (270 skins in all). About 65 KB of PNG each on a 3× phone.
 */
const MAX_BITMAPS = 160;

/** Each picture's art as a picture of its own (no ids to scope), by key. */
const sources = new Map<string, () => string>();
/** What a picture needs: device px per art unit. */
interface Need {
  ppu: number;
}
interface Bitmap extends Need {
  key: string;
  url: string;
  /** Holds the decoded picture, so showing it again needs no decoding. */
  image: HTMLImageElement;
}

const svgUrls = new Map<string, string>();
/** `${key}@${ppu}` → bitmap, least recently used first. */
const bitmaps = new Map<string, Bitmap>();
const byUrl = new Map<string, Bitmap>();
/** Slot → what a bitmap needs there (the most it was seen needing). */
const slotNeeds = new Map<string, Need>();
const failed = new Set<string>();

const covers = (b: Need, n: Need) => b.ppu >= n.ppu;
const bitmapId = (key: string, n: Need) => `${key}@${n.ppu}`;

/** Where a thumbnail sits, from its scope: "roster-look-voltkit-midnight" → "roster-look". */
export const thumbSlot = (scope: string, id: string) =>
  scope.endsWith(`-${id}`) ? scope.slice(0, -id.length - 1) : scope;

function svgUrl(key: string) {
  let url = svgUrls.get(key);
  if (!url) {
    url = `data:image/svg+xml,${encodeURIComponent(sources.get(key)!())}`;
    if (svgUrls.size >= 64) svgUrls.delete(svgUrls.keys().next().value!);
    svgUrls.set(key, url);
  }
  return url;
}

/** The smallest bitmap of `key` that covers `need`. */
function bitmapFor(key: string, need: Need | undefined) {
  if (!need) return undefined;
  let best: Bitmap | undefined;
  for (const b of bitmaps.values())
    if (b.key === key && covers(b, need) && (!best || b.ppu < best.ppu))
      best = b;
  if (best) {
    const id = bitmapId(key, best);
    bitmaps.delete(id);
    bitmaps.set(id, best);
  }
  return best;
}

/**
 * The `<img>` of the picture `key`: its bitmap where one covers the slot.
 * With no slot, always its SVG (never measured, never painted).
 */
function thumbnail(key: string, svg: () => string, slot?: string) {
  if (!sources.has(key)) sources.set(key, svg);
  if (!slot)
    return `<img class="skin-thumb" src="${svgUrl(key)}" alt="" aria-hidden="true" width="${FRAME[2]}" height="${FRAME[3]}" loading="lazy" decoding="async" data-thumb="${key}">`;
  watch();
  const src = bitmapFor(key, slotNeeds.get(slot))?.url ?? svgUrl(key);
  return `<img class="skin-thumb" src="${src}" alt="" aria-hidden="true" width="${FRAME[2]}" height="${FRAME[3]}" loading="lazy" decoding="async" data-thumb="${key}" data-thumb-slot="${slot}">`;
}

export const skinThumbnail = (
  id: string,
  champion: CharacterId,
  stage: number,
  slot: string,
) =>
  thumbnail(
    `${id}:${stage}`,
    () => fighterArt(champion, THUMB_FRAME, { skin: id, stage }),
    slot,
  );

/**
 * A fighter's own look, as a skin's thumbnail beside it: the same frame and
 * the same size (the Roster's looks and their preview, the Wardrobe's
 * Original look and its Skin slot). It stays its SVG, as it was when drawn
 * inline: one picture a screen, so a bitmap saves little, and on CI's
 * software renderer a bitmap shows softer than its SVG in some places on
 * the screen (Roster → Skins' first row at 2×: 0.82–0.85 of the SVG's
 * sharpness there, 0.99 a row lower; the same bitmaps, painted exactly).
 */
export const originalThumbnail = (champion: CharacterId) =>
  thumbnail(`look:${champion}`, () => fighterArt(champion, THUMB_FRAME));

/**
 * Phones keep their pictures as SVG, painted by the browser on its own
 * threads. A bitmap is the SVG rasterized on the page's own thread, in one
 * piece that can't be split: on a 3× phone at 4× CPU, one frame of 650–830 ms
 * per thumbnail (636×648 px, however it was drawn and encoded; 270–370 ms
 * without the oversampling). What it saved was 15–30 ms of work each time
 * Shop → Skins or Roster → Skins was built again (Nov 2026). A mouse-driven
 * computer, faster, keeps painting.
 */
let coarse: MediaQueryList | undefined;
const keepsSvg = () => (coarse ??= matchMedia("(pointer: coarse)")).matches;

let observer: ResizeObserver | undefined;
/** Watch every picture that loads: its size is what its bitmap needs. */
function watch() {
  if (
    observer ||
    typeof ResizeObserver === "undefined" ||
    typeof URL.createObjectURL !== "function" ||
    keepsSvg()
  )
    return;
  observer = new ResizeObserver(sized);
  // Load events don't bubble, but they pass the document on the way down.
  document.addEventListener(
    "load",
    (e) => {
      const el = e.target;
      if (el instanceof HTMLImageElement && el.dataset.thumb) look(el);
    },
    true,
  );
  // Slots may now show their pictures at other sizes: measure again.
  window.addEventListener("resize", () => slotNeeds.clear());
}

/**
 * Measure an element again before the next frame is painted. Chromium
 * ignores observe() of an element it already observes (a patched one), so
 * stop first: a new observation always reports its first size.
 */
function look(el: Element) {
  observer!.unobserve(el);
  observer!.observe(el);
}

/**
 * The bitmap a picture shows: null for its SVG, undefined for one dropped
 * from the cache or of another picture (both too small to count).
 */
function shownBitmap(el: HTMLImageElement, key: string) {
  const url = el.getAttribute("src");
  if (!url?.startsWith("blob:")) return null;
  const b = byUrl.get(url);
  return b?.key === key ? b : undefined;
}
const showBitmap = (el: HTMLImageElement, key: string, b: Bitmap | null) =>
  (el.src = b ? b.url : svgUrl(key));

/** Device px per art unit, in whole size steps: up, never fewer than shown. */
const stepUp = (v: number) => Math.ceil(v * STEP - 1e-6) / STEP;
/**
 * The device px per art unit a thumbnail shown at `shownPpu` is drawn at:
 * OVERSAMPLE times its shown size in whole size steps, rounded down, so at
 * most 1.5× what it shows; never fewer than it shows, never past MAX_SIDE.
 * Rounded up, a bitmap came out anywhere from 1.5× to about 1.8× its shown
 * size (a step is 53 px of bitmap). Roster → Skins at 844 × 390, once the
 * fighter's page beside a wider stage made its cards smaller (21 Dec 2026),
 * drew 265 px bitmaps for 164 px at 2× (1.62×) and 371 for 245 at 3×
 * (1.51×), and on CI's GPU they showed softer than their SVGs (0.969 and
 * 0.972 of their sharpness); at 1.46× and 1.36× before, they had passed.
 */
export function bakePpu(shownPpu: number, side: number): number {
  const own = stepUp(shownPpu);
  const over = Math.floor(shownPpu * OVERSAMPLE * STEP + 1e-6) / STEP;
  const most = Math.floor((MAX_SIDE / side) * STEP) / STEP;
  return Math.max(own, Math.min(over, most));
}

/** Runs after layout, before the frame is painted. */
function sized(entries: ResizeObserverEntry[]) {
  for (const e of entries) {
    const el = e.target;
    const key = el.getAttribute("data-thumb"),
      slot = el.getAttribute("data-thumb-slot");
    if (
      !(el instanceof HTMLImageElement) ||
      !el.isConnected ||
      !key ||
      !slot ||
      !sources.has(key)
    ) {
      observer!.unobserve(el);
      continue;
    }
    const box = e.contentBoxSize?.[0];
    const w = box ? box.inlineSize : e.contentRect.width,
      h = box ? box.blockSize : e.contentRect.height;
    if (!w || !h) continue;
    const [, , fw, fh] = FRAME;
    // CSS px per art unit: the frame contained in the box.
    const scale = Math.min(w / fw, h / fh);
    const own: Need = { ppu: stepUp(scale * devicePixelRatio) };
    const side = Math.max(fw, fh);
    const shown = shownBitmap(el, key);
    if (own.ppu * side > MAX_SIDE) {
      if (shown !== null) showBitmap(el, key, null);
      continue;
    }
    const need: Need = {
      ppu: Math.max(
        slotNeeds.get(slot)?.ppu ?? 0,
        bakePpu(scale * devicePixelRatio, side),
      ),
    };
    slotNeeds.set(slot, need);
    if (shown && covers(shown, own)) continue;
    const bitmap = bitmapFor(key, need);
    if (bitmap) showBitmap(el, key, bitmap);
    else {
      // A bitmap too small (or dropped) gives way to the SVG meanwhile.
      if (shown !== null) showBitmap(el, key, null);
      paint(key, need);
    }
  }
}

const wanted = new Map<string, Need>();
let painting = false;
function paint(key: string, need: Need) {
  const queued = wanted.get(key);
  if (failed.has(bitmapId(key, need)) || (queued && covers(queued, need)))
    return;
  wanted.set(key, need);
  if (!painting) void paintAll();
}
async function paintAll() {
  painting = true;
  try {
    // Let the screen that asked finish arriving first.
    await new Promise((r) => setTimeout(r, 500));
    while (wanted.size) {
      const [key, need] = wanted.entries().next().value!;
      wanted.delete(key);
      if (bitmapFor(key, need)) continue;
      // Nothing shows it any more (another screen, another fighter).
      if (!document.querySelector(`[data-thumb="${key}"]`)) continue;
      try {
        keep(await rasterize(key, need));
        show(key);
      } catch {
        failed.add(bitmapId(key, need));
      }
    }
  } finally {
    painting = false;
  }
}

async function rasterize(key: string, need: Need): Promise<Bitmap> {
  const width = Math.round(FRAME[2] * need.ppu),
    height = Math.round(FRAME[3] * need.ppu);
  await idle(1000);
  const svg = URL.createObjectURL(
    new Blob([sizedSvg(sources.get(key)!(), width, height, THUMB_FRAME)], {
      type: "image/svg+xml;charset=utf-8",
    }),
  );
  let blob: Blob | null;
  try {
    const art = new Image();
    art.src = svg;
    await pictureReady(art);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    // Read back at once (canvasPng): drawn on the CPU, not the GPU.
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw Error("no 2d context");
    ctx.drawImage(art, 0, 0);
    blob = await canvasPng(canvas, ctx);
  } finally {
    URL.revokeObjectURL(svg);
  }
  if (!blob) throw Error("no bitmap");
  const url = URL.createObjectURL(blob);
  const image = new Image();
  image.src = url;
  try {
    await pictureReady(image);
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
  return { key, url, image, ...need };
}

function keep(bitmap: Bitmap) {
  bitmaps.set(bitmapId(bitmap.key, bitmap), bitmap);
  byUrl.set(bitmap.url, bitmap);
  while (bitmaps.size > MAX_BITMAPS) {
    const [oldId, old] = bitmaps.entries().next().value!;
    bitmaps.delete(oldId);
    byUrl.delete(old.url);
    URL.revokeObjectURL(old.url);
  }
}

/** Pictures of `key` on screen take its bitmap where it covers their slot. */
function show(key: string) {
  for (const el of Array.from(
    document.querySelectorAll<HTMLImageElement>(`img[data-thumb="${key}"]`),
  )) {
    const need = slotNeeds.get(el.getAttribute("data-thumb-slot") ?? "");
    const shown = shownBitmap(el, key);
    if (!need || (shown && covers(shown, need))) continue;
    const bitmap = bitmapFor(key, need);
    if (bitmap) showBitmap(el, key, bitmap);
  }
}
