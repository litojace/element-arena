/**
 * One comic panel as markup, from its data (comic-types.ts): the backdrop,
 * props, the cast's painted poses, lettered sound, bubbles and caption.
 * Built once when the comic opens; the reader (comic-screen.ts) only shows
 * and hides what is built here. Styles: themes/poster/story.css.
 *
 * Layers, outside in: the panel (its frame, its fade) holds a shake layer
 * (a loud sound's jolt), which holds the camera layer (the slow push or
 * drift, `.sc-shot`) with the backdrop's layers, props and cast, where a
 * playing panel's live rigs go too (comic-rig-game.ts). Sound, bubbles and
 * caption sit over the camera, so words never zoom. When each pops in is
 * a CSS variable from the data (comic-timing.ts), so CSS plays it, and
 * Reduce motion turns it off in one place.
 */
import { CHARACTERS } from "@arena/shared";
import { t } from "../../i18n";
import { GFX } from "../../hub-art/gfx";
import { cameraOf, shakeAt } from "./comic-timing";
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

function actor(a: ComicActor, cast: PanelCast) {
  const painted = cast.pose(a);
  const out: HTMLElement[] = [];
  if (painted) {
    const figure = placed(painted, "sc-actor", a.spot);
    figure.dataset.who = a.who;
    figure.dataset.pose = a.pose;
    out.push(figure);
  }
  if (a.tag) {
    const tag = el("span", "sc-you", {
      left: `${a.spot.x}%`,
      bottom: `${Math.max(1, a.spot.bottom - 9)}%`,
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
  node.textContent = s.text;
  node.setAttribute("aria-hidden", "true");
  return node;
}

function bubble(b: ComicBubble) {
  const node = el("p", "sc-bubble", {
    left: `${b.left}%`,
    right: `${b.right}%`,
    top: `${b.top}%`,
    "--tail": `${b.tail}%`,
    "--at": `${b.at ?? 0}ms`,
    "--el": `var(--el-${CHARACTERS[b.who].element.toLowerCase()})`,
  });
  const who = el("b", "sc-who");
  who.textContent = CHARACTERS[b.who].name;
  const words = el("span", "sc-words");
  words.textContent = t(b.line);
  node.append(who, words);
  node.dataset.line = b.line;
  return node;
}

/** The panel, built: a figure ready to be shown by the reader. */
export function buildPanel(panel: ComicPanel, cast: PanelCast, index: number) {
  const camera = cameraOf(panel);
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
  // Where its actors stand: the backdrop keeps its trees clear of them.
  figure.dataset.clear = panel.actors.map((a) => a.spot.x / 100).join(",");
  const shake = el("div", "sc-shake");
  const jolt = shakeAt(panel);
  if (jolt !== undefined) {
    shake.classList.add("is-jolted");
    shake.style.setProperty("--shake-at", `${jolt}ms`);
  }
  const shot = el("div", "sc-shot");
  if (panel.backdrop === "ground")
    // The far and near layers, painted once the panel has its size
    // (comic-screen.ts, paintBackdrops).
    shot.append(el("div", "sc-layer is-far"), el("div", "sc-layer is-mid"));
  if (panel.backdrop !== "close") shot.append(el("div", "sc-ground"));
  if (panel.hole)
    shot.append(
      el("span", "sc-hole", {
        left: `${panel.hole.x}%`,
        width: `${panel.hole.width}%`,
      }),
    );
  for (const p of panel.props ?? [])
    shot.append(
      placed(GFX.rock(p.rock, ROCK_UNITS).c, "sc-prop", p.spot, p.tilt),
    );
  for (const a of panel.actors) shot.append(...actor(a, cast));
  shake.append(shot);
  for (const s of panel.sounds ?? []) shake.append(sound(s));
  figure.append(shake);
  for (const b of panel.bubbles ?? []) figure.append(bubble(b));
  if (panel.caption) {
    const caption = el("figcaption", "sc-caption");
    caption.textContent = t(panel.caption);
    caption.dataset.line = panel.caption;
    figure.append(caption);
  }
  return figure;
}
