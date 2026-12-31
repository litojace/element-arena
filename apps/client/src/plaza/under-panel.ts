/**
 * What of the Plaza an open panel hides (docs/network-performance.md, "Heat").
 *
 * The Plaza's Shop covers three quarters of a phone's screen, and the Plaza
 * went on drawing whole behind it. Its panel is opaque, so what lies wholly
 * under it is left out (skip-hidden.ts); the strips that show are drawn as
 * ever, at the same rate, and the picture on the glass is the same.
 */
import { drawAllBut, type Part } from "./skip-hidden";

/** A panel over less of the canvas than this isn't worth the asking. */
const WORTH = 0.4;

/** Nothing shows through it: a whole colour, square corners, not fading. */
const isSolid = (style: CSSStyleDeclaration) =>
  style.opacity === "1" &&
  parseFloat(style.borderRadius) === 0 &&
  style.clipPath === "none" &&
  style.backgroundColor !== "transparent" &&
  // (A colour that lets light through is written with its alpha.)
  !/rgba|\//.test(style.backgroundColor);

export class UnderPanel {
  private panel: HTMLElement | null = null;
  /** What it hides; null: nothing; undefined: not known yet. */
  private hidden: Part | null | undefined;
  /** The canvas's size `hidden` was measured on. */
  private measuredOn = "";
  /** The last frame left out what the panel hid. */
  private partly = false;
  private sizes: ResizeObserver;

  /** `redraw` draws the Plaza at once, outside its frames. */
  constructor(
    private layer: HTMLElement,
    private canvas: HTMLCanvasElement,
    redraw: () => void,
  ) {
    // Told after the frame's drawing and before it is painted: what a
    // smaller panel uncovers is drawn in that same frame.
    this.sizes = new ResizeObserver(() => {
      this.hidden = undefined;
      if (this.partly) redraw();
    });
  }

  /** The open panel over the Plaza, not one on its way out. */
  private open() {
    const host = Array.from(this.layer.children).find((el) =>
      el.matches(".ui-panel-host:not([data-ui-leaving], [data-ui-parked])"),
    );
    return host?.querySelector<HTMLElement>(":scope > .ui-panel") ?? null;
  }

  private measure(panel: HTMLElement): Part | null | undefined {
    // Its entrance slides and fades it in: nothing is hidden until it rests.
    if (panel.getAnimations().length) return undefined;
    if (!isSolid(getComputedStyle(panel))) return null;
    const { width, height } = this.canvas,
      on = this.canvas.getBoundingClientRect(),
      r = panel.getBoundingClientRect(),
      k = width / on.width,
      // (A pixel in from its edge, whatever the screen rounds.)
      left = Math.max(0, Math.ceil((r.left - on.left) * k) + 1),
      top = Math.max(0, Math.ceil((r.top - on.top) * k) + 1),
      right = Math.min(width, Math.floor((r.right - on.left) * k) - 1),
      bottom = Math.min(height, Math.floor((r.bottom - on.top) * k) - 1),
      area = Math.max(0, right - left) * Math.max(0, bottom - top);
    return area < WORTH * width * height ? null : { left, top, right, bottom };
  }

  /** What is hidden now. `covered`: something is open over the Plaza. */
  private now(covered: boolean) {
    const panel = covered ? this.open() : null,
      size = `${this.canvas.width}x${this.canvas.height}`;
    if (panel !== this.panel) {
      this.sizes.disconnect();
      this.panel = panel;
      this.hidden = undefined;
      if (panel) this.sizes.observe(panel);
    }
    if (size !== this.measuredOn) this.hidden = undefined;
    this.measuredOn = size;
    if (!panel) return null;
    if (this.hidden === undefined) this.hidden = this.measure(panel);
    return this.hidden;
  }

  /** What it hid shows again: this frame may not be skipped. */
  uncovers(covered: boolean) {
    return this.partly && !this.now(covered);
  }

  /** Have `paint` draw the Plaza, but for what the panel hides. */
  draw(g: CanvasRenderingContext2D, covered: boolean, paint: () => void) {
    const hidden = this.now(covered);
    this.partly = !!hidden;
    if (hidden) drawAllBut(g, hidden, paint);
    else paint();
  }

  stop() {
    this.sizes.disconnect();
    this.panel = null;
  }
}
