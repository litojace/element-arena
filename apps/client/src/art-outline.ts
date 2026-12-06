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

const SW = 'stroke-width="';
const round = (n: number) => +n.toFixed(2);
/** The path data of the tag from `start` to `end`, if it is a path. */
const pathD = (svg: string, start: number, end: number) => {
  if (!svg.startsWith("<path", start)) return null;
  const at = svg.indexOf(' d="', start);
  if (at < 0 || at > end) return null;
  return svg.slice(at + 4, svg.indexOf('"', at + 4));
};
/** The stroke width the tag from `start` to `end` names (0 for none). */
const widthIn = (svg: string, start: number, end: number) => {
  const at = svg.indexOf(SW, start);
  if (at < 0 || at > end) return 0;
  return Number(svg.slice(at + SW.length, svg.indexOf('"', at + SW.length)));
};

/**
 * The art with its lines at the weight. One pass over the stroke widths it
 * names (most of a picture names none), so making a picture stays cheap:
 * the battle, Lobby and Shop make hundreds as they open.
 */
export function outlined(svg: string, max: number, k = OUTLINE_WEIGHT) {
  if (k === 1) return svg;
  let pos = svg.indexOf(SW);
  if (pos < 0) return svg;
  let out = "";
  let at = 0;
  // A double stroke's fill tags (they start before this) keep their width.
  let keepUntil = -1;
  while (pos >= 0) {
    const vs = pos + SW.length;
    const ve = svg.indexOf('"', vs);
    const w = Number(svg.slice(vs, ve));
    let next = w;
    if (pos > keepUntil && w > 0) {
      const start = svg.lastIndexOf("<", pos);
      const end = svg.indexOf(">", pos);
      let doubled = false;
      const d = pathD(svg, start, end);
      // A run of paths, one straight after another, along the same line,
      // judged from its first path.
      const prev =
        svg[start - 1] === ">" ? svg.lastIndexOf("<", start - 1) : -1;
      if (d && !(prev >= 0 && pathD(svg, prev, start - 1) === d)) {
        let e = end;
        let inner = 0;
        while (svg.startsWith("<path", e + 1)) {
          const e2 = svg.indexOf(">", e + 1);
          if (pathD(svg, e + 1, e2) !== d) break;
          inner = Math.max(inner, widthIn(svg, e + 1, e2));
          e = e2;
        }
        // An edge around a fill: the inner stroke is at least half the
        // outer (a thin highlight along a band is two lines, each judged
        // on its own).
        if (e !== end && w > inner && inner > 0 && inner >= w / 2) {
          next = inner + (w - inner) * k;
          keepUntil = e;
          doubled = true;
        }
      }
      if (!doubled && w <= max + 1e-6) next = w * k;
    }
    if (next !== w) {
      out += svg.slice(at, vs) + round(next);
      at = ve;
    }
    pos = svg.indexOf(SW, ve);
  }
  return out + svg.slice(at);
}
