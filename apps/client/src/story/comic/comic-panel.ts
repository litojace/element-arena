/**
 * One comic panel as markup, from its data (comic-types.ts): the backdrop,
 * props, the cast's painted poses, lettered sound, bubbles and caption.
 * Built once when the comic opens; the reader (comic-screen.ts) only shows
 * and hides what is built here. Styles: themes/poster/story.css.
 */
import { CHARACTERS } from "@arena/shared";
import { t } from "../../i18n";
import { GFX } from "../../hub-art/gfx";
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
  const figure = el("figure", `sc-panel is-${panel.backdrop}`, {
    "--w": String(panel.width),
  });
  figure.dataset.panel = String(index);
  if (panel.backdrop !== "close") figure.append(el("div", "sc-ground"));
  if (panel.hole)
    figure.append(
      el("span", "sc-hole", {
        left: `${panel.hole.x}%`,
        width: `${panel.hole.width}%`,
      }),
    );
  for (const p of panel.props ?? [])
    figure.append(
      placed(GFX.rock(p.rock, ROCK_UNITS).c, "sc-prop", p.spot, p.tilt),
    );
  for (const a of panel.actors) figure.append(...actor(a, cast));
  for (const s of panel.sounds ?? []) figure.append(sound(s));
  for (const b of panel.bubbles ?? []) figure.append(bubble(b));
  if (panel.caption) {
    const caption = el("figcaption", "sc-caption");
    caption.textContent = t(panel.caption);
    caption.dataset.line = panel.caption;
    figure.append(caption);
  }
  return figure;
}
