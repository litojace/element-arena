/**
 * Brass in relief, for the Promenade's and the Sun Atrium's suns: a fluted
 * half fan in a rolled rim, spikes with a ridge down each. Every face takes
 * its tone from which way it leans to the light (art/cut-facets.ts), the same
 * light that shades the fight's window.
 */
import { facingSun } from "../../../../art/cut-facets";
import { castShade, css, mix, tone, trace, type Ctx, type RGB } from "./brush";
import { PROM } from "./promenade-palette";
import { inkAt } from "./promenade-view";

type Haze = (col: RGB) => RGB;

/** Brass leaning `facing` the light: -1 away, 0 flat on, 1 straight at it. */
export const brass = (facing: number): RGB =>
  facing < 0
    ? mix(PROM.gold, PROM.goldShade, Math.min(1, -facing))
    : mix(PROM.gold, PROM.goldLit, Math.min(1, facing));

/** The half fan: flutes from the hub to `r`, a rim round them, a boss. */
export function brassFan(
  c: Ctx,
  s: number,
  haze: Haze,
  o: { x: number; y: number; r: number; flutes?: number; line?: number },
) {
  const { x, y, r, flutes = 9, line = 1 } = o;
  const at = (a: number, q: number): [number, number] => [
    x + Math.cos(a) * q,
    y + Math.sin(a) * q,
  ];
  // Each flute is a hollow: its left wall in shade, its right wall lit.
  for (let i = 0; i < flutes; i++) {
    const a0 = Math.PI + (i / flutes) * Math.PI,
      a1 = a0 + Math.PI / flutes,
      mid = (a0 + a1) / 2;
    for (const [from, to, lean] of [
      [a0, mid, 1],
      [mid, a1, -1],
    ] as const) {
      const facing = facingSun(-Math.sin(mid) * lean, Math.cos(mid) * lean);
      const g = c.createRadialGradient(x, y, r * 0.2, x, y, r);
      g.addColorStop(0, css(haze(tone(brass(facing * 0.9), -0.22))));
      g.addColorStop(1, css(haze(brass(facing * 0.9))));
      c.beginPath();
      c.moveTo(...at(from, r * 0.2));
      c.lineTo(...at(from, r * 0.88));
      c.lineTo(...at(to, r * (to === mid ? 0.84 : 0.88)));
      c.lineTo(...at(to, r * 0.2));
      c.closePath();
      c.fillStyle = g;
      c.fill();
    }
    if (i) {
      c.beginPath();
      c.moveTo(...at(a0, r * 0.24));
      c.lineTo(...at(a0, r * 0.88));
      inkAt(c, s, line, 0.4);
    }
  }
  roll(c, haze, x, y, r * 0.84, r);
  // The boss: a small dome, lit from above.
  const g = c.createRadialGradient(
    x - r * 0.08,
    y - r * 0.16,
    r * 0.02,
    x,
    y,
    r * 0.26,
  );
  g.addColorStop(0, css(haze(mix(PROM.goldLit, PROM.white, 0.6))));
  g.addColorStop(0.45, css(haze(PROM.gold)));
  g.addColorStop(1, css(haze(PROM.goldShade)));
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r * 0.24, Math.PI, 0);
  c.closePath();
  c.fill();
  inkAt(c, s, line * 1.3);
  for (const q of [0.84, 1]) {
    c.beginPath();
    c.arc(x, y, r * q, Math.PI, 0);
    inkAt(c, s, q === 1 ? line * 1.8 : line, q === 1 ? 0.85 : 0.6);
  }
}

/** A brass rail seen from the front: a lit top, its face, a dark foot. */
export function brassRail(
  c: Ctx,
  { x, y, w, h }: { x: number; y: number; w: number; h: number },
  line = 2,
) {
  let from = y;
  for (const [part, facing] of [
    [0.26, 0.95],
    [0.48, 0.1],
    [0.26, -0.75],
  ] as const) {
    c.fillStyle = css(brass(facing));
    c.fillRect(x, from, w, h * part + 0.5);
    from += h * part;
  }
  c.beginPath();
  c.rect(x, y, w, h);
  inkAt(c, 1, line);
}

/** A rolled molding round a half circle, from `r0` out to `r1`. */
export function roll(
  c: Ctx,
  haze: Haze,
  x: number,
  y: number,
  r0: number,
  r1: number,
) {
  const parts = 60,
    strips = 4;
  for (let k = 0; k < parts; k++) {
    const a = Math.PI + (k / parts) * Math.PI,
      b = Math.PI + ((k + 1) / parts) * Math.PI + 0.004;
    const face = facingSun(Math.cos(a), Math.sin(a));
    for (let i = 0; i < strips; i++) {
      // Across the roll it turns from leaning in to leaning out.
      const lean = ((i + 0.5) / strips) * 2 - 1;
      c.beginPath();
      c.arc(x, y, r0 + ((r1 - r0) * i) / strips, a, b);
      c.arc(x, y, r0 + ((r1 - r0) * (i + 1)) / strips, b, a, true);
      c.closePath();
      c.fillStyle = css(haze(brass(face * lean + 0.12)));
      c.fill();
    }
  }
}

/** A rising sun in brass: ridged spikes, long and short, behind the fan. */
export function sunRelief(
  c: Ctx,
  s: number,
  haze: Haze,
  o: { x: number; y: number; r: number; flutes?: number; shade?: number },
) {
  const { x, y, r, flutes, shade = 0 } = o;
  const n = 13;
  const spikes = Array.from({ length: n }, (_, i) => {
    const a = Math.PI + ((i + 0.5) / n) * Math.PI,
      w = Math.PI / n / 2.1,
      q = r * (i % 2 ? 0.86 : 1.12);
    const foot = (k: number): [number, number] => [
      x + Math.cos(a + k * w) * r * 0.42,
      y + Math.sin(a + k * w) * r * 0.42,
    ];
    return {
      a,
      left: foot(-1),
      right: foot(1),
      root: foot(0),
      tip: [x + Math.cos(a) * q, y + Math.sin(a) * q] as [number, number],
    };
  });
  // It stands off its wall: the spikes and the fan throw a shade.
  if (shade > 0)
    castShade(
      c,
      (g) => {
        g.translate(shade * 0.4, shade);
        for (const { left, tip, right } of spikes) {
          trace(g, [left, tip, right]);
          g.fill();
        }
        g.beginPath();
        g.arc(x, y, r * 0.5, Math.PI, 0);
        g.fill();
      },
      shade * 0.8,
    );
  for (const { a, left, right, root, tip } of spikes) {
    const turn = facingSun(-Math.sin(a), Math.cos(a));
    for (const [side, facing] of [
      [left, -turn],
      [right, turn],
    ] as const) {
      trace(c, [side, tip, root]);
      c.fillStyle = css(haze(brass(facing * 0.8 + 0.1)));
      c.fill();
    }
    trace(c, [left, tip, right]);
    inkAt(c, s, 1.6);
  }
  brassFan(c, s, haze, { x, y, r: r * 0.5, flutes });
}
