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
import { girthOf, shadowAside, speakerTag } from "./cast";
import { t } from "../../i18n";
import { timed, type PictureTiming } from "./timed-picture";
import { alphaAt, arrivesAt, cameraOf, shadeNear } from "./comic-timing";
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
import { el, placedFigure } from "./panel-nodes";
import { isFront, propNodes, puff, type PropPicture } from "./panel-things";
import { lampNode, lampVars } from "./panel-lamp";
import { thrownNode } from "./panel-shades";
import { ringsNode } from "./panel-rings";
import type {
  ComicActor,
  ComicBubble,
  ComicPanel,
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

function actor(a: ComicActor, index: number, cast: PanelCast, place: Backdrop) {
  const painted = cast.pose(a);
  // How it is once its panel has played; in a layer its timing sees to it.
  const still = a.layer ? { ...a, comes: undefined, leaves: undefined } : a;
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
    shade.style.opacity = String(alphaAt(still, Infinity) * near);
  }
  if (painted) {
    const figure = placedFigure(painted, "sc-actor", a.spot, a.into?.bottom);
    if (place.light === "lanterns" && !a.silhouette)
      lightStill(figure, painted, a.spot);
    figure.dataset.who = a.who;
    figure.dataset.actor = String(index);
    figure.dataset.pose = a.pose;
    figure.classList.toggle("is-silhouette", !!a.silhouette);
    figure.classList.toggle("is-faded", !!a.faded);
    if (a.haze !== undefined) {
      figure.classList.add("is-hazy");
      figure.style.setProperty("--haze", String(a.haze));
    }
    figure.style.opacity = String(alphaAt(still, Infinity));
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
const timingOf = ({ comes, leaves, looms }: ComicActor): PictureTiming => ({
  at: comes?.at,
  until: leaves?.at,
  over: (comes ?? leaves)?.ms,
  grow: looms && {
    from: { x: looms.from, y: looms.from },
    about: looms.about,
    at: looms.at,
    ms: looms.ms,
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
  node.textContent = typeof s.text === "string" ? s.text : t(s.text.line);
  node.setAttribute("aria-hidden", "true");
  return node;
}

/**
 * A bubble in the area its data gives it (left, right, top), pointing at
 * `to`, its speaker's x in percent of the panel. comic-bubbles.ts fits it
 * to its words once it is on the page. One that `follows` the bubble before
 * it (the same speaker) leaves the name to the first; one that the next
 * follows, at `nextAt` ms, gives up its tail to it then.
 */
function bubble(
  b: ComicBubble,
  to: number,
  index: number,
  follows: boolean,
  nextAt: number | undefined,
) {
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
  if (!follows) {
    const who = el("b", "sc-who");
    who.textContent = tag.name;
    node.append(who);
  }
  const words = el("span", "sc-words");
  words.textContent = t(b.line);
  node.append(words);
  node.dataset.line = b.line;
  node.dataset.to = String(to);
  node.dataset.who = b.who;
  node.dataset.index = String(index);
  node.classList.toggle("is-follow", follows);
  node.classList.toggle("is-loud", !!b.loud);
  if (nextAt !== undefined) {
    node.classList.add("is-followed");
    node.style.setProperty("--next-at", `${nextAt}ms`);
  }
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
  if (people.length) {
    // Laid over the layer's picture when that is known (comic-backdrops.ts fillLayer).
    const figures = el("div", "sc-figures");
    figures.append(...people);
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
    "--touch-at": `${panel.touch?.at ?? 0}ms`,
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
  const props = panel.props ?? [];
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
  (panel.bubbles ?? []).forEach((b, i, all) => {
    // Two in a row by one speaker are joined (comic-bubbles.ts).
    const follows = all[i - 1]?.who === b.who;
    const next = all[i + 1]?.who === b.who ? all[i + 1] : undefined;
    const nextAt = next && (next.at ?? 0);
    figure.append(bubble(b, speakerX(panel, b), i, follows, nextAt));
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
