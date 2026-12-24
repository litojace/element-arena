/**
 * Cast shadows for the v8 store art: a figure's own silhouette laid on the
 * floor, falling away from a lamp. It starts at the feet, where the figure
 * touches the floor, is foreshortened into the floor's perspective, leans
 * away from the lamp's side, and fades and softens the further it falls.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { fig, px, type Fig } from "../v7/kit";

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
  const w = h * 1.9;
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
          h * 0.004,
          `transparent ${px(foot * 0.6)}, #000 ${px(foot)}, #000 ${px(foot + h * 0.2)}, transparent ${px(foot + h * 0.6)}`,
          c.dark,
        ) +
        layer(
          h * 0.014,
          `transparent ${px(foot + h * 0.2)}, #000 ${px(foot + h * 0.55)}, rgba(0,0,0,.7) ${px(foot + h * 1.1)}`,
          c.dark * 0.8,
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
  color = "#000",
) {
  const len = w * 1.5 * c.length;
  const dx = c.lean * len;
  return `<defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${color}" stop-opacity="${c.dark}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient><filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${(w * 0.03).toFixed(1)}"/></filter></defs><polygon points="${(x - w / 2).toFixed(0)},${y.toFixed(0)} ${(x + w / 2).toFixed(0)},${y.toFixed(0)} ${(x + w / 2 + dx).toFixed(0)},${(y - len).toFixed(0)} ${(x - w / 2 + dx).toFixed(0)},${(y - len).toFixed(0)}" fill="url(#${id})" filter="url(#${id}b)"/>`;
}

/**
 * A champion's shadows, for a figure fig() draws with `o`: its silhouette
 * in black from its feet, which stand `soles` of its height above the y fig()
 * places it by (the art's box runs a little below the paws).
 */
export function figureShadows(
  id: CharacterId,
  o: Fig,
  casts: Cast[],
  z: number,
  soles = 0.05,
  throwShadows = castShadows,
) {
  return throwShadows(
    (x, y) =>
      fig(id, {
        ...o,
        x,
        y: y + o.h * soles,
        edge: "none",
        filter: undefined,
        z: 0,
      }),
    { x: o.x, y: o.y - o.h * soles },
    o.h,
    casts,
    z,
  );
}
