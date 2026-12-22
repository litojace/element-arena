/**
 * The things in a panel that are neither its place nor its cast: props
 * (a rock, a painted picture, words lettered on it) and puffs of steam or
 * dust. How each moves is a class and a time; story-scenery.css plays it.
 */
import { t } from "../../i18n";
import { GFX } from "../../hub-art/gfx";
import type { ComicProp, ComicPuff } from "./comic-types";
import { el, placed, setAfloat } from "./panel-nodes";
import { timed } from "./timed-picture";

/** Finds a prop's painted picture: undefined where it has none. */
export type PropPicture = (prop: ComicProp) => HTMLCanvasElement | undefined;

/** Rock width in the art kit's units: drawn at 2× (hub-art/gfx.ts). */
const ROCK_UNITS = 90;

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
  if (p.motion) picture.style.setProperty("--at", `${p.motion.at}ms`);
  if (!p.words) return [picture];
  // Words ride on the picture: one box the picture fills moves them both.
  const { line, at, left, top, width, height } = p.words;
  const box = el("div", `${picture.className} is-lettered`);
  box.style.cssText = picture.style.cssText;
  box.style.aspectRatio = `${source.width} / ${source.height}`;
  picture.className = "sc-prop-art";
  picture.style.cssText = "";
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
  box.append(picture, words);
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
