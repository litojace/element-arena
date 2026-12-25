import {
  RAID_PINGS,
  type RaidPingKind,
  type RaidState,
} from "../../../../packages/shared/src/raid";
import { setHudHidden, setHudStyle } from "../hud-dom";
import { answerFade } from "./answer-bearing";
import type { PlateBox } from "./arena-scene";

/**
 * A raider's signal (Stack, Revive, Bait) over their head: a badge above
 * their name plate, HTML in the plates' layer. Drawn in the canvas, as it
 * was, every plate and pillar covered it: on a phone the name and health
 * bar hid most of it, and a downed raider's Revive went under both.
 *
 * It is placed from the plates' own boxes (arena-scene.ts), so no layout is
 * read, and written through hud-dom.ts. Its look and colours are in
 * themes/poster/raid-pings.css.
 */

/** The badge's size across (CSS px; raid-pings.css draws it at the same). */
export const PING_SIZE = { phone: 28, desktop: 32 } as const;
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
}
export type PingSide = "above" | "right" | "left";
export interface PingSpot {
  side: PingSide;
  /** The badge's middle. */
  x: number;
  y: number;
}
interface Box {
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
export const pingBox = (spot: PingSpot, size: number): Box => ({
  left: spot.x - size / 2,
  right: spot.x + size / 2,
  top: spot.y - size / 2 - PING_BOB,
  bottom: spot.y + size / 2 + PING_BOB,
});
function spotAt(
  side: PingSide,
  plate: PlateBox,
  size: number,
  bounds: PingBounds,
): PingSpot {
  const box = plateBox(plate),
    half = size / 2;
  if (side === "above")
    return {
      side,
      // A name half off the screen keeps its badge whole.
      x: Math.max(half, Math.min(bounds.width - half, plate.x)),
      y: box.top - PING_GAP - half,
    };
  return {
    side,
    x:
      side === "right"
        ? box.right + PING_GAP + half
        : box.left - PING_GAP - half,
    // Level with the plate and no lower than it (faces start below), unless
    // the plate itself is up under the HUD.
    y: Math.max(bounds.top + half + PING_BOB, box.bottom - half - PING_BOB),
  };
}

/**
 * Where a badge goes round its raider's `plate`: above the name; or, where
 * that is under the raid's HUD or on something `taken` (another raider,
 * their plate or badge), beside it. Beside, it keeps the side it has (`last`)
 * while that is clear, and goes back above only with PING_RETURN to spare,
 * so it doesn't hop about as raiders move. With no side clear it goes above,
 * or beside when above is under the HUD.
 */
export function pingSpot(
  plate: PlateBox,
  taken: readonly Box[],
  bounds: PingBounds,
  size: number,
  last: PingSide = "above",
): PingSpot {
  const spots = SIDES.map((side) => spotAt(side, plate, size, bounds));
  const inside = (spot: PingSpot, spare = 0) => {
    const box = pingBox(spot, size);
    return (
      box.top - spare >= bounds.top &&
      box.left >= 0 &&
      box.right <= bounds.width
    );
  };
  const clear = (spot: PingSpot, spare = 0) =>
    inside(spot, spare) &&
    !taken.some((other) => meet(grown(pingBox(spot, size), spare), other));
  const above = spots[0],
    kept = spots.find((spot) => spot.side === last)!;
  if (clear(above, last === "above" ? 0 : PING_RETURN)) return above;
  if (clear(kept)) return kept;
  return (
    spots.find((spot) => clear(spot)) ??
    spots.find((spot) => inside(spot)) ??
    above
  );
}

/** Each signal's mark inside the ring (32 × 32, in the signal's colour). */
const MARKS: Record<RaidPingKind, string> = {
  stack: '<path d="M16 8v10M11.5 14l4.5 4.5 4.5-4.5M10 22.5h12"/>',
  revive: '<path d="M16 9.5v13M9.5 16h13"/>',
  bait: '<circle cx="16" cy="16" r="6"/><circle cx="16" cy="16" r="1.2"/>',
};
const badgeMarkup = (kind: RaidPingKind) =>
  `<svg viewBox="0 0 32 32" aria-hidden="true"><circle class="raid-ping-disc" cx="16" cy="16" r="16"/><circle cx="16" cy="16" r="13.4"/>${MARKS[kind]}</svg>`;

interface Badge {
  element: HTMLDivElement;
  kind?: RaidPingKind;
  opacity: number;
  side?: PingSide;
}

export interface PingFrame {
  pings: NonNullable<RaidState["pings"]>;
  /** The match's time (s): a signal past its own is over. */
  time: number;
  /** Every fighter's plate this frame; one with no width isn't on show. */
  plates: ReadonlyMap<string, PlateBox>;
  bounds: PingBounds;
  phone: boolean;
  /** Reduce motion: no bob. */
  still: boolean;
}

/** The badges on show, one a raider (the server keeps one signal each). */
export class RaidPingBadges {
  /** By raider id. */
  private badges = new Map<string, Badge>();
  private last = 0;
  private size: number = PING_SIZE.desktop;
  constructor(private parent: () => HTMLElement | null) {}

  /** `now`: the frame's time (ms, performance.now). */
  update(frame: PingFrame, now: number) {
    const dt = this.last ? now - this.last : 0;
    this.last = now;
    const live = new Map<string, RaidPingKind>();
    for (const ping of frame.pings)
      // (A signal a newer server knows and this app doesn't has no mark.)
      if (ping.until > frame.time && ping.kind in RAID_PINGS)
        live.set(ping.playerId, ping.kind);
    if (!live.size && !this.badges.size) return;
    const size = frame.phone ? PING_SIZE.phone : PING_SIZE.desktop;
    this.size = size;
    const bob = frame.still ? 0 : Math.sin(now / 170) * PING_BOB;
    const placed: Box[] = [];
    for (const id of new Set([...live.keys(), ...this.badges.keys()])) {
      const kind = live.get(id),
        plate = frame.plates.get(id);
      const seen = !!plate && plate.w > 0;
      const badge = this.badges.get(id) ?? (seen ? this.make(id) : undefined);
      if (!badge) continue;
      badge.opacity = answerFade(badge.opacity, !!kind && seen, dt);
      if (!kind && badge.opacity <= 0) {
        badge.element.remove();
        this.badges.delete(id);
        continue;
      }
      setHudHidden(badge.element, badge.opacity <= 0);
      setHudStyle(badge.element, "opacity", badge.opacity.toFixed(2));
      if (kind && kind !== badge.kind) {
        badge.kind = kind;
        badge.element.dataset.ping = kind;
        badge.element.innerHTML = badgeMarkup(kind);
      }
      // With its raider's plate gone it fades where it last stood.
      if (!plate || !seen) continue;
      const taken = [...placed];
      for (const [other, box] of frame.plates)
        if (other !== id && box.w > 0) taken.push(...raiderBoxes(box));
      const spot = pingSpot(plate, taken, frame.bounds, size, badge.side);
      badge.side = spot.side;
      placed.push(pingBox(spot, size));
      setHudStyle(
        badge.element,
        "transform",
        `translate3d(${spot.x.toFixed(1)}px, ${(spot.y + bob).toFixed(1)}px, 0px) translate(-50%, -50%)`,
      );
    }
  }

  /** Is a badge over `id`'s name (a chat bubble there then sits higher)? */
  isAbove(id: string) {
    return this.badges.get(id)?.side === "above";
  }

  /** What a badge over `id`'s name takes there, its bob included (CSS px):
   * a sticker over their head (sticker-pops.ts) stands that much higher. */
  roomOver(id: string) {
    return this.isAbove(id) ? PING_GAP + this.size + PING_BOB : 0;
  }

  clear() {
    for (const badge of this.badges.values()) badge.element.remove();
    this.badges.clear();
    this.last = 0;
  }

  private make(id: string): Badge | undefined {
    const parent = this.parent();
    if (!parent) return undefined;
    const element = document.createElement("div");
    element.className = "raid-ping";
    element.dataset.raider = id;
    // Not read out: the raid's cue line says the signal in words.
    element.setAttribute("aria-hidden", "true");
    // Last in the arena: over every plate there (the same layer).
    parent.append(element);
    const badge: Badge = { element, opacity: 0 };
    this.badges.set(id, badge);
    return badge;
  }
}
