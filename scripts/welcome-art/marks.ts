/** What is drawn round the champions: element badges, bubbles, marks of glee. */
import { mixHex } from "../../apps/client/src/champion-markings";
import { own } from "./rig";

const INK = "#2a1a16";
/** The elements in the game's own colors (ui/tokens.css, `--el-*`), with the
 *  glyphs of element-icons.ts, drawn in a 24-unit box. */
const ELEMENTS = {
  fire: {
    color: "#ff7a45",
    glyph:
      "M12 1c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-5 3-7 0 3 1 4 3 4-1-4 0-7 0-10Z",
  },
  water: {
    color: "#4fb3ff",
    glyph: "M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z",
  },
  nature: {
    color: "#7fcf6a",
    glyph:
      "M20 3C9 3 4 9 4 16c0 2 .5 3.5 1 5 1.5-5 5-9 10-11-4 3-7 7-8 12 9 1 13-6 13-19Z",
  },
};

/** A round badge of an element: a glossy coin with its glyph raised on it. */
export function badge(
  element: keyof typeof ELEMENTS,
  [x, y]: readonly [number, number],
  radius: number,
  tilt = 0,
) {
  const { color, glyph } = ELEMENTS[element];
  const deep = mixHex(color, INK, 0.5);
  return own(`<defs>
    <radialGradient id="coin" cx=".36" cy=".26" r=".9"><stop stop-color="${mixHex(color, "#ffffff", 0.55)}"/><stop offset=".45" stop-color="${color}"/><stop offset="1" stop-color="${mixHex(color, INK, 0.38)}"/></radialGradient>
    <linearGradient id="face" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="${mixHex(color, "#ffffff", 0.72)}"/></linearGradient>
  </defs><g transform="translate(${x} ${y}) rotate(${tilt}) scale(${radius / 20})">
    <circle r="20" fill="${mixHex(color, "#ffffff", 0.78)}" stroke="${INK}" stroke-width="2.2"/>
    <circle r="16.6" fill="url(#coin)" stroke="${deep}" stroke-width="1.1"/>
    <g transform="translate(-13.2 -13.2) scale(1.1)"><path d="${glyph}" fill="${deep}" opacity=".55" transform="translate(.9 1.5)"/><path d="${glyph}" fill="url(#face)" stroke="${deep}" stroke-width="1.1" stroke-linejoin="round"/></g>
    <path d="M-13.6 -6.4Q-9.6 -13.6 -2.4 -14.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
  </g>`);
}

/** A soap bubble: clear in the middle, its colors at the rim, a window of
 *  light on the lit side and its echo opposite. */
export function bubble(x: number, y: number, r: number) {
  return own(`<defs>
    <radialGradient id="film" cx=".5" cy=".5" r=".5"><stop offset=".3" stop-color="#ffffff" stop-opacity=".3"/><stop offset=".62" stop-color="#d9f4ff" stop-opacity=".5"/><stop offset=".8" stop-color="#b8a6ff" stop-opacity=".72"/><stop offset=".92" stop-color="#ff9ed8" stop-opacity=".88"/><stop offset="1" stop-color="#8fe6ff"/></radialGradient>
    <linearGradient id="sheen" x1=".1" y1=".1" x2=".9" y2=".9"><stop stop-color="#ffffff" stop-opacity=".75"/><stop offset=".4" stop-color="#ffffff" stop-opacity="0"/><stop offset=".72" stop-color="#7fe8ff" stop-opacity=".1"/><stop offset="1" stop-color="#ffb8ea" stop-opacity=".7"/></linearGradient>
  </defs><g transform="translate(${x} ${y}) scale(${r / 50})">
    <circle r="49" fill="url(#film)"/><circle r="49" fill="url(#sheen)"/>
    <circle r="49" fill="none" stroke="#5a4a8c" stroke-width="${Math.min(4.4, 130 / r)}"/>
    <path d="M-34 -10Q-32 -30 -14 -36Q-8 -34 -13 -28Q-26 -22 -28 -8Q-32 -4 -34 -10Z" fill="#fff" opacity=".95"/>
    <circle cx="-3" cy="-37" r="3.6" fill="#fff" opacity=".95"/>
    <path d="M16 35Q31 28 36 13" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" opacity=".7"/>
  </g>`);
}

/** Short wedges flying off something merry. */
export const glee = (
  [x, y]: readonly [number, number],
  size: number,
  turn: number,
  color = "#ff6f6a",
) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size / 40})" fill="${color}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round">${[
    -34, 0, 34,
  ]
    .map(
      (a, i) =>
        `<path transform="rotate(${a})" d="M-4 -22L4 -22L8 ${i === 1 ? -54 : -46}Q0 ${i === 1 ? -60 : -52} -8 ${i === 1 ? -54 : -46}Z"/>`,
    )
    .join("")}</g>`;

/** The path something flew along: a line that thins to nothing. */
export const swish = (d: string, width: number, color = INK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity=".8"/>`;

/** A fork of lightning between two sides of points: white-hot inside, gold at its edge. */
export const bolt = (points: string, core: string) =>
  own(`<defs><linearGradient id="hot" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#fff3a6"/><stop offset=".45" stop-color="#ffd23c"/><stop offset="1" stop-color="#ff9d1f"/></linearGradient></defs>
  <path d="M${points}Z" fill="url(#hot)" stroke="#8a4a10" stroke-width="3" stroke-linejoin="round"/><path d="M${core}Z" fill="#fffbe2"/>`);
