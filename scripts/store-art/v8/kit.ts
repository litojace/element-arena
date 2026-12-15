/**
 * Shared pieces for the v8 store art (docs/store/creative-assets.md): the
 * placement's frame (its safe area, where the heroes go), an SVG layer, a
 * pet drawn from the game's own pet art, and a ground shadow. Champions,
 * tokens and the document come from the v7 kit.
 */
import { petSvgById } from "../../../apps/client/src/pets/pet-art";
import type { PetView } from "../../../apps/client/src/pets/pet-art";
import { INK, px, type Format } from "../v7/kit";

/** What every v8 layout measures from: the canvas and Apple's safe area. */
export function frame(f: Format) {
  const s = f.safe;
  return {
    W: f.width,
    H: f.height,
    s,
    /** The safe area's height: the unit sizes are given in. */
    S: s.h,
    cx: s.x + s.w / 2,
    /** The safe area's bottom edge: where the heroes' feet stand. */
    base: s.y + s.h,
    /** Half the safe area's width, in safe heights: how far out a key character's centre may go, less its own half width. */
    half: s.w / 2 / s.h,
  };
}
export type Frame = ReturnType<typeof frame>;

/** A spot in the scene: x safe heights right of the centre, up safe heights above the heroes' ground. */
export const at = (fr: Frame, x: number, up: number) => ({
  x: fr.cx + x * fr.S,
  y: fr.base - up * fr.S,
});

export const svgLayer = (fr: Frame, z: number, body: string) =>
  `<svg width="${fr.W}" height="${fr.H}" style="position:absolute;inset:0;z-index:${z};overflow:visible">${body}</svg>`;

/** A soft shadow on the ground under feet at (x, y), for a figure h tall. */
export const groundShadow = (x: number, y: number, h: number, opacity = 0.3) =>
  `<ellipse cx="${x.toFixed(0)}" cy="${(y - h * 0.02).toFixed(0)}" rx="${(h * 0.3).toFixed(0)}" ry="${(h * 0.06).toFixed(0)}" fill="${INK}" fill-opacity="${opacity}"/>`;

/** True when a figure h tall with its feet at x would cross the canvas's side edges. */
export const cutBySides = (fr: Frame, x: number, h: number) =>
  x - h * 0.58 < 0 || x + h * 0.58 > fr.W;

let scope = 0;
export type PetFig = {
  /** Centre of the ground under it and the height of its box, in px. */
  x: number;
  y: number;
  h: number;
  view?: PetView;
  flip?: boolean;
  rot?: number;
  /** A CSS filter (a dimmer for a pet in the dark). */
  filter?: string;
  z?: number;
};
/** A pet's own art (petSvgById) as an <img>: sharp at any size. */
export function pet(skinId: string, o: PetFig) {
  const svg = petSvgById(skinId, { scope: `v8-${++scope}`, view: o.view });
  if (!svg) throw new Error(`store art v8: no pet skin "${skinId}"`);
  // The art's box is 100 x 100 with the ground at y = 92.
  return `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="position:absolute;left:${px(o.x - o.h / 2)};top:${px(o.y - o.h * 0.92)};width:${px(o.h)};height:${px(o.h)};transform:rotate(${o.rot ?? 0}deg)${o.flip ? " scaleX(-1)" : ""};transform-origin:50% 90%;${o.filter ? `filter:${o.filter};` : ""}z-index:${o.z ?? 5}">`;
}
