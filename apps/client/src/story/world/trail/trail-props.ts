/**
 * The small things standing on a trail's ground, as SVG markup: trees,
 * bushes, rocks with a lit face, flowers, grass. Each stands on (x, y), its
 * foot, at size k, in the trail's units (100 to a height), with a soft
 * shadow under it and an ink outline. Colours are classes
 * (themes/poster/story-trail.css), from tokens.
 */
import type { PropKind } from "./trail-scenery";

const f = (n: number) => Math.round(n * 10) / 10;

/** A closed polygon from points relative to (x, y) at size k. */
export const poly = (x: number, y: number, k: number, pts: number[][]) =>
  pts
    .map(([a, b], i) => `${i ? "L" : "M"}${f(x + a * k)} ${f(y + b * k)}`)
    .join(" ") + " Z";

const circle = (cls: string, x: number, y: number, r: number) =>
  `<circle class="${cls}" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;

/** A soft shadow on the ground under something rx wide. */
export const groundShadow = (x: number, y: number, rx: number) =>
  `<ellipse class="wt-shadow" cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * 0.28)}"/>`;

/** Each prop's height at size 1, in heights (for keeping the road clear). */
export const PROP_HEIGHT: Readonly<Record<PropKind, number>> = {
  pine: 0.125,
  bush: 0.05,
  stack: 0.086,
  reed: 0.06,
  boulder: 0.038,
  tuft: 0.033,
  flowers: 0.03,
};
/** Each prop's half width at size 1, in units (its shadow). */
const HALF_W: Readonly<Record<PropKind, number>> = {
  pine: 4.6,
  bush: 4.4,
  stack: 3.8,
  reed: 1.4,
  boulder: 3.2,
  tuft: 0,
  flowers: 0,
};

function pine(x: number, y: number, k: number) {
  const p = (pts: number[][]) => poly(x, y, k, pts);
  return `<path class="wt-trunk" d="${p([
    [-0.7, 0],
    [0.7, 0],
    [0.7, -2.6],
    [-0.7, -2.6],
  ])}"/><path class="wt-leaf" d="${p([
    [-4.6, -2.2],
    [4.6, -2.2],
    [2.4, -5.4],
    [3.6, -5.4],
    [1.4, -8.6],
    [2.4, -8.6],
    [0, -12.5],
    [-2.4, -8.6],
    [-1.4, -8.6],
    [-3.6, -5.4],
    [-2.4, -5.4],
  ])}"/><path class="wt-leaf-lit" d="${p([
    [-4.1, -2.6],
    [-0.4, -2.6],
    [-0.4, -11.6],
    [-2, -8.9],
    [-1, -8.9],
    [-3.1, -5.7],
    [-2, -5.7],
  ])}"/>`;
}

function bush(x: number, y: number, k: number) {
  return `<path class="wt-bush" d="M${f(x - 4.4 * k)} ${f(y)} A${f(2.4 * k)} ${f(2.4 * k)} 0 0 1 ${f(x - 2 * k)} ${f(y - 3.4 * k)} A${f(2.8 * k)} ${f(2.8 * k)} 0 0 1 ${f(x + 2.4 * k)} ${f(y - 3.6 * k)} A${f(2.2 * k)} ${f(2.2 * k)} 0 0 1 ${f(x + 4.4 * k)} ${f(y)} Z"/>${circle("wt-bush-lit", x - 1.8 * k, y - 3.2 * k, 1.1 * k)}${circle("wt-bush-lit", x + 1.2 * k, y - 4 * k, 0.8 * k)}`;
}

function boulder(x: number, y: number, k: number) {
  return `<path class="wt-rock" d="M${f(x - 3.2 * k)} ${f(y)} Q${f(x - 3.6 * k)} ${f(y - 3.4 * k)} ${f(x - 0.4 * k)} ${f(y - 3.8 * k)} Q${f(x + 3.3 * k)} ${f(y - 3.6 * k)} ${f(x + 3.2 * k)} ${f(y)} Z"/><path class="wt-rock-lit" d="M${f(x - 2.6 * k)} ${f(y - 1)} Q${f(x - 2.8 * k)} ${f(y - 3 * k)} ${f(x - 0.4 * k)} ${f(y - 3.3 * k)} Q${f(x - 1.4 * k)} ${f(y - 2 * k)} ${f(x - 1.2 * k)} ${f(y - 0.5 * k)} Z"/>`;
}

function stack(x: number, y: number, k: number) {
  const p = (pts: number[][]) => poly(x, y, k, pts);
  return `<path class="wt-rock" d="${p([
    [-3.8, 0],
    [3.8, 0],
    [3.1, -3.4],
    [-3.3, -3.2],
  ])}"/><path class="wt-rock-lit" d="${p([
    [-3.1, -0.6],
    [-0.6, -0.6],
    [-0.6, -3.1],
    [-3, -3],
  ])}"/><path class="wt-rock is-light" d="${p([
    [-2.4, -3.2],
    [2.6, -3.4],
    [1.8, -6.4],
    [-1.9, -6.2],
  ])}"/><path class="wt-rock" d="${p([
    [-1.3, -6.2],
    [1.5, -6.4],
    [0.6, -8.6],
    [-0.7, -8.4],
  ])}"/>`;
}

function tuft(x: number, y: number, k: number) {
  return `<path class="wt-tuft" d="${poly(x, y, k, [
    [-2, 0],
    [-1.2, -2.6],
    [-0.4, -0.6],
    [0.2, -3.3],
    [0.8, -0.6],
    [1.6, -2.4],
    [2, 0],
  ])}"/>`;
}

function reed(x: number, y: number, k: number) {
  return `<path class="wt-reed" d="M${f(x)} ${f(y)} L${f(x + 0.5 * k)} ${f(y - 6 * k)} M${f(x + 1.2 * k)} ${f(y)} L${f(x + 2 * k)} ${f(y - 4.4 * k)}"/>`;
}

/** A few flowers: stems, then heads in cream and the light token. */
function flowers(x: number, y: number, k: number) {
  const heads = [
    [-1.6, -2.2, "is-a"],
    [0, -3, "is-b"],
    [1.5, -2, "is-a"],
  ] as const;
  return `<path class="wt-stem" d="${heads.map(([a, b]) => `M${f(x + a * 0.6 * k)} ${f(y)} L${f(x + a * k)} ${f(y + b * k)}`).join(" ")}"/>${heads.map(([a, b, c]) => circle(`wt-flower ${c}`, x + a * k, y + b * k, 0.75 * k)).join("")}`;
}

const DRAW: Readonly<
  Record<PropKind, (x: number, y: number, k: number) => string>
> = { pine, bush, boulder, stack, tuft, reed, flowers };

/** A prop standing on (x, y) at size k, with its shadow. */
export function prop(kind: PropKind, x: number, y: number, k: number) {
  const w = HALF_W[kind];
  return `${w ? groundShadow(x, y, w * k * 1.05) : ""}${DRAW[kind](x, y, k)}`;
}
