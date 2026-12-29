/**
 * The Sun Atrium's sunburst window from inside, lit: the window of the
 * fight (story/keepers/prismell-window.ts) at the hall's size. Seven panes
 * cut like gems (art/cut-pane.ts), gilt bars between them, a brass fan at
 * the foot, a gem over each pane, a marble reveal and sill.
 */
import { PRISM_COLORS } from "../../../../../../../packages/shared/src/raid-prismatail";
import { LEAD, facingSun } from "../../../../art/cut-facets";
import { cutPane } from "../../../../art/cut-pane";
import {
  blob,
  castShade,
  css,
  fbm,
  hex,
  mix,
  pen,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { brass, brassFan, roll } from "./brass";
import { PROM } from "./promenade-palette";
import { TAU } from "./promenade-props";
import { inkAt } from "./promenade-view";

const plain = (col: RGB) => col;
/** What each of PRISM_COLORS is in thick glass. */
const DEEP = [
  "#dc4560",
  "#eeb42e",
  "#3fa866",
  "#2a94cc",
  "#5a62d6",
  "#aa52d2",
  "#ea7430",
].map(hex);
const rgb = (n: number): RGB => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
/** Prismell's seven colors in the fight's order, deep: the light is behind. */
export const PANES: readonly RGB[] = [0, 6, 1, 2, 3, 4, 5].map((i) =>
  mix(rgb(PRISM_COLORS[i]!), DEEP[i]!, 0.62),
);
/** Shares of the glass's radius, as in the fight. */
const FAN = { hub: 0.36, pane: 0.43, frame: 1.1, gem: 1.05 } as const;
/** More cuts than the fight's: here a pane is as tall as a fighter. */
const CUTS = {
  across: [0.035, 0.1, 0.3, 0.5, 0.7, 0.9, 0.965],
  out: [0, 0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95, 1],
} as const;
const lead = rgb(LEAD);

interface Place {
  /** The hub, on the sill, and the glass's radius. */
  x: number;
  y: number;
  r: number;
}

/** Paints it and gives back where its sill ends. */
export function atriumWindow(c: Ctx, place: Place): number {
  const { x, y, r } = place;
  reveal(c, place);
  halfDisc(c, x, y, r * 1.01, lead);
  PANES.forEach((col, i) => pane(c, place, col, i));
  for (let i = 1; i < PANES.length; i++) bar(c, place, i);
  roll(c, plain, x, y, r * 0.985, r * FAN.frame);
  for (const q of [0.985, FAN.frame]) {
    c.beginPath();
    c.arc(x, y, r * q, Math.PI, 0);
    inkAt(c, 1, 2);
  }
  for (let i = 0; i < PANES.length; i++) gem(c, place, i);
  brassFan(c, 1, plain, { x, y, r: r * FAN.hub, flutes: 13, line: 1.2 });
  return sill(c, place);
}

const at = ({ x, y }: Place, a: number, q: number): [number, number] => [
  x + Math.cos(a) * q,
  y + Math.sin(a) * q,
];
const side = (i: number) => Math.PI + (i / PANES.length) * Math.PI;

/** One pane: every facet its own tone, the light strongest near the hub. */
function pane(c: Ctx, place: Place, col: RGB, i: number) {
  const { x, y, r } = place;
  for (const { at: pts, facing } of cutPane({
    from: side(i),
    to: side(i + 1),
    inner: r * (FAN.hub + 0.01),
    outer: r * 0.975,
    point: (a, q) => at(place, a, q),
    ...CUTS,
  })) {
    const [p, q, s, t] = pts;
    for (const [tri, f] of [
      [[p, q, s], facing[0]],
      [[p, s, t], facing[1]],
    ] as const) {
      trace(c, tri);
      const tint =
        f < 0
          ? mix(col, tone(col, -0.5), -f)
          : mix(mix(col, PROM.white, 0.14), PROM.white, f * 0.75);
      c.fillStyle = css(tint);
      c.fill();
      // The cut itself: a hair of light, no ink inside the glass.
      c.lineJoin = "round";
      c.lineWidth = pen(0.8);
      c.strokeStyle = css(mix(tint, PROM.white, 0.25), 0.7);
      c.stroke();
    }
  }
  // The sun behind it.
  c.save();
  c.beginPath();
  c.arc(x, y, r * 0.975, side(i), side(i + 1));
  c.arc(x, y, r * (FAN.hub + 0.01), side(i + 1), side(i), true);
  c.closePath();
  c.clip();
  c.globalCompositeOperation = "soft-light";
  blob(c, x, y, r * 0.95, r * 0.95, [255, 246, 214], 0.85);
  c.restore();
}

/** A gilt bar between two panes, a ridge down its middle. */
function bar(c: Ctx, place: Place, i: number) {
  const { r } = place,
    a = side(i),
    turn = facingSun(-Math.sin(a), Math.cos(a));
  const [r0, r1] = [r * (FAN.hub - 0.01), r * 0.99];
  const half = r * 0.014;
  const across = (q: number, k: number): [number, number] => {
    const [px, py] = at(place, a, q);
    return [px - Math.sin(a) * half * k, py + Math.cos(a) * half * k];
  };
  for (const [k, facing] of [
    [-1, -turn],
    [1, turn],
  ] as const) {
    trace(c, [across(r0, k), across(r1, k), across(r1, 0), across(r0, 0)]);
    c.fillStyle = css(brass(facing));
    c.fill();
  }
  trace(c, [across(r0, -1), across(r1, -1), across(r1, 1), across(r0, 1)]);
  inkAt(c, 1, 1.6);
}

/** The gem over a pane: four faces round a point. */
function gem(c: Ctx, place: Place, i: number) {
  const [gx, gy] = at(place, side(i + 0.5), place.r * FAN.gem),
    d = place.r * 0.034;
  c.beginPath();
  c.arc(gx, gy, d * 1.25, 0, TAU);
  c.fillStyle = css(lead);
  c.fill();
  const n: [number, number] = [gx, gy - d],
    e: [number, number] = [gx + d * 0.75, gy],
    s: [number, number] = [gx, gy + d],
    w: [number, number] = [gx - d * 0.75, gy];
  for (const [p, q, light] of [
    [w, n, 1],
    [n, e, 0.6],
    [e, s, 0.1],
    [s, w, 0.4],
  ] as const) {
    trace(c, [p, q, [gx, gy]]);
    c.fillStyle = css(mix(PROM.curtains[5]!, PROM.white, light));
    c.fill();
  }
}

/** The wall's thickness round the window: marble, shaded under its head. */
function reveal(c: Ctx, { x, y, r }: Place) {
  const outer = r * (FAN.frame + 0.085);
  castShade(c, (g) => {
    g.beginPath();
    g.arc(x + 8, y + 10, outer + 4, Math.PI, 0);
    g.fill();
  });
  halfDisc(c, x, y, outer, PROM.marble);
  const parts = 15;
  for (let i = 0; i < parts; i++) {
    const a = Math.PI + (i / parts) * Math.PI,
      b = Math.PI + ((i + 1) / parts) * Math.PI,
      mid = (a + b) / 2;
    c.beginPath();
    c.arc(x, y, outer, a, b);
    c.arc(x, y, r * FAN.frame, b, a, true);
    c.closePath();
    // Lit from inside the arch: the reveal's low sides catch the glass.
    const own = (fbm(i * 3.1, 2, 71, 2) - 0.5) * 0.24;
    const stone = mix(PROM.marble, [120, 80, 74], 0.24);
    c.fillStyle = css(
      tone(stone, 0.2 * Math.abs(Math.cos(mid)) - 0.16 + own * 0.6),
    );
    c.fill();
    inkAt(c, 1, 1.5, 0.6);
  }
  c.beginPath();
  c.arc(x, y, outer, Math.PI, 0);
  inkAt(c, 1, 2.2);
}
const halfDisc = (c: Ctx, x: number, y: number, r: number, col: RGB) => {
  c.beginPath();
  c.arc(x, y, r, Math.PI, 0);
  c.closePath();
  c.fillStyle = css(col);
  c.fill();
};

/** The marble sill: a lit top, a face, a gilt line, its shade on the wall. */
function sill(c: Ctx, { x, y, r }: Place): number {
  const half = r * (FAN.frame + 0.13),
    stone = mix(PROM.marble, [120, 80, 74], 0.16);
  castShade(c, (g) => g.fillRect(x - half + 8, y + 26, half * 2, 16), 9);
  for (const [dy, h, col] of [
    [0, 9, tone(stone, 0.7)],
    [9, 15, stone],
    [24, 5, brass(-0.1)],
    [29, 5, tone(stone, -0.45)],
  ] as const) {
    c.fillStyle = css(col);
    c.fillRect(x - half, y + dy, half * 2, h);
  }
  c.beginPath();
  c.rect(x - half, y, half * 2, 34);
  inkAt(c, 1, 2.2);
  return y + 34;
}
