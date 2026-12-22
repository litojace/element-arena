/**
 * One comic panel as markup, from its data (comic-types.ts): the backdrop,
 * props, the cast's painted poses, lettered sound, bubbles and caption.
 * Built once when the comic opens; the reader (comic-screen.ts) only shows
 * and hides what is built here. Styles: themes/poster/story.css.
 *
 * Layers, outside in: the panel (its frame, its fade) holds a shake layer
 * (a loud sound's jolt), which holds the camera layer (the slow push or
 * drift, `.sc-shot`) with the backdrop's layers, props and cast, where a
 * playing panel's live rigs go too (comic-rig-game.ts). Lettered sound,
 * bubbles and caption sit over the camera, so words never zoom or shake. When each pops in is
 * a CSS variable from the data (comic-timing.ts), so CSS plays it, and
 * Reduce motion turns it off in one place.
 */
import { speakerTag } from "./cast";
import { t } from "../../i18n";
import { GFX } from "../../hub-art/gfx";
import { cameraOf } from "./comic-timing";
import { BACKDROPS } from "./backdrops";
import type { Backdrop } from "./backdrops/backdrop";
import { LAYER_DEPTH, type LayerName } from "./backdrops/backdrop";
import { layersOf } from "./comic-backdrops";
import type {
  ComicActor,
  ComicBubble,
  ComicPanel,
  ComicProp,
  ComicSound,
  PanelSpot,
} from "./comic-types";

/** What a panel needs from the opened comic: each actor's painted pose. */
export interface PanelCast {
  /** The painted pose for an actor, or undefined if it failed to paint. */
  pose(actor: ComicActor): HTMLCanvasElement | undefined;
  /**
   * A prop's picture painted in the scenery's look, or undefined: a rock
   * is the art kit's sprite instead, any other thing is left out.
   */
  prop?(prop: ComicProp): HTMLCanvasElement | undefined;
}

/** Rock width in the art kit's units: drawn at 2× (hub-art/gfx.ts). */
const ROCK_UNITS = 90;

function el<K extends keyof HTMLElementTagNameMap>(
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
function placed(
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
function setAfloat(node: HTMLElement, { height }: PanelSpot) {
  node.classList.add("is-afloat");
  node.style.setProperty("--rise", `${(-100 * FLOAT) / height}%`);
}

function actor(a: ComicActor, cast: PanelCast, ground: boolean) {
  const painted = cast.pose(a);
  const out: HTMLElement[] = [];
  // A soft shadow on the ground, centred under the feet (the picture's
  // foot is at spot.bottom), on every panel that shows the ground.
  if (ground && !a.noShadow)
    out.push(
      el("span", "sc-shade", {
        left: `${a.spot.x}%`,
        bottom: `${a.spot.bottom}%`,
        "--size": `${a.spot.height}%`,
      }),
    );
  const shade = out.at(-1);
  shade?.setAttribute("data-who", a.who);
  if (shade && a.dashOff) {
    shade.classList.add("is-leaving");
    shade.style.setProperty("--until", `${a.dashOff.at}ms`);
  }
  if (painted) {
    const figure = placed(painted, "sc-actor", a.spot);
    figure.dataset.who = a.who;
    if (Math.abs(a.tilt ?? 0) > 90) figure.dataset.over = "";
    figure.dataset.pose = a.pose;
    if (a.afloat) setAfloat(figure, a.spot);
    out.push(figure);
  }
  if (a.tag) {
    const tag = el("span", "sc-you", {
      left: `${a.spot.x}%`,
      // Its top a fixed gap under the feet (story.css), so a mark over a
      // capital (Spanish "TÚ") never meets them.
      "--feet": `${a.spot.bottom}%`,
      // Once its fighter has walked in.
      "--at": `${a.walkIn?.ms ?? 0}ms`,
    });
    tag.textContent = t("story.comic.you");
    out.push(tag);
  }
  return out;
}

/** A prop, set to move, with its words lettered on it. Front ones apart. */
function prop(p: ComicProp, cast: PanelCast): HTMLElement[] {
  const source =
    cast.prop?.(p) ??
    ("rock" in p ? GFX.rock(p.rock, ROCK_UNITS).c : undefined);
  if (!source) return [];
  const classes = ["sc-prop"];
  if (p.soft) classes.push("is-soft");
  if ("rock" in p) return [placed(source, classes.join(" "), p.spot, p.tilt)];
  if (p.front) classes.push("is-front");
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

/** The scenery layer a prop is part of, if any. */
const layerOf = (p: ComicProp) => ("picture" in p ? p.layer : undefined);
const isFront = (p: ComicProp) => "picture" in p && !!p.front;

function sound(s: ComicSound) {
  const node = el("span", `sc-sound is-${s.size}`, {
    left: `${s.x}%`,
    bottom: `${s.bottom}%`,
    "--tilt": `${s.tilt}deg`,
    "--at": `${s.at ?? 0}ms`,
  });
  if (s.drift) node.classList.add("is-drift");
  if (s.until !== undefined) {
    node.classList.add("is-brief");
    node.style.setProperty("--until", `${s.until}ms`);
  }
  node.textContent = typeof s.text === "string" ? s.text : t(s.text.line);
  node.setAttribute("aria-hidden", "true");
  return node;
}

/**
 * A bubble in the area its data gives it (left, right, top), pointing at
 * `to`, its speaker's x in percent of the panel. comic-bubbles.ts fits it
 * to its words once it is on the page.
 */
function bubble(b: ComicBubble, to: number, index: number, follows: boolean) {
  const slot = el("div", "sc-bubble-slot", {
    left: `${b.left}%`,
    right: `${b.right}%`,
    top: `${b.top}%`,
  });
  const tag = speakerTag(b.who);
  const node = el("p", "sc-bubble", {
    "--at": `${b.at ?? 0}ms`,
    "--el": `var(--el-${tag.element})`,
  });
  const who = el("b", "sc-who");
  who.textContent = tag.name;
  const words = el("span", "sc-words");
  words.textContent = t(b.line);
  node.append(who, words);
  node.dataset.line = b.line;
  node.dataset.to = String(to);
  node.dataset.who = b.who;
  node.dataset.index = String(index);
  node.classList.toggle("is-follow", follows);
  slot.append(node);
  return slot;
}

/**
 * Where a bubble's tail points: its speaker's x in the panel, or the
 * middle of its area when the speaker isn't in the panel.
 */
function speakerX(panel: ComicPanel, b: ComicBubble) {
  const speaker = panel.actors.find((a) => a.who === b.who);
  return speaker ? speaker.spot.x : (b.left + 100 - b.right) / 2;
}

/**
 * A backdrop layer's slot, filled once the panel has its size
 * (comic-stage.ts), with whoever stands in its picture over it.
 */
function layer(name: LayerName, panel: ComicPanel, cast: PanelCast) {
  const slot = el("div", `sc-layer is-${name}`, {
    "--depth": String(LAYER_DEPTH[name]),
  });
  const people = panel.actors.filter((a) => a.layer === name);
  const things = (panel.props ?? []).filter((p) => layerOf(p) === name);
  const sounds = (panel.sounds ?? []).filter((s) => s.layer === name);
  if (people.length || things.length || sounds.length) {
    // Laid over the layer's picture when that is known (comic-backdrops.ts fillLayer).
    const figures = el("div", "sc-figures");
    for (const p of things) if (!isFront(p)) figures.append(...prop(p, cast));
    for (const a of people) figures.append(...actor(a, cast, true));
    for (const p of things) if (isFront(p)) figures.append(...prop(p, cast));
    for (const s of sounds) figures.append(sound(s));
    slot.append(figures);
  }
  return slot;
}

/** The panel, built: a figure ready to be shown by the reader. */
export function buildPanel(panel: ComicPanel, cast: PanelCast, index: number) {
  const camera = cameraOf(panel);
  const { ground, light, sun }: Backdrop = BACKDROPS[panel.backdrop];
  const figure = el("figure", `sc-panel is-${panel.backdrop}`, {
    "--w": String(panel.width),
    "--cam-ms": `${camera.ms}ms`,
    "--cam-at": `${camera.at ?? 0}ms`,
    "--cam-x0": `${camera.from.x}%`,
    "--cam-y0": `${camera.from.y}%`,
    "--cam-z0": String(camera.from.zoom),
    "--cam-x1": `${camera.to.x}%`,
    "--cam-y1": `${camera.to.y}%`,
    "--cam-z1": String(camera.to.zoom),
  });
  figure.dataset.panel = String(index);
  figure.dataset.backdrop = panel.backdrop;
  figure.classList.toggle("is-scenery", ground === "painted");
  if (light) figure.classList.add(`is-light-${light}`);
  if (sun) figure.classList.add(`is-sun-${sun}`);
  const shake = el("div", "sc-shake");
  if (panel.shake) {
    shake.classList.add("is-jolted", `is-${panel.shake.strength}`);
    if (panel.shake.fly) shake.classList.add("is-flying");
    shake.style.setProperty("--shake-at", `${panel.shake.at}ms`);
  }
  const shot = el("div", "sc-shot");
  const layers = layersOf(panel.backdrop);
  for (const name of layers)
    if (name !== "near") shot.append(layer(name, panel, cast));
  if (ground === "strip") shot.append(el("div", "sc-ground"));
  if (panel.hole)
    shot.append(
      el("span", "sc-hole", {
        left: `${panel.hole.x}%`,
        width: `${panel.hole.width}%`,
      }),
    );
  const props = (panel.props ?? []).filter((p) => !layerOf(p));
  for (const p of props) if (!isFront(p)) shot.append(...prop(p, cast));
  for (const a of panel.actors.filter((a) => !a.layer))
    shot.append(...actor(a, cast, ground !== "none"));
  if (layers.includes("near")) shot.append(layer("near", panel, cast));
  for (const p of props) if (isFront(p)) shot.append(...prop(p, cast));
  if (light) shot.append(el("div", "sc-light"));
  shake.append(shot);
  figure.append(shake);
  // Words never shake: lettered sound, bubbles and caption sit over it.
  for (const s of panel.sounds ?? []) if (!s.layer) figure.append(sound(s));
  (panel.bubbles ?? []).forEach((b, i, all) => {
    // A later bubble from the one who just spoke: no tail, a link back.
    const follows = i > 0 && all[i - 1].who === b.who;
    figure.append(bubble(b, speakerX(panel, b), i, follows));
    if (follows) {
      const link = el("span", "sc-bubble-link", { "--at": `${b.at ?? 0}ms` });
      link.dataset.join = `${i - 1},${i}`;
      link.setAttribute("aria-hidden", "true");
      figure.append(link);
    }
  });
  if (panel.caption) {
    const caption = el("figcaption", "sc-caption", {
      "--at": `${panel.captionAt ?? 0}ms`,
    });
    caption.textContent = t(panel.caption);
    caption.dataset.line = panel.caption;
    figure.append(caption);
  }
  return figure;
}
