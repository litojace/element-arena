// His mouth pressed shut, as a view shows it: a dark line, and the light his
// lower lip catches under it, which is gone before either corner: a light tip
// past the line reads as a fang or a drop of drool.
import { line, linear, through, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import type { MouthOn } from "../kit/mouth";
import type { Pt } from "../kit/view";
import type { RamMouth } from "./moods";

const STEPS = 32,
  /** How far under the line its light lies. */
  UNDER = 2.2,
  LIGHT = 0.5,
  /** Where along the mouth (0 its middle, 1 a corner) its light is gone. */
  GONE = 0.72;

/**
 * How far the far half drops beside the near one: 1 seen from ahead. Less than
 * its length on screen, since the muzzle's round side already carries it down.
 */
function farDrop(on: MouthOn, half: number): number {
  const [near, middle, far] = [-half, 0, half].map((u) => on(u, 0));
  if (far.facing < 0.02 || near.facing < 0.02) return 1;
  return Math.min(1, ((far.x - middle.x) / (middle.x - near.x)) ** 2);
}

/**
 * Its line from corner to corner. Turned away, the far half is the near one's
 * curve made smaller, not the same drop on a shorter way: that hangs straight
 * down.
 */
export function closedLine(
  on: MouthOn,
  { half, line: lineAt }: RamMouth,
): (Pt & { u: number })[] {
  const share = farDrop(on, half),
    middle = lineAt(0);
  return Array.from({ length: STEPS + 1 }, (_, i) => (2 * i) / STEPS - 1)
    .map((u) => ({
      u,
      p: on(
        u * half,
        u > 0 ? middle + (lineAt(u) - middle) * share : lineAt(u),
      ),
    }))
    .filter(({ p }) => p.facing > 0.02)
    .map(({ u, p }) => ({ u, x: p.x, y: p.y }));
}

/** Under its line from fade to fade: it never reaches a corner. */
export const lipLight = (at: (Pt & { u: number })[]): Pt[] =>
  at
    .filter(({ u }) => Math.abs(u) <= GONE)
    .map(({ x, y }) => ({ x, y: y + UNDER }));

export function paintClosedMouth(
  ctx: Ctx,
  on: MouthOn,
  shape: RamMouth,
  { ink, gleam, fine }: { ink: string; gleam: string; fine: number },
) {
  const at = closedLine(on, shape),
    light = lipLight(at);
  if (light.length > 1) {
    ctx.strokeStyle = linear(ctx, light[0], light[light.length - 1], [
      [0, alpha(gleam, 0)],
      [0.35, alpha(gleam, LIGHT)],
      [0.65, alpha(gleam, LIGHT)],
      [1, alpha(gleam, 0)],
    ]);
    ctx.lineWidth = 2.2 * fine;
    ctx.lineCap = "butt";
    ctx.stroke(through(light));
  }
  // Thin at its corners.
  for (let i = 1; i < at.length; i++)
    line(
      ctx,
      through([at[i - 1], at[i]]),
      ink,
      (2 + 1.1 * Math.sin((i / at.length) * Math.PI)) * fine,
    );
}
