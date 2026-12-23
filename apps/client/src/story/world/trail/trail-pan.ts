/**
 * Panning the wide trail (owner, 21 Dec): drag or swipe with momentum and
 * soft, springy ends; the wheel or trackpad and the arrow keys on a
 * desktop; a glide to a stop. A drag never counts as a tap on a stop.
 *
 * Each frame writes transforms only; sizes come from a ResizeObserver's
 * entry, never read in a frame (CLAUDE.md, battle smoothness; the trail's
 * spec counts layout reads while it pans). Reduce motion: no momentum and
 * no glide, the view jumps.
 */

/** Pixels a press may move and still be a tap. */
export const TAP_SLOP = 8;
/** How much of a pull past an end shows (the rest is the spring's). */
const OVERPULL = 0.35;
/** Momentum kept per 16 ms. */
const FRICTION = 0.93;

export interface PanLayer {
  el: HTMLElement;
  /** Parallax: 1 moves with the world, less is farther away. */
  rate: number;
}

export interface TrailPan {
  /** The world's left edge, in pixels from the view's (≤ 0). */
  readonly offset: number;
  /** The width of the view the player sees, as last measured: the view
   *  less what floats over its right side (the card). */
  readonly viewW: number;
  /** The whole view's width, cover included. */
  readonly fullW: number;
  /** How much of the view's right side something covers, in pixels. */
  setCover(px: number): void;
  /** Set the world's width in pixels (after a measure). */
  setWorld(width: number): void;
  /** Jump to an offset (kept inside the world). */
  jump(offset: number): void;
  /** Glide to an offset over `ms` (a jump with Reduce motion). */
  glide(offset: number, ms?: number): Promise<void>;
  /** Called whenever the offset changes (the edges' shading). */
  onMove?: (offset: number) => void;
  destroy(): void;
}

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function trailPan(
  view: HTMLElement,
  layers: readonly PanLayer[],
  o: {
    still: () => boolean;
    /** The view's measured size, before the first paint at that size. */
    onSize?: (width: number, height: number) => void;
  },
): TrailPan {
  let offset = 0;
  let viewW = 0;
  let worldW = 0;
  let cover = 0;
  let frame = 0;
  let glideDone: (() => void) | null = null;

  // The world's end may pass under what covers the view's right side: the
  // painting runs on past the last stop (trail-layout.ts TRAIL_PAD_END).
  const least = () => Math.min(0, viewW - worldW);
  const clamp = (x: number) => Math.max(least(), Math.min(0, x));
  /** A pull past an end shows only part of itself. */
  const soft = (x: number) => {
    if (x > 0) return x * OVERPULL;
    const end = least();
    return x < end ? end + (x - end) * OVERPULL : x;
  };

  function paint(x: number) {
    offset = x;
    for (const l of layers)
      l.el.style.transform = `translate3d(${Math.round(x * l.rate * 10) / 10}px,0,0)`;
    pan.onMove?.(x);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    glideDone?.();
    glideDone = null;
  }

  /* ---------------------------------------------------------- drag */
  let press: { id: number; x: number; from: number; t: number } | null = null;
  let dragging = false;
  let swallowClick = false;
  let samples: { x: number; t: number }[] = [];

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    stop();
    press = { id: e.pointerId, x: e.clientX, from: offset, t: e.timeStamp };
    dragging = false;
    samples = [{ x: e.clientX, t: e.timeStamp }];
  };
  const onMove = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    const dx = e.clientX - press.x;
    if (!dragging) {
      if (Math.abs(dx) < TAP_SLOP) return;
      dragging = true;
      view.classList.add("is-dragging");
      view.setPointerCapture?.(e.pointerId);
    }
    samples.push({ x: e.clientX, t: e.timeStamp });
    if (samples.length > 6) samples.shift();
    paint(soft(press.from + dx));
  };
  const onUp = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    press = null;
    if (!dragging) return;
    dragging = false;
    swallowClick = true;
    view.classList.remove("is-dragging");
    const first = samples[0];
    const last = samples[samples.length - 1];
    const dt = Math.max(1, last.t - first.t);
    const recent = e.timeStamp - last.t < 80;
    const v = recent ? (last.x - first.x) / dt : 0;
    coast(o.still() ? 0 : v);
  };
  const onCancel = (e: PointerEvent) => {
    if (press?.id === e.pointerId) onUp(e);
  };
  // A drag that ends over a stop must not press it.
  const onClick = (e: MouseEvent) => {
    if (!swallowClick) return;
    swallowClick = false;
    e.preventDefault();
    e.stopPropagation();
  };

  /** Momentum after a fling, then the spring back inside the ends. */
  function coast(v0: number) {
    let v = v0;
    let prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(48, now - prev);
      prev = now;
      let x = offset + v * dt;
      const inside = clamp(x);
      if (x !== inside) {
        v *= Math.pow(0.6, dt / 16);
        x = x + (inside - x) * Math.min(1, 0.22 * (dt / 16));
      } else v *= Math.pow(FRICTION, dt / 16);
      if (Math.abs(v) < 0.02 && Math.abs(inside - x) < 0.5) {
        paint(inside);
        frame = 0;
        return;
      }
      paint(x);
      frame = requestAnimationFrame(step);
    };
    if (o.still()) return paint(clamp(offset));
    frame = requestAnimationFrame(step);
  }

  /* ---------------------------------------------------- wheel, keys */
  const onWheel = (e: WheelEvent) => {
    if (worldW <= viewW - cover) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const next = clamp(offset - d * (e.deltaMode === 1 ? 32 : 1));
    if (next === offset) return;
    e.preventDefault();
    stop();
    paint(next);
  };
  const onKey = (e: KeyboardEvent) => {
    const by =
      e.key === "ArrowLeft"
        ? (viewW - cover) * 0.6
        : e.key === "ArrowRight"
          ? -(viewW - cover) * 0.6
          : e.key === "Home"
            ? Infinity
            : e.key === "End"
              ? -Infinity
              : 0;
    if (!by) return;
    e.preventDefault();
    void pan.glide(offset + by, 320);
  };

  const sized = new ResizeObserver(([entry]) => {
    viewW = entry.contentRect.width;
    o.onSize?.(viewW, entry.contentRect.height);
    paint(clamp(offset));
  });
  sized.observe(view);
  view.addEventListener("pointerdown", onDown);
  view.addEventListener("pointermove", onMove);
  view.addEventListener("pointerup", onUp);
  view.addEventListener("pointercancel", onCancel);
  view.addEventListener("click", onClick, true);
  view.addEventListener("wheel", onWheel, { passive: false });
  view.addEventListener("keydown", onKey);

  const pan: TrailPan = {
    get offset() {
      return offset;
    },
    get viewW() {
      return viewW - cover;
    },
    get fullW() {
      return viewW;
    },
    setCover(px) {
      cover = Math.max(0, Math.min(viewW * 0.7, px));
      paint(clamp(offset));
    },
    setWorld(width) {
      worldW = width;
      paint(clamp(offset));
    },
    jump(x) {
      stop();
      paint(clamp(x));
    },
    glide(x, ms = 520) {
      stop();
      const to = clamp(x);
      if (o.still() || Math.abs(to - offset) < 1) {
        paint(to);
        return Promise.resolve();
      }
      const from = offset;
      const t0 = performance.now();
      return new Promise<void>((done) => {
        glideDone = done;
        const step = (now: number) => {
          const t = Math.min(1, (now - t0) / ms);
          paint(from + (to - from) * easeInOut(t));
          if (t < 1) frame = requestAnimationFrame(step);
          else {
            frame = 0;
            glideDone = null;
            done();
          }
        };
        frame = requestAnimationFrame(step);
      });
    },
    destroy() {
      stop();
      sized.disconnect();
      view.removeEventListener("pointerdown", onDown);
      view.removeEventListener("pointermove", onMove);
      view.removeEventListener("pointerup", onUp);
      view.removeEventListener("pointercancel", onCancel);
      view.removeEventListener("click", onClick, true);
      view.removeEventListener("wheel", onWheel);
      view.removeEventListener("keydown", onKey);
    },
  };
  return pan;
}
