// One finished picture of Fawnfare: an option, a growth stage, a view and a
// expression, its layers at the game's line weight (kit.ts `picture`).
import { fawnLayers, type Stage, type View } from "./anatomy";
import type { Expression } from "./face";
import { picture } from "./kit";
import { OPTIONS, type OptionId } from "./options";

/** The whole creature, ground shadow included, as champions frame it. */
export const FAWN_VIEWBOX = "0 -12 200 202";
/** The grown stage stands taller: its box is taller to match. */
export const GROWN_VIEWBOX = "-20 -80 240 272";

export function fawnSvg(
  option: OptionId,
  stage: Stage,
  view: View,
  opts: {
    expression?: Expression;
    viewBox?: string;
    omit?: string[];
    prefix?: string;
    extra?: string;
  } = {},
) {
  const prefix = opts.prefix ?? `fawn-${option}-${stage}-${view}`;
  const { layers, defs, ctx } = fawnLayers(
    OPTIONS[option].dress,
    stage,
    view,
    prefix,
    opts.expression,
  );
  const kept = layers.filter(
    ([part, svg]) => svg && !opts.omit?.includes(part),
  );
  const rx = ctx.g.Bx * (view === "left" ? 1.3 : 1.05);
  const shadow = `<ellipse cx="${view === "left" ? ctx.cx - 4 : 100}" cy="171" rx="${rx.toFixed(1)}" ry="${(rx * 0.2).toFixed(1)}" fill="#060d24" opacity=".25" stroke="none"/>`;
  const viewBox =
    opts.viewBox ?? (stage === "grown" ? GROWN_VIEWBOX : FAWN_VIEWBOX);
  return picture(
    [["shadow", shadow], ...kept],
    defs,
    OPTIONS[option].dress.palette.dark,
    viewBox,
    opts.extra,
  );
}

/**
 * The same picture with its drawing turned or mirrored inside its own box
 * (a lean for the headbutt, a mirror for the right view): `transform` is an
 * SVG transform in art units.
 */
export function transformed(svg: string, transform: string) {
  const open = svg.indexOf(">") + 1,
    defsEnd = svg.indexOf("</defs>") + "</defs>".length;
  return (
    svg.slice(0, defsEnd) +
    `<g transform="${transform}">${svg.slice(defsEnd, svg.lastIndexOf("</svg>"))}</g></svg>`
  ).replace(svg.slice(0, open), svg.slice(0, open));
}
