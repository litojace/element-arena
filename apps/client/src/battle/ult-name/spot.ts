import { calloutX } from "../../ultimate-moment";

/**
 * Where an ultimate's name stands in a frame: over its own caster's head,
 * centered, right above that caster's name plate, and there as the caster
 * moves (owner, 26 Dec: they like it over the champion's head).
 * Pure, in CSS px from the battle box's corner; boxes come from what the
 * frame drew, never from the page's layout.
 */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface SpotScene {
  /** The middle of the caster's plate across, and its top. */
  anchor: { x: number; top: number };
  /** The name's whole size. */
  width: number;
  height: number;
  /** The view's width. */
  viewWidth: number;
  /** The score, a raid's bars: the name never covers these. */
  hud: readonly Box[];
  /** The names already placed in this frame: this one steps up over them. */
  names: readonly Box[];
  /** How far it was stepped up in the last frame (null in its first), and
   * how much of the way to its new line it goes in this one (0–1). */
  lift: number | null;
  ease: number;
}

export interface Spot {
  /** The name's middle, and how much smaller it is drawn. */
  x: number;
  y: number;
  shrink: number;
  lift: number;
}

/** Room left between the name and what is under or over it. */
export const SPOT_GAP = 3;
/** With no room over the plate a name shrinks to this before it comes down. */
export const MIN_SHRINK = 0.72;

export const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

export const boxAt = (
  x: number,
  y: number,
  width: number,
  height: number,
): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: y - height / 2,
  bottom: y + height / 2,
});

/** How far up a name goes to clear every name in its way. */
function stepUp(box: Box, names: readonly Box[]) {
  let up = 0;
  // Lowest first: over one it may meet the next.
  for (const other of [...names].sort((a, b) => b.bottom - a.bottom)) {
    const raised = { ...box, top: box.top - up, bottom: box.bottom - up };
    if (overlap(raised, other) > 0) up = box.bottom - other.top + SPOT_GAP;
  }
  return up;
}

/** How far down `box` has to come from under the score and the view's top. */
function pushDown(box: Box, hud: readonly Box[]) {
  let down = Math.max(0, -box.top);
  for (const over of hud) {
    // No more than twice as far as it reaches in from the side: a name
    // carried along under the score slides, never jumps.
    const inside =
      Math.min(box.right, over.right) - Math.max(box.left, over.left);
    if (inside > 0)
      down = Math.max(
        down,
        Math.min(over.bottom + SPOT_GAP - box.top, 2 * inside),
      );
  }
  return down;
}

export function nameSpot(s: SpotScene): Spot {
  const x = calloutX(s.anchor.x, s.width / 2, { x: 0, width: s.viewWidth }),
    foot = s.anchor.top - SPOT_GAP,
    over = boxAt(x, foot - s.height / 2, s.width, s.height),
    line = stepUp(over, s.names),
    lift = s.lift === null ? line : s.lift + (line - s.lift) * s.ease,
    raised = { ...over, top: over.top - lift, bottom: over.bottom - lift },
    down = pushDown(raised, s.hud),
    // Smaller first, on the same foot; only then down over the plate.
    shrink = Math.max(MIN_SHRINK, 1 - down / s.height),
    height = s.height * shrink,
    lower = Math.max(0, down - (s.height - height));
  return { x, y: raised.bottom - height / 2 + lower, shrink, lift };
}
