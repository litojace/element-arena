/**
 * What the coin packs' pictures share (docs/coin-packs.md, "The pictures"):
 * the pen, the light, and the coins that fill them.
 *
 * Every picture is one box of 120 by 100, its foot on FLOOR. The light comes
 * from above on the left: a lit west edge, a shaded east side, a shadow
 * where it stands. The coins facing you are the game's one coin (COIN_ART).
 */
import { COIN_ART } from "../../menu-icons";

export const BOX = { w: 120, h: 100 };
/** Where things stand. */
export const FLOOR = 90;
export const INK = "#17121a";
/** The outline round a thing; the lines inside it are thinner. */
const PEN = 2.6;

/** What a part is made of: its shaded, its own and its lit tone. */
export interface Material {
  lo: string;
  mid: string;
  hi: string;
}
export const GOLD: Material = { lo: "#c17f22", mid: "#ffc940", hi: "#fff0ae" };
export const BRASS: Material = { lo: "#8d5f22", mid: "#d8a244", hi: "#fbe0a0" };
export const IRON: Material = { lo: "#4b5562", mid: "#8793a3", hi: "#cfd8e1" };

export const fill = (d: string, paint: string, more = "") =>
  `<path d="${d}" fill="${paint}"${more}/>`;
export const line = (d: string, w = 1.2, paint = INK, a = 1) =>
  `<path d="${d}" fill="none" stroke="${paint}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` stroke-opacity="${a}"` : ""}/>`;
export const shade = (d: string, a = 0.22) =>
  fill(d, "#2a1030", ` fill-opacity="${a}"`);
export const light = (d: string, a = 0.4) =>
  fill(d, "#fff", ` fill-opacity="${a}"`);

/**
 * One solid part: its outline in ink, filled, with what is drawn on it kept
 * inside. `id` is its own in the whole page (it names the clip).
 */
export const solid = (
  id: string,
  d: string,
  paint: string,
  inside = "",
  pen = PEN,
) =>
  `<clipPath id="${id}"><path d="${d}"/></clipPath>${fill(d, paint)}<g clip-path="url(#${id})">${inside}</g>${line(d, pen)}`;

/** The shadow it stands on. */
export const shadow = (cx: number, half: number) =>
  `<ellipse cx="${cx}" cy="${FLOOR + 1}" rx="${half}" ry="5" fill="#000" fill-opacity=".42"/>`;

/** The game's coin, facing you, `r` across from its middle. */
export const coinFace = (x: number, y: number, r: number, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${(r / 11).toFixed(3)}) translate(-12 -12)">${COIN_ART}</g>`;

/** A coin lying down, seen from a little above: its edge, then its face. */
export function coinFlat(x: number, y: number, r: number, turn = 0) {
  const ry = r * 0.46,
    deep = r * 0.36;
  const edge = `M${-r} 0V${deep}A${r} ${ry} 0 0 0 ${r} ${deep}V0Z`;
  return `<g transform="translate(${x} ${y}) rotate(${turn})">${fill(edge, GOLD.lo, ` stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"`)}${line(`M${-r * 0.45} ${ry * 0.9 + deep * 0.1}v${deep * 0.8}M${r * 0.1} ${ry + deep * 0.1}v${deep * 0.8}M${r * 0.6} ${ry * 0.8 + deep * 0.1}v${deep * 0.8}`, 0.9, INK, 0.5)}<ellipse rx="${r}" ry="${ry}" fill="${GOLD.mid}" stroke="${INK}" stroke-width="1.3"/><ellipse rx="${r * 0.66}" ry="${ry * 0.62}" fill="none" stroke="${GOLD.lo}" stroke-width="1.1"/>${line(`M${-r * 0.8} ${-ry * 0.25}A${r * 0.86} ${ry * 0.82} 0 0 1 ${r * 0.1} ${-ry * 0.8}`, 1.2, GOLD.hi)}</g>`;
}
/** `n` coins stacked up from `y`. */
export const coinStack = (x: number, y: number, r: number, n: number) =>
  Array.from({ length: n }, (_, i) =>
    coinFlat(x + (i % 2 ? 0.7 : -0.4), y - i * r * 0.42, r),
  ).join("");

/** Where a heap's coins lie: rows from the back up top to the front. */
export interface Heap {
  cx: number;
  /** Its foot, how far it reaches to each side, and how high it is. */
  y: number;
  half: number;
  tall: number;
  r: number;
}
/** A heap of coins: solid gold behind, coins lying every way on it. */
export function heap({ cx, y, half, tall, r }: Heap) {
  const rows = Math.max(2, Math.round(tall / (r * 0.62)));
  const out = [
    fill(
      `M${cx - half} ${y}Q${cx - half * 0.55} ${y - tall * 0.95} ${cx} ${y - tall}Q${cx + half * 0.55} ${y - tall * 0.95} ${cx + half} ${y}Z`,
      GOLD.lo,
      ` stroke="${INK}" stroke-width="2"`,
    ),
  ];
  for (let i = 0; i < rows; i++) {
    const k = i / (rows - 1);
    const reach = half * Math.sqrt(k * 0.94) * 0.94;
    const n = Math.max(1, Math.round((reach * 2) / (r * 1.45)) + 1);
    for (let j = 0; j < n; j++) {
      const across = n === 1 ? 0 : (j / (n - 1)) * 2 - 1;
      // Each lies its own way, the same every time it is drawn.
      const turn = across * 24 + (((i * 7 + j * 5) % 5) - 2) * 6;
      const drop = across * across * r * 0.5;
      out.push(
        coinFlat(
          +(cx + across * reach).toFixed(1),
          +(y - tall * (1 - k) + drop).toFixed(1),
          r,
          +turn.toFixed(0),
        ),
      );
    }
  }
  return out.join("");
}

/** A four-pointed glint. */
export const glint = (x: number, y: number, r: number) =>
  fill(
    `M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z`,
    "#fffbe6",
  );
