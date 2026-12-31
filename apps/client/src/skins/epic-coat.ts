import { redesignOf } from "../champion-redesign/registry";
import type { Kit } from "./modern-designs";

type Body = Pick<Kit, "id" | "C" | "T" | "B" | "W">;

/** Today's Epic back: a panel a little wider than the body, sloped at the shoulders. */
const panel = ({ C, T, B, W }: Body, hem: number) =>
  `M${C - W - 2} ${T + 5}Q${C - W + 2} ${T - 2} ${C - W * 0.45} ${T - 2}Q${C} ${T - 5} ${C + W * 0.45} ${T - 2}Q${C + W - 2} ${T - 2} ${C + W + 2} ${T + 5}L${C + W + 3} ${B + hem - 1}Q${C} ${B + hem + 4} ${C - W - 3} ${B + hem - 1}Z`;

/** How far in from the body's side the coat's shoulder is. */
const SHOULDER_IN = 3;
/** The same on a wide, round body: the coat falls over its arms and hips. */
const SLOPE = 12;

/**
 * On a redesigned champion, whose body is slimmer, that panel hid the arms and
 * read as a box. This coat is drawn in at the waist, so an arm shows on each
 * side of it, and its hem has round corners.
 */
function coat({ id, C, T, B, W: today }: Body, hem: number) {
  const girth = redesignOf(id)?.girth,
    W = girth ?? today;
  const shoulder = W - (girth ? SLOPE : SHOULDER_IN),
    waist = W - 4,
    skirt = W - 0.5,
    mid = T + (B - T) * 0.5,
    low = B + hem - 1;
  return (
    `M${C - shoulder} ${T + 4}Q${C - shoulder + 2} ${T - 2} ${C - W * 0.45} ${T - 2}Q${C} ${T - 5} ${C + W * 0.45} ${T - 2}Q${C + shoulder - 2} ${T - 2} ${C + shoulder} ${T + 4}` +
    `Q${C + waist - 0.5} ${mid} ${C + skirt} ${low - 5}Q${C + skirt + 0.5} ${low - 0.5} ${C + skirt - 5} ${low + 0.5}` +
    `Q${C} ${low + 4} ${C - skirt + 5} ${low + 0.5}Q${C - skirt - 0.5} ${low - 0.5} ${C - skirt} ${low - 5}Q${C - waist + 0.5} ${mid} ${C - shoulder} ${T + 4}Z`
  );
}

/** The outline of an Epic costume's tailored back, `hem` units past the body's foot. */
export const epicBackCut = (body: Body, hem: number) =>
  redesignOf(body.id) ? coat(body, hem) : panel(body, hem);

/** What is sewn on an Epic back: as drawn, or cut at the slimmer coat's edge. */
export function sewnOnEpicBack(body: Body, hem: number, svg: string) {
  if (!redesignOf(body.id) || !svg) return svg;
  const id = `epic-coat-${body.id}-${hem}`;
  return `<defs><clipPath id="${id}"><path d="${coat(body, hem)}"/></clipPath></defs><g clip-path="url(#${id})">${svg}</g>`;
}
