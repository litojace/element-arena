// What the achievements' frames share beyond the boss frames' pens
// (boss-frames/kit.mjs): a front layer that may be any size, inked shapes lit
// from above, and the metals and woods several of them are made of. Frame art
// is round 0,0; the portrait is the disc of radius 50 (frame-portrait.mjs).
import { f, pathOf, polar, pt } from "../boss-frames/kit.mjs";
import { svg } from "../story-frames/kit.mjs";

/**
 * A picture over the portrait and where it lies, both from one box in the
 * frame's units, so the two can't drift apart. `index.mjs` takes it as a
 * frame's `crest`.
 */
export const front = ([x, y, width, height], body) => ({
  draw: () => svg(body(), `${x} ${y} ${width} ${height}`),
  x: f(50 + x + width / 2),
  top: f(50 + y),
  width,
  height,
});

/** A filled shape with its material's own ink edge. */
export const inked = (d, fill, ink, w = 1.5) =>
  `<path d='${d}' fill='${fill}' stroke='${ink}' stroke-width='${w}' stroke-linejoin='round'/>`;
/** A filled shape with no edge: a light or a shade laid on another. */
export const fill = (d, color, opacity = 1) =>
  `<path d='${d}' fill='${color}'${opacity === 1 ? "" : ` opacity='${opacity}'`}/>`;
export const line = (d, color, w, more = "") =>
  `<path d='${d}' fill='none' stroke='${color}' stroke-width='${w}' stroke-linecap='round' stroke-linejoin='round' ${more}/>`;
/** A rounded box. */
export const box = (x, y, w, h, r = 2) =>
  `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`;
export const ellipse = (cx, cy, rx, ry, color, more = "") =>
  `<ellipse cx='${f(cx)}' cy='${f(cy)}' rx='${f(rx)}' ry='${f(ry)}' fill='${color}' ${more}/>`;

/** The stretch of a ring between two angles and two radii. */
export const slice = (a0, a1, ri, ro) =>
  pathOf([
    ...polar(() => ro, a0, a1, 3),
    pt(ro, a1),
    ...polar(() => ri, a0, a1, 3).reverse(),
    pt(ri, a0),
  ]);

/** `body` cut to the outline `d`. Every id is the picture's own. */
export const clipped = (id, d, body) =>
  `<clipPath id='${id}'><path d='${d}'/></clipPath><g clip-path='url(#${id})'>${body}</g>`;

export const SILVER = {
  light: "#ffffff",
  mid: "#c3cddd",
  dark: "#6d7891",
  ink: "#232a3b",
};
export const OAK = {
  light: "#f0bd7c",
  mid: "#c98845",
  dark: "#7d4a1e",
  ink: "#331a0a",
};
