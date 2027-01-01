/**
 * What a costume gives its champion to hug, as its arm's drawing marks it
 * (skins/tailored/hugged.ts): a thing with an up, which the rigs draw apart
 * from the arm so that it stays upright (animation/hugged-thing.ts). A whole
 * picture of the champion keeps it where it is drawn.
 */
import { onlyLit } from "../animation/light-copies";

const NAME = "data-hugged",
  MARK = new RegExp(`<g ${NAME}="([^"]*)">`);
/** `lift`: how much further up than a small thing it lies on the palm. */
export const huggedPiece = (svg: string, lift: number) =>
  `<g ${NAME}="${lift}">${svg}</g>`;

/** How far up it lies on the palm; undefined for a drawing without one. */
export const liftOfHugged = (svg: string) => {
  const lift = MARK.exec(svg)?.[1];
  return lift === undefined ? undefined : Number(lift);
};

/** That drawing without it: the arm alone. */
export function withoutHugged(svg: string) {
  const open = MARK.exec(svg);
  if (!open) return svg;
  const tag = /<(\/?)g\b[^>]*?(\/?)>/g;
  tag.lastIndex = open.index;
  let depth = 0;
  do {
    const found = tag.exec(svg);
    if (!found) throw new Error(`${open[0]} is never closed in an arm`);
    depth += found[1] ? -1 : found[2] ? 0 : 1;
  } while (depth);
  return svg.slice(0, open.index) + svg.slice(tag.lastIndex);
}

/** That picture with only the groups marked so. */
function only(svg: string, mark: string) {
  const from = svg.indexOf(">", svg.indexOf("<svg")) + 1,
    to = svg.lastIndexOf("</svg>");
  return (
    svg.slice(0, from) + onlyLit(svg.slice(from, to), mark) + svg.slice(to)
  );
}
/** That picture with it alone, where the arm holds it. */
export const onlyHugged = (svg: string) => only(svg, NAME);

const BEHIND = "data-behind",
  /** The soft light it lies on (neon-campus/props/soft-light.ts), drawn first. */
  LIGHT = new RegExp(
    `(${MARK.source}(?:<g\\b[^>]*>)*)(<circle data-light="1"[^>]*/>)`,
  );
/**
 * It alone, in the one or two pictures it is drawn in: a soft light it lies on
 * is apart, since that stays behind the arm when the thing stands before it,
 * and would wash out a sleeve.
 */
export function huggedLayers(svg: string): { thing: string; light?: string } {
  if (!LIGHT.test(svg)) return { thing: onlyHugged(svg) };
  return {
    thing: onlyHugged(svg.replace(LIGHT, "$1")),
    light: only(svg.replace(LIGHT, `$1<g ${BEHIND}="1">$3</g>`), BEHIND),
  };
}

/** A champion's renderer whose arms are drawn without it. */
export const handsFree =
  <Asked extends unknown[]>(render: (...asked: Asked) => string) =>
  (...asked: Asked) =>
    withoutHugged(render(...asked));
