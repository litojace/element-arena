// What every drawing of Fawnfare shares: its gradients' names and the soft
// shadow it stands on.
import type { Ctx, Stage, View } from "./anatomy";

/** Gradient ids of one drawing: a prefix keeps drawings on a page apart. */
export const drawingPrefix = (stage: Stage, view: View) =>
  `fawn-chime-${stage}-${view}`;

/** Where its flat shadow lies, standing: its middle and half its width. */
export const shadowStanding = (ctx: Ctx, view: View) =>
  view === "left"
    ? { at: ctx.cx - 2, half: ctx.g.Bx * 1.3 }
    : { at: 100, half: ctx.g.Bx * 1.05 };

/** The flat shadow under it on the ground. */
export function groundShadow(ctx: Ctx, view: View) {
  const { at, half: rx } = shadowStanding(ctx, view);
  return `<ellipse cx="${at}" cy="169" rx="${rx.toFixed(1)}" ry="${(rx * 0.2).toFixed(1)}" fill="#060d24" opacity=".25" stroke="none"/>`;
}
