/**
 * Rain in a backdrop as elements (backdrops/rain.ts says where): a tile of
 * streaks that falls over its layer, brighter before a lamp, and the small
 * splashes where it lands. themes/poster/story-rain.css moves them: nothing
 * is drawn while a panel plays.
 */
import { lowGraphics } from "../../graphics-quality";
import type { RainFall, RainLands, RainLight } from "./backdrops/rain";
import { layOver } from "./figure-wash";
import { el } from "./panel-nodes";
import { lampBy, numbers, placesFor, type RainHit } from "./rain-places";
import { FRAME } from "./scenery/vale-frame";

const percent = (part: number, of: number) =>
  `${((100 * part) / of).toFixed(2)}%`;

/** One tile more than the layer is tall, carried down by it, again and again. */
function streaks({ tile, ms }: RainFall, src: string): HTMLElement {
  const fall = el("div", "sc-fall", {
    "--tile": `${tile / FRAME.h}`,
    "--falls-ms": `${ms}ms`,
  });
  fall.style.backgroundImage = `url("${src}")`;
  return fall;
}

/** A frame-wide box over the scene's picture, for what has its place in it. */
function overScene(className: string) {
  const box = el("div", `sc-scene is-centre ${className}`, {
    "aspect-ratio": `${FRAME.w} / ${FRAME.h}`,
  });
  box.setAttribute("aria-hidden", "true");
  return box;
}

/** What shows of the streaks that are lit: a soft round before each lamp. */
const beforeLamps = (lights: readonly RainLight[]) =>
  lights
    .map(
      ({ x, y, r }) =>
        `radial-gradient(ellipse ${percent(r, FRAME.w)} ${percent(r, FRAME.h)} at ${percent(x, FRAME.w)} ${percent(y, FRAME.h)}, #000 25%, transparent)`,
    )
    .join(", ");

/** The falling rain: with lamps behind it a second time, only before them.
 *  (Low graphics has it once.) */
export function fallingRain(fall: RainFall, src: string): HTMLElement[] {
  const all = streaks(fall, src);
  all.setAttribute("aria-hidden", "true");
  if (!fall.lights?.length || lowGraphics()) return [all];
  const lit = overScene("sc-fall-lit");
  lit.style.maskImage = beforeLamps(fall.lights);
  lit.append(streaks(fall, src));
  return [all, lit];
}

/** The pictures of a splash, side by side in `coilworks-rain-hits`. */
const HITS = { crown: 0, tick: 1, ring: 2 } as const satisfies Record<
  RainHit["kind"],
  number
>;
/** How many splashes a floor as wide as the frame has, and on Low. */
export const SPLASHES = 44;
export const FEWER = 14;

/** One splash, cut from the picture and lit by its lamp, once. */
function splash(hit: RainHit, picture: HTMLImageElement, color?: string) {
  const w = picture.naturalWidth / Object.keys(HITS).length,
    h = picture.naturalHeight;
  const canvas = el("canvas", `sc-hit is-${hit.kind}`);
  Object.assign(canvas, { width: w, height: h });
  const g = canvas.getContext("2d");
  if (!g) throw new Error(`rain-nodes: no 2D context for ${w}×${h}`);
  g.drawImage(picture, HITS[hit.kind] * w, 0, w, h, 0, 0, w, h);
  if (color) layOver(g, { color, alpha: 0.4 });
  return canvas;
}

/** The splashes on the floor, the ledges and the puddles, each in its own
 *  time: a few at once, never in step. Low graphics has fewer. */
export function rainLanding(
  lands: RainLands,
  picture: HTMLImageElement,
): HTMLElement[] {
  const r = numbers(104729);
  const box = overScene("sc-hits");
  for (const hit of placesFor(lands, lowGraphics() ? FEWER : SPLASHES)) {
    const node = splash(hit, picture, lampBy(lands.lights ?? [], hit.x));
    const ms = 1700 + r() * 900;
    for (const [name, value] of Object.entries({
      left: percent(hit.x, FRAME.w),
      bottom: percent(FRAME.h - hit.y, FRAME.h),
      height: percent(64 * hit.size, FRAME.h),
      "--hits-ms": `${ms.toFixed(0)}ms`,
      "--hits-at": `${(-r() * ms).toFixed(0)}ms`,
    }))
      node.style.setProperty(name, value);
    box.append(node);
  }
  return [box];
}
