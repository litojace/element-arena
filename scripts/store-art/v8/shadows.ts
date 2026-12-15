/**
 * Cast shadows for the v8 store art: a figure's own silhouette laid on the
 * floor, falling away from a lamp. It starts at the feet, where the figure
 * touches the floor, is foreshortened into the floor's perspective, leans
 * away from the lamp's side, and fades and softens the further it falls.
 */
import { px } from "../v7/kit";

/** One lamp's shadow of a figure. */
export type Cast = {
  /** How far the shadow leans sideways as it falls: the tangent (lamp to the left: positive). */
  lean: number;
  /** Its length as a share of the figure's height; negative falls towards us (lit from behind the floor). */
  length: number;
  /** How dark it is at the feet, 0 to 1. */
  dark: number;
};

/**
 * The shadows of a figure h tall whose feet touch the floor at (x, y).
 * `draw` draws the figure with its feet at a given point (the same call that
 * draws it in the scene, without its edge light).
 */
export function castShadows(
  draw: (x: number, y: number) => string,
  feet: { x: number; y: number },
  h: number,
  casts: Cast[],
  z: number,
) {
  // A box round the figure, so each shadow is a small layer of its own.
  const w = h * 1.7;
  const top = h * 1.2;
  const box = h * 1.3;
  const figure = draw(w / 2, top);
  return casts
    .map((c) => {
      const lean = (Math.atan(c.lean) * 180) / Math.PI;
      // Two layers: crisp and dark by the feet, soft and faint further out.
      const layer = (blur: number, mask: string, dark: number) =>
        `<div style="position:absolute;left:${px(feet.x - w / 2)};top:${px(feet.y - top)};width:${px(w)};height:${px(box)};transform-origin:50% ${px(top)};transform:skewX(${lean.toFixed(1)}deg) scaleY(${c.length});filter:brightness(0) blur(${px(blur)}) opacity(${dark});mask-image:linear-gradient(to top, ${mask});-webkit-mask-image:linear-gradient(to top, ${mask});z-index:${z};pointer-events:none">${figure}</div>`;
      const foot = box - top;
      return (
        layer(
          h * 0.008,
          `transparent ${px(foot * 0.6)}, #000 ${px(foot)}, #000 ${px(foot + h * 0.12)}, transparent ${px(foot + h * 0.6)}`,
          c.dark,
        ) +
        layer(
          h * 0.035,
          `transparent ${px(foot + h * 0.1)}, #000 ${px(foot + h * 0.45)}, rgba(0,0,0,.5) ${px(foot + h * 0.8)}, transparent ${px(foot + h * 1.05)}`,
          c.dark * 0.7,
        )
      );
    })
    .join("");
}

/** The shadow of a box w wide standing on (x, y), in SVG: a blurred sheet falling back from its base. */
export function boxShadow(
  id: string,
  x: number,
  y: number,
  w: number,
  c: Cast,
) {
  const len = w * 1.5 * c.length;
  const dx = c.lean * len;
  return `<defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity="${c.dark}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${(w * 0.03).toFixed(1)}"/></filter></defs><polygon points="${(x - w / 2).toFixed(0)},${y.toFixed(0)} ${(x + w / 2).toFixed(0)},${y.toFixed(0)} ${(x + w / 2 + dx).toFixed(0)},${(y - len).toFixed(0)} ${(x - w / 2 + dx).toFixed(0)},${(y - len).toFixed(0)}" fill="url(#${id})" filter="url(#${id}b)"/>`;
}
