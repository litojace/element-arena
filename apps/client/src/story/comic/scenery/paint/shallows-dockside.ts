/**
 * What stands about on Driftdock's boardwalk close up (docs/story/chapter-2.md,
 * panels 3 to 4a): crab pots, crates and a coil by the lamp post, and in
 * front a sill with the Pearl Bakery's buns cooling on it.
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  tone,
  type Ctx,
} from "./brush";
import { SHALLOWS } from "./shallows-palette";
import { lantern } from "./shallows-village";
import { boards, post, ropeStroke, slackRope } from "./shallows-wood";

/** A slatted crate, its foot's middle at (x, y), `s` wide. */
export function crate(c: Ctx, x: number, y: number, s: number, seed: number) {
  const h = s * 0.72,
    lid = s * 0.2;
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + s * 0.2, y - 2, s * 0.62, s * 0.12, 0, 0, Math.PI * 2);
    g.fill();
  });
  boards(
    c,
    [
      [x - s / 2, y - h],
      [x + s / 2, y - h],
      [x + s / 2, y],
      [x - s / 2, y],
    ],
    { seed, width: h / 4, light: -0.08 },
  );
  boards(
    c,
    [
      [x - s * 0.42, y - h - lid],
      [x + s * 0.42, y - h - lid],
      [x + s / 2, y - h],
      [x - s / 2, y - h],
    ],
    { seed: seed + 1, width: lid / 2.6, light: 0.16 },
  );
  for (const side of [-1, 1])
    boards(
      c,
      [
        [x + side * s * 0.43 - s * 0.05, y - h],
        [x + side * s * 0.43 + s * 0.05, y - h],
        [x + side * s * 0.43 + s * 0.05, y],
        [x + side * s * 0.43 - s * 0.05, y],
      ],
      { seed: seed + 3, width: s * 0.1, upright: true, line: 1.8 },
    );
}

/** A crab pot: a net over three hoops on a board, empty. */
export function crabPot(c: Ctx, x: number, y: number, s: number, seed: number) {
  const h = s * 0.52;
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + s * 0.18, y, s * 0.6, s * 0.1, 0, 0, Math.PI * 2);
    g.fill();
  });
  const shell = () => {
    c.beginPath();
    c.moveTo(x - s / 2, y - s * 0.05);
    c.bezierCurveTo(
      x - s / 2,
      y - h * 1.3,
      x + s / 2,
      y - h * 1.3,
      x + s / 2,
      y - s * 0.05,
    );
    c.closePath();
  };
  shell();
  c.fillStyle = css(SHALLOWS.woodDeep, 0.6);
  c.fill();
  c.save();
  shell();
  c.clip();
  for (let i = -9; i < 18; i++)
    for (const lean of [-1, 1]) {
      const x0 = x - s / 2 + (i * s) / 9;
      c.beginPath();
      c.moveTo(x0, y);
      c.lineTo(x0 + lean * h * 0.8, y - h * 1.1);
      c.strokeStyle = css(tone(SHALLOWS.rope, lean > 0 ? -0.1 : 0.12));
      c.lineWidth = pen(2.2);
      c.stroke();
    }
  c.restore();
  shell();
  ink(c, 4, 0.85);
  boards(
    c,
    [
      [x - s * 0.55, y - s * 0.08],
      [x + s * 0.55, y - s * 0.08],
      [x + s * 0.55, y + s * 0.02],
      [x - s * 0.55, y + s * 0.02],
    ],
    { seed, width: s * 0.1, line: 2 },
  );
}

/** A coil of rope lying on the planks. */
export function ropeCoil(c: Ctx, x: number, y: number, s: number) {
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + s * 0.12, y, s * 0.6, s * 0.18, 0, 0, Math.PI * 2);
    g.fill();
  });
  for (let i = 0; i < 4; i++)
    for (const k of [1, 0.68])
      ropeStroke(c, 11, () => {
        c.beginPath();
        c.ellipse(
          x + (i % 2) * 2,
          y - s * 0.12 - i * 8,
          s * 0.5 * k,
          s * 0.15 * k,
          0,
          0,
          Math.PI * 2,
        );
      });
}

/** A lamp post: an arm with a ship's lantern hanging plumb off its end. */
export function lampPost(c: Ctx, x: number, foot: number, h: number) {
  castShade(c, (g) => {
    g.beginPath();
    g.moveTo(x - 9, foot);
    g.lineTo(x + 120, foot + 40);
    g.lineTo(x + 136, foot + 36);
    g.lineTo(x + 9, foot - 4);
    g.closePath();
    g.fill();
  });
  boards(
    c,
    [
      [x - 8, foot - h + 26],
      [x + h * 0.24, foot - h + 26],
      [x + h * 0.24, foot - h + 38],
      [x - 8, foot - h + 38],
    ],
    { seed: 320, width: 12, line: 2 },
  );
  post(c, x, foot - h, foot + 3, 24, { seed: 321 });
  slackRope(c, [x + 10, foot - h + 92], [x + h * 0.16, foot - h + 38], 0, 5);
  lantern(c, x + h * 0.21, foot - h + 38, h * 0.17);
}

/** One round bun, golden, a slash of white on its crown. */
function bun(c: Ctx, x: number, y: number, s: number, seed: number) {
  const body = () => {
    c.beginPath();
    c.moveTo(x - s, y - s * 0.16);
    c.bezierCurveTo(
      x - s,
      y - s * 1.34,
      x + s,
      y - s * 1.34,
      x + s,
      y - s * 0.16,
    );
    c.quadraticCurveTo(x + s * 0.92, y, x, y);
    c.quadraticCurveTo(x - s * 0.92, y, x - s, y - s * 0.16);
    c.closePath();
  };
  body();
  c.fillStyle = css(SHALLOWS.paintSun);
  c.fill();
  body();
  grain(
    c,
    { x: x - s, y: y - s * 1.1, w: s * 2, h: s * 1.12 },
    1.2,
    (tx, ty) => {
      const u = (tx - x) / s,
        v = (ty - (y - s * 0.6)) / s;
      const crust = clamp01(0.95 - Math.hypot(u + 0.2, v + 0.35) * 0.9);
      const col = tone(
        mix(
          mix(SHALLOWS.paintSun, SHALLOWS.paintCream, 0.45),
          SHALLOWS.roofCoral,
          0.18 + (1 - crust) * 0.34,
        ),
        crust * 0.34 - v * 0.24 + (fbm(tx / 5, ty / 5, seed, 3) - 0.5) * 0.2,
      );
      return [...col, 255] as [number, number, number, number];
    },
  );
  body();
  ink(c, 2.6, 0.8);
  // Scored like a scallop shell before baking, then dusted with sugar.
  c.save();
  body();
  c.clip();
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(x + i * s * 0.1, y - s * 0.02);
    c.quadraticCurveTo(
      x + i * s * 0.34,
      y - s * 0.5,
      x + i * s * 0.4,
      y - s * 1.1,
    );
    c.lineWidth = pen(5);
    c.strokeStyle = css(tone(SHALLOWS.paintCream, 0.3), 0.75);
    c.stroke();
    c.lineWidth = pen(1.8);
    c.strokeStyle = css(SHALLOWS.woodShade, 0.6);
    c.stroke();
  }
  const r = rng(seed);
  for (let i = 0; i < 60; i++) {
    c.beginPath();
    c.arc(
      x + (r() - 0.55) * s * 1.5,
      y - s * (0.55 + r() * 0.45),
      0.8 + r() * 1.5,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(SHALLOWS.foam, 0.85);
    c.fill();
  }
  c.restore();
}

export const SILL_SIZE = { w: 860, h: 900 } as const;

/** Near: a window's sill from the frame's left, a stack of buns on a cloth. */
export function bunSill(c: Ctx) {
  const top = 762;
  boards(
    c,
    [
      [-10, top + 34],
      [700, top + 34],
      [712, SILL_SIZE.h + 10],
      [-10, SILL_SIZE.h + 10],
    ],
    { seed: 330, width: 40, light: -0.24, paint: SHALLOWS.paintSea, line: 3 },
  );
  boards(
    c,
    [
      [-10, top],
      [720, top],
      [742, top + 38],
      [-10, top + 38],
    ],
    { seed: 331, width: 20, light: 0.1, line: 3 },
  );
  // The cloth, its scalloped edge over the board's lip.
  const x0 = 150,
    x1 = 610;
  c.beginPath();
  c.moveTo(x0 + 20, top + 2);
  c.lineTo(x1 - 20, top + 2);
  c.lineTo(x1, top + 50);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = x1 - ((x1 - x0) * i) / n,
      b = x1 - ((x1 - x0) * (i + 1)) / n;
    c.quadraticCurveTo((a + b) / 2, top + 84, b, top + 50);
  }
  c.closePath();
  const g = c.createLinearGradient(0, top, 0, top + 74);
  g.addColorStop(0, css(SHALLOWS.foam));
  g.addColorStop(0.5, css(SHALLOWS.paintCream));
  g.addColorStop(1, css(tone(SHALLOWS.paintCream, -0.16)));
  c.fillStyle = g;
  c.fill();
  ink(c, 2.4, 0.75);
  castShade(c, (s) => {
    s.beginPath();
    s.ellipse(400, top + 16, 210, 14, 0, 0, Math.PI * 2);
    s.fill();
  });
  // Three rows, the top one first: each sits behind the one that holds it.
  const r = rng(332);
  const rows: readonly [count: number, up: number][] = [
    [2, 67],
    [3, 27],
    [4, -14],
  ];
  for (const [count, up] of rows)
    for (let i = 0; i < count; i++)
      bun(
        c,
        380 + (i - (count - 1) / 2) * 94 + (r() - 0.5) * 12,
        top - up + (r() - 0.5) * 3,
        50 + r() * 5,
        333 + i + count * 5,
      );
}
