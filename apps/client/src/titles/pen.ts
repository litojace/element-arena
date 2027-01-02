import { INK } from "../art/rarity-materials";

/** The pen every title icon is drawn with, in a 40 x 40 box. */

/** The names' own edge (--name-edge, rank-badge.css): a picture can't read the
 *  page's tokens (tests/unit/title-look.test.ts holds them equal). */
export const ICON_EDGE_PX = 1.2;
/** A drawing's left side and width, with room for its edge at 14 px. */
export type IconBox = readonly [left: number, width: number];
/** The same for every icon: its height with that room above and below. */
export const ICON_TOP = -1;
export const ICON_HEIGHT = 42;
/** The dark line round a solid: as wide on screen at every size. */
export const rim = (px = ICON_EDGE_PX) =>
  `stroke="${INK}" stroke-width="${px}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"`;
export const shape = (d: string, fill: string, more = "") =>
  `<path d="${d}" fill="${fill}" ${more}/>`;
export const line = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const bothSides = (left: string) =>
  `${left}<g transform="matrix(-1 0 0 1 40 0)">${left}</g>`;
export const star = (x: number, y: number, r: number, inner = 0.5) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2,
      k = i % 2 ? r * inner : r;
    return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`;
  }).join("L")}Z`;
