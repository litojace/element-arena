/**
 * What Inkwell Gardens is built of, by daylight colours: mossy stone, dark
 * timber, slate roofs, paper screens. The moon is high on the left, so tops
 * and left faces are lit. A screen that can glow hands back its Lamp
 * (night.ts); unlit, its paper is only paper.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { GARDEN } from "./gardens-palette";
import type { Lamp } from "./night";

export type Pt = readonly [number, number];

const solid = (col: RGB): [number, number, number, number] => [...col, 255];

/** Stone in the current path: mottled, chipped, lit from the upper left. */
export function stoneGrain(
  c: Ctx,
  box: { x: number; y: number; w: number; h: number },
  seed: number,
  light = 0,
  mossy = 0,
) {
  grain(c, box, 1, (x, y) => {
    const u = (x - box.x) / box.w,
      v = (y - box.y) / box.h;
    let col = tone(GARDEN.stone, light + 0.22 - u * 0.5 - v * 0.12);
    col = tone(col, (fbm(x / 14, y / 14, seed, 3) - 0.5) * 0.4);
    col = tone(col, (valueNoise(x / 2, y / 2, seed + 1) - 0.5) * 0.14);
    const m = fbm(x / 22, y / 12, seed + 2, 3);
    if (mossy && m > 0.62 - mossy)
      col = mix(col, GARDEN.moss, clamp01((m - 0.62 + mossy) * 5) * 0.75);
    return solid(col);
  });
}

/** A block of stone with the pen round it. */
export function stoneBlock(
  c: Ctx,
  pts: readonly Pt[],
  seed: number,
  light = 0,
  mossy = 0,
  line = 2,
) {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  trace(c, pts);
  c.fillStyle = css(GARDEN.stone);
  c.fill();
  trace(c, pts);
  stoneGrain(
    c,
    { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y },
    seed,
    light,
    mossy,
  );
  trace(c, pts);
  ink(c, line, 0.75);
}

/** A timber post for the cords, `h` tall, its cross-arm and stone foot. */
export function timberPost(c: Ctx, x: number, y: number, h: number, seed = 1) {
  const w = Math.max(3, h * 0.035);
  stoneBlock(
    c,
    [
      [x - w * 1.6, y - w * 1.2],
      [x + w * 1.6, y - w * 1.2],
      [x + w * 1.9, y + 1],
      [x - w * 1.9, y + 1],
    ],
    seed,
    0,
    0.1,
    1.4,
  );
  timber(c, [
    [x - w / 2, y - h],
    [x + w / 2, y - h],
    [x + w * 0.6, y - w],
    [x - w * 0.6, y - w],
  ]);
  timber(c, [
    [x - w * 2.4, y - h + w * 0.6],
    [x + w * 2.4, y - h + w * 0.6],
    [x + w * 2.4, y - h + w * 1.4],
    [x - w * 2.4, y - h + w * 1.4],
  ]);
}

/** Dark weathered timber, its grain along its length, the pen round it. */
export function timber(c: Ctx, pts: readonly Pt[], line = 1.7, light = 0) {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const box = {
    x: Math.min(...xs),
    y: Math.min(...ys),
    w: Math.max(...xs) - Math.min(...xs),
    h: Math.max(...ys) - Math.min(...ys),
  };
  const wide = box.w > box.h;
  trace(c, pts);
  c.fillStyle = css(GARDEN.timber);
  c.fill();
  trace(c, pts);
  grain(c, box, 1, (x, y) => {
    const streak = wide
      ? fbm(y / 1.6, x / 46, 31, 3)
      : fbm(x / 1.6, y / 46, 31, 3);
    const u = wide ? (y - box.y) / box.h : (x - box.x) / box.w;
    const col = mix(GARDEN.timberLit, GARDEN.timberDeep, streak);
    return solid(tone(col, light + 0.22 - u * 0.5));
  });
  trace(c, pts);
  ink(c, line, 0.8);
}

/**
 * A slate roof seen from the front, from its eaves (x0..x1 at y) up to its
 * ridge: rows of round tiles, sides that curve in and corners that turn up,
 * a capped ridge with an ornament at each end.
 */
export function tileRoof(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  h: number,
  seed: number,
  inset = 0.16,
) {
  const w = x1 - x0,
    rx0 = x0 + w * inset,
    rx1 = x1 - w * inset;
  const lift = Math.min(h * 0.16, 26);
  const path = () => {
    c.beginPath();
    c.moveTo(x0, y - lift);
    c.quadraticCurveTo(x0 + w * inset * 0.72, y - h * 0.3, rx0, y - h);
    c.lineTo(rx1, y - h);
    c.quadraticCurveTo(x1 - w * inset * 0.72, y - h * 0.3, x1, y - lift);
    c.quadraticCurveTo(x1 - w * 0.09, y, x1 - w * 0.18, y);
    c.lineTo(x0 + w * 0.18, y);
    c.quadraticCurveTo(x0 + w * 0.09, y, x0, y - lift);
    c.closePath();
  };
  path();
  c.fillStyle = css(GARDEN.tile);
  c.fill();
  path();
  const col = Math.max(5, h * 0.085),
    row = Math.max(6, h * 0.13);
  grain(c, { x: x0, y: y - h, w, h: h + 2 }, 1, (tx, ty) => {
    const v = (y - ty) / h;
    // The columns fan out from the ridge to the eaves.
    const side = inset * v ** 1.6;
    const u = ((tx - x0) / w - side) / (1 - 2 * side);
    const across = (u * w) / col;
    const rib = Math.cos(across * Math.PI * 2) * 0.5 + 0.5;
    const down = (y - ty) / row + Math.sin(across * Math.PI * 2) * 0.05;
    const lap = down - Math.floor(down);
    const id = hash01(Math.floor(across + 0.5), Math.floor(down) + seed);
    let l = 0.12 + (v - 0.4) * 0.35 - u * 0.16;
    l += (rib - 0.55) * 0.5 + (id - 0.5) * 0.16;
    if (lap < 0.16) l -= 0.3 * (1 - lap / 0.16);
    let out =
      l > 0
        ? mix(GARDEN.tile, GARDEN.tileLit, clamp01(l * 1.8))
        : mix(GARDEN.tile, GARDEN.tileDeep, clamp01(-l * 1.8));
    const m = fbm(tx / 40, ty / 16, seed + 3, 3);
    if (m > 0.6) out = mix(out, GARDEN.moss, clamp01((m - 0.6) * 4) * 0.5);
    return solid(out);
  });
  path();
  ink(c, 2.2, 0.8);
  // The ridge.
  const rh = Math.max(5, h * 0.1);
  stoneRidge(c, rx0 - rh * 0.6, rx1 + rh * 0.6, y - h, rh);
}

function stoneRidge(c: Ctx, x0: number, x1: number, y: number, h: number) {
  const pts: Pt[] = [
    [x0, y - h],
    [x0 - h * 0.7, y - h * 1.7],
    [x0 + h * 0.9, y - h * 0.8],
    [x1 - h * 0.9, y - h * 0.8],
    [x1 + h * 0.7, y - h * 1.7],
    [x1, y - h],
    [x1 - h * 0.2, y + h * 0.35],
    [x0 + h * 0.2, y + h * 0.35],
  ];
  trace(c, pts);
  c.fillStyle = css(tone(GARDEN.tileDeep, 0.12));
  c.fill();
  trace(c, pts);
  ink(c, 2, 0.8);
  c.beginPath();
  c.moveTo(x0 + h * 0.6, y - h * 0.5);
  c.lineTo(x1 - h * 0.6, y - h * 0.5);
  c.lineWidth = pen(1.6);
  c.strokeStyle = css(GARDEN.tileLit, 0.8);
  c.stroke();
}

/**
 * Stroke the current path as a thing with a thickness of its own (an iron
 * bar, a kettle's handle, a wet brush), `thick` in the picture's units. Not
 * for outlines: those are ink() (brush.ts).
 */
export function rod(c: Ctx, thick: number, colour: string) {
  c.lineWidth = thick;
  c.strokeStyle = colour;
  c.stroke();
}

/** A window of lit paper: bright at its heart, amber to its edges. */
export function litPaper(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  heart = 0.5,
) {
  const g = c.createRadialGradient(
    x + w / 2,
    y + h * heart,
    0,
    x + w / 2,
    y + h * heart,
    Math.max(w, h) * 0.75,
  );
  g.addColorStop(0, css(GARDEN.flame));
  g.addColorStop(0.5, css(GARDEN.amber));
  g.addColorStop(1, css(GARDEN.amberDeep));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

/** A paper screen in a timber frame, `cols` by `rows` panes. */
export function paperScreen(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  cols: number,
  rows: number,
  power = 0.8,
): Lamp {
  const bars = (g: Ctx) => {
    g.beginPath();
    for (let i = 1; i < cols; i++) {
      g.moveTo(x + (w * i) / cols, y);
      g.lineTo(x + (w * i) / cols, y + h);
    }
    for (let j = 1; j < rows; j++) {
      g.moveTo(x, y + (h * j) / rows);
      g.lineTo(x + w, y + (h * j) / rows);
    }
    g.lineWidth = pen(w > 60 ? 3.4 : 1.8);
    g.strokeStyle = css(GARDEN.timberDeep, 0.95);
    g.stroke();
    g.beginPath();
    g.rect(x, y, w, h);
    g.lineWidth = pen(w > 60 ? 5 : 2.4);
    g.stroke();
  };
  c.beginPath();
  c.rect(x, y, w, h);
  c.fillStyle = css(GARDEN.paper);
  c.fill();
  c.beginPath();
  c.rect(x, y, w, h);
  grain(c, { x, y, w, h }, 1, (tx, ty) =>
    solid(
      tone(
        mix(GARDEN.paper, GARDEN.paperShade, 0.35 + ((ty - y) / h) * 0.35),
        (fbm(tx / 9, ty / 9, 71, 2) - 0.5) * 0.16,
      ),
    ),
  );
  bars(c);
  return {
    x: x + w / 2,
    y: y + h / 2,
    reach: Math.max(w, h) * 1.1,
    pool: undefined,
    power,
    halo: Math.max(w, h) * 0.9,
    shine: (g) => {
      litPaper(g, x, y, w, h, 0.62);
      bars(g);
    },
  };
}
