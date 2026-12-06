/**
 * How heavy the lines of champion and pet art are: 0.8 of the weight they
 * are drawn with (owner, 6 Dec 2026, from a demo of 1.0, 0.85 and 0.7:
 * "chọn 0.8 đi"). Every champion, skin and pet picture passes through
 * `outlined` once (creature-design.ts `creatureSvgRenderer`, pets/pet-art.ts
 * `petLayers`), so the Shop, Wardrobe, My Pets, Lobby, Plaza, pick room,
 * results and battle all draw the same lines. New art is drawn at the usual
 * widths (2.1 for a champion's outline, 2 for a pet's) and never with 0.8
 * baked in: docs/art-line-weight.md.
 *
 * - A line is a stroke up to `max` art units wide (the outline and the inner
 *   lines). It is drawn at `OUTLINE_WEIGHT` of its width.
 * - A wider stroke is a shape drawn with a stroke (a ribbon, a glowing stripe,
 *   a closed eye) and keeps its width.
 * - A double stroke, the same path drawn wide and dark and then at least half
 *   as wide in a colour (Coilemur's striped tail, Shadopus's tentacle,
 *   Sproutling's stem), keeps its inner width, and only the dark edge showing
 *   past it thins.
 */
export const OUTLINE_WEIGHT = 0.8;
/** Champion art is drawn in a 200-unit box: its outline is 2.1 units. */
export const CHAMPION_LINE_MAX = 3;
/** The outline every champion part inherits: 2.1 art units at the weight. */
export const CHAMPION_OUTLINE = +(2.1 * OUTLINE_WEIGHT).toFixed(2);
/** Pet art is drawn in a 100-unit box: its outline is 2 units. */
export const PET_LINE_MAX = 2;

const TAG = /<[a-zA-Z][^>]*>/g;
const WIDTH = /stroke-width="([0-9]*\.?[0-9]+)"/;
const D = /\sd="([^"]+)"/;
const round = (n: number) => +n.toFixed(2);
const widthOf = (tag: string) => {
  const m = WIDTH.exec(tag);
  return m ? Number(m[1]) : NaN;
};
const setWidth = (tag: string, w: number) =>
  tag.replace(WIDTH, `stroke-width="${round(w)}"`);

export function outlined(svg: string, max: number, k = OUTLINE_WEIGHT) {
  if (k === 1) return svg;
  const tags = [...svg.matchAll(TAG)];
  const out: string[] = [];
  let at = 0;
  for (let i = 0; i < tags.length;) {
    // A run of paths, one straight after another, along the same line.
    const d = tags[i][0].startsWith("<path") ? D.exec(tags[i][0])?.[1] : null;
    let j = i + 1;
    while (
      d &&
      j < tags.length &&
      tags[j].index === tags[j - 1].index! + tags[j - 1][0].length &&
      tags[j][0].startsWith("<path") &&
      D.exec(tags[j][0])?.[1] === d
    )
      j++;
    const run = tags.slice(i, j);
    const widths = run.map((t) => widthOf(t[0]));
    const inner = Math.max(...widths.slice(1).filter((w) => w > 0), 0);
    // An edge around a fill: the inner stroke is at least half the outer
    // (a thin highlight along a band is two lines, each judged on its own).
    const doubled =
      run.length > 1 && widths[0] > inner && inner >= widths[0] / 2;
    for (const [n, t] of run.entries()) {
      out.push(svg.slice(at, t.index));
      const w = widths[n];
      out.push(
        doubled
          ? n === 0
            ? setWidth(t[0], inner + (w - inner) * k)
            : t[0]
          : w > 0 && w <= max + 1e-6
            ? setWidth(t[0], w * k)
            : t[0],
      );
      at = t.index! + t[0].length;
    }
    i = j;
  }
  out.push(svg.slice(at));
  return out.join("");
}
