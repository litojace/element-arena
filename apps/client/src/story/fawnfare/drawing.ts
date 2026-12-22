// One finished picture of Fawnfare (a stage, a view, an expression), drawn
// as the approved design draws it: its ground shadow, then its layers in
// order, each at the game's line weight (kit.ts `picture`). The rig paints
// the same layers one by one (pieces.ts); this whole picture is what the
// tests hold it to.
import { fawnLayers, type Ctx, type Stage, type View } from "./anatomy";
import { chime } from "./dress";
import type { Expression } from "./face";
import { picture, type Layer } from "./kit";

/** The whole creature, ground shadow included, as champions frame it. */
export const FAWN_VIEWBOX = "0 -12 200 202";

/** Gradient ids of one drawing: a prefix keeps drawings on a page apart. */
export const drawingPrefix = (stage: Stage, view: View) =>
  `fawn-chime-${stage}-${view}`;

/** The flat shadow under it on the ground. */
export function groundShadow(ctx: Ctx, view: View) {
  const rx = ctx.g.Bx * (view === "left" ? 1.3 : 1.05);
  return `<ellipse cx="${view === "left" ? ctx.cx - 4 : 100}" cy="171" rx="${rx.toFixed(1)}" ry="${(rx * 0.2).toFixed(1)}" fill="#060d24" opacity=".25" stroke="none"/>`;
}

/** Its layers in one view, the shadow first, with their gradients. */
export function fawnDrawing(
  stage: Stage,
  view: View,
  expression: Expression = "calm",
  prefix = drawingPrefix(stage, view),
) {
  const { layers, defs, ctx } = fawnLayers(
    chime,
    stage,
    view,
    prefix,
    expression,
  );
  const all: Layer[] = [
    ["shadow", groundShadow(ctx, view)],
    ...layers.filter(([, svg]) => svg),
  ];
  return { layers: all, defs, ctx };
}

/** The whole picture, as the design study drew it. */
export function fawnPictureSvg(
  stage: Stage,
  view: View,
  expression: Expression = "calm",
) {
  const { layers, defs } = fawnDrawing(stage, view, expression);
  return picture(layers, defs, chime.palette.dark, FAWN_VIEWBOX);
}
