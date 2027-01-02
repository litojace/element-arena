// What every drawing of Fawnfare shares: its gradients' names and the soft
// shadow it stands on.
import type { Ctx, Stage, View } from "./anatomy";

/** Gradient ids of one drawing: a prefix keeps drawings on a page apart. */
export const drawingPrefix = (stage: Stage, view: View) =>
  `fawn-chime-${stage}-${view}`;

/** The flat shadow under it on the ground. */
export function groundShadow(ctx: Ctx, view: View) {
  const rx = ctx.g.Bx * (view === "left" ? 1.3 : 1.05);
  return `<ellipse cx="${view === "left" ? ctx.cx - 2 : 100}" cy="169" rx="${rx.toFixed(1)}" ry="${(rx * 0.2).toFixed(1)}" fill="#060d24" opacity=".25" stroke="none"/>`;
}
