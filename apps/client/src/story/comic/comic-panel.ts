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
import { noteTone } from "../octave/note-colours";
import { bubblesLayer } from "./bubbles/panel-bubbles";
import { faceOf, girthOf, isFaceless, shadowAside } from "./cast";
import { t, type MessageKey } from "../../i18n";
import { panelCaption } from "./comic-caption";
import { timed, type PictureTiming } from "./timed-picture";
import { arrivesAt, cameraOf, shadeNear, stillAlpha } from "./comic-timing";
import { BACKDROPS } from "./backdrops";
import {
  LAYER_DEPTH,
  type Backdrop,
  type LayerName,
  type SceneLight,
} from "./backdrops/backdrop";
import { lightStill } from "./cast-light";
import { layersOf } from "./comic-backdrops";
import { castShadow } from "./cast-shadow";
import type { PaintedPose } from "./comic-actors";
import { layOver, washOf } from "./figure-wash";
import { letter } from "../lettering";
import { el, placedFigure } from "./panel-nodes";
import { isFront, propNodes, puff, type PropPicture } from "./panel-things";
import { lampNode, lampVars } from "./panel-lamp";
import { thrownNode } from "./panel-shades";
import { ringsNode } from "./panel-rings";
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

/** Lights that fall on the cast alone: their scenes are painted in them. */
const LIGHTS_CAST = new Set<SceneLight>(["moon", "lanterns"]);
/** The shadow under a figure, in shares of its height (story.css .sc-shade). */
const SHADE_WIDTH = 0.45,
  SHADE_HEIGHT = 0.09;
/** How wide the body is that throws one. */
const THROWN_WIDTH = 0.4;

/** The wash its live figure has, over an actor's still. */
function layWash(figure: HTMLCanvasElement, a: ComicActor) {
  const wash = washOf(a);
  const sheet = figure.getContext("2d");
  if (wash && sheet) layOver(sheet, wash);
}

function actor(a: ComicActor, index: number, cast: PanelCast, place: Backdrop) {
  const painted = cast.pose(a);
  const seen = stillAlpha(a);
  const out: HTMLElement[] = [];
  // A soft shadow on the ground, centred under the feet (the picture's
  // foot is at spot.bottom), on every panel that shows the ground.
  if (place.ground !== "none" && !a.noShadow) {
    const { aside, width } = a.shade ?? { aside: 0, width: SHADE_WIDTH };
    const { x, bottom, height, aside: under = 0 } = a.spot;
    const wide = width * girthOf(a.who);
    const feet = aside + shadowAside(a.who, a.facing) * wide;
    out.push(
      el("span", "sc-shade", {
        left: `${x}%`,
        bottom: `${bottom - (a.floats ?? 0)}%`,
        "--size": `${height}%`,
        "--wide": `${wide / SHADE_HEIGHT}`,
        "--aside": `${(100 * (under + feet)) / wide}%`,
      }),
    );
    // A dark place's one light throws a longer one too.
    if (place.lamp && !place.lamp.behind)
      out[0].append(
        thrownNode({
          spot: a.spot,
          feet,
          wide: girthOf(a.who) * THROWN_WIDTH,
          place,
        }),
      );
  }
  for (const shade of out) {
    shade.dataset.who = a.who;
    // (Its live figure takes it along as it goes: comic-rig-game.ts.)
    shade.dataset.actor = String(index);
    const near = shadeNear(a.floats ?? 0);
    shade.style.scale = String(near);
    shade.style.opacity = String(seen * near);
  }
  if (painted) {
    const figure = placedFigure(painted, "sc-actor", a.spot, a.into?.bottom);
    if (place.light === "lanterns" && !a.silhouette)
      lightStill(figure, painted, a.spot);
    figure.dataset.who = a.who;
    figure.dataset.actor = String(index);
    const face = faceOf(a);
    if (face) figure.dataset.face = JSON.stringify(face);
    if (isFaceless(a.who)) figure.dataset.faceless = "";
    // (Not the real one: a bubble's tail goes to that one first.)
    if (a.echo || a.copy) figure.dataset.echo = "";
    if (a.echo) layWash(figure, a);
    figure.dataset.pose = a.pose;
    if (a.on) figure.dataset.on = a.on;
    figure.classList.toggle("is-silhouette", !!a.silhouette);
    figure.classList.toggle("is-faded", !!a.faded);
    if (a.haze !== undefined) {
      figure.classList.add("is-hazy");
      figure.style.setProperty("--haze", String(a.haze));
    }
    figure.style.opacity = String(seen);
    if (a.lamp !== undefined) out.push(castShadow(painted, a.spot, a.lamp));
    out.push(figure);
  }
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
  return a.layer ? timed(timingOf(a), out) : out;
}

/** Someone of a layer has no rig to fade or shrink it: its picture is timed. */
const timingOf = ({
  comes,
  leaves,
  looms,
  lean = 0,
  leans,
  spot,
  begins,
  legs: [leg] = [],
}: ComicActor): PictureTiming => ({
  at: comes?.at,
  until: leaves?.at,
  over: (comes ?? leaves)?.ms,
  grow: looms && {
    from: { x: looms.from, y: looms.from },
    about: looms.about,
    at: looms.at,
    ms: looms.ms,
  },
  // It comes to its spot in one go, in the pose it holds.
  slide: begins &&
    leg && {
      from: { x: begins.x ?? 0, y: -(begins.up ?? 0) },
      at: leg.at,
      ms: leg.ms,
      asLeg: true,
    },
  // (Its picture is painted upright: comic-stage.ts.)
  tilts: leans && {
    to: lean,
    about: { x: spot.x, y: 100 - spot.bottom },
    at: leans.at,
    ms: leans.ms,
  },
});

function sound(s: ComicSound) {
  const node = el("span", `sc-sound is-${s.size}`, {
    left: `${s.x}%`,
    bottom: `${s.bottom}%`,
    "--tilt": `${s.tilt}deg`,
    "--at": `${s.at ?? 0}ms`,
  });
  if (s.note !== undefined) node.style.color = noteTone(s.note);
  // A translated one may take two lines, marks over its capitals.
  if (typeof s.text !== "string") node.style.setProperty("--sound-line", "1.4");
  if (s.drift) node.classList.add("is-drift");
  node.classList.toggle("is-sinking", s.drift === "down");
  if (s.tinted) node.classList.add("is-tinted");
  if (s.carried) node.classList.add("is-in-fight");
  if (s.until !== undefined) {
    node.classList.add(s.lingers ? "is-lingering" : "is-brief");
    node.style.setProperty("--until", `${s.until}ms`);
  }
  letter(node, typeof s.text === "string" ? s.text : t(s.text.line));
  node.setAttribute("aria-hidden", "true");
  return node;
}

/** The scenery layer a prop is part of, if any. */
const layerOf = (p: ComicProp) => ("picture" in p ? p.layer : undefined);

/**
 * A backdrop layer's slot, filled once the panel has its size
 * (comic-stage.ts), with whoever stands in its picture over it.
 */
function layer(
  name: LayerName,
  panel: ComicPanel,
  cast: PanelCast,
  place: Backdrop,
) {
  const slot = el("div", `sc-layer is-${name}`, {
    "--depth": String(LAYER_DEPTH[name]),
  });
  const people = panel.actors.flatMap((a, i) =>
    a.layer === name ? actor(a, i, cast, place) : [],
  );
  const things = (panel.props ?? []).filter((p) => layerOf(p) === name);
  if (people.length || things.length) {
    // Laid over the layer's picture when that is known (comic-backdrops.ts fillLayer).
    const figures = el("div", "sc-figures");
    for (const p of things)
      if (!isFront(p)) figures.append(...propNodes(p, cast.prop));
    figures.append(...people);
    for (const p of things)
      if (isFront(p)) figures.append(...propNodes(p, cast.prop));
    slot.append(figures);
  }
  return slot;
}

/** The panel, built: a figure ready to be shown by the reader. */
export function buildPanel(panel: ComicPanel, cast: PanelCast, index: number) {
  const camera = cameraOf(panel);
  const place: Backdrop = BACKDROPS[panel.backdrop];
  const { ground, light, darkSky } = place;
  const figure = el("figure", `sc-panel is-${panel.backdrop}`, {
    "--w": String(panel.width),
    "--el": panel.element && `var(--el-${panel.element})`,
    "--cam-ms": `${camera.ms}ms`,
    "--cam-at": `${camera.at ?? 0}ms`,
    "--rings-at": panel.rings && `${panel.rings.at}ms`,
    "--cam-x0": `${camera.from.x}%`,
    "--cam-y0": `${camera.from.y}%`,
    "--cam-z0": String(camera.from.zoom),
    "--cam-x1": `${camera.to.x}%`,
    "--cam-y1": `${camera.to.y}%`,
    "--cam-z1": String(camera.to.zoom),
    ...(place.lamp && lampVars(panel.lamp)),
  });
  figure.dataset.panel = String(index);
  figure.dataset.backdrop = panel.backdrop;
  figure.classList.toggle("is-scenery", ground === "painted");
  figure.classList.toggle("is-memory", !!panel.memory);
  if (light) figure.classList.add(`is-light-${light}`);
  if (place.sun) figure.classList.add(`is-sun-${place.sun}`);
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
    if (name !== "near") shot.append(layer(name, panel, cast, place));
  if (ground === "strip") shot.append(el("div", "sc-ground"));
  const props = (panel.props ?? []).filter((p) => !layerOf(p));
  for (const p of props)
    if (!isFront(p)) shot.append(...propNodes(p, cast.prop));
  for (const p of panel.puffs ?? []) if (!p.front) shot.append(puff(p));
  if (panel.rings) {
    figure.classList.add("has-rings");
    shot.append(ringsNode(panel.rings));
  }
  panel.actors.forEach((a, i) => {
    if (!a.layer) shot.append(...actor(a, i, cast, place));
  });
  if (layers.includes("near")) shot.append(layer("near", panel, cast, place));
  for (const p of props)
    if (isFront(p)) shot.append(...propNodes(p, cast.prop));
  for (const p of panel.puffs ?? []) if (p.front) shot.append(puff(p));
  if (light && !LIGHTS_CAST.has(light)) shot.append(el("div", "sc-light"));
  if (place.lamp) {
    figure.classList.add("is-dark");
    shot.append(lampNode(place, place.lamp));
  }
  shake.append(shot);
  figure.append(shake);
  // Words never shake: lettered sound, bubbles and caption sit over it.
  for (const s of panel.sounds ?? []) figure.append(sound(s));
  figure.append(...bubblesLayer(panel.bubbles));
  if (panel.heading) {
    const heading = el("p", "sc-finale-title", {
      "--at": `${panel.heading.at}ms`,
    });
    heading.textContent = t(panel.heading.line);
    heading.dataset.line = panel.heading.line;
    figure.append(heading);
  }
  const words = panelCaption(panel, (line) => t(line as MessageKey));
  if (words) {
    const caption = el("figcaption", "sc-caption", {
      "--at": `${panel.captionAt ?? 0}ms`,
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
