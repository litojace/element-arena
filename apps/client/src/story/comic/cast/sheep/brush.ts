/** The sheep's drawing kit: what its fleece, head and legs are made with. */
import type { SheepLook } from "./look";

export const n = (v: number) => +v.toFixed(2);
/** Every call its own number, the same each time: no two locks are alike. */
export const jitter = (i: number, salt = 0) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};
export const path = (d: string, fill: string, more = "") =>
  `<path d="${d}" fill="${fill}" ${more}/>`;
export const oval = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  more = "",
) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${more}/>`;
/** A line of `width`, in the art's own weight before art-outline.ts thins it. */
export const line = (d: string, color: string, width: number, more = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

/**
 * A form as a champion's is made: its colour, what shades it kept inside its
 * own edge, then the edge. `id` is its clip's, once in a picture.
 */
export const form = (
  id: string,
  d: string,
  fill: string,
  inside: string,
  ink: string,
  width: number,
) =>
  `<clipPath id="${id}"><path d="${d}"/></clipPath>` +
  path(d, fill) +
  `<g clip-path="url(#${id})">${inside}</g>` +
  line(d, ink, width);

const stops = (
  ...colors: [offset: number, color: string, opacity?: number][]
) =>
  colors
    .map(
      ([at, color, o = 1]) =>
        `<stop offset="${at}" stop-color="${color}" stop-opacity="${o}"/>`,
    )
    .join("");
/** The colours every piece draws with. */
export const sheepDefs = (k: SheepLook) => `<defs>
<linearGradient id="lock" x1=".25" y1="0" x2=".6" y2="1">${stops([0, k.wool.light], [0.45, k.wool.mid], [1, k.wool.shade])}</linearGradient>
<linearGradient id="under" x2="0" y2="1">${stops([0, k.wool.light, 0.5], [0.22, k.wool.light, 0], [0.5, k.wool.under, 0], [1, k.wool.under, 0.42])}</linearGradient>
<radialGradient id="skin" cx=".36" cy=".3" r=".85">${stops([0, k.skin.light], [0.55, k.skin.mid], [1, k.skin.dark])}</radialGradient>
<linearGradient id="leg" x2="1" y2="0">${stops([0, k.skin.light], [0.5, k.skin.mid], [1, k.skin.dark])}</linearGradient>
<radialGradient id="muzzle" cx=".42" cy=".25" r=".8">${stops([0, k.muzzle.light], [0.6, k.muzzle.light], [1, k.muzzle.dark])}</radialGradient>
<linearGradient id="nose" x2="0" y2="1">${stops([0, k.nose.light], [1, k.nose.dark])}</linearGradient>
<linearGradient id="inner" x2="1" y2="0">${stops([0, k.inner.dark], [0.7, k.inner.light])}</linearGradient>
<linearGradient id="hoof" x2=".3" y2="1">${stops([0, k.hoof.light], [1, k.hoof.dark])}</linearGradient>
<radialGradient id="blush">${stops([0, k.blush, 0.62], [0.5, k.blush, 0.42], [1, k.blush, 0])}</radialGradient>
<radialGradient id="brass" cx=".34" cy=".28" r=".85">${stops([0, "#fff3b8"], [0.4, "#efbd4a"], [1, "#a56a20"])}</radialGradient>
<linearGradient id="ball" x2="0" y2="1">${stops([0, "#dccfd6"], [0.42, "#fffdfa"], [1, "#ffffff"])}</linearGradient>
<linearGradient id="iris" x2="0" y2="1">${stops([0, k.eye.dark], [0.35, k.eye.iris], [1, k.eye.glow])}</linearGradient>
</defs>`;
