/**
 * The things in a panel that are neither its place nor its cast: props
 * (a painted picture, words lettered on it) and puffs of steam,
 * dust or water. How each moves is a class and a time; story-scenery.css plays it.
 */
import { t } from "../../i18n";
import type { ComicProp, ComicPuff, PictureProp } from "./comic-types";
import { el, placed, setAfloat } from "./panel-nodes";
import { timed } from "./timed-picture";
import { SPRAY } from "./wet-spray";

/** A prop's painted picture to put in the panel, its own from then on:
 *  undefined if it didn't load. */
export type PropPicture = (prop: ComicProp) => HTMLCanvasElement | undefined;

/** A box in a picture's place that the picture fills, for more to lie on it. */
function boxOf(picture: HTMLCanvasElement) {
  const box = el("div", `${picture.className} is-stack`);
  box.style.cssText = picture.style.cssText;
  box.style.aspectRatio = `${picture.width} / ${picture.height}`;
  picture.className = "sc-prop-art";
  picture.style.cssText = "";
  box.append(picture);
  return box;
}
/** Another picture, filling the same box. */
function lidOver(over: HTMLCanvasElement, className: string) {
  over.className = `sc-prop-art ${className}`;
  return over;
}

/**
 * Running water's box: the picture, and over it the other one that fades in
 * and out (PictureProp.runs).
 */
function running(
  picture: HTMLCanvasElement,
  over: HTMLCanvasElement | undefined,
  { beat, breathes }: NonNullable<PictureProp["runs"]>,
) {
  const box = boxOf(picture);
  box.classList.add("is-running");
  box.style.setProperty("--beat", `${-beat}ms`);
  box.classList.toggle("is-breathing", !!breathes);
  if (over) box.append(lidOver(over, "is-over"));
  return box;
}

/** What is struck in a box gives way for a moment (PictureProp.struck). */
function struck(
  picture: HTMLCanvasElement,
  over: HTMLCanvasElement | undefined,
  { at, foot }: NonNullable<PictureProp["struck"]>,
) {
  const box = boxOf(picture);
  if (over) box.append(lidOver(over, "is-round"));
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
  const nodes = timed(p, propPictureNodes(p, painted));
  if (isFront(p)) for (const node of nodes) node.classList.add("is-front");
  return nodes;
}

function propPictureNodes(p: ComicProp, painted?: PropPicture): HTMLElement[] {
  const own = painted?.(p);
  if (!own) return [];
  const classes = ["sc-prop"];
  if (p.soft) classes.push("is-soft");
  if (p.motion) classes.push(`is-${p.motion.kind}`);
  const picture = placed(own, classes.join(" "), p.spot, p.tilt);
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
    return [struck(picture, over, p.struck)];
  }
  if (p.runs) {
    const over = painted?.({ picture: p.runs.picture, spot: p.spot });
    return [running(picture, over, p.runs)];
  }
  if (!p.words) return [picture];
  // Words ride on the picture: one box the picture fills moves them both.
  const { line, at, left, top, width, height } = p.words;
  const box = boxOf(picture);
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

/** A puff of steam, dust or water: it swells, drifts and fades, once. */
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
  if (p.of === "spray") {
    node.classList.toggle("is-flipped", (p.blow ?? 0) > 0);
    node.innerHTML = SPRAY;
  }
  return node;
}
