/**
 * The Promenade's glass: the vault that roofs the boulevard, and the
 * glasshouses either side of it, their curtains shut against the Glare or
 * parted for the first evening in weeks.
 */
import {
  css,
  hash01,
  ink as inkLine,
  mix,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import type { Lamp } from "./night";
import { PROM } from "./promenade-palette";
import { airy, scaleAt, see, type View } from "./promenade-view";

type Spot = readonly [number, number];

/** A glasshouse beside the road. */
export interface Glasshouse {
  /** -1: the road's west side of the picture; 1: its east. */
  side: 1 | -1;
  /** Its road wall, and how far back from the road it goes. */
  x: number;
  deep: number;
  near: number;
  far: number;
  wall: number;
  roof: number;
  curtain: RGB;
  seed: number;
  /** Parted curtains, a room to light up. */
  open: boolean;
}
type OnWall = (u: number, up: number) => Spot;

/** A wall of panes: `at` maps along (0–1) and up (0–1) to the frame. */
function paneWall(
  c: Ctx,
  at: OnWall,
  o: {
    cols: number;
    curtain: RGB;
    haze: (col: RGB) => RGB;
    line: number;
    seed: number;
    open: boolean;
    /** Bars' half width, as a part of a pane's. */
    bar: number;
    /** +1: light comes from the wall's far end (u = 1). */
    toward: number;
  },
): Spot[][] {
  const panes: Spot[][] = [];
  const quad = (u0: number, u1: number, v0: number, v1: number): Spot[] => [
    at(u0, v0),
    at(u1, v0),
    at(u1, v1),
    at(u0, v1),
  ];
  const fill = (pts: Spot[], col: RGB, a = 1) => {
    trace(c, pts);
    c.fillStyle = css(o.haze(col), a);
    c.fill();
  };
  const SILL = 0.16,
    HEAD = 0.76;
  // The dwarf wall, its lit cap, the frame behind the panes.
  fill(quad(0, 1, 0, SILL), tone(PROM.marbleMid, -0.06));
  fill(quad(0, 1, SILL * 0.82, SILL), PROM.marbleLit);
  fill(quad(0, 1, SILL, 1), PROM.marble);
  for (let i = 0; i < o.cols; i++) {
    const w = 1 / o.cols,
      u0 = (i + o.bar) * w,
      u1 = (i + 1 - o.bar) * w;
    const pane = quad(u0, u1, SILL + 0.02, HEAD - 0.02);
    fill(pane, o.open ? PROM.bronzeDeep : tone(o.curtain, -0.2));
    if (o.open) panes.push(pane);
    const folds = 9;
    for (let k = 0; k < folds; k++) {
      const a = k / folds,
        b = (k + 1) / folds;
      // Parted: only the outer fifths of a pane still hold cloth.
      if (o.open && a > 0.2 && b < 0.8) continue;
      const wave = Math.sin(k * 2.4 + i * 1.7 + o.seed) * 0.5;
      const from = SILL + 0.02 + hash01(k + i * 9, o.seed) * 0.012;
      const col = tone(
        o.curtain,
        wave * 0.3 + (o.toward > 0 ? i / o.cols : 0) * 0.12,
      );
      fill(
        quad(u0 + (u1 - u0) * a, u0 + (u1 - u0) * b, from, HEAD - 0.02),
        col,
      );
      const [x0, y0] = at(u0 + (u1 - u0) * b, from),
        [x1, y1] = at(u0 + (u1 - u0) * b, HEAD - 0.02);
      if (k < folds - 1) {
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        inkLine(c, 1 * o.line, 0.2);
      }
    }
    trace(c, pane);
    inkLine(c, 1.5 * o.line, 0.65);
    // The pane's own shine, slantwise across the cloth.
    const g = hash01(i, o.seed + 4) * 0.3;
    trace(c, [
      at(u0 + (u1 - u0) * (0.12 + g), HEAD - 0.03),
      at(u0 + (u1 - u0) * (0.4 + g), HEAD - 0.03),
      at(u0 + (u1 - u0) * (0.1 + g), SILL + 0.12),
      at(u0 + (u1 - u0) * Math.max(0.02, g - 0.1), SILL + 0.2),
    ]);
    c.fillStyle = css(PROM.white, o.open ? 0.1 : 0.24);
    c.fill();
    // Over it a light of plain glass.
    const top = quad(u0, u1, HEAD + 0.03, 0.94);
    fill(top, mix(PROM.glass, PROM.glassDeep, hash01(i, o.seed + 6) * 0.5));
    trace(c, top);
    inkLine(c, 1.3 * o.line, 0.6);
    if (o.open) panes.push(top);
  }
  fill(quad(0, 1, 0.95, 1), PROM.gold);
  trace(c, quad(0, 1, 0, 1));
  inkLine(c, 2.2 * o.line, 0.75);
  return panes;
}

/** A house: its road wall and door, its gable toward the eye, its roof. */
export function glasshouse(
  c: Ctx,
  v: View,
  h: Glasshouse,
): { panes: Spot[][]; middle: Spot; s: number } {
  const { side, x, deep, near, far, wall, roof, curtain, seed, open } = h;
  const haze = (d: number) => (col: RGB) => airy(v, col, d);
  const line = (d: number) =>
    Math.max(0.45, Math.min(1, Math.sqrt(scaleAt(d))));
  // The roof's slope over the road, seen edge on, and its ridge crest.
  const mid = (near + far) / 2;
  const panes = paneWall(
    c,
    (u, up) => see(v, side * x, up * wall, near + (far - near) * u),
    {
      cols: Math.max(3, Math.round((far - near) / 190)),
      curtain,
      haze: haze(mid),
      line: line(mid),
      seed,
      open,
      bar: 0.07,
      toward: 1,
    },
  );
  const s = scaleAt(near);
  panes.push(
    ...paneWall(c, (u, up) => see(v, side * (x + deep * u), up * wall, near), {
      cols: 5,
      curtain: tone(curtain, -0.1),
      haze: haze(near),
      line: line(near),
      seed: seed + 3,
      open,
      bar: 0.06,
      toward: 0,
    }),
  );
  gable(c, v, h, haze(near), line(near));
  if (open)
    panes.push([
      see(v, side * x, wall, near),
      see(v, side * (x + deep), wall, near),
      see(v, side * (x + deep / 2), wall + roof, near),
    ]);
  const middle = see(v, side * (x + deep * 0.4), wall * 0.5, near);
  // A lantern crest at the ridge's near end.
  const [cx, cy] = see(v, side * (x + deep / 2), wall + roof, near);
  c.beginPath();
  c.moveTo(cx - 5 * s, cy);
  c.lineTo(cx, cy - 58 * s);
  c.lineTo(cx + 5 * s, cy);
  c.closePath();
  c.fillStyle = css(haze(near)(PROM.gold));
  c.fill();
  inkLine(c, 1.5 * line(near), 0.75);
  c.beginPath();
  c.arc(cx, cy - 30 * s, 9 * s, 0, Math.PI * 2);
  c.fillStyle = css(haze(near)(PROM.goldLit));
  c.fill();
  inkLine(c, 1.5 * line(near), 0.75);
  return { panes, middle, s };
}

/** The gable's glass: rafters fanning from its middle, a sunburst. */
function gable(
  c: Ctx,
  v: View,
  { side, x, deep, near, wall, roof, seed }: Glasshouse,
  haze: (col: RGB) => RGB,
  line: number,
) {
  const at = (u: number, up: number) => see(v, side * (x + deep * u), up, near);
  const over = 0.05;
  const tip = at(0.5, wall + roof);
  trace(c, [at(-over, wall), at(1 + over, wall), tip]);
  c.fillStyle = css(haze(mix(PROM.glass, PROM.glassDeep, 0.25)));
  c.fill();
  const rays = 8;
  for (let i = 0; i < rays; i++) {
    const edge = (k: number): Spot => {
      const t = k / rays;
      return t < 0.5
        ? at(t, wall + roof * t * 2)
        : at(t, wall + roof * (1 - t) * 2);
    };
    const foot = at(0.5, wall + 4);
    trace(c, [foot, edge(i), edge(i + 1)]);
    const own = hash01(i, seed + 8);
    c.fillStyle = css(haze(mix(PROM.glass, PROM.white, own * 0.6)), 0.7);
    c.fill();
    inkLine(c, 1.5 * line, 0.6);
  }
  const [hx, hy] = at(0.5, wall);
  c.beginPath();
  c.arc(hx, hy, Math.abs(at(0.62, wall)[0] - hx), Math.PI, 0);
  c.closePath();
  c.fillStyle = css(haze(PROM.goldLit));
  c.fill();
  inkLine(c, 1.6 * line, 0.7);
  // The barge boards.
  for (const from of [-over, 1 + over]) {
    const to = 0.5;
    const thick = roof * 0.13;
    trace(c, [
      at(from, wall - thick * 0.2),
      at(to, wall + roof + thick * 0.2),
      at(to, wall + roof + thick),
      at(from, wall + thick * 0.7),
    ]);
    c.fillStyle = css(
      haze(from < 0.5 ? PROM.marbleLit : tone(PROM.marble, -0.1)),
    );
    c.fill();
    inkLine(c, 2 * line, 0.75);
  }
}

/** Lamplight in a house's panes: what shines when somebody is home. */
export const homeLight = (
  { panes, middle, s }: ReturnType<typeof glasshouse>,
  power: number,
): Lamp => ({
  x: middle[0],
  y: middle[1],
  reach: 380 * s,
  pool: { x: middle[0], y: middle[1] + 230 * s, rx: 520 * s, ry: 90 * s },
  power,
  halo: 330 * s,
  shine(c) {
    for (const pane of panes) {
      trace(c, pane);
      const ys = pane.map(([, y]) => y);
      const g = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
      g.addColorStop(0, "rgba(255,214,130,0.75)");
      g.addColorStop(0.6, "rgba(255,186,96,0.7)");
      g.addColorStop(1, "rgba(214,120,62,0.62)");
      c.fillStyle = g;
      c.fill();
    }
  },
});
