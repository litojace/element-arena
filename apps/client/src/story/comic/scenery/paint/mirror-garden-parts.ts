/**
 * The Mirror Garden's things: tall mirrors on posts, topiary, a stone
 * lantern, lilies. Drawn at the context's origin, foot at y = 0.
 */
import { blob, css, mix, tone, trace, type Ctx, type RGB } from "./brush";
import { sunRelief } from "./brass";
import { marbleBlock, turned } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { hedgeFill } from "./promenade-planting";
import { TAU, glint } from "./promenade-props";
import { inkAt } from "./promenade-view";

type Haze = (col: RGB) => RGB;

/** A tall gilt mirror on a turned post, facing `turn` (-1 west, 1 east). */
export function gardenMirror(
  c: Ctx,
  s: number,
  haze: Haze,
  { turn, seed }: { turn: number; seed: number },
) {
  marbleBlock(c, s, haze, { x: 0, y: 0, w: 150, h: 30, top: 10, seed });
  const gold = { side: 1, haze, seed, base: PROM.gold };
  turned(c, s, { ...gold, y0: -34, y1: -70, half: (t) => 34 - 22 * t });
  turned(c, s, {
    ...gold,
    y0: -70,
    y1: -176,
    half: (t) => 11 + 7 * Math.exp(-(((t - 0.5) / 0.14) ** 2)),
  });
  // The yoke that lets it turn.
  c.beginPath();
  c.moveTo(-86, -300);
  c.quadraticCurveTo(-92, -178, 0, -172);
  c.quadraticCurveTo(92, -178, 86, -300);
  c.lineTo(74, -300);
  c.quadraticCurveTo(78, -196, 0, -190);
  c.quadraticCurveTo(-78, -196, -74, -300);
  c.closePath();
  c.fillStyle = css(haze(tone(PROM.gold, -0.14)));
  c.fill();
  inkAt(c, s, 2);
  const cy = -352,
    ry = 158,
    rx = 84 * (1 - Math.abs(turn) * 0.16);
  const thick = turn * 9;
  // The frame's edge, then its face, then the glass.
  c.beginPath();
  c.ellipse(-thick, cy, rx, ry, 0, 0, TAU);
  c.fillStyle = css(haze(PROM.goldShade));
  c.fill();
  inkAt(c, s, 2.2);
  c.beginPath();
  c.ellipse(0, cy, rx, ry, 0, 0, TAU);
  const rim = c.createLinearGradient(-rx, cy - ry, rx, cy + ry);
  rim.addColorStop(0, css(haze(PROM.goldLit)));
  rim.addColorStop(0.5, css(haze(PROM.gold)));
  rim.addColorStop(1, css(haze(PROM.goldShade)));
  c.fillStyle = rim;
  c.fill();
  inkAt(c, s, 2.2);
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU;
    c.beginPath();
    c.arc(Math.cos(a) * rx * 0.91, cy + Math.sin(a) * ry * 0.95, 3.6, 0, TAU);
    c.fillStyle = css(haze(PROM.goldLit));
    c.fill();
    inkAt(c, s, 0.8, 0.5);
  }
  mirrorGlass(c, s, haze, { cy, rx: rx * 0.82, ry: ry * 0.89, turn });
  sunRelief(c, s, haze, { x: 0, y: cy - ry + 3, r: 40 });
  c.beginPath();
  c.arc(0, cy + ry + 7, 12, 0, TAU);
  c.fillStyle = css(haze(PROM.goldLit));
  c.fill();
  inkAt(c, s, 1.6);
}
/** What the glass holds: pale sky, a line of hedge, the light it throws. */
function mirrorGlass(
  c: Ctx,
  s: number,
  haze: Haze,
  { cy, rx, ry, turn }: { cy: number; rx: number; ry: number; turn: number },
) {
  c.save();
  c.beginPath();
  c.ellipse(0, cy, rx, ry, 0, 0, TAU);
  const g = c.createLinearGradient(0, cy - ry, 0, cy + ry);
  g.addColorStop(0, css(haze(PROM.glareSky)));
  g.addColorStop(0.55, css(haze(PROM.white)));
  g.addColorStop(0.62, css(haze(mix(PROM.hedge, PROM.glass, 0.45))));
  g.addColorStop(0.8, css(haze(mix(PROM.hedge, PROM.glass, 0.62))));
  g.addColorStop(1, css(haze(PROM.marble)));
  c.fillStyle = g;
  c.fill();
  c.clip();
  blob(c, turn * rx * 0.3, cy - ry * 0.1, rx * 0.9, ry * 0.7, PROM.white, 0.85);
  for (const [at, wide, a] of [
    [-0.5, 0.3, 0.5],
    [0.02, 0.12, 0.42],
  ]) {
    trace(c, [
      [rx * (at + 0.45), cy - ry],
      [rx * (at + 0.45 + wide), cy - ry],
      [rx * (at - 0.35 + wide), cy + ry],
      [rx * (at - 0.35), cy + ry],
    ]);
    c.fillStyle = css(PROM.white, a);
    c.fill();
  }
  c.restore();
  c.beginPath();
  c.ellipse(0, cy, rx, ry, 0, 0, TAU);
  inkAt(c, s, 1.8);
  glint(c, turn * rx * 0.42, cy - ry * 0.42, 19);
}

/** A clipped shrub of balls on a stem in a marble tub, or a cone. */
export function topiary(
  c: Ctx,
  s: number,
  haze: Haze,
  o: { shape: "balls" | "cone"; h: number; side: number; seed: number },
) {
  const { shape, h, side, seed } = o;
  const tub = h * 0.2,
    wide = h * 0.16;
  c.fillStyle = css(haze(PROM.barkDeep));
  c.fillRect(-h * 0.016, -h * 0.9, h * 0.032, h * 0.75);
  const green = (pts: [number, number][], k: number) =>
    hedgeFill(c, s, haze, { pts, side, seed: seed + k, leaf: 7.5, tan: true });
  if (shape === "cone")
    green(
      Array.from({ length: 21 }, (_, i): [number, number] => {
        const t = i / 20;
        const x = (t * 2 - 1) * h * 0.23;
        return i < 1 || i > 19
          ? [x, -tub * 1.02]
          : [
              x * (1 - (1 - Math.abs(t * 2 - 1)) * 0.02),
              -tub - (h - tub) * (1 - Math.abs(t * 2 - 1)) ** 0.94,
            ];
      }),
      0,
    );
  else
    for (const [y, r] of [
      [-h * 0.42, h * 0.2],
      [-h * 0.7, h * 0.155],
      [-h * 0.92, h * 0.105],
    ])
      green(
        Array.from({ length: 28 }, (_, i): [number, number] => {
          const a = (i / 28) * TAU;
          return [Math.cos(a) * r, y + Math.sin(a) * r * 0.94];
        }),
        Math.round(r),
      );
  turned(c, s, {
    side,
    haze,
    seed,
    y0: 0,
    y1: -tub,
    half: (t) => wide * (0.68 + t * 0.3),
  });
  turned(c, s, {
    side,
    haze,
    seed,
    y0: -tub * 0.82,
    y1: -tub,
    half: () => wide * 1.06,
    base: PROM.gold,
    line: 1.7,
  });
}
