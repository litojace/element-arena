/** How a comic's panel makes and moves its elements (comic-panel.ts). */
import type { PaintedPose } from "./comic-actors";
import { alphaAt, shadeLeft, stillAlpha } from "./comic-timing";
import type { ComicActor, PanelSpot } from "./comic-types";
import { spotWidthCss } from "./spot-width";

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

/**
 * How far a picture is moved aside of its spot, in percent of its own width
 * (what CSS moves it by): the spot says it in shares of its height.
 */
export const asideShift = (
  { aside = 0 }: PanelSpot,
  picture: { width: number; height: number },
) => (100 * aside * picture.height) / picture.width;

/** A painted picture placed by its spot: centred at x, standing at bottom. */
export function placed(
  source: HTMLCanvasElement,
  className: string,
  spot: PanelSpot,
  tilt = 0,
  widths = spotWidthCss(spot),
) {
  // A copy: the same pose may stand in two panels, and a node is in one place.
  const copy = el("canvas", className, {
    left: `${spot.x}%`,
    bottom: `${spot.bottom}%`,
    height: `${spot.height}%`,
    "--tilt": `${tilt}deg`,
    "--across": `${asideShift(spot, source) - 50}%`,
  });
  for (const width of widths) copy.style.setProperty("width", width);
  copy.width = source.width;
  copy.height = source.height;
  copy.getContext("2d")?.drawImage(source, 0, 0);
  copy.setAttribute("aria-hidden", "true");
  return copy;
}

/** How far a floating thing rises, in percent of the panel's height. */
const FLOAT = 1.1;
/** Set a thing afloat: every one rises alike, whatever its own height. */
export function setAfloat(
  node: HTMLElement,
  { height }: Pick<PanelSpot, "height">,
) {
  node.classList.add("is-afloat");
  node.style.setProperty("--rise", `${(-100 * FLOAT) / height}%`);
}

/** Its shadow's size and darkness, with it `aloft`, `alpha` of it showing and
 *  so far into a `hop` (comic-timing.ts shadeLeft). */
export function leaveShade(
  shade: HTMLElement,
  aloft: number,
  alpha: number,
  hop = 0,
) {
  const { size, dark } = shadeLeft(aloft, alpha, hop);
  shade.style.scale = size.toFixed(3);
  shade.style.opacity = dark.toFixed(3);
}

/** A figure's shadow as its still has it: where it stands in the end. */
export function restShade(shade: HTMLElement, a: ComicActor) {
  shade.style.removeProperty("transform");
  // (None once it is down in the ground.)
  leaveShade(shade, a.floats ?? 0, a.into ? 0 : stillAlpha(a));
  if (!a.leaves?.inStills) return;
  const { dark } = shadeLeft(a.floats ?? 0, alphaAt(a, a.leaves.at));
  fadeStill(shade, a.leaves, dark);
}

/**
 * `node`, a figure's still or its shadow, is `there` this much until the
 * figure leaves, and then fades to what its still has in the end
 * (story-scenery.css): while its panel plays in stills, on Low graphics.
 */
export function fadeStill(
  node: HTMLElement,
  leaves: NonNullable<ComicActor["leaves"]>,
  there: number,
) {
  const { at, ms } =
    typeof leaves.inStills === "object" ? leaves.inStills : leaves;
  node.classList.add("is-leaving");
  node.style.setProperty("--there", there.toFixed(3));
  node.style.setProperty("--go", `${at}ms`);
  node.style.setProperty("--over", `${ms}ms`);
}

/** How far down a pose's picture its body ends, as a share of it; or its
 *  `ground`, rig units under its anchor, where it stands on something else. */
export const feetShare = (
  { picture, figure }: PaintedPose,
  ground = figure.bottom,
) => (ground - picture.top) / (picture.bottom - picture.top);

/**
 * A painted pose placed by its figure: the body is `spot.height` tall and
 * stands at `spot.bottom`, its sparks and glow round it wherever they fall
 * (the live rigs stand the same way: comic-rig-game.ts). What is lower than
 * `ground` (percent of the panel) is cut off: it stands in a hole.
 */
export function placedFigure(
  { canvas, picture, figure }: PaintedPose,
  className: string,
  spot: PanelSpot,
  /** Its hole's near lip; and degrees, about the figure's own middle. */
  { ground, turned = 0 }: { ground?: number; turned?: number } = {},
) {
  const perUnit = spot.height / (figure.bottom - figure.top);
  const bottom = spot.bottom - perUnit * (picture.bottom - figure.bottom),
    height = perUnit * (picture.bottom - picture.top);
  const wide = picture.right - picture.left;
  const node = placed(
    canvas,
    className,
    { x: spot.x, bottom, height },
    0,
    spotWidthCss(spot, wide / (figure.right - figure.left)),
  );
  if (ground !== undefined && ground > bottom)
    node.style.clipPath = `inset(0 0 ${(100 * (ground - bottom)) / height}% 0)`;
  const middle = (figure.left + figure.right) / 2 - picture.left;
  // How far aside of its spot it stands is in shares of its own height.
  const aside = (spot.aside ?? 0) * (figure.bottom - figure.top);
  node.style.setProperty("--across", `${(-100 * (middle - aside)) / wide}%`);
  if (turned) {
    const down = (figure.top + figure.bottom) / 2 - picture.top;
    const share = (part: number, whole: number) => `${(100 * part) / whole}%`;
    node.style.transformOrigin = `${share(middle, wide)} ${share(down, picture.bottom - picture.top)}`;
    node.style.rotate = `${turned}deg`;
  }
  return node;
}
