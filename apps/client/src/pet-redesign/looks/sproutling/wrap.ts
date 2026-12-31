import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { ROUND, SIDE } from "../../sproutling-place";
import { spotOn, type Ball } from "../around";

/** Sproutling's body as a ball, for what is put round it (around.ts). */
export const BODY: Ball = { x: 50, y: 62, rx: 25, ry: 23 };
export const onBody = (view: BodyView) =>
  spotOn(view, { ...BODY, x: view === "side" ? 49.6 : 50 });
export const outline = (view: BodyView) => (view === "side" ? SIDE : ROUND);
/** What it wears close to its body, cut to its outline. */
export const wrapped = (
  p: BodyPaint,
  view: BodyView,
  name: string,
  svg: string,
) =>
  `<clipPath id="${p.id(`l-${name}`)}"><path d="${outline(view)}"/></clipPath><g clip-path="url(#${p.id(`l-${name}`)})">${svg}</g>`;
