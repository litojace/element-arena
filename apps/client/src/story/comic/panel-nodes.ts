/** How a comic's panel makes and moves its elements (comic-panel.ts). */
import type { PaintedPose } from "./comic-actors";
import { alphaAt, shadeNear } from "./comic-timing";
import type { ComicActor, PanelSpot } from "./comic-types";

/** An element with a class and its style, custom properties included. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  style: Partial<Record<string, string>> = {},
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  for (const [name, value] of Object.entries(style))
    if (value !== undefined) node.style.setProperty(name, value);
  return node;
}

/** A painted picture placed by its spot: centred at x, standing at bottom. */
export function placed(
  source: HTMLCanvasElement,
  className: string,
  spot: PanelSpot,
  tilt = 0,
) {
  // A copy: the same pose may stand in two panels, and a node is in one place.
  const copy = el("canvas", className, {
    left: `${spot.x}%`,
    bottom: `${spot.bottom}%`,
    height: `${spot.height}%`,
    "--tilt": `${tilt}deg`,
  });
  copy.width = source.width;
  copy.height = source.height;
  copy.getContext("2d")?.drawImage(source, 0, 0);
  copy.setAttribute("aria-hidden", "true");
  return copy;
}

/** How far a floating thing rises, in percent of the panel's height. */
const FLOAT = 1.1;
/** Set a thing afloat: every one rises alike, whatever its own height. */
export function setAfloat(node: HTMLElement, { height }: PanelSpot) {
  node.classList.add("is-afloat");
  node.style.setProperty("--rise", `${(-100 * FLOAT) / height}%`);
}

/** A figure's shadow as its still has it: where it stands in the end. */
export function restShade(shade: HTMLElement, a: ComicActor) {
  const near = shadeNear(a.floats ?? 0);
  shade.style.removeProperty("transform");
  shade.style.scale = String(near);
  shade.style.opacity = String(alphaAt(a, Infinity) * near);
}

/**
 * A painted pose placed by its figure: the body is `spot.height` tall and
 * stands at `spot.bottom`, its sparks and glow round it wherever they fall
 * (the live rigs stand the same way: comic-rig-game.ts).
 */
export function placedFigure(
  { canvas, picture, figure }: PaintedPose,
  className: string,
  spot: PanelSpot,
  /** Degrees, about the figure's own middle. */
  turned = 0,
) {
  const perUnit = spot.height / (figure.bottom - figure.top);
  const node = placed(canvas, className, {
    x: spot.x,
    bottom: spot.bottom - perUnit * (picture.bottom - figure.bottom),
    height: perUnit * (picture.bottom - picture.top),
  });
  const middle = (figure.left + figure.right) / 2 - picture.left;
  node.style.translate = `${(-100 * middle) / (picture.right - picture.left)}% 0`;
  if (turned) {
    const down = (figure.top + figure.bottom) / 2 - picture.top;
    const share = (part: number, whole: number) => `${(100 * part) / whole}%`;
    node.style.transformOrigin = `${share(middle, picture.right - picture.left)} ${share(down, picture.bottom - picture.top)}`;
    node.style.rotate = `${turned}deg`;
  }
  return node;
}
