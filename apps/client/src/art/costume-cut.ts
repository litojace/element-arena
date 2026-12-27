import { GLAZE } from "../skins/goldmend-look";
import { inked } from "./face";

/**
 * What of a costume a pattern laid over it stays off (lead, 14 Dec: a
 * Goldmend's cracks over its sun emblem read as a knot of scribbles): every
 * piece a stage adds (an emblem, a yoke: `skin-awakening`), and of the
 * costume (`skin-accessory`) everything but its plain porcelain: its gold
 * trim, its lit seams, its seals and their edges. Plain cloth and skin take
 * the pattern.
 */
const MARGIN = 2;
const PLAIN = new Set(
  [GLAZE.white, GLAZE.shade, "#ffffff", "#fff", "white", "none"].map((c) =>
    c.toLowerCase(),
  ),
);
const LEAF =
  /<(?:path|ellipse|circle|rect|polygon|polyline|line|use)\b[^>]*\/>/g;
const attr = (el: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(el)?.[1]?.toLowerCase();

/** A leaf of plain porcelain: a white or glaze fill, or a white sheen line. */
function plain(el: string) {
  const fill = attr(el, "fill") ?? "#000";
  if (fill === "none") return PLAIN.has(attr(el, "stroke") ?? "#000");
  return PLAIN.has(fill) || fill.startsWith("url(");
}

const CLASS = (name: string) => `<g class="${name}[^"]*">`;
/** Each group a pattern opens (`<g class="skin-…">`) with all it holds. */
export function groups(layer: string, opening: string): string[] {
  const out: string[] = [];
  const open = new RegExp(opening, "g");
  for (const m of layer.matchAll(open)) {
    const tags = /<g\b[^>]*>|<\/g>/g;
    tags.lastIndex = (m.index ?? 0) + m[0].length;
    let depth = 1;
    for (let t = tags.exec(layer); t; t = tags.exec(layer)) {
      if (t[0] === "</g>") depth--;
      else if (!t[0].endsWith("/>")) depth++;
      if (depth === 0) {
        out.push(layer.slice(m.index, t.index + 4));
        break;
      }
    }
  }
  return out;
}

/** A luminance mask (`id`) that keeps all but what `ink` covers in black. */
export const maskWithout = (id: string, ink: string) =>
  `<mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-60" width="280" height="280">` +
  `<rect x="-40" y="-60" width="280" height="280" fill="#fff"/>${ink}</mask>`;

/**
 * A luminance mask (`id`) that keeps everything but a costume's trim and
 * the stage pieces on a part, each with a margin. Empty when it has none.
 */
export function costumeCut(id: string, layer: string): string {
  const own = layer.split("<mask")[0];
  const pieces = groups(own, CLASS("skin-awakening")).join("");
  const costume = groups(own, CLASS("skin-accessory"))
    .join("")
    .replace(LEAF, (el) => (plain(el) ? "" : el));
  const cut = (pieces + costume).replace(/<defs\b[\s\S]*?<\/defs>/g, "");
  if (!LEAF.test(cut)) return "";
  LEAF.lastIndex = 0;
  return maskWithout(id, inked(cut, MARGIN));
}
