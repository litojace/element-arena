import { setHudStyle } from "./hud-dom";

export interface EdgeBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Where a marker for an off-screen point sits: on the box's edge, along the
 * line from the box's centre toward the point (CSS px, like the point).
 */
export function edgeSpot(x: number, y: number, box: EdgeBox) {
  const cx = (box.left + box.right) / 2,
    cy = (box.top + box.bottom) / 2;
  const dx = x - cx,
    dy = y - cy;
  const angle = Math.atan2(dy, dx);
  const sx = dx ? (dx > 0 ? box.right - cx : box.left - cx) / dx : Infinity,
    sy = dy ? (dy > 0 ? box.bottom - cy : box.top - cy) / dy : Infinity;
  const s = Math.min(1, sx, sy);
  return { x: cx + dx * s, y: cy + dy * s, angle };
}

export interface AllyMark {
  id: string;
  /** Screen position (CSS px, relative to the arena box). */
  x: number;
  y: number;
  downed: boolean;
}

/**
 * Raid allies off a phone's follow camera: a small arrow in the allies' blue at
 * the screen's edge, pointing at them; a downed ally's pulses red with "!",
 * so a reviver knows where to run. Only allies off screen get one. An arrow
 * fades in when it appears (match-badge.css) and out over LEAVE_MS when its
 * ally comes on screen, rather than popping (blinks fade, owner 16 Dec).
 *
 * The same arrows point at a court-wide attack's answer off the screen (an
 * island, a brazier: raid-answers.ts), under their own class
 * (`answer-bearing`, styled in the Poster theme).
 */
const LEAVE_MS = 150;
export class AllyBearings {
  private marks = new Map<string, HTMLElement>();
  /** Arrows fading out, with the timer that removes each. */
  private leaving = new Map<string, ReturnType<typeof setTimeout>>();
  constructor(
    private parent: () => HTMLElement | null,
    private className = "ally-bearing",
  ) {}
  update(allies: AllyMark[], box: EdgeBox) {
    const seen = new Set<string>();
    for (const ally of allies) {
      seen.add(ally.id);
      let mark = this.marks.get(ally.id);
      if (!mark) {
        const parent = this.parent();
        if (!parent) continue;
        mark = document.createElement("div");
        mark.className = this.className;
        mark.dataset.player = ally.id;
        mark.innerHTML = '<span aria-hidden="true"></span><b>!</b>';
        parent.append(mark);
        this.marks.set(ally.id, mark);
      }
      const going = this.leaving.get(ally.id);
      if (going !== undefined) {
        clearTimeout(going);
        this.leaving.delete(ally.id);
        mark.classList.remove("is-leaving");
      }
      const spot = edgeSpot(ally.x, ally.y, box);
      mark.hidden = false;
      mark.classList.toggle("is-downed", ally.downed);
      setHudStyle(mark, "transform", `translate(${spot.x}px, ${spot.y}px)`);
      setHudStyle(
        mark.firstElementChild as HTMLElement,
        "transform",
        `rotate(${spot.angle}rad)`,
      );
    }
    for (const [id, mark] of this.marks)
      if (!seen.has(id) && !this.leaving.has(id)) {
        mark.classList.add("is-leaving");
        this.leaving.set(
          id,
          setTimeout(() => {
            mark.remove();
            this.marks.delete(id);
            this.leaving.delete(id);
          }, LEAVE_MS),
        );
      }
  }
  clear() {
    for (const timer of this.leaving.values()) clearTimeout(timer);
    this.leaving.clear();
    for (const mark of this.marks.values()) mark.remove();
    this.marks.clear();
  }
}
