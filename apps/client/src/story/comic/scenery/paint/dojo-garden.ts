/**
 * The Dojo's strip of garden (dojo.ts), between its fence and its deck:
 * raked gravel, moss, clipped azaleas and a few old stones, lit from the
 * east.
 */
import { FRAME } from "../vale-frame";
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  rng,
  texture,
  tone,
  trace,
  valueNoise,
  type Ctx,
} from "./brush";
import { gravelAt } from "./mirror-garden-parts";
import { PROM } from "./promenade-palette";
import { hedgeFill } from "./promenade-planting";

/** Raked gravel from `y0` to `y1`, moss creeping out from the fence. */
export function gravelBed(c: Ctx, y0: number, y1: number) {
  texture(c, 0, y0, FRAME.w, y1 - y0, 1.25, (px, py) => {
    const moss = y0 + 20 + (fbm(px / 90, 1, 61, 3) - 0.5) * 26;
    if (py < moss) {
      const col = mix(PROM.hedge, PROM.hedgeLit, fbm(px / 26, py / 9, 63, 3));
      return [...tone(col, (valueNoise(px / 3, py / 3, 65) - 0.5) * 0.3), 255];
    }
    const rake = Math.sin(py * 0.95 + Math.sin(px / 210) * 1.6) * 0.09;
    return [...tone(gravelAt(px, py * 5, 0.8), rake), 255];
  });
}

/** Shade on the ground west of something `half` wide standing at (x, y). */
const shadeWest = (c: Ctx, x: number, y: number, half: number) =>
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x - half * 0.26, y, half * 1.12, 8, 0, 0, Math.PI * 2);
      g.fill();
    },
    6,
  );

/** An azalea clipped to a low dome, a few flowers left on it. */
export function azalea(
  c: Ctx,
  {
    x,
    y,
    half,
    h,
    seed,
  }: { x: number; y: number; half: number; h: number; seed: number },
) {
  shadeWest(c, x, y, half);
  const pts = Array.from({ length: 25 }, (_, i): [number, number] => {
    const a = Math.PI * (1 - i / 24);
    const bump = 1 + (fbm(i / 3, seed, seed, 2) - 0.5) * 0.12;
    return [x + Math.cos(a) * half * bump, y - Math.sin(a) ** 0.72 * h * bump];
  });
  hedgeFill(c, 1, (col) => col, { pts, side: 1, seed, leaf: 8 });
  const r = rng(seed + 1);
  for (let i = 0; i < 22; i++) {
    const a = Math.PI * (0.08 + r() * 0.84),
      k = 0.3 + r() * 0.62;
    const at = [x + Math.cos(a) * half * k, y - Math.sin(a) * h * k] as const;
    c.fillStyle = css(mix(PROM.petals[0], PROM.white, r() * 0.45));
    for (let p = 0; p < 5; p++) {
      const turn = (p / 5) * Math.PI * 2 + r();
      c.beginPath();
      c.ellipse(
        at[0] + Math.cos(turn) * 3.4,
        at[1] + Math.sin(turn) * 2.8,
        3.2,
        2.4,
        turn,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.fillStyle = css(PROM.goldLit);
    c.beginPath();
    c.arc(at[0], at[1], 1.6, 0, Math.PI * 2);
    c.fill();
  }
}

/** An old garden stone, sunk in the gravel, moss on its shaded shoulder. */
export function gardenStone(
  c: Ctx,
  {
    x,
    y,
    half,
    h,
    seed,
  }: { x: number; y: number; half: number; h: number; seed: number },
) {
  shadeWest(c, x, y, half);
  const top = Array.from({ length: 15 }, (_, i): [number, number] => {
    const a = Math.PI * (1 - i / 14);
    const rough = 1 + (fbm(i / 2.2, seed, seed, 2) - 0.5) * 0.5;
    return [x + Math.cos(a) * half, y - Math.sin(a) ** 0.6 * h * rough];
  });
  const outline = [
    ...top,
    [x + half * 0.7, y + 5] as const,
    [x - half * 0.7, y + 5] as const,
  ];
  trace(c, outline);
  grain(
    c,
    { x: x - half, y: y - h * 1.4, w: half * 2, h: h * 1.4 + 8 },
    1.25,
    (px, py) => {
      const u = (px - x) / half,
        up = (y - py) / h;
      let col = mix(PROM.marbleShade, PROM.veinBlue, 0.45);
      const facet = fbm(px / 34, py / 26, seed, 3) - 0.5;
      col = tone(col, u * 0.26 + up * 0.22 - 0.16 + facet * 0.7);
      const moss = clamp01(
        (fbm(px / 20, py / 14, seed + 4, 3) - 0.5 - u * 0.24 + up * 0.12) * 5,
      );
      return mix(col, mix(PROM.hedge, PROM.hedgeLit, up), moss * 0.62);
    },
  );
  trace(c, outline);
  ink(c, 2, 0.75);
}

/** The Atrium's light over the roofs: a bloom round its dome, faint rays. */
export function eastGlow(c: Ctx, w: number, h: number) {
  const cx = 800,
    cy = 330;
  texture(c, 0, 0, w, h, 4, (x, y) => {
    const far = Math.hypot((x - cx) / 720, (y - cy) / 330);
    const turn = Math.atan2(y - cy, x - cx);
    const ray = clamp01(fbm(turn * 5.5 + 20, 3, 141, 2) * 2 - 0.72);
    // (Up into the sky: none falls back over the roof.)
    const up = clamp01((cy - y) / 60);
    const a = clamp01(1 - far) ** 1.7 * (0.5 + ray * up * 0.5);
    return [
      ...mix(PROM.goldLit, PROM.white, clamp01(1.25 - far * 1.4)),
      255 * clamp01(a),
    ];
  });
  blob(c, cx, cy, 330, 190, PROM.white, 0.5);
}
