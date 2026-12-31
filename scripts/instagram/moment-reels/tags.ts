/**
 * The words on a close photo (README.md here), each with an arrow to whom it
 * is about: they turn with the card.
 */
import type { Shown } from "./edit-list";
import type { Close, Tag } from "./reel";

/** The arrow's head: how long its two strokes are, how far they open. */
const HEAD = { length: 40, open: 0.6 };
/** How far an arrow bows, as a share of its length. */
const BOW = 0.22;

/** A bowed arrow as an SVG path, its tip at `to`. */
export function arrowPath({ from: [x, y], to: [tx, ty] }: Tag["arrow"]) {
  const bow = {
    x: (x + tx) / 2 + (ty - y) * BOW,
    y: (y + ty) / 2 - (tx - x) * BOW,
  };
  const back = Math.atan2(bow.y - ty, bow.x - tx);
  const barb = (turn: number) =>
    `${(tx + HEAD.length * Math.cos(back + turn)).toFixed(1)} ${(ty + HEAD.length * Math.sin(back + turn)).toFixed(1)}`;
  return `M${x} ${y} Q${bow.x.toFixed(1)} ${bow.y.toFixed(1)} ${tx} ${ty} M${barb(HEAD.open)} L${tx} ${ty} L${barb(-HEAD.open)}`;
}

/** The Reel's close photos, each once. */
export const closesOf = (shown: Shown[]) => [
  ...new Set(shown.flatMap(({ close }) => (close ? [close] : []))),
];

/** A photo's words: one layer over its card. */
export function tagLayer(
  { card, tags }: Close,
  i: number,
  look: { word: string; ink: string; cream: string },
) {
  const line = (d: string, color: string, width: number, over = "") =>
    `<path ${over} d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<div data-tags="${i}" style="position:absolute;left:${card.x}px;top:${card.y}px;width:${card.width}px;height:${card.height}px;visibility:hidden">${tags
    .map(({ text, left, top, arrow }) => {
      const d = arrowPath(arrow);
      return `<div data-tag style="position:absolute;inset:0;opacity:0"><svg width="${card.width}" height="${card.height}" style="position:absolute;inset:0;overflow:visible">${line(d, look.ink, 28)}${line(d, look.cream, 13, `data-over data-keep="the arrow of ${text}"`)}</svg><span data-keep="${text}" data-over style="position:absolute;left:${left}px;top:${top}px;white-space:nowrap;${look.word}">${text}</span></div>`;
    })
    .join("")}</div>`;
}
