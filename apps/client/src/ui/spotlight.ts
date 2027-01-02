/**
 * A spotlight on a control of the page and the bubble beside it: where both
 * go. The Lobby tour (hub-tour.ts) and the training match (training/) point
 * with it; each draws its own.
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export const overlap = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
export type Side = "below" | "above" | "left" | "right" | "center";
/** Gap between the spotlight and the bubble. */
const GAP = 12;
/** Room kept from the screen's (safe) edges. */
const EDGE = 8;
/** How far from its first place by the target a bubble may go to cover
 *  nothing. */
const SLIDE = 32;
const SLIDE_STEP = 4;

/**
 * Where the bubble goes beside a target: the side with the most room that
 * fits it, kept inside the safe area. With no side that fits (a big target
 * on a small phone), the side with the most room, pushed inside the screen.
 * With no target at all, the middle of the screen. Of the sides that fit,
 * the one that covers least of `avoid` comes first.
 */
export function placeBubble(
  target: Rect | null,
  bubble: { w: number; h: number },
  view: { w: number; h: number },
  safe: Insets,
  avoid: Rect[] = [],
  /** Kept clear too, where that covers no more of `avoid`. */
  rather: Rect[] = [],
  /** The sides it may go to. */
  allowed: readonly Side[] = ["right", "left", "below", "above"],
): { x: number; y: number; side: Side } {
  const minX = safe.left + EDGE,
    maxX = view.w - safe.right - EDGE - bubble.w,
    minY = safe.top + EDGE,
    maxY = view.h - safe.bottom - EDGE - bubble.h;
  const clamp = (v: number, lo: number, hi: number) =>
    Math.max(lo, Math.min(Math.max(lo, hi), v));
  const center = {
    x: clamp((view.w - bubble.w) / 2, minX, maxX),
    y: clamp((view.h - bubble.h) / 2, minY, maxY),
    side: "center" as Side,
  };
  if (!target) return center;
  const room = {
    below: view.h - safe.bottom - EDGE - (target.y + target.h + GAP),
    above: target.y - GAP - safe.top - EDGE,
    right: view.w - safe.right - EDGE - (target.x + target.w + GAP),
    left: target.x - GAP - safe.left - EDGE,
  };
  const sides: [Side, number][] = (
    [
      ["right", room.right - bubble.w],
      ["left", room.left - bubble.w],
      ["below", room.below - bubble.h],
      ["above", room.above - bubble.h],
    ] as [Side, number][]
  )
    .filter(([side]) => allowed.includes(side))
    .sort((a, b) => b[1] - a[1]);
  const fits = sides.filter(([, spare]) => spare >= 0);
  // Something in the header (a button up top) gets its bubble below it;
  // otherwise the most spare room wins: on a landscape phone, usually a side.
  // When nothing fits, the roomiest side still beats covering the middle.
  const high = target.y + target.h < view.h * 0.25;
  const below = fits.find(([s]) => s === "below");
  const midX = target.x + target.w / 2 - bubble.w / 2,
    midY = target.y + target.h / 2 - bubble.h / 2;
  const spotOf = (side: Side) => {
    const at =
      side === "below"
        ? { x: midX, y: target.y + target.h + GAP }
        : side === "above"
          ? { x: midX, y: target.y - GAP - bubble.h }
          : side === "right"
            ? { x: target.x + target.w + GAP, y: midY }
            : { x: target.x - GAP - bubble.w, y: midY };
    return { side, x: clamp(at.x, minX, maxX), y: clamp(at.y, minY, maxY) };
  };
  if (high && below) return spotOf("below");
  const covered = (rects: Rect[], at: { x: number; y: number }) =>
    rects.reduce((sum, r) => sum + overlap(r, { ...at, ...bubble }), 0);
  const covers = (at: { x: number; y: number }) =>
    covered(avoid, at) * 1000 + covered(rather, at);
  // Still on something: a little further along, where it covers the least.
  const slid = (side: Side) => {
    const at = spotOf(side),
      ways = side === "above" ? [-1] : side === "below" ? [1] : [1, -1];
    let best = at;
    for (let by = 0; by <= SLIDE; by += SLIDE_STEP)
      for (const way of ways) {
        const y = clamp(at.y + way * by, minY, maxY);
        if (covers({ x: at.x, y }) < covers(best)) best = { ...at, y };
      }
    return best;
  };
  // (Sorting keeps the order of equals: the most room first.)
  const [best] = (fits.length ? fits : sides.slice(0, 1))
    .map(([side]) => slid(side))
    .sort((a, b) => covers(a) - covers(b));
  return best;
}

/** An element's box, if it is on screen. */
export const visibleRect = (el: Element | null): Rect | null => {
  // (The page behind the tour is inert while it runs: that is fine.)
  if (!el || el.closest("[hidden]")) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return null;
  if (r.right <= 0 || r.bottom <= 0) return null;
  if (r.left >= innerWidth || r.top >= innerHeight) return null;
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};
/** The safe-area insets as pixels (ui/tokens.css --safe-*). */
export function safeInsets(): Insets {
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;visibility:hidden;pointer-events:none;top:0;left:0;padding:var(--safe-top,0px) var(--safe-right,0px) var(--safe-bottom,0px) var(--safe-left,0px)";
  document.body.append(probe);
  const s = getComputedStyle(probe);
  const out = {
    top: parseFloat(s.paddingTop) || 0,
    right: parseFloat(s.paddingRight) || 0,
    bottom: parseFloat(s.paddingBottom) || 0,
    left: parseFloat(s.paddingLeft) || 0,
  };
  probe.remove();
  return out;
}
