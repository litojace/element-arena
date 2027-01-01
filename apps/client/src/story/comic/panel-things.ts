/**
 * The things in a panel that are neither its place nor its cast: props
 * (a rock, a painted picture, words lettered on it) and puffs of steam or
 * dust. How each moves is a class and a time; story-scenery.css plays it.
 */
import { t } from "../../i18n";
import { GFX } from "../../hub-art/gfx";
import type { ComicProp, ComicPuff, PictureProp } from "./comic-types";
import { el, placed, setAfloat } from "./panel-nodes";
import { timed } from "./timed-picture";

/** Finds a prop's painted picture: undefined where it has none. */
export type PropPicture = (prop: ComicProp) => HTMLCanvasElement | undefined;

/** Rock width in the art kit's units: drawn at 2× (hub-art/gfx.ts). */
const ROCK_UNITS = 90;

/** A box in a picture's place that the picture fills, for more to lie on it. */
function boxOf(picture: HTMLElement, { width, height }: HTMLCanvasElement) {
  const box = el("div", `${picture.className} is-stack`);
  box.style.cssText = picture.style.cssText;
  box.style.aspectRatio = `${width} / ${height}`;
  picture.className = "sc-prop-art";
  picture.style.cssText = "";
  box.append(picture);
  return box;
}
/** Another picture filling the same box (a copy: a node is in one place). */
function copyOver(over: HTMLCanvasElement, className: string) {
  const copy = el("canvas", `sc-prop-art ${className}`);
  copy.width = over.width;
  copy.height = over.height;
  copy.getContext("2d")?.drawImage(over, 0, 0);
  return copy;
}

/**
 * Running water's box: the picture, and over it the other one that fades in
 * and out (PictureProp.runs).
 */
function running(
  picture: HTMLElement,
  over: HTMLCanvasElement | undefined,
  { beat, breathes }: NonNullable<PictureProp["runs"]>,
  source: HTMLCanvasElement,
) {
  const box = boxOf(picture, source);
  box.classList.add("is-running");
  box.style.setProperty("--beat", `${-beat}ms`);
  box.classList.toggle("is-breathing", !!breathes);
  if (over) box.append(copyOver(over, "is-over"));
  return box;
}

/** What is struck in a box gives way for a moment (PictureProp.struck). */
function struck(
  picture: HTMLElement,
  over: HTMLCanvasElement | undefined,
  { at, foot }: NonNullable<PictureProp["struck"]>,
  source: HTMLCanvasElement,
) {
  const box = boxOf(picture, source);
  if (over) box.append(copyOver(over, "is-round"));
  box.style.setProperty("--foot", `${foot}%`);
  // One animation a blow, each from its own moment.
  box.style.setProperty(
    "--blows",
    at.map((ms) => `sc-prop-struck 0.62s ease-in ${ms}ms`).join(", "),
  );
  return box;
}

/**
 * A prop, set to come, move and go, with its words lettered on it. The
 * outermost element says it is in front: the live cast goes in under it
 * (comic-rig-game.ts).
 */
export function propNodes(p: ComicProp, painted?: PropPicture) {
  const nodes = timed("rock" in p ? {} : p, propPictureNodes(p, painted));
  if (isFront(p)) for (const node of nodes) node.classList.add("is-front");
  return nodes;
}

function propPictureNodes(p: ComicProp, painted?: PropPicture): HTMLElement[] {
  const source =
    painted?.(p) ?? ("rock" in p ? GFX.rock(p.rock, ROCK_UNITS).c : undefined);
  if (!source) return [];
  const classes = ["sc-prop"];
  if (p.soft) classes.push("is-soft");
  if ("rock" in p) return [placed(source, classes.join(" "), p.spot, p.tilt)];
  if (p.motion) classes.push(`is-${p.motion.kind}`);
  const picture = placed(source, classes.join(" "), p.spot, p.tilt);
  picture.dataset.picture = p.picture;
  if (p.afloat) setAfloat(picture, p.spot);
  if (p.keepClear) picture.dataset.keepClear = "";
  if (p.background) picture.classList.add("is-background");
  if (p.motion) picture.style.setProperty("--at", `${p.motion.at}ms`);
  for (const stop of ["via", "to"] as const) {
    const spot = p.motion?.[stop];
    if (!spot) continue;
    picture.style.setProperty(`--${stop}-x`, `${spot.x * 100}%`);
    picture.style.setProperty(`--${stop}-y`, `${spot.y * 100}%`);
  }
  if (p.motion?.low !== undefined)
    picture.style.setProperty("--low", `${p.motion.low}`);
  if (p.struck) {
    const over = painted?.({ picture: p.struck.picture, spot: p.spot });
    return [struck(picture, over, p.struck, source)];
  }
  if (p.runs) {
    const over = painted?.({ picture: p.runs.picture, spot: p.spot });
    return [running(picture, over, p.runs, source)];
  }
  if (!p.words) return [picture];
  // Words ride on the picture: one box the picture fills moves them both.
  const { line, at, left, top, width, height } = p.words;
  const box = boxOf(picture, source);
  box.classList.add("is-lettered");
  const words = el("span", "sc-lettered", {
    left: `${left}%`,
    top: `${top}%`,
    width: `${width}%`,
    height: `${height}%`,
    "--at": `${at}ms`,
  });
  const inner = el("span", "");
  inner.textContent = t(line);
  inner.dataset.line = line;
  words.append(inner);
  box.append(words);
  return [box];
}

/** In front of the cast. */
export const isFront = (p: ComicProp) => "picture" in p && !!p.front;

/** A puff of steam or dust: it swells, drifts and fades, once. */
export function puff(p: ComicPuff) {
  const node = el("span", `sc-puff is-${p.of}${p.front ? " is-front" : ""}`, {
    left: `${p.x}%`,
    bottom: `${p.bottom}%`,
    height: `${p.size}%`,
    "--at": `${p.at}ms`,
    "--ms": `${p.ms}ms`,
    "--blow": `${p.blow ?? 0}%`,
  });
  node.setAttribute("aria-hidden", "true");
  return node;
}
