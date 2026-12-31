import {
  RAID_PINGS,
  type RaidPingKind,
  type RaidState,
} from "../../../../packages/shared/src/raid";
import { setHudHidden, setHudStyle } from "../hud-dom";
import { answerFade } from "./answer-bearing";
import type { PlateBox } from "./arena-scene";
import {
  PING_BOB,
  pingBox,
  pingSpot,
  raiderBoxes,
  type Box,
  type PingBounds,
  type PingSide,
} from "./over-plates";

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
  /** What it takes over the plate, its bob included (CSS px). */
  room: number;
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
  /** The other marks over the raiders (head-marks.ts), kept clear of. */
  taken: readonly Box[];
  /** What those take over a raider's plate (CSS px). */
  roomOver(id: string): number;
}

/** The badges on show, one a raider (the server keeps one signal each). */
export class RaidPingBadges {
  /** By raider id. */
  private badges = new Map<string, Badge>();
  private last = 0;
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
    const bob = frame.still ? 0 : Math.sin(now / 170) * PING_BOB;
    const placed: Box[] = [...frame.taken];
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
      const over = { ...plate, h: plate.h + frame.roomOver(id) },
        spot = pingSpot(over, taken, frame.bounds, size, badge.side);
      badge.side = spot.side;
      badge.room =
        spot.side === "above"
          ? over.bottom - over.h - pingBox(spot, size).top
          : 0;
      placed.push(pingBox(spot, size));
      setHudStyle(
        badge.element,
        "transform",
        `translate3d(${spot.x.toFixed(1)}px, ${(spot.y + bob).toFixed(1)}px, 0px) translate(-50%, -50%)`,
      );
    }
  }

  /** What a badge over `id`'s name takes there, its bob included (CSS px):
   * a chat bubble or a sticker over their head stands that much higher. */
  roomOver(id: string) {
    return this.badges.get(id)?.room ?? 0;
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
    const badge: Badge = { element, opacity: 0, room: 0 };
    this.badges.set(id, badge);
    return badge;
  }
}
