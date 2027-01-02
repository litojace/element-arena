/**
 * A figure's shadow as an element of its panel (figure-shade.ts says where it
 * lies and its shape): one soft picture, painted once, moved and faded with
 * its figure. Only as it gets softer in the air, or lets go of a tail, is it
 * painted again.
 */
import type { SceneLight } from "./backdrops/backdrop";
import { fadeInStills, shadeLeft, stillAlpha } from "./comic-timing";
import type { ComicActor } from "./comic-types";
import { shadeBox, type ShadeShape } from "./figure-shade";
import { el, fadeStill } from "./panel-nodes";

/**
 * From its darkest spot (0) to its rim (1), how dark it is, in shares of its
 * darkest: `on` the ground, where it has a dark core, and high up, where it
 * is soft all through. The films' own (scripts/series, air-shadow.ts SHADE).
 */
const SOFT = [
  { on: 0.2, high: 0, dark: 1 },
  { on: 0.62, high: 0.4, dark: 0.68 },
  { on: 1, high: 1, dark: 0 },
] as const;
/** The painters' shade (scenery/paint/brush.ts castShade), and by night one
 *  darker still: night stone is dark itself. */
const TONE = { day: "26, 17, 18", night: "6, 5, 16" } as const;
const DARKEST = { day: 0.72, night: 0.95 } as const;
/** Its picture's height, px: it is soft, so few do. */
const TALL = 48;
/** Its core and its tail's reach go and come in so many painted steps. */
const STEPS = 16;

interface Painted {
  shape: ShadeShape;
  tone: keyof typeof TONE;
  /** Of its dark core, and of its tail's reach, in STEPS. */
  core: number;
  reach: number;
}
const shades = new WeakMap<HTMLCanvasElement, Painted>();

/** Paint it with so much of its core and of its tail's reach. Its box stays as
 *  it is. */
function paint(node: HTMLCanvasElement, { shape, tone, core, reach }: Painted) {
  const c = node.getContext("2d");
  if (!c) return;
  const whole = shadeBox(shape),
    now = shadeBox(shape, reach / STEPS);
  const px = TALL / whole.high;
  // (Its halves meet on a whole pixel: no seam.)
  const middle = Math.round(whole.left * px);
  const soft = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const { on, high, dark } of SOFT)
    soft.addColorStop(
      high + ((on - high) * core) / STEPS,
      `rgba(${TONE[tone]}, ${dark * DARKEST[tone]})`,
    );
  c.clearRect(0, 0, node.width, node.height);
  c.fillStyle = soft;
  for (const [side, long] of [
    [-1, now.left],
    [1, now.right],
  ]) {
    c.setTransform(side * long * px, 0, 0, TALL / 2, middle, TALL / 2);
    c.fillRect(0, -1, 1, 2);
  }
  c.resetTransform();
}

/** The element of a shadow of `shape`, placed by `style`, in a place's `light`. */
export function shadeNode(
  shape: ShadeShape,
  style: Record<string, string>,
  light?: SceneLight,
) {
  const node = el("canvas", "sc-shade", style);
  const { wide, high } = shadeBox(shape);
  node.height = TALL;
  node.width = Math.ceil((TALL * wide) / high);
  const painted: Painted = {
    shape,
    tone: light === "moon" ? "night" : "day",
    core: STEPS,
    reach: STEPS,
  };
  shades.set(node, painted);
  paint(node, painted);
  node.setAttribute("aria-hidden", "true");
  return node;
}

/** What is left of it with its figure `up` in the air, in figure heights, and
 *  `alpha` of it showing (comic-timing.ts shadeLeft). */
export function leaveShade(node: HTMLCanvasElement, up: number, alpha: number) {
  const left = shadeLeft(up, alpha);
  node.style.scale = left.size.toFixed(3);
  node.style.opacity = left.dark.toFixed(3);
  const painted = shades.get(node);
  if (!painted) return;
  const core = Math.round(left.core * STEPS),
    { tail } = painted.shape;
  // (None to take in: nothing to paint again for.)
  const reach = tail.left + tail.right ? Math.round(left.tail * STEPS) : STEPS;
  if (core === painted.core && reach === painted.reach) return;
  Object.assign(painted, { core, reach });
  paint(node, painted);
}

/** How high `a` is over the ground where it ends, in its own heights. */
const upAtRest = ({ floats = 0, spot }: ComicActor) => floats / spot.height;

/** A figure's shadow as its still has it: where it stands in the end. */
export function restShade(node: HTMLCanvasElement, a: ComicActor) {
  node.style.removeProperty("transform");
  // (None once it is down in the ground.)
  leaveShade(node, upAtRest(a), a.into ? 0 : stillAlpha(a));
  fadeShadow(node, a, upAtRest(a));
}

/** A shadow of `a`, this far `up`, comes and goes with it where the cast are
 *  stills: the soft one here, and its shape on the ground (cast-shadow.ts). */
export function fadeShadow(node: HTMLCanvasElement, a: ComicActor, up: number) {
  const fade = fadeInStills(a);
  if (fade) fadeStill(node, fade, shadeLeft(up, fade.there).dark);
}
