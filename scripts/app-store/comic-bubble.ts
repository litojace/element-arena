/**
 * A story comic's speech bubble on a picture: the comic's own outline and
 * tail (story/comic/bubbles/outline.ts) at the picture's size, its words in
 * the comic's letters (themes/poster/story.css, .sc-bubble).
 */
import {
  spanAt,
  type Oval,
} from "../../apps/client/src/story/comic/bubbles/oval";
import {
  ovalPath,
  tailPath,
} from "../../apps/client/src/story/comic/bubbles/outline";
import type { Ctx } from "./compose";
import { clearOfSeams, keepClear } from "./figures";
import { addSign } from "./road-ends";
import { token } from "./tokens";

const INK = token("ink");

export type ComicBubble = {
  /** The game's own line, and the same words as they are broken into lines. */
  line: string;
  rows: string[];
  /** Its middle and half its width and height: shares of the picture, and u. */
  x: number;
  y: number;
  a: number;
  b: number;
  /** Where its tail ends, by its speaker (shares of the picture). */
  tip: { x: number; y: number };
  /** Its letters' height, in u. */
  size: number;
};

/** The comic draws at 12 px letters: its pen, its stray and its tail's half width. */
const PEN = 1.1 / 12;
const STRAY = 0.5 / 12;
const TAIL = 4.5 / 12;

export function comicBubble(c: Ctx, o: ComicBubble) {
  if (o.rows.join(" ") !== o.line)
    throw new Error(
      `app store shot ${c.index + 1}: the bubble says "${o.rows.join(" ")}", the game says "${o.line}"`,
    );
  const size = o.size * c.u;
  const body: Oval = {
    x: o.x * c.width,
    y: o.y * c.height,
    a: o.a * c.u,
    b: o.b * c.u,
  };
  const name = `"${o.rows[0]}" bubble`;
  const box = {
    x0: body.x - body.a,
    x1: body.x + body.a,
    y0: body.y - body.b,
    y1: body.y + body.b,
  };
  keepClear(c, name, box);
  clearOfSeams(c, name, box);
  // What it covers for sure: the widest box inside the oval.
  const inside = 0.6;
  addSign({
    name,
    x: body.x,
    y: body.y,
    w: 2 * body.a * spanAt(inside, 1),
    h: 2 * body.b * inside,
    rot: 0,
  });
  const tip = { x: o.tip.x * c.width, y: o.tip.y * c.height };
  const over = Math.max(-0.5, Math.min(0.5, (tip.x - body.x) / body.a));
  const root = {
    x: body.x + over * body.a,
    y: body.y + body.b * spanAt(over, 1),
  };
  const bend = { x: root.x + (tip.x - root.x) * 0.2, y: (root.y + tip.y) / 2 };
  const paths = [
    ovalPath(body, o.line, STRAY * size),
    tailPath({ root, bend, tip, half: TAIL * size }, body),
  ];
  const layer = (color: string, grow: number) =>
    paths
      .map(
        (d) =>
          `<path d="${d}" fill="${color}" stroke="${color}" stroke-width="${2 * grow * size}" stroke-linejoin="round"/>`,
      )
      .join("");
  const paper = `color-mix(in oklab, ${token("paper")} 28%, white)`;
  return `<svg width="${c.width}" height="${c.height}" style="position:absolute;inset:0;z-index:8">${layer(INK, PEN)}${layer(paper, 0)}</svg><div style="position:absolute;left:${box.x0}px;top:${box.y0}px;width:${2 * body.a}px;height:${2 * body.b}px;display:grid;place-content:center;text-align:center;font:700 ${size}px/1.3 Archivo, sans-serif;color:${INK};white-space:pre;z-index:8">${o.rows.join("\n")}</div>`;
}
