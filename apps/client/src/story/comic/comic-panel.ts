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
import { bubblesLayer } from "./bubbles/panel-bubbles";
import { faceOf, girthOf, isFaceless, shadowAside } from "./cast";
import { t, type MessageKey } from "../../i18n";
import { panelCaption } from "./comic-caption";
import { alphaAt, arrivesAt, cameraOf, shadeNear } from "./comic-timing";
import { BACKDROPS } from "./backdrops";
import type { Backdrop } from "./backdrops/backdrop";
import { LAYER_DEPTH, type LayerName } from "./backdrops/backdrop";
import { layersOf } from "./comic-backdrops";
import { castShadow } from "./cast-shadow";
import type { PaintedPose } from "./comic-actors";
import { layOver, washOf } from "./figure-wash";
import { blink, leaveAt } from "./panel-blink";
import { el, placedFigure, setAfloat } from "./panel-nodes";
import { isFront, propNodes, puff, type PropPicture } from "./panel-things";
import type {
  ComicActor,
  ComicPanel,
  ComicProp,
  ComicSound,
} from "./comic-types";

/** What a panel needs from the opened comic: each actor's painted pose. */
export interface PanelCast {
  /** The painted pose for an actor, or undefined if it failed to paint. */
  pose(actor: ComicActor): PaintedPose | undefined;
  /**
   * A prop's picture painted in the scenery's look, or undefined: a rock
   * is the art kit's sprite instead, any other thing is left out.
   */
  prop?: PropPicture;
}

/** The wash its live figure has, over an actor's still. */
function layWash(figure: HTMLCanvasElement, a: ComicActor) {
  const wash = washOf(a);
  const sheet = figure.getContext("2d");
  if (wash && sheet) layOver(sheet, wash);
}

function actor(a: ComicActor, index: number, cast: PanelCast, ground: boolean) {
  const painted = cast.pose(a);
  const out: HTMLElement[] = [];
  // A soft shadow on the ground, centred under the feet (the picture's
  // foot is at spot.bottom), on every panel that shows the ground.
  if (ground && !a.noShadow)
    out.push(
      el("span", "sc-shade", {
        left: `${a.spot.x}%`,
        bottom: `${a.spot.bottom - (a.floats ?? 0)}%`,
        "--size": `${a.spot.height}%`,
        "--girth": `${girthOf(a.who)}`,
        "--aside": `${shadowAside(a.who, a.facing) * 100}%`,
      }),
    );
  for (const shade of out) {
    shade.dataset.who = a.who;
    if (a.blinkOff) leaveAt(shade, a.blinkOff.at);
    // (Its live figure takes it along as it goes: comic-rig-game.ts.)
    shade.dataset.actor = String(index);
    const near = shadeNear(a.floats ?? 0);
    shade.style.scale = String(near);
    if (a.dashOff) {
      shade.classList.add("is-leaving");
      shade.style.setProperty("--until", `${a.dashOff.at}ms`);
    }
    shade.style.opacity = String(alphaAt(a, Infinity) * near);
  }
  if (painted) {
    const figure = placedFigure(painted, "sc-actor", a.spot);
    figure.dataset.who = a.who;
    if (Math.abs(a.tilt ?? 0) > 90) figure.dataset.over = "";
    if (a.afloat) setAfloat(figure, a.spot);
    figure.dataset.actor = String(index);
    const face = faceOf(a);
    if (face) figure.dataset.face = JSON.stringify(face);
    if (isFaceless(a.who)) figure.dataset.faceless = "";
    // (Not the real one: a bubble's tail goes to that one first.)
    if (a.echo || a.copy) figure.dataset.echo = "";
    if (a.echo) layWash(figure, a);
    figure.dataset.pose = a.pose;
    if (a.noShadow) figure.dataset.noShadow = "";
    if (a.afloat) setAfloat(figure, a.spot);
    if (a.blinkOff) leaveAt(figure, a.blinkOff.at);
    if (a.on) figure.dataset.on = a.on;
    figure.style.opacity = String(alphaAt(a, Infinity));
    figure.classList.toggle("is-silhouette", !!a.silhouette);
    if (a.lamp !== undefined) out.push(castShadow(painted, a.spot, a.lamp));
    out.push(figure);
  }
  if (a.blinkOff) out.push(blink(a.spot, a.blinkOff.at));
  if (a.tag) {
    const tag = el("span", "sc-you", {
      left: `${a.spot.x}%`,
      // Its top a fixed gap under the feet (story.css), so a mark over a
      // capital (Spanish "TÚ") never meets them.
      "--feet": `${a.spot.bottom}%`,
      "--at": `${arrivesAt(a)}ms`,
    });
    tag.textContent = t("story.comic.you");
    out.push(tag);
  }
  return out;
}

/** The scenery layer a prop is part of, if any. */
const layerOf = (p: ComicProp) => ("picture" in p ? p.layer : undefined);

function sound(s: ComicSound) {
  const node = el("span", `sc-sound is-${s.size}`, {
    left: `${s.x}%`,
    bottom: `${s.bottom}%`,
    "--tilt": `${s.tilt}deg`,
    "--at": `${s.at ?? 0}ms`,
  });
  // A translated one may take two lines, marks over its capitals.
  if (typeof s.text !== "string") node.style.setProperty("--sound-line", "1.4");
  if (s.drift) node.classList.add("is-drift");
  node.classList.toggle("is-sinking", s.drift === "down");
  if (s.tinted) node.classList.add("is-tinted");
  if (s.until !== undefined) {
    node.classList.add(s.lingers ? "is-lingering" : "is-brief");
    node.style.setProperty("--until", `${s.until}ms`);
  }
  node.textContent = typeof s.text === "string" ? s.text : t(s.text.line);
  node.setAttribute("aria-hidden", "true");
  return node;
}

/**
 * A backdrop layer's slot, filled once the panel has its size
 * (comic-stage.ts), with whoever stands in its picture over it.
 */
function layer(name: LayerName, panel: ComicPanel, cast: PanelCast) {
  const slot = el("div", `sc-layer is-${name}`, {
    "--depth": String(LAYER_DEPTH[name]),
  });
  const people = panel.actors.flatMap((a, i) =>
    a.layer === name ? actor(a, i, cast, true) : [],
  );
  const things = (panel.props ?? []).filter((p) => layerOf(p) === name);
  const sounds = (panel.sounds ?? []).filter((s) => s.layer === name);
  if (people.length || things.length || sounds.length) {
    // Laid over the layer's picture when that is known (comic-backdrops.ts fillLayer).
    const figures = el("div", "sc-figures");
    for (const p of things)
      if (!isFront(p)) figures.append(...propNodes(p, cast.prop));
    figures.append(...people);
    for (const p of things)
      if (isFront(p)) figures.append(...propNodes(p, cast.prop));
    for (const s of sounds) figures.append(sound(s));
    slot.append(figures);
  }
  return slot;
}

/** The panel, built: a figure ready to be shown by the reader. */
export function buildPanel(panel: ComicPanel, cast: PanelCast, index: number) {
  const camera = cameraOf(panel);
  const { ground, light, sun, darkSky }: Backdrop = BACKDROPS[panel.backdrop];
  const figure = el("figure", `sc-panel is-${panel.backdrop}`, {
    "--w": String(panel.width),
    "--el": panel.element && `var(--el-${panel.element})`,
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
  figure.classList.toggle("is-memory", !!panel.memory);
  if (light) figure.classList.add(`is-light-${light}`);
  if (sun) figure.classList.add(`is-sun-${sun}`);
  if (darkSky) figure.classList.add("is-dark-sky");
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
  const props = (panel.props ?? []).filter((p) => !layerOf(p));
  for (const p of props)
    if (!isFront(p)) shot.append(...propNodes(p, cast.prop));
  for (const p of panel.puffs ?? []) if (!p.front) shot.append(puff(p));
  panel.actors.forEach((a, i) => {
    if (!a.layer) shot.append(...actor(a, i, cast, ground !== "none"));
  });
  if (layers.includes("near")) shot.append(layer("near", panel, cast));
  for (const p of props)
    if (isFront(p)) shot.append(...propNodes(p, cast.prop));
  for (const p of panel.puffs ?? []) if (p.front) shot.append(puff(p));
  if (light && light !== "moon") shot.append(el("div", "sc-light"));
  shake.append(shot);
  figure.append(shake);
  if (panel.engulf)
    figure.append(el("div", "sc-engulf", { "--at": `${panel.engulf.at}ms` }));
  // Words never shake: lettered sound, bubbles and caption sit over it.
  for (const s of panel.sounds ?? []) if (!s.layer) figure.append(sound(s));
  figure.append(...bubblesLayer(panel.bubbles));
  const words = panelCaption(panel, (line) => t(line as MessageKey));
  if (words) {
    const caption = el("figcaption", "sc-caption", {
      "--at": `${panel.captionAt ?? 0}ms`,
      ...(panel.captionLeft && { "--left": `${panel.captionLeft}%` }),
    });
    caption.textContent = words.text;
    caption.dataset.line = words.line;
    for (const { line, at } of panel.captionThen ?? []) {
      const then = el("span", "sc-caption-then", { "--at": `${at}ms` });
      then.textContent = t(line);
      then.dataset.line = line;
      caption.append(" ", then);
    }
    figure.append(caption);
  }
  return figure;
}
