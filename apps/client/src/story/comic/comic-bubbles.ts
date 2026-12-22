/**
 * Speech bubbles hug their words and point at whoever speaks (owner,
 * 19 Dec: a short line in a bubble the width of the panel left two thirds
 * of it empty; "the tail should point at the one talking, not anywhere").
 *
 * Each bubble is as wide as its words, up to about two thirds of its
 * panel, inside the area its data gives it (`.sc-bubble-slot`,
 * comic-panel.ts), as close to its speaker as that area allows. Its tail
 * leaves the bottom edge at the end nearest the speaker and aims straight
 * at the speaker's head, measured where the reader sees it, stopping a
 * small even gap short of it.
 *
 * Two bubbles in a row by one speaker are one: the first has the name, the
 * last has the tail (the first's fades as the next comes in). Beside each
 * other, their tops are in line and a short link joins them; the later
 * one under the earlier sits right against it, on its bottom edge. So a
 * later one's `top` in the data is only a hint.
 *
 * Measured once the comic is on the page, again when the fonts are in and
 * whenever its size changes (a comic, not a fight: reading layout here is
 * fine). Styles: themes/poster/story.css.
 */

import { fitLettering } from "./comic-lettering";
import { SOLID_ALPHA } from "./figure-box";

/** A bubble never grows past this share of its panel's width. */
export const BUBBLE_MAX_SHARE = 0.68;
/** Nor shrinks its widest allowed line under this, in px. */
const BUBBLE_MAX_FLOOR = 200;
/** Clear px between the panel's top edge and a bubble's name tag. */
const TAG_ROOM = 4;
/** A bubble is at least this much wider than its name tag, each side, px. */
const TAG_SIDE = 18;
/** The bubble's and its tail's ink edge, px (story.css, .sc-bubble). */
export const BUBBLE_INK = 3;
/** How far up into the bubble a tail's paper starts, px (story.css). */
export const TAIL_OVERLAP = 2;
/** Half the widest a tail's root gets, px. */
const TAIL_HALF = 18;
/** The root's middle stays this far from a corner, which so stays whole. */
const TAIL_ROOM = TAIL_HALF + 2 * BUBBLE_INK;
/** The narrowest bubble with room for a tail, px. */
const BUBBLE_MIN = 2 * TAIL_ROOM + 12;
/** The tail's tip stops this far short of its speaker's head, in px. */
export const TAIL_GAP = 8;
/** The tail's height, in px, never shorter than this. */
const TAIL_MIN = 10;
/**
 * Nor longer than this, or than this share of its panel's height where that
 * is more: on a desktop's big panel 72 px stopped halfway to the speaker.
 */
const TAIL_MAX = 72;
const TAIL_MAX_SHARE = 0.2;
export const longestTail = (panelHeight: number) =>
  Math.max(TAIL_MAX, panelHeight * TAIL_MAX_SHARE);
/** The tail never leans further than this from straight down, degrees. */
const MAX_LEAN = 62;
/** Where a figure's head is aimed at: this share down from its top (0:
 * the crown, so the tip stops TAIL_GAP above it). */
export const HEAD_AIM = 0;
/** An upside-down figure's cheek: how far down it, how far to the side. */
const OVER_CHEEK = { down: 0.6, side: 0.38 };

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/** A row is the figure's when this share of its width is solid (a
 * sparkle beside the head is a few pixels across; an ear's top is not). */
const SOLID_ROW = 0.04;

const solidTops = new WeakMap<HTMLCanvasElement, number>();

/**
 * How far down its canvas a painted figure's head starts, as a share of
 * its height: the first row with a real run of solid pixels. A pose's
 * cut-out keeps sparkles and soft pixels above the head (Wombolder's
 * started about 30 px above it). Read once per canvas.
 */
export function solidTop(canvas: HTMLCanvasElement): number {
  const known = solidTops.get(canvas);
  if (known !== undefined) return known;
  let share = 0;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (g && canvas.width && canvas.height) {
    const { data, width, height } = g.getImageData(
      0,
      0,
      canvas.width,
      canvas.height,
    );
    const enough = Math.max(3, width * SOLID_ROW);
    for (let y = 0; y < height; y++) {
      let solid = 0;
      for (let x = 0; x < width; x++)
        if (data[(y * width + x) * 4 + 3] >= SOLID_ALPHA) solid++;
      if (solid >= enough) {
        share = y / height;
        break;
      }
    }
  }
  solidTops.set(canvas, share);
  return share;
}

/** A box in the panel's own pixels (its padding box). */
export type Box = { left: number; top: number; width: number; height: number };

/** A camera's shot, as a panel's style holds it (percent, percent, times). */
export type Shot = { x: number; y: number; zoom: number };

/**
 * Where a point of the picture (px from the panel's top left, before the
 * camera) shows on a panel of `width` by `height` px at `shot`: the camera
 * zooms about the panel's middle, then slides (story.css, .sc-shot).
 */
export const throughCamera = (
  point: { x: number; y: number },
  { width, height }: { width: number; height: number },
  shot: Shot,
) => ({
  x: width / 2 + (point.x - width / 2) * shot.zoom + (shot.x / 100) * width,
  y: height / 2 + (point.y - height / 2) * shot.zoom + (shot.y / 100) * height,
});

/** Where the panel's camera comes to rest. */
function restingShot(panel: HTMLElement): Shot {
  const read = (name: string, or: number) => {
    const value = Number.parseFloat(panel.style.getPropertyValue(name));
    return Number.isFinite(value) ? value : or;
  };
  return {
    x: read("--cam-x1", 0),
    y: read("--cam-y1", 0),
    zoom: read("--cam-z1", 1),
  };
}

/**
 * A figure's middle and top in the panel's pixels once its motion is over,
 * before the camera. (Its left edge is its middle: story.css slides it back
 * by half.) One in a scenery layer has slid along with it, by its depth.
 */
function restingSpot(figure: HTMLElement, panel: HTMLElement, shot: Shot) {
  let left = 0,
    top = 0;
  for (
    let node: HTMLElement | null = figure;
    node && node !== panel;
    node = node.offsetParent as HTMLElement | null
  ) {
    left += node.offsetLeft;
    top += node.offsetTop;
    const depth = node.style.getPropertyValue("--depth");
    if (depth) left += (shot.x / 100) * node.offsetWidth * (Number(depth) - 1);
    // A scene laid across the middle is slid back by half (story-scenery.css).
    if (node.classList.contains("is-centre")) left -= node.offsetWidth / 2;
  }
  return { left, top };
}

/**
 * Where a bubble's speaker's head is, in the panel's pixels: the top of its
 * figure once the camera has come to rest (where the reader's eye does,
 * whatever moment this is measured at; upside down, the cheek on the
 * bubble's side), or the data's x at the panel's middle when the speaker
 * isn't in the panel.
 */
function headOf(
  bubble: HTMLElement,
  panel: HTMLElement,
): { x: number; y: number } {
  const speaker = bubble.dataset.actor;
  const figure = speaker
    ? panel.querySelector<HTMLElement>(`.sc-actor[data-actor="${speaker}"]`)
    : null;
  const size = { width: panel.clientWidth, height: panel.clientHeight };
  if (figure?.offsetWidth && figure.offsetHeight) {
    const shot = restingShot(panel);
    const { offsetWidth: wide, offsetHeight: tall } = figure;
    const { left: x, top: y } = restingSpot(figure, panel, shot);
    if (figure.dataset.over !== undefined) {
      const middle = throughCamera({ x, y }, size, shot).x;
      const slot = bubble.parentElement!;
      const aside = slot.offsetLeft + slot.offsetWidth / 2 < middle ? -1 : 1;
      return throughCamera(
        {
          x: x + aside * wide * OVER_CHEEK.side,
          y: y + tall * OVER_CHEEK.down,
        },
        size,
        shot,
      );
    }
    const top = figure instanceof HTMLCanvasElement ? solidTop(figure) : 0;
    return throughCamera({ x, y: y + tall * (top + HEAD_AIM) }, size, shot);
  }
  return {
    x: (Number(bubble.dataset.to) / 100) * size.width,
    y: size.height / 2,
  };
}

/** A length the browser worked out, to its fraction of a pixel. */
const exactPx = (e: HTMLElement, name: "top" | "height" | "marginTop") =>
  parseFloat(getComputedStyle(e)[name]) || 0;

/**
 * A bubble's box in its panel's pixels, without its pop-in's scale. Its top
 * and height are exact: `offsetTop` and `offsetHeight` round each to a whole
 * pixel, and three roundings opened a gap between two joined bubbles.
 */
function boxOf(bubble: HTMLElement): Box {
  const slot = bubble.parentElement!;
  return {
    left: slot.offsetLeft + bubble.offsetLeft,
    top: exactPx(slot, "top") + exactPx(bubble, "marginTop"),
    width: bubble.offsetWidth,
    height: exactPx(bubble, "height"),
  };
}

/**
 * Where a bubble ends below, to the fraction of a pixel: `boxOf` rounds its
 * slot, its margin and its height each to a whole one, and three roundings
 * together part a joined bubble from the one it follows by over a pixel.
 */
function exactBottom(bubble: HTMLElement) {
  const px = (value: string) => parseFloat(value) || 0;
  return (
    px(getComputedStyle(bubble.parentElement!).top) +
    px(bubble.style.marginTop) +
    px(getComputedStyle(bubble).height)
  );
}

/** The bubble another follows on from (one speaker, two in a row). */
const bubbleBefore = (bubble: HTMLElement, panel: HTMLElement) =>
  bubble.classList.contains("is-follow")
    ? panel.querySelector<HTMLElement>(
        `.sc-bubble[data-index="${Number(bubble.dataset.index) - 1}"]`,
      )
    : null;

/** Clear px between a bubble's name tag and an earlier bubble above it. */
const UNDER_GAP = 4;

/**
 * Moves a bubble down, name tag and all, clear of the ones already said:
 * who speaks again after an answer covers nobody's words, its own first
 * ones neither. It goes no lower than leaves its tail room over the head
 * at `headY`. Right over its speaker's next words, a bubble gives up its
 * tail to them, as one that is followed at once does (story.css).
 */
function clearEarlier(bubble: HTMLElement, panel: HTMLElement, headY: number) {
  const box = boxOf(bubble);
  const tagTop = bubble.querySelector<HTMLElement>(".sc-who")?.offsetTop ?? 0;
  const index = Number(bubble.dataset.index);
  let down = 0;
  for (const other of Array.from(
    panel.querySelectorAll<HTMLElement>(".sc-bubble"),
  )) {
    if (Number(other.dataset.index) >= index) continue;
    const said = boxOf(other);
    const above = isStacked(said, box) && said.top <= box.top;
    if (
      other.dataset.who === bubble.dataset.who &&
      !other.classList.contains("is-followed")
    ) {
      other.classList.toggle("is-resumed", above);
      other.style.setProperty(
        "--next-at",
        bubble.style.getPropertyValue("--at"),
      );
    }
    // One that covers nothing stays where its data puts it, however close.
    const covers = said.top + said.height - (box.top + tagTop);
    if (above && covers > 0) down = Math.max(down, covers + UNDER_GAP);
  }
  down = Math.min(down, headY - TAIL_GAP - TAIL_MIN - (box.top + box.height));
  if (down > 0) {
    const margin = Number.parseFloat(bubble.style.marginTop || "0") + down;
    bubble.style.marginTop = `${margin}px`;
  }
}

/** Whether two boxes are one over the other, not side by side. */
export const isStacked = (a: Box, b: Box) =>
  a.left < b.left + b.width && b.left < a.left + a.width;

/**
 * Fit one bubble to its words, near its speaker, its tail at them. One
 * that follows on is fitted after the one before it (the page's order).
 */
export function fitBubble(bubble: HTMLElement) {
  const slot = bubble.parentElement;
  const panel = bubble.closest<HTMLElement>(".sc-panel");
  if (!slot || !panel) return;
  const panelWidth = panel.clientWidth;
  const slotWidth = slot.clientWidth;
  if (!panelWidth || !slotWidth) return;
  const tag = bubble.querySelector<HTMLElement>(".sc-who");
  bubble.style.left = "0px";
  bubble.style.maxWidth = `${Math.min(slotWidth, Math.max(panelWidth * BUBBLE_MAX_SHARE, BUBBLE_MAX_FLOOR))}px`;
  bubble.style.minWidth = `${Math.min(slotWidth, Math.max(BUBBLE_MIN, (tag?.offsetWidth ?? 0) + 2 * TAG_SIDE))}px`;
  bubble.style.width = "";
  // Its name tag hangs over its top edge: never past the panel's.
  const over = TAG_ROOM - (tag?.offsetTop ?? 0) - slot.offsetTop;
  bubble.style.marginTop = tag && over > 0 ? `${over}px` : "";
  const width = hugLines(bubble);
  const head = headOf(bubble, panel);
  const headInSlot = head.x - slot.offsetLeft;
  const left = clamp(headInSlot - width / 2, 0, slotWidth - width);
  bubble.style.left = `${left}px`;
  const before = bubbleBefore(bubble, panel);
  if (before) {
    // Measured from the same edge, so no rounding opens a seam between them.
    slot.style.top = before.parentElement!.style.top;
    const first = boxOf(before);
    // Right under the one before, sharing its bottom edge, or beside it,
    // their tops in line.
    const top = isStacked(first, boxOf(bubble))
      ? exactBottom(before) - BUBBLE_INK
      : first.top;
    bubble.style.marginTop = `${top - exactPx(slot, "top")}px`;
  } else clearEarlier(bubble, panel, head.y);
  aimTail(bubble, head, longestTail(panel.clientHeight));
}

/**
 * Point the tail from the bubble's bottom edge, at the end nearest its
 * speaker, straight at the speaker's head, stopping TAIL_GAP short of it.
 * The tail is a skewed triangle (story.css): its base stays on the edge.
 */
function aimTail(
  bubble: HTMLElement,
  head: { x: number; y: number },
  longest: number,
) {
  const box = boxOf(bubble);
  const { root, length, skew } = tailToward(box, head, longest);
  // A longer tail gets a wider root, so it never turns into a needle.
  const half = clamp(length * 0.3, 12, TAIL_HALF);
  const paper = tailPaper(length, half, skew);
  const px = (name: string, value: number) =>
    bubble.style.setProperty(name, `${value}px`);
  // CSS places it from inside the bubble's border.
  px("--tail", root - box.left - BUBBLE_INK);
  px("--tail-len", length);
  px("--tail-w", half);
  px("--tail-paper", paper.shift);
  px("--tail-paper-len", paper.length);
  px("--tail-paper-w", paper.half);
  bubble.style.setProperty("--tail-slant", `${skew}deg`);
}

/**
 * The paper inside a tail: the ink triangle `length` tall on a root `half`
 * wide each side, leaning `skew` degrees, drawn in by BUBBLE_INK on both its
 * sides, so both edges are as thick as the bubble's however it leans. It
 * starts TAIL_OVERLAP above the root, inside the bubble: no seam shows.
 */
export function tailPaper(length: number, half: number, skew: number) {
  const slope = Math.tan((skew * Math.PI) / 180);
  // How wide each ink edge is along the root.
  const left = BUBBLE_INK * Math.hypot(1, slope + half / length);
  const right = BUBBLE_INK * Math.hypot(1, slope - half / length);
  const scale = 1 - (left + right) / (2 * half) + TAIL_OVERLAP / length;
  return {
    /** Its root's middle from the ink's, px to the right. */
    shift: (left - right) / 2 - TAIL_OVERLAP * slope,
    half: half * scale,
    length: length * scale,
  };
}

/** A bubble's tail: where it leaves the bottom edge, how tall, its skew. */
export interface TailShape {
  /** The root's x, in the box's own coordinates (the panel's pixels). */
  root: number;
  /** Its height, px. */
  length: number;
  /**
   * The CSS skewX angle, degrees (story.css). skewX(a) moves a point y px
   * below the root by y·tan(a) px to the RIGHT, so a speaker to the right
   * takes a positive skew. (Its sign was once flipped, leaning tails away
   * from the speaker: tests/unit/story-comic.test.ts.)
   */
  skew: number;
}

/**
 * The tail from a bubble's bottom edge (`box`) to a head at `head`: rooted
 * at the end nearest the head, aimed straight at it, its tip TAIL_GAP short.
 */
export function tailToward(
  box: Box,
  head: { x: number; y: number },
  longest = TAIL_MAX,
): TailShape {
  const root = clamp(
    head.x,
    box.left + TAIL_ROOM,
    box.left + box.width - TAIL_ROOM,
  );
  const dx = head.x - root;
  const dy = head.y - (box.top + box.height);
  const lean = clamp(
    (Math.atan2(dx, Math.max(dy, 1)) * 180) / Math.PI,
    -MAX_LEAN,
    MAX_LEAN,
  );
  const reach = Math.hypot(dx, Math.max(dy, 0)) - TAIL_GAP;
  // At the lean's limit it no longer aims at the head: never past its top.
  const length = clamp(
    Math.min(reach * Math.cos((lean * Math.PI) / 180), dy - TAIL_GAP / 2),
    TAIL_MIN,
    longest,
  );
  return { root, length, skew: lean };
}

/**
 * A bubble beside the one it follows on from is joined to it by a short
 * link; one right under it shares its edge and needs none.
 */
function placeLink(link: HTMLElement) {
  const panel = link.closest<HTMLElement>(".sc-panel");
  const [from, to] = (link.dataset.join ?? "").split(",");
  const a = panel?.querySelector<HTMLElement>(
    `.sc-bubble[data-index="${from}"]`,
  );
  const b = panel?.querySelector<HTMLElement>(`.sc-bubble[data-index="${to}"]`);
  if (!a || !b) return;
  const p = boxOf(a),
    q = boxOf(b);
  link.hidden = isStacked(p, q);
  if (link.hidden) return;
  const [first, second] = p.left <= q.left ? [p, q] : [q, p];
  const top = Math.max(first.top, second.top);
  const bottom = Math.min(first.top + first.height, second.top + second.height);
  link.style.left = `${first.left + first.width - BUBBLE_INK}px`;
  link.style.width = `${second.left - first.left - first.width + 2 * BUBBLE_INK}px`;
  link.style.top = `${(top + bottom) / 2}px`;
}

/**
 * Narrow a wrapped bubble to its widest line (a box that wraps stays as
 * wide as it may, leaving room at the end of every line). Returns its
 * width, in px.
 */
function hugLines(bubble: HTMLElement) {
  const words = bubble.querySelector<HTMLElement>(".sc-words");
  if (!words) return bubble.offsetWidth;
  const range = document.createRange();
  range.selectNodeContents(words);
  const rects = Array.from(range.getClientRects());
  if (!rects.length) return bubble.offsetWidth;
  // The pop-in may be scaling it: measure in its own units.
  const scale = bubble.getBoundingClientRect().width / bubble.offsetWidth || 1;
  const line =
    (Math.max(...rects.map((r) => r.right)) -
      Math.min(...rects.map((r) => r.left))) /
    scale;
  const chrome = bubble.offsetWidth - words.clientWidth;
  const hug = Math.ceil(line + chrome + 1);
  if (hug < bubble.offsetWidth) bubble.style.width = `${hug}px`;
  return bubble.offsetWidth;
}

/** Fit every bubble under `root`, then the links between them. */
export function fitBubbles(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(".sc-bubble").forEach(fitBubble);
  root.querySelectorAll<HTMLElement>(".sc-bubble-link").forEach(placeLink);
}

/**
 * Keep the comic's bubbles (and words lettered on things) fitted while it
 * is open: now, once the fonts are in, and on every resize. Returns the stop.
 */
export function keepBubblesFitted(layer: HTMLElement): () => void {
  const fit = () => {
    fitBubbles(layer);
    fitLettering(layer);
  };
  fit();
  let open = true;
  void document.fonts?.ready.then(() => open && fit());
  const watch =
    typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(fit);
  watch?.observe(layer);
  return () => {
    open = false;
    watch?.disconnect();
  };
}
