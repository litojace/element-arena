import { STAGE_PICTURE_ROOM } from "./stage-picture";
import {
  hasStillCosmetics,
  paintStillCosmetics,
  type StillWearer,
} from "./still-cosmetics-paint";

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
 * They are painted after the tap that asked for them, and fade in when
 * ready (style.css `.still-fx`).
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
const painted = new Map<string, Pictures>();
let tags = 0;

const canPaint = () =>
  typeof document !== "undefined" &&
  typeof document.createElement === "function" &&
  typeof URL.createObjectURL === "function";

/**
 * `svg` (a stage's still fighter, its root an `<svg>` with a viewBox) with
 * its wearer's cosmetics behind and in front of it; as it is when they wear
 * none.
 */
export function withStillCosmetics(svg: string, wearer: StillWearer): string {
  if (!hasStillCosmetics(wearer) || !canPaint()) return svg;
  const open = svg.match(/^<svg\b[^>]*>/)?.[0];
  const frame = open?.match(/\sviewBox="([^"]+)"/)?.[1].split(/[\s,]+/);
  const end = svg.lastIndexOf("</svg>");
  if (!open || frame?.length !== 4 || end < 0) return svg;
  const box = pictureBox(frame.map(Number));
  if (box.some((n) => !Number.isFinite(n))) return svg;
  const pictures = picturesOf(wearer, box);
  return (
    open +
    imageMarkup(pictures, "behind", box) +
    svg.slice(open.length, end) +
    imageMarkup(pictures, "front", box) +
    svg.slice(end)
  );
}

/** The frame grown by the stage picture's room, so nothing is cut. */
function pictureBox([x, y, w, h]: number[]) {
  const r = STAGE_PICTURE_ROOM;
  return [x - r, y - r, w + 2 * r, h + 2 * r];
}

function picturesOf(wearer: StillWearer, box: number[]): Pictures {
  const { champion, skin, aura } = wearer;
  const key = JSON.stringify([
    champion,
    skin?.skin ?? null,
    skin?.stage ?? 1,
    aura ?? null,
    box,
  ]);
  let pictures = painted.get(key);
  if (!pictures) {
    pictures = { tag: `s${++tags}`, url: {} };
    painted.set(key, pictures);
    const made = pictures;
    // After the tap that opened the stage has been answered.
    setTimeout(() => paint(made, wearer, box), 0);
  }
  return pictures;
}

function imageMarkup({ tag, url }: Pictures, side: Side, box: number[]) {
  const href = url[side];
  if (href === null) return "";
  const [x, y, w, h] = box;
  return `<image class="still-fx" data-still-fx="${tag}-${side}"${href ? ` href="${href}"` : ""} x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
}

function paint(pictures: Pictures, wearer: StillWearer, box: number[]) {
  const [x, y, w, h] = box;
  const side = () => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(w * DENSITY);
    canvas.height = Math.ceil(h * DENSITY);
    // Read back once to be encoded: kept in memory, not on the GPU.
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx?.setTransform(DENSITY, 0, 0, DENSITY, -x * DENSITY, -y * DENSITY);
    return ctx;
  };
  const behind = side(),
    front = side();
  if (!behind || !front) return;
  try {
    paintStillCosmetics(behind, front, wearer);
  } catch (error) {
    // The fighter still shows, without them; never a stage that won't open.
    console.error(
      `Still cosmetics not painted (${wearer.champion}, skin ${wearer.skin?.skin ?? "none"}, aura ${wearer.aura ?? "none"})`,
      error,
    );
    return;
  }
  // Each in a task of its own, so a slow phone answers taps in between.
  setTimeout(() => encode(pictures, "behind", behind), 0);
  setTimeout(() => encode(pictures, "front", front), 0);
}

/** One side as a picture; a side with nothing on it makes none (a trail
 *  that shows only walking), so no empty picture is kept in memory. */
function encode(pictures: Pictures, side: Side, ctx: CanvasRenderingContext2D) {
  const { width, height } = ctx.canvas;
  const { data } = ctx.getImageData(0, 0, width, height);
  if (new Uint32Array(data.buffer).every((pixel) => pixel === 0))
    return show(pictures, side, null);
  ctx.canvas.toBlob((blob) => show(pictures, side, blob));
}

/** A picture is ready: every stage waiting for it shows it. */
function show(pictures: Pictures, side: Side, blob: Blob | null) {
  const url = blob ? URL.createObjectURL(blob) : null;
  pictures.url[side] = url;
  for (const image of Array.from(
    document.querySelectorAll(`image[data-still-fx="${pictures.tag}-${side}"]`),
  ))
    if (url) image.setAttribute("href", url);
    else image.remove();
}
