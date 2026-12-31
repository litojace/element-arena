// Prismell's shell, about its own middle, and the light in its seams.
import type { Ctx } from "../kit/brush";
import { lightOnly } from "../kit/light-only";
import { paintSolid } from "../kit/solid";
import { VIEWS } from "../kit/view";
import type { Box } from "./body";
import { crystalOf, seamLight, type Mood } from "./crystal";
import type { Materials } from "./palette";
import { SHELL } from "./shape";

export const SHELL_BOX: Box = [-88, -84, 88, 84];

export const paintShell = (ctx: Ctx, view: number, mood: Mood, m: Materials) =>
  paintSolid(ctx, SHELL, VIEWS[view], crystalOf(m, VIEWS[view], mood));

export function paintSeams(ctx: Ctx, view: number, m: Materials) {
  paintSolid(ctx, SHELL, VIEWS[view], seamLight(m, VIEWS[view]));
  lightOnly(ctx);
}
