/**
 * Fighters in the Plaza, painted once into a small bitmap instead of handing
 * the canvas the whole SVG every frame.
 *
 * Why: a fighter's SVG lays its skin's pattern as canvas-sized wallpapers,
 * each masked to one part's shape. Desktop Safari
 * drawing those SVGs into the Plaza's canvas got the masks wrong and painted
 * the wallpapers as dark rectangles over every part (head, body, arms…).
 * Chromium and WebKitGTK draw the same SVGs correctly, so the art is valid;
 * the renderer is not, and it cannot be tested here. So the Plaza checks for
 * itself: it paints the full drawing and the flat one (no masked overlays)
 * and compares them. The overlays only ever add marks inside the shape the
 * flat drawing already covers; paint outside it means the masks failed, and
 * that fighter (and every later one: it is the renderer) uses the flat art.
 *
 * Painting once is also cheaper: dozens of masks per fighter were redrawn
 * for every person on screen, sixty times a second.
 */

import type { Facing } from "../animation/controller";
import { CREATURE_VIEWBOX, type Flat } from "../creature-design";
import { fighterFrame, frameViewBox } from "../animation/fighter-frame";
import { PLAZA_SPRITE_TOP } from "./plaza-cosmetics";
import { keepOutline, outlineOf, type Outline } from "./plaza-outline";

/** The frame the art's pictures are drawn in (cards and the feed show it). */
const CARD = CREATURE_VIEWBOX.split(" ").map(Number);
/**
 * The frame a sprite is painted in: every look's measured reach in every
 * view (animation/fighter-frame.ts), so no crest or crown is cut (owner,
 * 15 Dec: no frame limits), one pixel per unit. The card frame (CARD) lies
 * inside it; the sprite is drawn so the art keeps its scale and its feet.
 */
const FRAME = fighterFrame(["down", "left", "right", "up"]);
export const SPRITE_W = FRAME[2];
export const SPRITE_H = FRAME[3];
/** The shadow a fighter's picture carries (creature-design.ts). */
const ART_SHADOW = /<ellipse class="fighter-shadow"[^>]*\/>/;
/** An art picture's SVG, out of its URL, and back. */
function svgOf(url: string) {
  const comma = url.indexOf(","),
    body = url.slice(comma + 1);
  return url.slice(0, comma).includes(";base64")
    ? atob(body)
    : decodeURIComponent(body);
}
const urlOf = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
/** A drawing (an SVG in art units) turned round about the art's middle. */
export const mirroredSvg = (svg: string) =>
  svg.replace(
    /^(<svg\b[^>]*>)([\s\S]*)(<\/svg>\s*)$/,
    '$1<g transform="translate(200 0) scale(-1 1)">$2</g>$3',
  );
/** A side's art picture (its URL) facing left, as every sprite is painted: the
 *  Plaza turns it as it draws. */
export const facingLeft = (url: string, side: Facing) =>
  side === "right" ? urlOf(mirroredSvg(svgOf(url))) : url;
/** An art picture's URL (its SVG in CARD) redrawn in the sprite's FRAME,
 *  without the shadow: the Plaza casts it (plaza-ground-marks.ts), and a
 *  second one rose with each jump and left its spot in a pair emote. */
export function inSpriteFrame(url: string) {
  const svg = svgOf(url).replace(ART_SHADOW, "");
  const card = `viewBox="${CREATURE_VIEWBOX}"`;
  const framed = svg.includes(card)
    ? svg.replace(card, `viewBox="${frameViewBox(FRAME)}"`)
    : cardInFrame(url, svg);
  return urlOf(framed);
}
let warnedFrame = false;
/**
 * A picture not drawn in the card frame (no art does today) keeps its own
 * frame, placed where the card sits in the sprite: never stretched.
 */
function cardInFrame(url: string, svg: string) {
  if (!warnedFrame) {
    warnedFrame = true;
    const tag = svg.slice(0, svg.indexOf(">") + 1).slice(0, 160);
    console.warn(
      `plaza-sprite: a fighter picture isn't in the card frame (${CREATURE_VIEWBOX}), so its reach past the card stays cut: ${tag}`,
    );
  }
  const [x, y, w, h] = CARD;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frameViewBox(FRAME)}"><image href="${url.replace(/"/g, "&quot;")}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/></svg>`;
}
/**
 * Where a sprite `s` px wide (the art's usual width) is drawn from the feet:
 * the card frame's place as before (its top PLAZA_SPRITE_TOP·s above
 * them), grown to the sprite's frame round it.
 */
export function spriteRect(s: number) {
  const k = s / CARD[2];
  return {
    x: -s / 2 + (FRAME[0] - CARD[0]) * k,
    y: -s * PLAZA_SPRITE_TOP + (FRAME[1] - CARD[1]) * k,
    w: FRAME[2] * k,
    h: FRAME[3] * k,
  };
}
/** Draw a sprite `s` px wide with its feet at the origin (spriteRect). */
export function placeSprite(
  g: CanvasRenderingContext2D,
  sprite: CanvasImageSource,
  s: number,
) {
  const r = spriteRect(s);
  g.drawImage(sprite, r.x, r.y, r.w, r.h);
}
/** Draw only a sprite's card frame into a box (the leaderboard's picture). */
export function cardSprite(
  g: CanvasRenderingContext2D,
  sprite: CanvasImageSource & { width: number },
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const k = sprite.width / FRAME[2];
  g.drawImage(
    sprite,
    (CARD[0] - FRAME[0]) * k,
    (CARD[1] - FRAME[1]) * k,
    CARD[2] * k,
    CARD[3] * k,
    x,
    y,
    w,
    h,
  );
}
/**
 * Pixels per viewBox unit the sprite is painted at. The Plaza shows a
 * fighter 84 units tall, times its zoom and the screen's pixel ratio: on a
 * phone (ratio 3) that is 230-500 pixels, so one pixel per unit was blown
 * up and soft (owner, 22 Nov). Dense screens paint at twice that; a
 * one-ratio screen never shows it bigger than 200 pixels.
 */
export function spriteScale(ratio: number) {
  return ratio > 1.25 ? 2 : 1;
}

/** Alpha above this counts as painted, at or below FLAT_CLEAR as empty. */
const PAINTED = 40;
const FLAT_CLEAR = 4;

/**
 * Pixels the full drawing paints where the flat drawing is clear (RGBA
 * buffers of the same size). A correct renderer leaves only stray
 * anti-aliasing here; failed masks leave whole rectangles.
 */
export function spilledPixels(
  full: ArrayLike<number>,
  flat: ArrayLike<number>,
): number {
  let spilled = 0;
  for (let i = 3; i < full.length; i += 4)
    if (full[i] > PAINTED && flat[i] <= FLAT_CLEAR) spilled++;
  return spilled;
}
/** Whether the spill is more than anti-aliasing: over 2% of the flat
 * drawing's own painted area (and over a few dozen pixels). */
export function masksFailed(
  full: ArrayLike<number>,
  flat: ArrayLike<number>,
): boolean {
  let covered = 0;
  for (let i = 3; i < flat.length; i += 4) if (flat[i] > FLAT_CLEAR) covered++;
  return spilledPixels(full, flat) > Math.max(40, covered * 0.02);
}

/** Set once a fighter showed this browser can't draw the masks. */
let flatOnly = false;
/** Whether this browser draws fighters flat (see above): the emote rig's
 *  parts (plaza-rig.ts) follow the same choice. */
export const spritesFlatOnly = () => flatOnly;

export function load(url: string): Promise<HTMLImageElement> {
  const im = new Image();
  im.decoding = "async";
  return new Promise((resolve, reject) => {
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error("fighter art failed to load"));
    im.src = url;
  });
}
/** How many bands a sprite is painted in, and how long one task may go on
 *  painting them (ms). */
const BANDS = 12;
const TASK_MS = 8;
/** Let the page draw and answer before going on. */
const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve));
/**
 * willReadFrequently keeps these small canvases in CPU memory: the check
 * reads their pixels back, and reading a GPU canvas stalls the frame (it
 * cost the Plaza seconds of frames while the townsfolk's sprites baked).
 * Drawing them into the Plaza's canvas is a single upload each.
 *
 * Painted a band at a time, each in a task of its own: a patterned skin's
 * dozens of masks each fill the whole picture, 47–84 ms of the page's
 * thread in one task (four times that on a slow phone), a frame lost each
 * time you met somebody new. Whole on return, so nothing shows half made.
 */
async function paint(im: CanvasImageSource): Promise<HTMLCanvasElement> {
  const k = spriteScale(
      typeof devicePixelRatio === "number" ? devicePixelRatio : 1,
    ),
    c = document.createElement("canvas");
  c.width = SPRITE_W * k;
  c.height = SPRITE_H * k;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  let started = performance.now();
  for (let i = 0; i < BANDS; i++) {
    if (performance.now() - started > TASK_MS) {
      await nextTask();
      started = performance.now();
    }
    const top = Math.round((c.height * i) / BANDS),
      bottom = Math.round((c.height * (i + 1)) / BANDS);
    g.save();
    g.beginPath();
    g.rect(0, top, c.width, bottom - top);
    g.clip();
    g.drawImage(im, 0, 0, c.width, c.height);
    g.restore();
    // A canvas paints what it was asked for only when it is read: read a
    // pixel, so this band is painted in this task.
    g.getImageData(0, top, 1, 1);
  }
  return c;
}
const pixels = (c: HTMLCanvasElement) =>
  c
    .getContext("2d", { willReadFrequently: true })!
    .getImageData(0, 0, c.width, c.height);
/** A sprite once painted: the canvas, or the bitmap it was handed to. */
export type BakedSprite = HTMLCanvasElement | ImageBitmap;

/**
 * The checked sprite as an ImageBitmap where the browser has them: ready
 * for the GPU, so the bigger sprite costs no more a frame, and the CPU
 * canvas the check needed is let go.
 */
export async function handOver(c: HTMLCanvasElement): Promise<BakedSprite> {
  if (typeof createImageBitmap !== "function") return c;
  try {
    const bitmap = await createImageBitmap(c);
    c.width = c.height = 0;
    return bitmap;
  } catch {
    return c;
  }
}

/** A painted sprite, handed over; its outline is kept with it. */
async function finished(c: HTMLCanvasElement): Promise<BakedSprite> {
  let outline: Outline | null = null;
  try {
    outline = outlineOf(pixels(c), c.width / SPRITE_W);
  } catch {
    // An unreadable (tainted) canvas has none: it hides no bulb.
  }
  const sprite = await handOver(c);
  if (outline) keepOutline(sprite, outline);
  return sprite;
}

/**
 * A fighter's sprite for the canvas: the full drawing when this browser
 * paints it correctly, the flat one when it doesn't. `full` is the image
 * the Plaza already loads (its URL also shows in cards and the feed).
 */
export async function bakeSprite(
  full: HTMLImageElement,
  flatUrl: string,
): Promise<BakedSprite> {
  if (!full.complete || !full.naturalWidth)
    await new Promise((resolve, reject) => {
      full.addEventListener("load", resolve, { once: true });
      full.addEventListener("error", reject, { once: true });
    });
  if (flatOnly)
    return finished(await paint(await load(inSpriteFrame(flatUrl))));
  // Painted in the sprite's frame, wider than the card's `full` shows.
  const framed = await load(inSpriteFrame(full.src));
  // No masks left to fail (a fighter with no skin pattern): one paint,
  // nothing to compare.
  if (full.getAttribute("src") === flatUrl)
    return finished(await paint(framed));
  const fullSprite = await paint(framed);
  let flat: HTMLImageElement;
  try {
    flat = await load(inSpriteFrame(flatUrl));
  } catch {
    return finished(fullSprite);
  }
  const flatSprite = await paint(flat);
  let failed = false;
  try {
    failed = masksFailed(pixels(fullSprite).data, pixels(flatSprite).data);
  } catch {
    // An unreadable (tainted) canvas: keep the full drawing, as before.
  }
  if (failed) flatOnly = true;
  const [keep, drop] = failed
    ? [flatSprite, fullSprite]
    : [fullSprite, flatSprite];
  drop.width = drop.height = 0;
  return finished(keep);
}

/**
 * A back or side view (plaza-view.ts), painted once, with a skin's pattern
 * like the front. A browser that draws masks wrong (flatOnly, above) gets
 * the flat drawing, as for the front.
 */
export async function bakeView(
  /** The view's image URL, at a level of Flat. */
  art: (flat: Flat) => string,
): Promise<BakedSprite> {
  return finished(await paint(await load(inSpriteFrame(art(flatOnly)))));
}
