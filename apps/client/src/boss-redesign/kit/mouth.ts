// A boss's mouth, drawn along its line on the head as a view shows it: a
// pressed smile, or open on a tongue and one row of flat teeth.
import { inside, line, linear, through, wash, type Ctx } from "./brush";
import { alpha } from "./color";
import { paintFlatRow } from "./flat-teeth";
import type { Placed } from "./on-skin";
import type { Pt } from "./view";

export interface MouthColors {
  mouth: string;
  tongue: string;
  tooth: string;
  gleam: string;
  dark: string;
  /** How thick its line is drawn: 1 for a big face. */
  fine?: number;
}
/** The point `up` off the mouth's own line at u, -1..1 from end to end. */
export type MouthOn = (u: number, up: number) => Placed;
export interface MouthShape {
  /** Its half-width (1 the whole smile), and how far off the smile's line at u. */
  half: number;
  line(u: number): number;
  /** Open: how far down the lower lip is at u. */
  gape?(u: number): number;
  /** One flat row of teeth: how far down the open mouth it reaches (`true`: ROW). */
  teeth?: true | number;
  /** Dimples where the smile ends. */
  dimple?: number;
}
/** Round in the middle, nothing at the ends. */
export const bow = (u: number, p = 0.6) => Math.pow(Math.max(0, 1 - u * u), p);

const STEPS = 32,
  ROW = 0.4,
  TRIM = 5;
/** The lip `down` below (or above) its line, at the points this view shows. */
function lip(on: MouthOn, half: number, down: (u: number) => number): Pt[] {
  return Array.from({ length: STEPS + 1 }, (_, i) => -1 + (2 * i) / STEPS)
    .map((u) => ({
      u,
      p: on(u * half, down(u)),
    }))
    .filter(({ p }) => p.facing > 0.02)
    .map(({ p }) => ({ x: p.x, y: p.y }));
}

export function drawMouth(
  ctx: Ctx,
  on: MouthOn,
  { half, line: lineAt, gape, teeth, dimple }: MouthShape,
  m: MouthColors,
) {
  const top = lip(on, half, lineAt);
  if (gape)
    openMouth(
      ctx,
      top,
      lip(on, half, (u) => lineAt(u) - gape(u)),
      m,
      () => {
        if (!teeth) return;
        const long = gape(0) * (teeth === true ? ROW : teeth);
        paintFlatRow(ctx, (u, down) => on(u * half, lineAt(u) - down * long), {
          tooth: m.tooth,
          seam: m.mouth,
          fine: m.fine ?? 1,
        });
      },
    );
  else {
    // The lower lip catches the light under the line.
    line(
      ctx,
      through(top.map((p) => ({ x: p.x, y: p.y + 2.6 * (m.fine ?? 1) }))),
      alpha(m.gleam, 0.5),
      2.2 * (m.fine ?? 1),
    );
    pressed(ctx, top, m);
  }
  if (!dimple) return;
  for (const u of [-1, 1]) {
    const p = on(u * half, lineAt(u));
    if (p.facing < 0.1) continue;
    const w = 4.6 * p.wide * u;
    line(
      ctx,
      through([
        { x: p.x + w * 0.1, y: p.y - 4.4 },
        { x: p.x + w * 0.9, y: p.y - 1 },
        { x: p.x + w * 0.4, y: p.y + 3 },
      ]),
      alpha(m.mouth, 0.75 * dimple),
      1.9,
    );
  }
}
/** The closed line: thin at its ends, dark wine as in the painting. */
function pressed(ctx: Ctx, at: Pt[], m: MouthColors) {
  for (let i = 1; i < at.length; i++) {
    const part = new Path2D();
    part.moveTo(at[i - 1].x, at[i - 1].y);
    part.lineTo(at[i].x, at[i].y);
    line(
      ctx,
      part,
      m.mouth,
      (2 + 1.1 * Math.sin((i / at.length) * Math.PI)) * (m.fine ?? 1),
    );
  }
}
function openMouth(
  ctx: Ctx,
  top: Pt[],
  low: Pt[],
  m: MouthColors,
  paintTeeth: () => void,
) {
  const shape = new Path2D();
  [...top, ...[...low].reverse()].forEach((p, i) =>
    i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y),
  );
  shape.closePath();
  const y0 = Math.min(...top.map((p) => p.y)),
    y1 = Math.max(...low.map((p) => p.y)),
    middle = low[Math.floor(low.length / 2)],
    wide = Math.abs(low[low.length - 1].x - low[0].x);
  ctx.fillStyle = linear(ctx, { x: 0, y: y0 }, { x: 0, y: y1 }, [
    [0, alpha(m.dark, 1)],
    [0.45, alpha(m.mouth, 1)],
    [1, alpha(m.mouth, 1)],
  ]);
  ctx.fill(shape);
  inside(ctx, shape, () => {
    const w = wide * 0.34,
      h = (y1 - y0) * 0.5;
    wash(
      ctx,
      middle.x,
      middle.y + h * 0.15,
      w,
      h,
      alpha(m.tongue, 1),
      alpha(m.tongue, 0.35),
    );
    wash(
      ctx,
      middle.x - w * 0.2,
      middle.y - h * 0.35,
      w * 0.4,
      h * 0.25,
      alpha(m.gleam, 0.6),
      alpha(m.gleam, 0),
    );
    paintTeeth();
  });
  ctx.lineJoin = "round";
  line(ctx, shape, m.mouth, 2.4 * (m.fine ?? 1));
  // Its light stops short of the ends, which may lie on the face's outline.
  line(
    ctx,
    through(low.slice(TRIM, -TRIM).map((p) => ({ x: p.x, y: p.y + 2.8 }))),
    alpha(m.gleam, 0.5),
    1.8,
  );
}
