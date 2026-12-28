/*
 * Where a mark over a raider's head goes round their name plate. Plates are
 * HTML over the canvas, at the screen's own size, so a mark painted on the
 * court at a fixed height is under them on a phone. These are placed from
 * the plates' own boxes (arena-scene.ts): no layout is read.
 */
import type { PlateBox } from "./arena-scene";

/** Clear space between the badge at rest and the plate (CSS px). */
export const PING_GAP = 5;
/** How far it bobs from its place, each way (CSS px). */
export const PING_BOB = 2;
/** Room a badge beside its plate needs above it before it goes back (CSS px). */
export const PING_RETURN = 6;

/** Where a badge may go (CSS px in the arena's box). */
export interface PingBounds {
  /** What lies above it is under the raid's HUD. */
  top: number;
  width: number;
  /** The screen's foot: a badge may go under its raider down to here. */
  bottom: number;
}
/** How large a badge is (CSS px): one number for a round or square one. */
export type BadgeSize = number | { w: number; h: number };
const sized = (size: BadgeSize) =>
  typeof size === "number" ? { w: size, h: size } : size;
export type PingSide = "above" | "right" | "left" | "below";
export interface PingSpot {
  side: PingSide;
  /** The badge's middle. */
  x: number;
  y: number;
}
export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
const SIDES: readonly PingSide[] = ["above", "right", "left"];
const meet = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const grown = (b: Box, by: number): Box => ({
  left: b.left - by,
  right: b.right + by,
  top: b.top - by,
  bottom: b.bottom,
});
const plateBox = (p: PlateBox): Box => ({
  left: p.x - p.w / 2,
  right: p.x + p.w / 2,
  top: p.bottom - p.h,
  bottom: p.bottom,
});
/**
 * What a badge keeps off of another raider: their plate, and them below it,
 * from the plate down to their feet (`above` it, at the camera's zoom: the
 * widest fighters are about four fifths as wide as that).
 */
export const raiderBoxes = (p: PlateBox): Box[] => [
  plateBox(p),
  {
    left: p.x - p.above * 0.4,
    right: p.x + p.above * 0.4,
    top: p.bottom,
    bottom: p.bottom + p.above,
  },
];
/** What a badge at `spot` covers, its bob included. */
export function pingBox(spot: PingSpot, size: BadgeSize): Box {
  const { w, h } = sized(size);
  return {
    left: spot.x - w / 2,
    right: spot.x + w / 2,
    top: spot.y - h / 2 - PING_BOB,
    bottom: spot.y + h / 2 + PING_BOB,
  };
}
function spotAt(
  side: PingSide,
  plate: PlateBox,
  size: BadgeSize,
  bounds: PingBounds,
): PingSpot {
  const box = plateBox(plate),
    { w, h } = sized(size);
  if (side === "above" || side === "below")
    return {
      side,
      // A name half off the screen keeps its badge whole.
      x: Math.max(w / 2, Math.min(bounds.width - w / 2, plate.x)),
      y:
        side === "above"
          ? box.top - PING_GAP - h / 2
          : box.bottom + plate.above + PING_GAP + h / 2,
    };
  return {
    side,
    x:
      side === "right"
        ? box.right + PING_GAP + w / 2
        : box.left - PING_GAP - w / 2,
    // Level with the plate and no lower than it (faces start below), unless
    // the plate itself is up under the HUD.
    y: Math.max(bounds.top + h / 2 + PING_BOB, box.bottom - h / 2 - PING_BOB),
  };
}
/** How far `box` goes to be past `hits`, outward on its side of its raider. */
const PUSH: Record<PingSide, (box: Box, hits: Box[]) => [number, number]> = {
  above: (box, hits) => [0, Math.min(...hits.map((h) => h.top)) - box.bottom],
  below: (box, hits) => [0, Math.max(...hits.map((h) => h.bottom)) - box.top],
  right: (box, hits) => [Math.max(...hits.map((h) => h.right)) - box.left, 0],
  left: (box, hits) => [Math.min(...hits.map((h) => h.left)) - box.right, 0],
};
/** The badge pushed outward from `from` until it meets nothing `taken`. */
function pastCrowd(
  from: PingSpot,
  taken: readonly Box[],
  size: BadgeSize,
): PingSpot {
  let spot = from;
  // (Each push passes at least one box for good.)
  for (let i = 0; i <= taken.length; i++) {
    const box = pingBox(spot, size),
      hits = taken.filter((other) => meet(box, other));
    if (!hits.length) break;
    const [dx, dy] = PUSH[from.side](box, hits);
    spot = { ...spot, x: spot.x + dx, y: spot.y + dy };
  }
  return spot;
}

/**
 * The badge above its name, slid along it past what is in its way: never
 * further than half the plate, so it is still over its own raider.
 */
function alongName(
  above: PingSpot,
  plate: PlateBox,
  taken: readonly Box[],
  size: BadgeSize,
): PingSpot {
  const box = pingBox(above, size),
    hits = taken.filter((other) => meet(box, other));
  if (!hits.length) return above;
  const [slide] = [PUSH.left(box, hits)[0], PUSH.right(box, hits)[0]].sort(
    (a, b) => Math.abs(a) - Math.abs(b),
  );
  return Math.abs(slide) <= plate.w / 2
    ? { ...above, x: above.x + slide }
    : above;
}

/**
 * Where a badge goes round its raider's `plate`: above the name, slid along it past a neighbor; or, where
 * that is under the raid's HUD or on something `taken` (another raider,
 * their plate or badge), beside it. Beside, it keeps the side it has (`last`)
 * while that is clear, and goes back above only with PING_RETURN to spare,
 * so it doesn't hop about as raiders move. One wider than the name goes up
 * over the crowd rather than beside it. With no side clear it goes past
 * the crowd: over it, under their feet or off to a side; and with no room
 * anywhere, on it.
 */
export function pingSpot(
  plate: PlateBox,
  taken: readonly Box[],
  bounds: PingBounds,
  size: BadgeSize,
  last: PingSide = "above",
): PingSpot {
  const spots = SIDES.map((side) => {
    const spot = spotAt(side, plate, size, bounds);
    return side === "above" ? alongName(spot, plate, taken, size) : spot;
  });
  const inside = (spot: PingSpot, spare = 0) => {
    const box = pingBox(spot, size);
    return (
      box.top - spare >= bounds.top &&
      box.bottom <= bounds.bottom &&
      box.left >= 0 &&
      box.right <= bounds.width
    );
  };
  const clear = (spot: PingSpot, spare = 0) =>
    inside(spot, spare) &&
    !taken.some((other) => meet(grown(pingBox(spot, size), spare), other));
  const above = spots[0],
    kept = spots.find((spot) => spot.side === last);
  if (clear(above, last === "above" ? 0 : PING_RETURN)) return above;
  // One wider than the name would end far off beside it: up a little instead.
  const over = pastCrowd(above, taken, size);
  if (sized(size).w > plate.w && inside(over)) return over;
  if (kept && clear(kept)) return kept;
  const past = () =>
    [above, spotAt("below", plate, size, bounds), ...spots.slice(1)]
      .map((spot) => pastCrowd(spot, taken, size))
      .find((spot) => inside(spot));
  return (
    spots.find((spot) => clear(spot)) ??
    past() ??
    spots.find((spot) => inside(spot)) ??
    above
  );
}
