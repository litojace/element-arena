/**
 * The safe way out, shown on the ground while time stands still: a gold
 * arrow from the fighter to the gold mark where the dash lands, the mark the
 * player walked to in the first step. Placed when the way changes.
 */
import { MARK_RING, paintMark } from "./spot-light";

export interface GroundWay {
  /** The fighter and the landing, on the page. */
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** The mark's radius, and the clear room round the fighter (page px). */
  r: number;
  clear: number;
  /** Something lies there already: no mark of ours on it. */
  unmarked?: boolean;
}
/** The arrow's drawing: this long and wide, its tail fading in. */
const ARROW = { w: 100, h: 60 };
const BODY = "M4 22Q34 17 56 18V4L97 30L56 56V42Q34 43 4 38Z";

const art = `<svg viewBox="0 0 ${ARROW.w} ${ARROW.h}" preserveAspectRatio="none"><defs><linearGradient id="tg-way-gold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff3c4"/><stop offset=".4" stop-color="#ffd65c"/><stop offset="1" stop-color="#c98a12"/></linearGradient></defs><path d="${BODY}" fill="url(#tg-way-gold)" stroke="#3a2608" stroke-width="5" stroke-linejoin="round" paint-order="stroke" vector-effect="non-scaling-stroke"/></svg>`;

export class WayArrow {
  private readonly root = document.createElement("div");
  private readonly mark = paintMark();
  private readonly arrow = document.createElement("div");

  constructor(host: HTMLElement) {
    this.root.className = "tg-way";
    this.root.setAttribute("aria-hidden", "true");
    this.arrow.className = "tg-way-arrow";
    this.arrow.innerHTML = art;
    this.root.append(this.mark, this.arrow);
    host.append(this.root);
  }
  show(way: GroundWay | undefined) {
    this.root.classList.toggle("is-on", !!way);
    if (!way) return;
    const { from, to, r, clear } = way,
      dx = to.x - from.x,
      dy = to.y - from.y,
      far = Math.hypot(dx, dy) || 1,
      long = Math.max(12, far - clear - r),
      wide = Math.min(long * 0.8, r * 1.3);
    this.mark.style.visibility = way.unmarked ? "hidden" : "";
    // (The mark's picture is wider than its ring.)
    const size = (r * 2 * this.mark.width) / MARK_RING;
    Object.assign(this.mark.style, {
      width: `${size}px`,
      height: `${size}px`,
      transform: `translate(${to.x - size / 2}px, ${to.y - size / 2}px)`,
    });
    Object.assign(this.arrow.style, {
      width: `${long}px`,
      height: `${wide}px`,
      transform: `translate(${from.x + (dx / far) * clear}px, ${from.y + (dy / far) * clear - wide / 2}px) rotate(${Math.atan2(dy, dx)}rad)`,
    });
  }
}
