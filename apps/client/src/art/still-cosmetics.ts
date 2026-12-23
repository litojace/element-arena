import {
  STILL_BOX,
  hasStillCosmetics,
  paintStillCosmetics,
  type StillWearer,
} from "./still-cosmetics-paint";
import { canvasPng } from "./canvas-png";
import { decodedPicture } from "./decoded-picture";
import { createQuietQueue } from "./quiet-queue";

/**
 * Low's stages (the Lobby and its seats, the roster, the Wardrobe, the pick
 * room) show a still fighter without the live rig, which draws the Aura and
 * the skin's effects everywhere else. What a player owns never disappears
 * (owner, 22 Dec 2026; docs/network-performance.md, "What each graphics
 * level keeps"), so the still wears them too: painted ONCE per look into
 * two small pictures, one behind the fighter and one in front, in the
 * fighter's own `<svg>` box. No Phaser, no canvas on the page, nothing per
 * frame.
 *
 * What the first screen shows is painted behind the loading curtain
 * (`stillCosmeticsReady`, startup-curtain.ts). Any other look is painted
 * once the player has settled on it, never during a swipe through the
 * fighters (quiet-queue.ts), and fades in (style.css `.still-fx`).
 */

/** Picture pixels per art unit: the live rig's own canvas (480 for 240). */
const DENSITY = 2;

type Side = "behind" | "front";
interface Pictures {
  /** Marks the images waiting for these pictures. */
  tag: string;
  /** Unset until painted; null when that side has nothing on it. */
  url: Partial<Record<Side, string | null>>;
}
/** How often a look is painted before the browser is taken at its word that
 *  it can't show it; the next stage to draw that look starts over. */
const TRIES = 3;
const painted = new Map<string, Pictures>();
let tags = 0;
const queue = createQuietQueue();

const canPaint = () =>
  typeof document !== "undefined" &&
  typeof document.createElement === "function" &&
  typeof URL.createObjectURL === "function";

/**
 * `svg` (a stage's still fighter, its root an `<svg>` in art units) with its
 * wearer's cosmetics behind and in front of it; as it is when they wear none.
 */
export function withStillCosmetics(svg: string, wearer: StillWearer): string {
  if (!hasStillCosmetics(wearer) || !canPaint()) return svg;
  const open = svg.match(/^<svg\b[^>]*>/)?.[0];
  const end = svg.lastIndexOf("</svg>");
  if (!open || end < 0) return svg;
  const pictures = picturesOf(wearer);
  return (
    open +
    imageMarkup(pictures, "behind") +
    svg.slice(open.length, end) +
    imageMarkup(pictures, "front") +
    svg.slice(end)
  );
}

/** Every still on the page wears its pictures: painted now, whatever the
 *  player is doing. For a moment when nothing can be seen to stop. */
export const stillCosmeticsReady = () => queue.finish();

function picturesOf(wearer: StillWearer): Pictures {
  const { champion, skin, aura } = wearer;
  const key = JSON.stringify([
    champion,
    skin?.skin ?? null,
    skin?.stage ?? 1,
    aura ?? null,
  ]);
  const kept = painted.get(key);
  if (kept) return kept;
  const pictures: Pictures = { tag: `s${++tags}`, url: {} };
  painted.set(key, pictures);
  queuePainting(key, pictures, wearer, TRIES);
  return pictures;
}

function queuePainting(
  key: string,
  pictures: Pictures,
  wearer: StillWearer,
  tries: number,
) {
  const again = () =>
    tries > 1
      ? queuePainting(key, pictures, wearer, tries - 1)
      : void painted.delete(key);
  queue.add({
    name: `still cosmetics ${key}`,
    // Swiped past before it was painted: made if it is shown again.
    wanted: () =>
      !!document.querySelector(`image[data-still-fx^="${pictures.tag}-"]`) ||
      (painted.delete(key), false),
    steps: paint(pictures, wearer, again),
  });
}

function imageMarkup({ tag, url }: Pictures, side: Side) {
  const href = url[side];
  if (href === null) return "";
  const { x, y, w, h } = STILL_BOX;
  return `<image class="still-fx" data-still-fx="${tag}-${side}"${href ? ` href="${href}"` : ""} x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
}

/** A canvas over STILL_BOX, in art units. */
function artCanvas() {
  const { x, y, w, h } = STILL_BOX;
  const canvas = document.createElement("canvas");
  canvas.width = w * DENSITY;
  canvas.height = h * DENSITY;
  // Read back once to be encoded: kept in memory, not on the GPU.
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("still cosmetics: this browser gave no canvas");
  ctx.setTransform(DENSITY, 0, 0, DENSITY, -x * DENSITY, -y * DENSITY);
  return ctx;
}

/** Paints and shows one look, a short step at a time. What a player owns
 *  never disappears: a side that could not be made is painted `again`. */
function* paint(
  pictures: Pictures,
  wearer: StillWearer,
  again: () => void,
): Generator<Promise<void> | void, void> {
  const missing = (side: Side) => pictures.url[side] === undefined;
  try {
    const behind = artCanvas(),
      front = artCanvas();
    yield* paintStillCosmetics(behind, front, wearer);
    yield;
    // The browser decodes both at the same time: one after the other, each
    // held the loading curtain a quarter of a second on a slow phone.
    const first = missing("behind") && make(pictures, "behind", behind);
    yield;
    const second = missing("front") && make(pictures, "front", front);
    yield Promise.all([first, second]).then(() => {});
  } finally {
    if (missing("behind") || missing("front")) again();
  }
}

/** Shows what `ctx` holds as that side's picture; the side stays unset when
 *  the browser fails to make or decode it. */
async function make(
  pictures: Pictures,
  side: Side,
  ctx: CanvasRenderingContext2D,
) {
  const what = `still cosmetics (${side})`;
  try {
    if (isEmpty(ctx)) return show(pictures, side, null);
    const png = await canvasPng(ctx.canvas, queue.onHurry);
    if (!png) throw new Error(`${what}: this browser made no picture`);
    show(pictures, side, await decodedPicture(png, what));
  } catch (error) {
    console.warn(error);
  }
}

/** Nothing on it (a trail that shows only walking): no picture is kept. */
function isEmpty(ctx: CanvasRenderingContext2D) {
  const { width, height } = ctx.canvas;
  const { data } = ctx.getImageData(0, 0, width, height);
  return new Uint32Array(data.buffer).every((pixel) => pixel === 0);
}

/** A side is ready: every stage waiting for it shows it. */
function show(pictures: Pictures, side: Side, url: string | null) {
  pictures.url[side] = url;
  for (const image of Array.from(
    document.querySelectorAll(`image[data-still-fx="${pictures.tag}-${side}"]`),
  ))
    if (url) image.setAttribute("href", url);
    else image.remove();
}
