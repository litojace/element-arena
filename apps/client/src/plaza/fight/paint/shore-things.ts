/**
 * What stands round the pond, near or far: the Plaza's upright cobbles,
 * cattails, grass tufts, its brown picket fence, the jetty's wood.
 * Each is painted with its foot at (x, base).
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hex,
  ink,
  inkCss,
  mix,
  pen,
  rng,
  tone,
  type Ctx,
  type RGB,
  type RGBA,
} from "./brush";
import { POND } from "./palette";

/** One of the pond's cobbles: rounded, upright, worn pale on top, mossy low. */
export function cobble(
  c: Ctx,
  x: number,
  base: number,
  w: number,
  h: number,
  seed: number,
  line = 2,
) {
  const r = rng(seed * 11 + 5);
  const lean = (r() - 0.5) * 0.22,
    shoulder = 0.62 + r() * 0.2,
    warm = r();
  const shape = () => {
    c.beginPath();
    c.moveTo(x - w * 0.5, base);
    c.bezierCurveTo(
      x - w * 0.56,
      base - h * shoulder,
      x - w * 0.36 + lean * w,
      base - h,
      x + lean * w,
      base - h,
    );
    c.bezierCurveTo(
      x + w * 0.4 + lean * w,
      base - h * 0.98,
      x + w * 0.56,
      base - h * (shoulder - 0.1),
      x + w * 0.5,
      base,
    );
    c.quadraticCurveTo(x, base + h * 0.1, x - w * 0.5, base);
    c.closePath();
  };
  const body = mix(
    POND.stone,
    warm > 0.5 ? hex("#c4b59c") : hex("#a3a9ac"),
    0.45,
  );
  shape();
  grain(
    c,
    { x: x - w * 0.7, y: base - h * 1.05, w: w * 1.4, h: h * 1.2 },
    Math.max(0.5, w / 90),
    (tx, ty) => {
      const u = (tx - x - lean * w * clamp01((base - ty) / h)) / (w * 0.5),
        v = (base - ty) / h;
      // Round: its face turns from the light at the right and the foot.
      const round = 0.5 - u * 0.42 + (v - 0.55) * 0.75;
      const chips = fbm(tx / (w * 0.16), ty / (w * 0.14), seed + 3, 3) - 0.5;
      const light = clamp01(round + chips * 0.42);
      let col =
        light > 0.5
          ? mix(body, POND.stoneLit, (light - 0.5) * 1.7)
          : mix(POND.stoneDeep, body, light * 2);
      // Pits and grit, worn in.
      const grit = fbm(tx / (w * 0.035), ty / (w * 0.035), seed + 9, 2) - 0.5;
      col = tone(col, grit * 0.3);
      // Moss creeps up from the foot, in the shade most.
      const moss =
        fbm(tx / (w * 0.2), ty / (w * 0.2), seed + 5, 3) +
        (0.3 - v) * 0.55 +
        u * 0.12;
      if (moss > 0.58)
        col = mix(
          col,
          tone(POND.moss, chips * 0.6 + (light - 0.5) * 0.5),
          clamp01((moss - 0.58) * 7) * 0.8,
        );
      return [...col, 255] as RGBA;
    },
  );
  shape();
  ink(c, line, 0.6);
}

/** A tuft of grass: blades fanned from one root, dark first, lit last. */
export function tuft(
  c: Ctx,
  x: number,
  base: number,
  h: number,
  seed: number,
  n = 11,
) {
  const r = rng(seed * 7 + 1);
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1),
      a = (r() - 0.5) * 1.5,
      len = h * (0.55 + r() * 0.45),
      tx = x + a * len * 0.6,
      ty = base - len * Math.cos(a * 0.6),
      bx = x + a * h * 0.18,
      half = h * 0.045;
    c.beginPath();
    c.moveTo(bx - half, base);
    c.quadraticCurveTo(bx + a * h * 0.08 - half, base - len * 0.6, tx, ty);
    c.quadraticCurveTo(
      bx + a * h * 0.08 + half,
      base - len * 0.55,
      bx + half,
      base,
    );
    c.closePath();
    c.fillStyle = css(
      t < 0.45
        ? mix(POND.grassDeep, POND.grass, t)
        : mix(POND.grass, POND.grassLit, (t - 0.45) * 1.5),
    );
    c.fill();
  }
}

/** One blade: a tapered leaf from its root to (tx, ty), folded down its rib. */
function blade(
  c: Ctx,
  bx: number,
  by: number,
  tx: number,
  ty: number,
  bow: number,
  half: number,
  col: RGB,
) {
  const mx = (bx + tx) / 2 + bow,
    my = (by + ty) / 2;
  const side = (a: number, b: number) => {
    c.beginPath();
    c.moveTo(bx + a, by);
    c.quadraticCurveTo(mx + a, my, tx, ty);
    c.quadraticCurveTo(mx + b, my, bx + b, by);
    c.closePath();
  };
  side(-half, half);
  const g = c.createLinearGradient(0, by, 0, ty);
  g.addColorStop(0, css(tone(col, -0.42)));
  g.addColorStop(0.45, css(col));
  g.addColorStop(1, css(tone(col, 0.22)));
  c.fillStyle = g;
  c.fill();
  c.lineWidth = Math.min(pen(1.1), half * 0.5);
  c.strokeStyle = inkCss(0.42);
  c.lineJoin = "round";
  c.stroke();
  // Its shaded half, the side away from the light.
  side(half * 0.12, half);
  c.fillStyle = css(tone(col, -0.45), 0.5);
  c.fill();
}

/**
 * A clump of cattails `h` tall and about `w` wide: long blades, some bent
 * over, stems with their brown tails and the fine spike above each.
 */
export function cattails(
  c: Ctx,
  x: number,
  base: number,
  w: number,
  h: number,
  seed: number,
  n = 13,
) {
  const r = rng(seed * 19 + 3);
  const order = Array.from({ length: n }, (_, i) => i);
  for (const i of order) {
    const t = i / (n - 1),
      bx = x + (r() - 0.5) * w * 0.62,
      out = (bx - x) / (w * 0.31),
      len = h * (0.5 + r() * 0.42),
      tx = bx + out * w * 0.2 + (r() - 0.5) * w * 0.22,
      col = mix(
        mix(POND.reedDeep, POND.reed, 0.35 + t * 0.6),
        POND.reedLit,
        t > 0.6 ? r() * 0.4 : 0,
      );
    const half = h * 0.0145;
    if (i % 3 === 1) {
      // A stem and its tail.
      const top = base - len * 1.08,
        sx = bx + (tx - bx) * 0.6;
      c.lineWidth = Math.max(1.3, half * 0.95);
      c.lineCap = "round";
      c.strokeStyle = css(tone(col, -0.2));
      c.beginPath();
      c.moveTo(bx, base);
      c.quadraticCurveTo(bx, (base + top) / 2, sx, top);
      c.stroke();
      const lean = Math.atan2(sx - bx, base - top) * 0.9,
        th = h * 0.15,
        tw = h * 0.024;
      c.save();
      c.translate(sx, top + th * 0.4);
      c.rotate(lean);
      c.strokeStyle = css(tone(POND.reedLit, -0.15));
      c.lineWidth = tw * 0.22;
      c.beginPath();
      c.moveTo(0, -th * 0.5);
      c.lineTo(0, -th * 0.92);
      c.stroke();
      c.beginPath();
      c.roundRect(-tw, -th / 2, tw * 2, th, tw);
      const g = c.createLinearGradient(-tw, 0, tw, 0);
      g.addColorStop(0, css(tone(POND.tail, 0.28)));
      g.addColorStop(0.45, css(POND.tail));
      g.addColorStop(1, css(tone(POND.tail, -0.5)));
      c.fillStyle = g;
      c.fill();
      c.save();
      c.clip();
      // Its down: fine flecks.
      for (let k = 0; k < th * 0.9; k++) {
        c.fillStyle = css(tone(POND.tail, (r() - 0.45) * 0.5), 0.6);
        c.fillRect((r() - 0.5) * tw * 2, (r() - 0.5) * th, tw * 0.16, tw * 0.3);
      }
      c.restore();
      c.beginPath();
      c.roundRect(-tw, -th / 2, tw * 2, th, tw);
      c.lineWidth = Math.min(pen(1.4), tw * 0.35);
      c.strokeStyle = inkCss(0.6);
      c.stroke();
      c.restore();
    } else
      blade(
        c,
        bx,
        base,
        tx,
        base - len,
        (r() - 0.5) * w * 0.12 - out * w * 0.05,
        half,
        col,
      );
  }
}

/** A small flower of the Plaza's meadow, five petals round a gold heart. */
export function daisy(c: Ctx, x: number, y: number, s: number, col: RGB) {
  for (let k = 0; k < 5; k++) {
    const a = k * 1.2566 + x;
    c.beginPath();
    c.ellipse(
      x + Math.cos(a) * s * 0.62,
      y + Math.sin(a) * s * 0.5,
      s * 0.5,
      s * 0.36,
      a,
      0,
      7,
    );
    c.fillStyle = css(tone(col, -Math.max(0, Math.sin(a)) * 0.16));
    c.fill();
  }
  c.beginPath();
  c.arc(x, y, s * 0.28, 0, 7);
  c.fillStyle = "#eab23a";
  c.fill();
}

/** The Plaza's brown picket fence, from x0 to x1, its foot at `foot(x)`. */
export function fence(
  c: Ctx,
  x0: number,
  x1: number,
  foot: (x: number) => number,
  h: number,
) {
  const gap = h * 0.92,
    w = h * 0.26;
  for (const up of [0.34, 0.68]) {
    c.beginPath();
    for (let x = x0; x <= x1; x += 8) c.lineTo(x, foot(x) - h * up);
    c.strokeStyle = inkCss(0.55);
    c.lineWidth = h * 0.15;
    c.stroke();
    c.strokeStyle = css(tone(POND.wood, 0.06));
    c.lineWidth = h * 0.1;
    c.stroke();
  }
  for (let x = x0, i = 0; x <= x1; x += gap, i++) {
    const y = foot(x),
      col = tone(POND.wood, (hash01(i, 3) - 0.4) * 0.3);
    c.beginPath();
    c.moveTo(x - w / 2, y + 2);
    c.lineTo(x - w / 2, y - h * 0.82);
    c.lineTo(x, y - h);
    c.lineTo(x + w / 2, y - h * 0.82);
    c.lineTo(x + w / 2, y + 2);
    c.closePath();
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, css(tone(col, 0.22)));
    g.addColorStop(1, css(tone(col, -0.3)));
    c.fillStyle = g;
    c.fill();
    c.lineWidth = Math.min(pen(1), h * 0.05);
    c.strokeStyle = inkCss(0.6);
    c.stroke();
  }
}

/** Weathered wood, per texel: `u` along the grain, `v` across (view units). */
export function woodAt(u: number, v: number, seed: number, light = 0): RGB {
  const wob = fbm(u / 60, v / 8, seed, 2) * 7;
  const lines = fbm(u / 46, (v + wob) / 1.7, seed + 1, 3) - 0.5;
  const broad = fbm(u / 90, v / 16, seed + 2, 2) - 0.5;
  const col = mix(POND.wood, POND.woodLit, clamp01(0.42 + broad * 0.8 + light));
  return tone(col, lines * 0.75 + Math.min(0, light) * 0.5);
}

/** A post standing in the water or the bank, round, its top cut flat. */
export function post(
  c: Ctx,
  x: number,
  top: number,
  base: number,
  w: number,
  seed: number,
) {
  const e = w * 0.17;
  const side = () => {
    c.beginPath();
    c.moveTo(x - w / 2, top);
    c.lineTo(x - w / 2, base);
    c.ellipse(x, base, w / 2, e, 0, Math.PI, 0, true);
    c.lineTo(x + w / 2, top);
    c.closePath();
  };
  side();
  grain(
    c,
    { x: x - w, y: top - e, w: w * 2, h: base - top + e * 3 },
    Math.max(0.5, w / 60),
    (tx, ty) => {
      const u = (tx - x) / (w / 2);
      return [
        ...tone(woodAt(ty, tx, seed, 0), 0.18 - (u + 0.35) ** 2 * 0.42),
        255,
      ] as RGBA;
    },
  );
  side();
  ink(c, 2, 0.65);
  c.beginPath();
  c.ellipse(x, top, w / 2, e, 0, 0, 7);
  c.fillStyle = css(tone(POND.woodLit, 0.2));
  c.fill();
  ink(c, 1.6, 0.6);
  c.strokeStyle = css(POND.woodDeep, 0.45);
  c.lineWidth = pen(0.8);
  for (const k of [0.3, 0.62]) {
    c.beginPath();
    c.ellipse(x + w * 0.03, top, (w / 2) * k, e * k, 0, 0, 7);
    c.stroke();
  }
}
