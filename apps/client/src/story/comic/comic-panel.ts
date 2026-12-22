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
import {
  LAYER_DEPTH,
  type Backdrop,
  type LayerName,
} from "./backdrops/backdrop";
import { layersOf } from "./comic-backdrops";
import { NOTE_ELEMENTS } from "../octave/note-colours";
import type {
  ComicActor,
  ComicBubble,
  ComicPanel,
  ComicSound,
  PanelSpot,
} from "./comic-types";

/** What a panel needs from the opened comic: each actor's painted pose. */
export interface PanelCast {
  /** The painted pose for an actor, or undefined if it failed to paint. */
  pose(actor: ComicActor): HTMLCanvasElement | undefined;
  /**
   * A rock's picture painted in the scenery's look (scenery/props.ts), or
   * undefined: the art kit's sprite stands instead.
   */
  prop?(rock: number): HTMLCanvasElement | undefined;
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
  const { width, height } = source;
  // A copy: the same pose may stand in two panels, and a node is in one place.
  const copy = el("canvas", className, {
    left: `${spot.x}%`,
    bottom: `${spot.bottom}%`,
    height: `${spot.height}%`,
    "--tilt": `${tilt}deg`,
    // A share of its height, as the share of its width CSS moves it by.
    ...(spot.aside && {
      "--aside": `${((100 * spot.aside * height) / width).toFixed(2)}%`,
    }),
  });
  copy.width = width;
  copy.height = height;
  copy.getContext("2d")?.drawImage(source, 0, 0);
  copy.setAttribute("aria-hidden", "true");
  return copy;
}

/** The shadow under a figure, in shares of its height (story.css .sc-shade). */
const SHADE_WIDTH = 0.45,
  SHADE_HEIGHT = 0.09;

function actor(a: ComicActor, cast: PanelCast, ground: boolean) {
  const painted = cast.pose(a);
  const out: HTMLElement[] = [];
  // A soft shadow on the ground, centred under the feet (the picture's
  // foot is at spot.bottom), on every panel that shows the ground.
  if (ground && !a.noShadow) {
    const { aside, width } = a.shade ?? { aside: 0, width: SHADE_WIDTH };
    const { bottom, height } = a.ground ?? a.spot;
    // Its place in shares of the shadow's own height, which is `height`'s.
    const under = ((a.spot.aside ?? 0) * a.spot.height) / height;
    out.push(
      el("span", "sc-shade", {
        left: `${a.spot.x}%`,
        bottom: `${bottom}%`,
        "--size": `${height}%`,
        "--wide": `${width / SHADE_HEIGHT}`,
        "--aside": `${(100 * (under + aside)) / width}%`,
      }),
    );
  }
  out.at(-1)?.setAttribute("data-who", a.who);
  if (painted) {
    const figure = placed(painted, "sc-actor", a.spot);
    figure.dataset.who = a.who;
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

/**
 * The rings of the eighth note (ComicPanel.rings): seven going out, one in
 * each Keeper's colour, and one coming back (story-last-note.css).
 */
function rings(at: NonNullable<ComicPanel["rings"]>) {
  const node = el("div", "sc-rings", {
    left: `${at.x}%`,
    bottom: `${at.bottom}%`,
  });
  NOTE_ELEMENTS.forEach((element, i) =>
    node.append(
      el("i", "", {
        "--i": String(i),
        "--ring": `var(--el-${element.toLowerCase()})`,
      }),
    ),
  );
  node.append(el("i", "is-one"));
  node.setAttribute("aria-hidden", "true");
  return node;
}

/**
 * A dark place's one light, over the cast (story-light.css): its glow, the
 * dark round its edge, the dark when it is out, and the light itself. Each
 * only fades. It lies as the place's middle picture does.
 */
function light(
  place: Backdrop,
  at: NonNullable<Backdrop["light"]>,
  { from, to = from, at: when = 0, ms = 0 }: NonNullable<ComicPanel["light"]>,
) {
  const node = el("div", "sc-dark", {
    "--across": `${place.layers.mid?.[0]?.across ?? 50}%`,
    "--x": `${at.x}%`,
    "--y": `${100 - at.bottom}%`,
    "--lit0": String(from),
    "--lit1": String(to),
    "--at": `${when}ms`,
    "--ms": `${ms}ms`,
  });
  for (const part of ["glow", "edge", "out", "lamp"])
    node.append(el("i", `is-${part}`));
  node.setAttribute("aria-hidden", "true");
  return node;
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

/** A backdrop layer's slot, filled once the panel has its size (comic-stage.ts). */
const layer = (name: LayerName) =>
  el("div", `sc-layer is-${name}`, { "--depth": String(LAYER_DEPTH[name]) });

/** The panel, built: a figure ready to be shown by the reader. */
export function buildPanel(panel: ComicPanel, cast: PanelCast, index: number) {
  const camera = cameraOf(panel);
  const place: Backdrop = BACKDROPS[panel.backdrop];
  const { ground } = place;
  const figure = el("figure", `sc-panel is-${panel.backdrop}`, {
    "--w": String(panel.width),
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
  if (panel.hole)
    shot.append(
      el("span", "sc-hole", {
        left: `${panel.hole.x}%`,
        width: `${panel.hole.width}%`,
      }),
    );
  for (const p of panel.props ?? [])
    shot.append(
      placed(
        cast.prop?.(p.rock) ?? GFX.rock(p.rock, ROCK_UNITS).c,
        p.soft ? "sc-prop is-soft" : "sc-prop",
        p.spot,
        p.tilt,
      ),
    );
  if (panel.rings) {
    figure.classList.add("has-rings");
    shot.append(rings(panel.rings));
  }
  for (const a of panel.actors)
    shot.append(...actor(a, cast, ground !== "none"));
  if (layers.includes("near")) shot.append(layer("near"));
  if (place.light) {
    figure.classList.add("is-dark");
    shot.append(light(place, place.light, panel.light ?? { from: 1 }));
  }
  shake.append(shot);
  figure.append(shake);
  // Words never shake: lettered sound, bubbles and caption sit over it.
  for (const s of panel.sounds ?? []) figure.append(sound(s));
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
