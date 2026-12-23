/**
 * What closes the Promenade at either end, and the sky over it: east, the
 * Sun Atrium with its doors ajar; west, the arch the road comes in by.
 * Both are painted straight on, at frame size.
 */
import { FRAME } from "../vale-frame";
import { cumulus } from "../../../../lobby-dens/scenery";
import {
  blob,
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  rng,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { sunRelief } from "./brass";
import { ionicColumn, marbleBlock } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { TAU, glint } from "./promenade-props";
import { inkAt } from "./promenade-view";

/** A sky from its top to `foot`, per texel: broad bands, faint streaks. */
export function eveningSky(
  c: Ctx,
  foot: number,
  stops: readonly (readonly [number, RGB])[],
  streak: { col: RGB; much: number; seed: number },
) {
  texture(c, 0, 0, FRAME.w, foot, 4, (x, y) => {
    const t = clamp01(
      y / foot + (fbm(x / 900, y / 160, streak.seed, 3) - 0.5) * 0.1,
    );
    let i = 0;
    while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
    const [a, from] = stops[i],
      [b, to] = stops[i + 1];
    const col = mix(from, to, clamp01((t - a) / (b - a)));
    const wisp = fbm(x / 520, y / 46, streak.seed + 4, 4);
    return mix(col, streak.col, clamp01((wisp - 0.54) * 3.2) * streak.much);
  });
}
/** Stars, thicker overhead, a few of them large. */
export function stars(
  c: Ctx,
  o: { n: number; to: number; seed: number; a: number },
) {
  const r = rng(o.seed);
  for (let i = 0; i < o.n; i++) {
    const x = r() * FRAME.w,
      y = r() ** 1.35 * o.to,
      big = r() ** 9;
    const size = 1.5 + big * 3;
    blob(c, x, y, size * 2.6, size * 2.6, PROM.white, o.a * (0.35 + big * 0.5));
    blob(c, x, y, size, size, PROM.white, o.a * (0.6 + r() * 0.4));
    if (big > 0.55) {
      c.save();
      c.globalAlpha = o.a * 0.7;
      glint(c, x, y, 7 + big * 6);
      c.restore();
    }
  }
}
/** Cotton clouds in the given light, small and far. */
export function clouds(
  c: Ctx,
  spots: readonly (readonly [number, number, number])[],
  tint: { lit: RGB; shade: RGB; belly: RGB },
) {
  spots.forEach(([x, y, size], i) => cumulus(c, x, y, size, 40 + i, tint));
}

/** The Sun Atrium's front, standing on `y` with its middle at `x`. */
export const ATRIUM = { w: 760, h: 470, door: { w: 92, h: 172 } } as const;
export function atriumFront(
  c: Ctx,
  x: number,
  y: number,
  k: number,
  haze: (col: RGB) => RGB,
) {
  const { w, h, door } = ATRIUM;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  glassDome(c, k, haze, h);
  // The wings, lower, with blind arches.
  for (const side of [-1, 1]) {
    marbleBlock(c, k, haze, {
      x: side * (w / 2 + 96),
      y: 0,
      w: 230,
      h: h * 0.52,
      top: 0,
      seed: 81 + side,
    });
    for (const at of [-58, 6, 70]) {
      const cx = side * (w / 2 + 96) + at - 6;
      c.beginPath();
      c.moveTo(cx - 20, -20);
      c.lineTo(cx - 20, -130);
      c.arc(cx, -130, 20, Math.PI, 0);
      c.lineTo(cx + 20, -20);
      c.closePath();
      c.fillStyle = css(haze(tone(PROM.marbleMid, -0.24)));
      c.fill();
      inkAt(c, k, 1.8);
    }
    c.fillStyle = css(haze(PROM.gold));
    c.fillRect(side * (w / 2 + 96) - 118, -h * 0.52 - 8, 236, 10);
  }
  marbleBlock(c, k, haze, {
    x: 0,
    y: 0,
    w: w - 60,
    h: h * 0.74,
    top: 0,
    seed: 85,
  });
  sunWindow(c, k, haze, 0, -door.h - 48, 132);
  bronzeDoors(c, k, haze);
  // The porch: four columns, a beam, a pediment with a gilt sun.
  for (const cx of [-300, -186, 186, 300]) {
    c.save();
    c.translate(cx, -12);
    ionicColumn(c, k, haze, {
      h: h * 0.72,
      r: 19,
      side: cx < 0 ? 1 : -1,
      seed: 90 + Math.round(cx),
    });
    c.restore();
  }
  marbleBlock(c, k, haze, {
    x: 0,
    y: -h * 0.745,
    w: w - 40,
    h: 42,
    top: 0,
    seed: 87,
  });
  c.fillStyle = css(haze(PROM.gold));
  c.fillRect(-w / 2 + 8, -h * 0.745 - 48, w - 16, 9);
  const eave = -h * 0.745 - 48,
    ridge = eave - 118;
  trace(c, [
    [-w / 2, eave],
    [w / 2, eave],
    [0, ridge],
  ]);
  c.fillStyle = css(haze(tone(PROM.marble, 0.1)));
  c.fill();
  inkAt(c, k, 2.4);
  trace(c, [
    [-w / 2 + 70, eave - 12],
    [w / 2 - 70, eave - 12],
    [0, ridge + 22],
  ]);
  c.fillStyle = css(haze(tone(PROM.marbleMid, -0.1)));
  c.fill();
  inkAt(c, k, 1.6);
  sunRelief(c, k, haze, { x: 0, y: eave - 14, r: 72 });
  for (const [px, py] of [
    [-w / 2 + 8, eave],
    [w / 2 - 8, eave],
    [0, ridge],
  ]) {
    c.beginPath();
    c.arc(px, py - 14, 12, 0, TAU);
    c.fillStyle = css(haze(PROM.goldLit));
    c.fill();
    inkAt(c, k, 1.8);
  }
  // Steps down to the boulevard.
  for (let i = 0; i < 4; i++)
    marbleBlock(c, k, haze, {
      x: 0,
      y: 6 + i * 15,
      w: w - 60 + i * 44,
      h: 14,
      top: 3,
      seed: 95 + i,
    });
  c.restore();
}
/** The hall's dome of glass and gilt ribs, behind the pediment. */
function glassDome(c: Ctx, k: number, haze: (col: RGB) => RGB, h: number) {
  const y = -h * 0.82,
    rx = 250,
    ry = 210;
  c.beginPath();
  c.ellipse(0, y, rx, ry, 0, Math.PI, 0);
  c.closePath();
  const g = c.createLinearGradient(-rx, 0, rx, 0);
  g.addColorStop(0, css(haze(PROM.glassDeep)));
  g.addColorStop(0.5, css(haze(PROM.white)));
  g.addColorStop(1, css(haze(PROM.glass)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, k, 2.2);
  for (const q of [0.25, 0.55, 0.82, 1]) {
    c.beginPath();
    c.ellipse(0, y, rx * q, ry, 0, Math.PI, 0);
    inkAt(c, k, 1.6, 0.6);
  }
  for (const q of [0.4, 0.75]) {
    const half = rx * Math.sqrt(1 - q * q);
    c.beginPath();
    c.ellipse(0, y - ry * q, half, half * 0.08, 0, 0, Math.PI);
    inkAt(c, k, 1.4, 0.5);
  }
  c.beginPath();
  c.arc(0, y - ry - 14, 15, 0, TAU);
  c.fillStyle = css(haze(PROM.goldLit));
  c.fill();
  inkAt(c, k, 2);
}
/** The round window over the doors: a sunburst of glass, blazing. */
function sunWindow(
  c: Ctx,
  k: number,
  haze: (col: RGB) => RGB,
  x: number,
  y: number,
  r: number,
) {
  c.beginPath();
  c.arc(x, y, r, Math.PI, 0);
  c.closePath();
  c.fillStyle = css(haze(PROM.gold));
  c.fill();
  inkAt(c, k, 2.2);
  const rays = 9;
  for (let i = 0; i < rays; i++) {
    const a = Math.PI + (i / rays) * Math.PI,
      b = a + Math.PI / rays;
    for (const [q0, q1] of [
      [0.32, 0.62],
      [0.64, 0.93],
    ]) {
      c.beginPath();
      c.arc(x, y - 3, r * q1, a + 0.025, b - 0.025);
      c.arc(x, y - 3, r * q0, b - 0.03, a + 0.03, true);
      c.closePath();
      const tint = PROM.prism[(i + (q0 > 0.5 ? 2 : 0)) % PROM.prism.length];
      c.fillStyle = css(mix(tint, PROM.white, 0.55));
      c.fill();
      inkAt(c, k, 1.4, 0.6);
    }
  }
  c.beginPath();
  c.arc(x, y - 3, r * 0.28, Math.PI, 0);
  c.closePath();
  c.fillStyle = css(PROM.white);
  c.fill();
  inkAt(c, k, 1.6);
}
/** Two bronze doors, ajar: light stands in the gap. */
function bronzeDoors(c: Ctx, k: number, haze: (col: RGB) => RGB) {
  const { w, h } = ATRIUM.door;
  marbleBlock(c, k, haze, {
    x: 0,
    y: 0,
    w: w * 2 + 44,
    h: h + 24,
    top: 0,
    seed: 99,
  });
  c.fillStyle = css(PROM.white);
  c.fillRect(-w, -h, w * 2, h);
  for (const side of [-1, 1]) {
    // Each leaf stands a little open, so it is seen narrower.
    const outer = side * w,
      inner = side * 21;
    const leaf: [number, number][] = [
      [outer, 0],
      [outer, -h],
      [inner, -h - 7],
      [inner, 8],
    ];
    trace(c, leaf);
    const g = c.createLinearGradient(outer, 0, inner, 0);
    g.addColorStop(0, css(haze(PROM.bronzeDeep)));
    g.addColorStop(0.75, css(haze(PROM.bronze)));
    g.addColorStop(1, css(haze(PROM.goldLit)));
    c.fillStyle = g;
    c.fill();
    inkAt(c, k, 2.2);
    for (let row = 0; row < 3; row++) {
      const y0 = -h * (0.94 - row * 0.32),
        y1 = y0 + h * 0.25;
      const a = outer + (inner - outer) * 0.16,
        b = outer + (inner - outer) * 0.84;
      trace(c, [
        [a, y0],
        [b, y0 - 3],
        [b, y1 + 2],
        [a, y1],
      ]);
      c.fillStyle = css(haze(tone(PROM.bronze, -0.16)));
      c.fill();
      inkAt(c, k, 1.5, 0.7);
      c.beginPath();
      c.arc((a + b) / 2, (y0 + y1) / 2, 8, 0, TAU);
      c.fillStyle = css(haze(PROM.gold));
      c.fill();
      inkAt(c, k, 1.2, 0.7);
    }
  }
}

/** The west arch from inside: two piers, a round arch, open sky beyond. */
export function westArch(
  c: Ctx,
  x: number,
  y: number,
  k: number,
  haze: (col: RGB) => RGB,
) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const span = 170,
    pier = 130,
    spring = -250;
  const outer = span + pier,
    top = spring - span - 90;
  // The town's wall runs on at either side, lower than the gate.
  for (const side of [-1, 1]) {
    const wall = { x: side * (outer + 150), y: 0, w: 320, h: 300 };
    marbleBlock(c, k, haze, { ...wall, top: 0, seed: 74 + side });
    c.fillStyle = css(haze(PROM.gold));
    c.fillRect(wall.x - 166, -wall.h - 8, 332, 10);
  }
  c.beginPath();
  c.moveTo(-outer, 0);
  c.lineTo(-outer, top);
  c.lineTo(outer, top);
  c.lineTo(outer, 0);
  c.lineTo(span, 0);
  c.lineTo(span, spring);
  c.arc(0, spring, span, 0, Math.PI, true);
  c.lineTo(-span, 0);
  c.closePath();
  const g = c.createLinearGradient(0, top, 0, 0);
  g.addColorStop(0, css(haze(PROM.marble)));
  g.addColorStop(1, css(haze(PROM.marbleShade)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, k, 2.4);
  // The arch is as deep as a room: the sunset lies along its inside.
  const deep = 34;
  c.beginPath();
  c.moveTo(-span, 0);
  c.lineTo(-span, spring);
  c.arc(0, spring, span, Math.PI, 0);
  c.lineTo(span, 0);
  c.lineTo(span - deep, 0);
  c.lineTo(span - deep, spring);
  c.arc(0, spring, span - deep, 0, Math.PI, true);
  c.lineTo(-span + deep, 0);
  c.closePath();
  const inside = c.createLinearGradient(0, spring - span, 0, 0);
  inside.addColorStop(0, css(mix(haze(PROM.marble), PROM.duskLow, 0.45)));
  inside.addColorStop(1, css(mix(haze(PROM.marble), PROM.duskSun, 0.72)));
  c.fillStyle = inside;
  c.fill();
  inkAt(c, k, 1.8, 0.7);
  // Its wedge stones.
  for (let i = 0; i < 15; i++) {
    const a = Math.PI + (i / 15) * Math.PI,
      b = a + Math.PI / 15;
    c.beginPath();
    c.arc(0, spring, span + 46, a, b);
    c.arc(0, spring, span, b, a, true);
    c.closePath();
    c.fillStyle = css(
      haze(
        i === 7 ? PROM.gold : tone(PROM.marbleLit, -0.1 - hash01(i, 5) * 0.14),
      ),
    );
    c.fill();
    inkAt(c, k, 1.5, 0.65);
  }
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * (span + pier / 2), 0);
    ionicColumn(c, k, haze, { h: -spring + 6, r: 24, side: -side, seed: 70 });
    c.restore();
  }
  marbleBlock(c, k, haze, {
    x: 0,
    y: top,
    w: outer * 2 + 40,
    h: 40,
    top: 0,
    seed: 77,
  });
  c.fillStyle = css(haze(PROM.gold));
  c.fillRect(-outer - 20, top - 48, outer * 2 + 40, 9);
  // A low gable over it, as on every front of the town, its sun in it.
  const eave = top - 48,
    ridge = eave - 104;
  trace(c, [
    [-outer - 20, eave],
    [outer + 20, eave],
    [0, ridge],
  ]);
  c.fillStyle = css(haze(PROM.marbleMid));
  c.fill();
  inkAt(c, k, 2.4);
  sunRelief(c, k, haze, { x: 0, y: eave - 6, r: 62 });
  for (const [px, py] of [
    [-outer - 12, eave],
    [outer + 12, eave],
    [0, ridge],
  ]) {
    c.beginPath();
    c.arc(px, py - 12, 12, 0, TAU);
    c.fillStyle = css(haze(PROM.goldLit));
    c.fill();
    inkAt(c, k, 1.8);
  }
  c.restore();
}
