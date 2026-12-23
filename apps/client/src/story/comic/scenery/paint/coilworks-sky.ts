/**
 * The sky over Coilworks: a storm that is two storms. Thunderheads (cotton,
 * as every cloud: owner, 8 Dec) lit from inside, blue in the west and yellow
 * in the east, with a dark seam between them; or, once the Twins have rung
 * together, the same clouds opened on the stars; or that sky at first light.
 */
import { FRAME } from "../vale-frame";
import {
  blob,
  bloom,
  css,
  fbm,
  hex,
  mix,
  pen,
  rng,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { COIL } from "./coilworks-palette";

const { w: W } = FRAME;
const TAU = Math.PI * 2;

export type Weather = "storm" | "clear" | "dawn";
const DOMES: Record<Weather, readonly (readonly [number, RGB])[]> = {
  storm: [
    [0, hex("#0f1128")],
    [0.45, hex("#1d2044")],
    [0.8, hex("#34355f")],
    [1, hex("#4c4a74")],
  ],
  clear: [
    [0, hex("#141a44")],
    [0.45, hex("#27306a")],
    [0.8, hex("#4b4f8c")],
    [1, hex("#7a6f9e")],
  ],
  dawn: [
    [0, hex("#4d5c9c")],
    [0.4, hex("#8a86b8")],
    [0.72, hex("#e0a6a2")],
    [0.9, hex("#ffcf92")],
    [1, hex("#ffe7b4")],
  ],
};

/** The dome down to `horizon`, and the storm's glow in each half. */
export function skyDome(c: Ctx, horizon: number, weather: Weather) {
  const g = c.createLinearGradient(0, 0, 0, horizon);
  for (const [at, col] of DOMES[weather]) g.addColorStop(at, css(col));
  c.fillStyle = g;
  c.fillRect(0, 0, W, FRAME.h);
  if (weather === "dawn") {
    bloom(c, W * 0.8, horizon, W * 0.4, horizon * 0.9, hex("#ffdf9a"), 0.6);
    bloom(c, W * 0.8, horizon, W * 0.12, horizon * 0.4, hex("#fff6d8"), 0.7);
  } else {
    const a = weather === "storm" ? 0.5 : 0.24;
    bloom(c, W * 0.2, horizon, W * 0.36, horizon * 0.9, COIL.west, a);
    bloom(c, W * 0.8, horizon, W * 0.36, horizon * 0.9, COIL.east, a * 0.8);
  }
  // Uneven air; at dawn only just, or it reads as smudges on the clear sky.
  const uneven = weather === "dawn" ? 34 : 90;
  texture(c, 0, 0, W, horizon, 6, (x, y) => {
    const n = fbm(x / 420, y / 150, 8, 3) - 0.5;
    const col = n > 0 ? COIL.haze : COIL.night;
    return [col[0], col[1], col[2], Math.abs(n) * uneven];
  });
}

/** Stars where the sky has opened, thickest overhead. */
export function starField(c: Ctx, horizon: number, a = 1) {
  const r = rng(707);
  for (let i = 0; i < 460; i++) {
    const x = r() * W,
      y = r() * horizon * 0.8;
    const k = (1 - y / (horizon * 0.8)) ** 0.5;
    if (r() > k) continue;
    const big = r() > 0.93;
    const col: RGB = r() < 0.4 ? COIL.eastCore : COIL.westCore;
    if (big) blob(c, x, y, 11, 11, col, 0.4 * a);
    c.beginPath();
    c.arc(x, y, big ? 2.4 : 0.9 + r() * 0.9, 0, TAU);
    c.fillStyle = css(col, (0.4 + r() * 0.5) * k * a);
    c.fill();
  }
}

/** A cloud's colours at `x`: the storm's own light in that half of the sky. */
function cloudTones(x: number, weather: Weather, far: number) {
  const east = Math.min(1, Math.max(0, (x / W - 0.36) / 0.28));
  const inner = mix(COIL.west, COIL.east, east);
  // The seam between the halves is nobody's: dark.
  const seam = 1 - Math.min(1, Math.abs(x / W - 0.5) / 0.14);
  if (weather === "dawn")
    return {
      lit: hex("#ffe2b8"),
      body: mix(hex("#d9a9b4"), hex("#a99cc6"), far),
      shade: hex("#7d79ac"),
      glow: 0,
      inner,
    };
  const calm = weather === "clear";
  return {
    lit: mix(hex("#8f93bd"), inner, calm ? 0.2 : 0.45),
    body: mix(hex(calm ? "#4a5086" : "#3b3f68"), COIL.haze, far),
    shade: mix(hex(calm ? "#2a3062" : "#1b1d3c"), COIL.haze, far * 0.6),
    glow: (calm ? 0.12 : 0.55) * (1 - seam),
    inner,
  };
}

function puff(c: Ctx, x: number, y: number, r: number, col: RGB, a: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, css(col, a));
  g.addColorStop(0.42, css(col, a));
  g.addColorStop(1, css(col, 0));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/**
 * One thunderhead: a flat dark foot at `cy`, heaped cotton over it, a light
 * inside. About `3.2 * s` wide and `s` tall.
 */
export function thunderhead(
  c: Ctx,
  cx: number,
  cy: number,
  s: number,
  seed: number,
  weather: Weather,
  far = 0,
) {
  const r = rng(seed);
  const t = cloudTones(cx, weather, far);
  // Three banks, back to front: [how high, how wide, its lobes, their size].
  const BANKS = [
    [0.74, 0.8, 5, 0.36],
    [0.42, 1.25, 7, 0.32],
    [0.12, 1.7, 9, 0.24],
  ];
  BANKS.forEach(([rise, half, n, size], row) => {
    const bank = Array.from({ length: n }, (_, k) => {
      const u = ((k + 0.5) / n) * 2 - 1 + (r() - 0.5) * 0.24;
      const arch = Math.max(0, Math.cos((u * Math.PI) / 2)) ** 0.7;
      return {
        x: cx + u * s * half,
        y: cy - s * rise * arch * (0.72 + r() * 0.5),
        r: s * size * (0.65 + arch * 0.45 + r() * 0.4),
      };
    });
    for (const l of bank)
      puff(c, l.x, l.y + l.r * 0.16, l.r * 1.2, t.shade, 0.96);
    for (const l of bank)
      puff(c, l.x, l.y - l.r * 0.1, l.r * 0.98, t.body, 0.8);
    // The storm's light on its crowns: one soft sheet, no rings.
    for (const l of bank)
      bloom(
        c,
        l.x,
        l.y - l.r * 0.42,
        l.r * 0.9,
        l.r * 0.62,
        t.lit,
        0.42 - row * 0.1,
      );
    if (row < 2 && t.glow > 0)
      bloom(
        c,
        cx + (r() - 0.5) * s * 0.8,
        cy - s * (0.42 - row * 0.2),
        s * (1.2 - row * 0.3),
        s * 0.42,
        t.inner,
        t.glow * (row ? 0.55 : 1),
      );
  });
  // Its foot: flat, and darker than the sky under it.
  blob(c, cx, cy + s * 0.05, s * 1.75, s * 0.2, t.shade, 0.75);
}

/** The storm's ceiling: heaps from the top of the frame to the horizon. */
export function stormClouds(c: Ctx, horizon: number, weather: Weather) {
  const r = rng(77);
  const rows =
    weather === "storm"
      ? [
          [0.95, 58, 0.75],
          [0.72, 128, 0.45],
          [0.36, 220, 0.18],
          [0.04, 250, 0],
        ]
      : [
          [0.94, 58, 0.7],
          [0.74, 74, 0.45],
        ];
  rows.forEach(([at, s, far], row) => {
    for (let x = -s; x < W + s; x += s * (1.5 + r() * 1.1)) {
      if (weather !== "storm" && r() < 0.35) continue;
      const y = horizon * at + (r() - 0.5) * s * 0.5;
      const size = s * (0.6 + r() * 0.75);
      thunderhead(c, x, y, size, Math.round(x) + row * 991, weather, far);
    }
  });
}

/** One fork of lightning, thinning from (x0, y0) to its tip; `col` its glow. */
export function lightning(
  c: Ctx,
  seed: number,
  [x0, y0]: readonly [number, number],
  [x1, y1]: readonly [number, number],
  { col, core, w = 5 }: { col: RGB; core: RGB; w?: number },
) {
  const r = rng(seed);
  const arms: { pts: [number, number][]; w: number }[] = [];
  const grow = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    wide: number,
    forks: number,
  ) => {
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(5, Math.round(len / 26));
    const nx = -(by - ay) / len,
      ny = (bx - ax) / len;
    let off = 0;
    const pts: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      off = (off + (r() - 0.5) * 46) * 0.8;
      const o = off * Math.sin(Math.PI * Math.min(1, t * 1.1));
      pts.push([ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o]);
    }
    arms.push({ pts, w: wide });
    for (let f = 0; f < forks; f++) {
      const [fx, fy] = pts[1 + Math.floor(r() * (n - 2))];
      const a =
        Math.atan2(by - ay, bx - ax) + (f % 2 ? 1 : -1) * (0.45 + r() * 0.55);
      const l = len * (0.25 + r() * 0.25);
      grow(fx, fy, fx + Math.cos(a) * l, fy + Math.sin(a) * l, wide * 0.5, 0);
    }
  };
  grow(x0, y0, x1, y1, w, 4);
  c.save();
  c.lineJoin = c.lineCap = "round";
  // Its light in the air is soft; only the core has an edge.
  for (const [k, stroke, blur] of [
    [9, css(col, 0.4), 12],
    [3, css(col, 0.6), 3],
    [1, css(core, 0.97), 0],
  ] as const) {
    c.filter = blur ? `blur(${blur}px)` : "none";
    c.strokeStyle = stroke;
    for (const { pts, w: wide } of arms)
      for (let i = 1; i < pts.length; i++) {
        c.lineWidth = pen(wide * k * (1.15 - (0.75 * i) / pts.length));
        c.beginPath();
        c.moveTo(...pts[i - 1]);
        c.lineTo(...pts[i]);
        c.stroke();
      }
  }
  c.restore();
}

/** Rain falling far off, in leaning curtains under the clouds. */
export function rainCurtains(c: Ctx, y0: number, y1: number, seed = 5) {
  const r = rng(seed);
  for (let i = 0; i < 16; i++) {
    const x = r() * W,
      w = 70 + r() * 150;
    const lean = (y1 - y0) * 0.22;
    const col = x < W / 2 ? COIL.westCore : COIL.eastCore;
    for (let k = 0; k < w / 5; k++) {
      const px = x + r() * w,
        top = y0 + r() * (y1 - y0) * 0.3;
      const g = c.createLinearGradient(0, top, 0, y1);
      g.addColorStop(0, css(col, 0));
      g.addColorStop(0.5, css(col, 0.07));
      g.addColorStop(1, css(col, 0));
      c.strokeStyle = g;
      c.lineWidth = pen(2);
      c.beginPath();
      c.moveTo(px, top);
      c.lineTo(px - lean, y1);
      c.stroke();
    }
  }
}
