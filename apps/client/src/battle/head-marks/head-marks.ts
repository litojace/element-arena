import type { Snapshot } from "@arena/shared";
import { setHudHidden } from "../../hud-dom";
import { answerFade } from "../answer-bearing";
import type { PlateBox } from "../arena-scene";
import {
  pingBox,
  pingSpot,
  raiderBoxes,
  type Box,
  type PingBounds,
  type PingSide,
} from "../over-plates";
import type { Look } from "./looks";
import { ROWS, marksNow, type Slot } from "./marks-now";

/**
 * What the fight puts over a raider's head (the rune they called, a Dreamer's
 * code, Drowsy and curse pips, a sleeper's Z, the charge's prey): one badge a
 * raider, HTML in the plates' layer and placed round them as the raiders'
 * signals are (over-plates.ts). Painted on the court, as they were, a phone's
 * name plates covered them. A mark is painted once for each change of what it
 * shows; its badge is placed without reading any layout.
 */

/** CSS px a mark's own unit takes. */
export const MARK_SCALE = { phone: 0.7, desktop: 1 } as const;
/** Clear space between two marks of a badge (CSS px). */
const APART = 3;

interface Mark {
  canvas: HTMLCanvasElement;
  look: Look;
  opacity: number;
}
interface Badge {
  element: HTMLDivElement;
  marks: Map<Slot, Mark>;
  opacity: number;
  side?: PingSide;
  /** What it covers, and what of that is over the plate (CSS px). */
  box?: Box;
  room: number;
}
export interface MarksFrame {
  state: Snapshot;
  /** Every fighter's plate this frame; one with no width isn't on show. */
  plates: ReadonlyMap<string, PlateBox>;
  bounds: PingBounds;
  phone: boolean;
}

/** Each look's middle in a badge, its rows centered and stacked upward. */
export function layMarks(
  looks: ReadonlyMap<Slot, Pick<Look, "w" | "h">>,
  scale: number,
) {
  const rows = ROWS.map((slots) => slots.filter((slot) => looks.has(slot)))
    .filter((slots) => slots.length)
    .map((slots) => {
      const items = slots.map((slot) => {
        const { w, h } = looks.get(slot)!;
        return { slot, w: w * scale, h: h * scale };
      });
      return {
        items,
        w:
          items.reduce((sum, item) => sum + item.w, 0) +
          APART * (items.length - 1),
        h: Math.max(...items.map((item) => item.h)),
      };
    });
  const w = Math.max(0, ...rows.map((row) => row.w)),
    h =
      rows.reduce((sum, row) => sum + row.h, 0) +
      APART * Math.max(0, rows.length - 1),
    places = new Map<Slot, { x: number; y: number }>();
  let foot = h;
  for (const row of rows) {
    let x = (w - row.w) / 2;
    for (const item of row.items) {
      places.set(item.slot, { x: x + item.w / 2, y: foot - row.h / 2 });
      x += item.w + APART;
    }
    foot -= row.h + APART;
  }
  return { w, h, places };
}

/** What each element was last given: the browser words a style its own way,
 * so comparing with what it holds would write it again every frame. */
const written = new WeakMap<HTMLElement, Record<string, string>>();
function write(
  element: HTMLElement,
  name: "opacity" | "transform",
  value: string,
) {
  const was = written.get(element) ?? {};
  if (was[name] === value) return;
  was[name] = value;
  written.set(element, was);
  element.style.setProperty(name, value);
}

function paint(mark: Mark, scale: number) {
  const { canvas, look } = mark,
    sharp = scale * Math.min(3, Math.max(1, window.devicePixelRatio || 1)),
    ctx = canvas.getContext("2d")!;
  canvas.width = Math.ceil(look.w * sharp);
  canvas.height = Math.ceil(look.h * sharp);
  canvas.style.width = `${look.w * scale}px`;
  canvas.style.height = `${look.h * scale}px`;
  ctx.setTransform(sharp, 0, 0, sharp, canvas.width / 2, canvas.height / 2);
  look.paint(ctx);
}

export class HeadMarks {
  /** By raider id. */
  private badges = new Map<string, Badge>();
  private last = 0;
  /** How many plates there were: a new one comes last in the arena. */
  private plates = 0;
  constructor(private parent: () => HTMLElement | null) {}

  /** `now`: the frame's time (ms, performance.now). */
  update(frame: MarksFrame, now: number) {
    const dt = this.last ? now - this.last : 0;
    this.last = now;
    const over = marksNow(frame.state);
    if (!over.size && !this.badges.size) return;
    const scale = frame.phone ? MARK_SCALE.phone : MARK_SCALE.desktop,
      placed: Box[] = [];
    // A raider who comes later has their plate put over the badges there.
    if (frame.plates.size > this.plates)
      for (const { element } of this.badges.values())
        element.parentElement?.append(element);
    this.plates = frame.plates.size;
    for (const id of new Set([...over.keys(), ...this.badges.keys()])) {
      const wanted = over.get(id),
        plate = frame.plates.get(id),
        seen = !!plate && plate.w > 0,
        badge = this.badges.get(id) ?? (seen ? this.make(id) : undefined);
      if (!badge) continue;
      badge.opacity = answerFade(badge.opacity, seen, dt);
      for (const slot of ROWS.flat())
        this.follow(badge, slot, wanted?.[slot], scale, dt);
      if (!badge.marks.size) {
        badge.element.remove();
        this.badges.delete(id);
        continue;
      }
      setHudHidden(badge.element, badge.opacity <= 0);
      write(badge.element, "opacity", badge.opacity.toFixed(2));
      if (!seen) {
        // With its raider's plate gone it fades where it last stood.
        badge.room = 0;
        badge.box = undefined;
        continue;
      }
      const taken = [...placed];
      for (const [other, box] of frame.plates)
        if (other !== id && box.w > 0) taken.push(...raiderBoxes(box));
      this.place(badge, plate, taken, frame.bounds, scale);
      placed.push(badge.box!);
    }
  }

  /** What each badge covers (CSS px). */
  boxes(): Box[] {
    return [...this.badges.values()].flatMap(({ box }) => box ?? []);
  }

  /** What `id`'s marks take over their plate (CSS px). */
  roomOver(id: string) {
    return this.badges.get(id)?.room ?? 0;
  }

  /** `id`'s plate with the marks over it, for an arrow to keep clear of. */
  withPlate(id: string, plate: PlateBox | undefined) {
    const room = this.roomOver(id);
    return plate && room ? { ...plate, h: plate.h + room } : plate;
  }

  clear() {
    for (const badge of this.badges.values()) badge.element.remove();
    this.badges.clear();
    this.last = 0;
  }

  /** One mark of a badge, coming, changing or going. */
  private follow(
    badge: Badge,
    slot: Slot,
    look: Look | undefined,
    scale: number,
    dt: number,
  ) {
    let mark = badge.marks.get(slot);
    if (!mark && look) {
      const canvas = document.createElement("canvas");
      canvas.dataset.mark = slot;
      badge.element.append(canvas);
      mark = { canvas, look, opacity: 0 };
      badge.marks.set(slot, mark);
      paint(mark, scale);
    }
    if (!mark) return;
    if (look && look.name !== mark.look.name) {
      mark.look = look;
      paint(mark, scale);
    }
    mark.canvas.dataset.look = mark.look.name;
    mark.opacity = answerFade(mark.opacity, !!look, dt);
    if (!look && mark.opacity <= 0) {
      mark.canvas.remove();
      badge.marks.delete(slot);
      return;
    }
    write(mark.canvas, "opacity", mark.opacity.toFixed(2));
  }

  private place(
    badge: Badge,
    plate: PlateBox,
    taken: readonly Box[],
    bounds: PingBounds,
    scale: number,
  ) {
    const looks = new Map(
        [...badge.marks].map(([slot, { look }]) => [slot, look] as const),
      ),
      laid = layMarks(looks, scale),
      spot = pingSpot(plate, taken, bounds, laid, badge.side),
      box = pingBox(spot, laid);
    badge.side = spot.side;
    badge.box = box;
    badge.room = spot.side === "above" ? plate.bottom - plate.h - box.top : 0;
    write(
      badge.element,
      "transform",
      `translate3d(${(spot.x - laid.w / 2).toFixed(1)}px, ${(spot.y - laid.h / 2).toFixed(1)}px, 0px)`,
    );
    for (const [slot, { x, y }] of laid.places)
      write(
        badge.marks.get(slot)!.canvas,
        "transform",
        `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`,
      );
  }

  private make(id: string): Badge | undefined {
    const parent = this.parent();
    if (!parent) return undefined;
    const element = document.createElement("div");
    element.className = "head-marks";
    element.dataset.raider = id;
    // Not read out: the raid's cue line says it in words.
    element.setAttribute("aria-hidden", "true");
    parent.append(element);
    const badge: Badge = { element, marks: new Map(), opacity: 1, room: 0 };
    this.badges.set(id, badge);
    return badge;
  }
}
