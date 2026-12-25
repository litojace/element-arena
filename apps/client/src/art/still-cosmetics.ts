import {
  boxOf,
  hasStillCosmetics,
  paintStillCosmetics,
  type StillWearer,
} from "./still-cosmetics-paint";
import { canvasPng } from "./canvas-png";
import { decodedPicture } from "./decoded-picture";
import { paintedPart, type PixelBox } from "./painted-part";
import { createQuiet, createQuietQueue, type QuietQueue } from "./quiet-queue";
import {
  paintStillPiece,
  PIECE_BOX,
  type PlayedPiece,
} from "./still-piece-paint";
import { playedPieces, stillSkinPiece } from "../skins/still-skin-piece";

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
/** A part of the art, in its units. */
type ArtBox = PixelBox;
/** A pair of pictures to make: what is on it, where, and how. */
interface Pair {
  /** Names it for good: the same key, the same pictures. */
  key: string;
  /** The part of the art it is painted on. */
  box: ArtBox;
  draw(
    behind: CanvasRenderingContext2D,
    front: CanvasRenderingContext2D,
  ): Iterable<void>;
}
interface Pictures {
  /** Marks the images waiting for these pictures. */
  tag: string;
  /** Unset until painted; null when that side has nothing on it. */
  made: Partial<Record<Side, Made | null>>;
  /** Settles once both sides are made; never, if they can't be. */
  ready: Promise<void>;
  /** Settles `ready`. */
  done: () => void;
}
/** One picture, and the part of the art it covers. */
interface Made {
  url: string;
  box: ArtBox;
}
/** How often a look is painted before the browser is taken at its word that
 *  it can't show it; the next stage to draw that look starts over. */
const TRIES = 3;
const painted = new Map<string, Pictures>();
let tags = 0;
/** One for both queues: a swipe to the next fighter makes both wait. */
const quiet = createQuiet();
/** What a stage shows now; the loading curtain waits for it. */
const worn = createQuietQueue(quiet);
/** What a stage may play later (stillScene): the curtain doesn't wait, or a
 *  slow phone would load 1 to 1.7 s longer for a tap nobody has made. */
const ahead = createQuietQueue(quiet);

const canPaint = () =>
  typeof document !== "undefined" &&
  typeof document.createElement === "function" &&
  typeof URL.createObjectURL === "function";

/**
 * `svg` (a stage's still fighter, its root an `<svg>` in art units) with its
 * wearer's cosmetics behind and in front of it, and the Entrance or Victory
 * it is playing (`piece`); as it is when there is nothing to show.
 */
export function withStillCosmetics(
  svg: string,
  wearer: StillWearer,
  piece?: PlayedPiece,
): string {
  // Outside in: the piece's scene behind, and its sparks before, all it wears.
  const pairs = [
    ...(piece && bringsAny(piece) ? [piecePair(piece, wearer)] : []),
    ...(hasStillCosmetics(wearer) ? [wornPair(wearer)] : []),
  ];
  if (!pairs.length || !canPaint()) return svg;
  const open = svg.match(/^<svg\b[^>]*>/)?.[0];
  const end = svg.lastIndexOf("</svg>");
  if (!open || end < 0) return svg;
  const side = (at: Side, order: Pair[]) =>
    order.map((p) => imageMarkup(picturesOf(p, worn), p.box, at)).join("");
  return (
    open +
    side("behind", pairs) +
    svg.slice(open.length, end) +
    side("front", [...pairs].reverse()) +
    svg.slice(end)
  );
}

/** An Entrance or Victory alone, as `<svg>` markup, for a stage that shows it
 *  round a fighter drawn some other way. */
export interface StillScene {
  behind: string;
  front: string;
  /** Settles once both pictures are painted. */
  ready: Promise<void>;
}
/**
 * `piece` on `champion`'s ground, in a stage's own `viewBox`. Painted like
 * any look, in a quiet moment once the markup is on the page. Undefined
 * where the page can't paint, or `piece` brings nothing.
 */
export function stillScene(
  piece: PlayedPiece,
  champion: StillWearer["champion"],
  viewBox: string,
): StillScene | undefined {
  if (!canPaint() || !bringsAny(piece)) return undefined;
  const pair = piecePair(piece, { champion });
  const pictures = picturesOf(pair, ahead);
  const side = (at: Side) =>
    `<svg viewBox="${viewBox}" overflow="visible" aria-hidden="true">${imageMarkup(pictures, pair.box, at)}</svg>`;
  return {
    behind: side("behind"),
    front: side("front"),
    ready: pictures.ready,
  };
}

/** What the fighter wears round it. */
const wornPair = (wearer: StillWearer): Pair => ({
  key: JSON.stringify([
    wearer.champion,
    wearer.skin?.skin ?? null,
    wearer.skin?.stage ?? 1,
    wearer.aura ?? null,
    !!wearer.ultimate,
  ]),
  box: boxOf(wearer),
  draw: (behind, front) => paintStillCosmetics(behind, front, wearer),
});
/** Whether there is anything to show. */
export const bringsAny = ({ slot, id, skin }: PlayedPiece) =>
  playedPieces(slot, skin, id).length > 0;
/** The Entrance or Victory it plays, on that champion's ground. */
const piecePair = (piece: PlayedPiece, { champion }: StillWearer): Pair => ({
  key: JSON.stringify([
    champion,
    piece.slot,
    piece.id ?? null,
    stillSkinPiece(piece.slot, piece.skin, piece.id) ? piece.skin : null,
  ]),
  box: PIECE_BOX,
  *draw(behind, front) {
    paintStillPiece(behind, front, piece, champion);
  },
});

/** Every still on the page wears its pictures: painted now, whatever the
 *  player is doing. For a moment when nothing can be seen to stop. */
export const stillCosmeticsReady = () => worn.finish();

function picturesOf(pair: Pair, queue: QuietQueue): Pictures {
  const { key } = pair;
  const kept = painted.get(key);
  if (kept) return kept;
  let done = () => {};
  const ready = new Promise<void>((settle) => (done = settle));
  const pictures: Pictures = { tag: `s${++tags}`, made: {}, ready, done };
  painted.set(key, pictures);
  queuePainting(pictures, pair, queue, TRIES);
  return pictures;
}

function queuePainting(
  pictures: Pictures,
  pair: Pair,
  queue: QuietQueue,
  tries: number,
) {
  const { key } = pair;
  const again = () =>
    tries > 1
      ? queuePainting(pictures, pair, queue, tries - 1)
      : void painted.delete(key);
  queue.add({
    name: `still cosmetics ${key}`,
    // Swiped past before it was painted: made if it is shown again.
    wanted: () =>
      !!document.querySelector(`image[data-still-fx^="${pictures.tag}-"]`) ||
      (painted.delete(key), false),
    steps: paint(pictures, pair, queue, again),
  });
}

function imageMarkup({ tag, made }: Pictures, box: ArtBox, side: Side) {
  const picture = made[side];
  if (picture === null) return "";
  const { x, y, w, h } = picture?.box ?? box;
  return `<image class="still-fx" data-still-fx="${tag}-${side}"${picture ? ` href="${picture.url}"` : ""} x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
}

/** A canvas over `box`, in art units. */
function artCanvas({ x, y, w, h }: ArtBox) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * DENSITY);
  canvas.height = Math.ceil(h * DENSITY);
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
  pair: Pair,
  queue: QuietQueue,
  again: () => void,
): Generator<Promise<void> | void, void> {
  const missing = (side: Side) => pictures.made[side] === undefined;
  try {
    const behind = artCanvas(pair.box),
      front = artCanvas(pair.box);
    yield* pair.draw(behind, front);
    yield;
    // The browser decodes both at the same time: one after the other, each
    // held the loading curtain a quarter of a second on a slow phone.
    const first =
      missing("behind") && make(pictures, "behind", behind, pair, queue);
    yield;
    const second =
      missing("front") && make(pictures, "front", front, pair, queue);
    yield Promise.all([first, second]).then(() => {});
  } finally {
    if (missing("behind") || missing("front")) again();
  }
}

/** Shows what `ctx`, over `box`, holds as that side's picture: only the part
 *  painted, so no empty room is kept in memory. The side stays unset when the
 *  browser fails to make or decode it. */
async function make(
  pictures: Pictures,
  side: Side,
  ctx: CanvasRenderingContext2D,
  { box }: Pair,
  queue: QuietQueue,
) {
  const what = `still cosmetics (${side})`;
  try {
    const { width, height } = ctx.canvas;
    const part = paintedPart(ctx.getImageData(0, 0, width, height).data, width);
    // Nothing on it (a trail that shows only walking): no picture is kept.
    if (!part) return show(pictures, side, null);
    const png = await canvasPng(cutOut(ctx.canvas, part), queue.onHurry);
    if (!png) throw new Error(`${what}: this browser made no picture`);
    show(pictures, side, {
      url: await decodedPicture(png, what),
      box: {
        x: box.x + part.x / DENSITY,
        y: box.y + part.y / DENSITY,
        w: part.w / DENSITY,
        h: part.h / DENSITY,
      },
    });
  } catch (error) {
    console.warn(error);
  }
}

/** `part` of `canvas`, on its own. */
function cutOut(canvas: HTMLCanvasElement, part: PixelBox) {
  const cut = document.createElement("canvas");
  cut.width = part.w;
  cut.height = part.h;
  const ctx = cut.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("still cosmetics: this browser gave no canvas");
  ctx.drawImage(canvas, -part.x, -part.y);
  return cut;
}

/** A side is ready: every stage waiting for it shows it. */
function show(pictures: Pictures, side: Side, made: Made | null) {
  pictures.made[side] = made;
  for (const image of Array.from(
    document.querySelectorAll(`image[data-still-fx="${pictures.tag}-${side}"]`),
  )) {
    if (!made) {
      image.remove();
      continue;
    }
    const { x, y, w, h } = made.box;
    for (const [name, value] of Object.entries({ x, y, width: w, height: h }))
      image.setAttribute(name, String(value));
    image.setAttribute("href", made.url);
  }
  const { behind, front } = pictures.made;
  if (behind !== undefined && front !== undefined) pictures.done();
}
