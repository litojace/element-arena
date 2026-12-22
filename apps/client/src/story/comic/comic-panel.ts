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
import { faceOf, girthOf, isFaceless } from "./cast";
import { t } from "../../i18n";
import { cameraOf } from "./comic-timing";
import { BACKDROPS } from "./backdrops";
import { LAYER_DEPTH, type LayerName } from "./backdrops/backdrop";
import { layersOf } from "./comic-backdrops";
import type { PaintedPose } from "./comic-actors";
import { el, placedFigure } from "./panel-nodes";
import { isFront, propNodes, puff, type PropPicture } from "./panel-things";
import type { ComicActor, ComicPanel, ComicSound } from "./comic-types";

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

function actor(a: ComicActor, index: number, cast: PanelCast, ground: boolean) {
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
        "--girth": `${girthOf(a.who)}`,
      }),
    );
  out.at(-1)?.setAttribute("data-who", a.who);
  if (painted) {
    const figure = placedFigure(painted, "sc-actor", a.spot);
    figure.dataset.who = a.who;
    figure.dataset.actor = String(index);
    const face = faceOf(a.who, a.facing);
    if (face) figure.dataset.face = JSON.stringify(face);
    if (isFaceless(a.who)) figure.dataset.faceless = "";
    figure.dataset.pose = a.pose;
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

function sound(s: ComicSound) {
  const node = el("span", `sc-sound is-${s.size}`, {
    left: `${s.x}%`,
    bottom: `${s.bottom}%`,
    "--tilt": `${s.tilt}deg`,
    "--at": `${s.at ?? 0}ms`,
  });
  if (s.drift) node.classList.add("is-drift");
  node.textContent = typeof s.text === "string" ? s.text : t(s.text.line);
  node.setAttribute("aria-hidden", "true");
  return node;
}

/** A backdrop layer's slot, filled once the panel has its size (comic-stage.ts). */
const layer = (name: LayerName) =>
  el("div", `sc-layer is-${name}`, { "--depth": String(LAYER_DEPTH[name]) });

/** The panel, built: a figure ready to be shown by the reader. */
export function buildPanel(panel: ComicPanel, cast: PanelCast, index: number) {
  const camera = cameraOf(panel);
  const { ground, light } = BACKDROPS[panel.backdrop];
  const figure = el("figure", `sc-panel is-${panel.backdrop}`, {
    "--w": String(panel.width),
    "--el": panel.element && `var(--el-${panel.element})`,
    "--cam-ms": `${camera.ms}ms`,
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
  const shake = el("div", "sc-shake");
  if (panel.shake) {
    shake.classList.add("is-jolted", `is-${panel.shake.strength}`);
    if (panel.shake.fly) shake.classList.add("is-flying");
    shake.style.setProperty("--shake-at", `${panel.shake.at}ms`);
  }
  const shot = el("div", "sc-shot");
  const layers = layersOf(panel.backdrop);
  for (const name of layers) if (name !== "near") shot.append(layer(name));
  if (ground === "strip") shot.append(el("div", "sc-ground"));
  const props = panel.props ?? [];
  for (const p of props)
    if (!isFront(p)) shot.append(...propNodes(p, cast.prop));
  for (const p of panel.puffs ?? []) if (!p.front) shot.append(puff(p));
  panel.actors.forEach((a, i) =>
    shot.append(...actor(a, i, cast, ground !== "none")),
  );
  if (layers.includes("near")) shot.append(layer("near"));
  for (const p of props)
    if (isFront(p)) shot.append(...propNodes(p, cast.prop));
  for (const p of panel.puffs ?? []) if (p.front) shot.append(puff(p));
  if (light && light !== "moon") shot.append(el("div", "sc-light"));
  shake.append(shot);
  figure.append(shake);
  // Words never shake: lettered sound, bubbles and caption sit over it.
  for (const s of panel.sounds ?? []) figure.append(sound(s));
  figure.append(...bubblesLayer(panel.bubbles));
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
