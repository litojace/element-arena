/** How a comic's panel makes and moves its elements (comic-panel.ts). */
import type { PanelSpot } from "./comic-types";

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
    width: spot.width === undefined ? undefined : `${spot.width}%`,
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
