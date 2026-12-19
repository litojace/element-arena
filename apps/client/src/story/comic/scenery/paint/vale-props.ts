/**
 * What stands in the Vale (docs/story-scenery.md), painted in the dens'
 * look: pines built bough by bough, a round tree, dry-stone walls, the
 * Trail's End signpost (03-chapter-1.md, "The region": blank, as a den has
 * no words), a stone well, a windmill on a far rise, woolly sheep, rocks.
 * Lit from the low west sun; each casts its shade east on the ground.
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hazed,
  ink,
  inkCss,
  mix,
  pen,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";

/** A colour paled by `far` toward the haze. */
const far$ = (col: RGB, far: number) => hazed(col, far, VALE.haze);

/**
 * A pine, `h` tall, its foot at (x, y): a straight trunk and drooping
 * boughs in tiers, each a clump of needle tufts, lit on the west and deep
 * on the east, a warm rim round the whole (the Plaza's trees' rim discs,
 * hub-art/tree-line.ts: filled, a little past each tuft). `far` pales it.
 */
export function pineTree(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  far = 0,
) {
  if (h < 90) return farPine(c, x, y, h, seed, far);
  const r = rng(seed * 31 + 7);
  const trunkW = Math.max(1.5, h * 0.045);
  // The trunk, showing under the lowest boughs.
  const bark = c.createLinearGradient(x - trunkW, 0, x + trunkW, 0);
  bark.addColorStop(0, css(far$(VALE.barkLit, far)));
  bark.addColorStop(1, css(far$(VALE.bark, far)));
  c.fillStyle = bark;
  c.beginPath();
  c.moveTo(x - trunkW, y + 1);
  c.lineTo(x - trunkW * 0.3, y - h * 0.96);
  c.lineTo(x + trunkW * 0.3, y - h * 0.96);
  c.lineTo(x + trunkW, y + 1);
  c.closePath();
  c.fill();
  // Tufts along each bough: [x, y, radius, light 0..1].
  const tufts: [number, number, number, number][] = [];
  const tiers = Math.max(6, Math.round(h / 16));
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const by = y - h * (0.2 + 0.78 * t);
    const reach = h * (0.27 * (1 - t) ** 0.85 + 0.035);
    for (const side of [-1, 1]) {
      const len = reach * (0.75 + r() * 0.4);
      const steps = Math.max(3, Math.round(len / Math.max(2.4, h * 0.022)));
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const bx = x + side * len * u;
        // Boughs droop toward their tips.
        const dy = len * 0.22 * u * u + (r() - 0.5) * h * 0.012;
        const rad =
          h * (0.032 + 0.02 * (1 - u)) * (0.8 + r() * 0.4) * (1 - t * 0.35);
        const light = clamp01(
          0.5 - side * 0.32 * u - (1 - u) * 0.1 + t * 0.15 + (r() - 0.5) * 0.2,
        );
        tufts.push([bx, by + dy, rad, light]);
      }
    }
  }
  // The top: a spire of small tufts.
  for (let k = 0; k < 4; k++)
    tufts.push([
      x + (r() - 0.5) * h * 0.01,
      y - h * (0.97 + k * 0.012),
      h * (0.022 - k * 0.003),
      0.6,
    ]);
  // The rim first, filled a little past each tuft, then the tufts over it.
  const rim = far > 0.45 ? 0 : pen(2) * 0.5 * (1 - far);
  if (rim) {
    c.fillStyle = inkCss(0.55 * (1 - far));
    for (const [tx, ty, rad] of tufts) {
      c.beginPath();
      c.arc(tx, ty, rad + rim, 0, Math.PI * 2);
      c.fill();
    }
  }
  const deep = far$(VALE.pineDeep, far),
    mid = far$(VALE.pine, far),
    lit = far$(VALE.pineLit, far);
  for (const pass of [0, 1])
    for (const [tx, ty, rad, light] of tufts) {
      const col =
        pass === 0
          ? mix(deep, mid, light)
          : light > 0.55
            ? mix(mid, lit, (light - 0.55) * 2.2)
            : null;
      if (!col) continue;
      c.fillStyle = css(col);
      c.beginPath();
      if (pass === 0) c.arc(tx, ty, rad, 0, Math.PI * 2);
      // Lit needles on each tuft's upper west side.
      else
        c.ellipse(
          tx - rad * 0.25,
          ty - rad * 0.3,
          rad * 0.62,
          rad * 0.45,
          -0.3,
          0,
          Math.PI * 2,
        );
      c.fill();
    }
}

/**
 * A pine far off, too small for its boughs: a ragged spire, lit on its
 * west half, deep on its east, its trunk a sliver under it.
 */
function farPine(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  far: number,
) {
  const r = rng(seed * 17 + 3);
  const half = h * 0.3;
  const side = (dir: -1 | 1) => {
    const pts: [number, number][] = [[x, y - h]];
    const n = 6;
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const ty = y - h + t * h * 0.88;
      // Each tier's tip, then a notch back toward the trunk.
      pts.push([x + dir * half * t * (0.9 + r() * 0.25), ty]);
      if (k < n) pts.push([x + dir * half * t * 0.55, ty + h * 0.02]);
    }
    pts.push([x, y - h * 0.1]);
    return pts;
  };
  c.fillStyle = css(far$(VALE.bark, far));
  c.fillRect(x - h * 0.025, y - h * 0.14, h * 0.05, h * 0.14);
  trace(c, side(-1));
  c.fillStyle = css(far$(mix(VALE.pine, VALE.pineLit, 0.45), far));
  c.fill();
  trace(c, side(1));
  c.fillStyle = css(far$(VALE.pineDeep, far));
  c.fill();
}

/** A pine's shade on the ground, long and east (the sun is low in the west). */
export function pineShade(c: Ctx, x: number, y: number, h: number) {
  castShade(c, (s) => {
    s.beginPath();
    s.moveTo(x - h * 0.05, y);
    s.lineTo(x + h * 1.25, y + h * 0.03);
    s.quadraticCurveTo(x + h * 0.6, y + h * 0.11, x - h * 0.08, y + h * 0.04);
    s.closePath();
    s.fill();
  });
}

/**
 * A round tree (an old oak by the well): a stout trunk lit on the west,
 * forking into limbs that reach up into a broad crown of leaf clusters,
 * dark inside and underneath, lit on the west and top, a warm rim round it.
 */
export function roundTree(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
) {
  const r = rng(seed);
  const tw = h * 0.055;
  const cy = y - h * 0.64,
    R = h * 0.34;
  // Trunk and limbs: tapering strokes filled as shapes, lit on the west.
  const limb = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    w0: number,
    w1: number,
  ) => {
    const nx = -(y1 - y0),
      ny = x1 - x0,
      L = Math.hypot(nx, ny) || 1;
    const ox = nx / L,
      oy = ny / L;
    const pts: [number, number][] = [
      [x0 - ox * w0, y0 - oy * w0],
      [
        (x0 + x1) / 2 - ox * (w0 + w1) * 0.55,
        (y0 + y1) / 2 - oy * (w0 + w1) * 0.55,
      ],
      [x1 - ox * w1, y1 - oy * w1],
      [x1 + ox * w1, y1 + oy * w1],
      [
        (x0 + x1) / 2 + ox * (w0 + w1) * 0.5,
        (y0 + y1) / 2 + oy * (w0 + w1) * 0.5,
      ],
      [x0 + ox * w0, y0 + oy * w0],
    ];
    const g = c.createLinearGradient(x0 - w0, 0, x0 + w0, 0);
    g.addColorStop(0, css(VALE.barkLit));
    g.addColorStop(1, css(VALE.bark));
    trace(c, pts);
    c.fillStyle = g;
    c.fill();
    trace(c, pts);
    ink(c, 1.8, 0.6);
  };
  const fork = y - h * 0.5;
  limb(x, y + 2, x + tw * 0.2, fork, tw, tw * 0.8);
  limb(x + tw * 0.2, fork, x - R * 0.55, cy + R * 0.1, tw * 0.75, tw * 0.3);
  limb(x + tw * 0.2, fork, x + R * 0.6, cy + R * 0.05, tw * 0.7, tw * 0.3);
  limb(x + tw * 0.2, fork, x + tw * 0.1, cy - R * 0.3, tw * 0.6, tw * 0.25);
  // The crown: a few big lobes of leaves, each scalloped at its edge by
  // smaller clumps packed close (no loose dots), shaded as masses: lit on
  // the west and top, deep underneath and on the east, broken into leaf
  // clumps by noise, a warm rim round the whole.
  const lobes: [number, number, number][] = [
    [-0.5, 0.12, 0.5],
    [-0.18, -0.3, 0.56],
    [0.28, -0.28, 0.54],
    [0.58, 0.1, 0.46],
    [0.05, 0.18, 0.6],
  ];
  const discs: [number, number, number][] = [];
  for (const [lx, ly, lr] of lobes) {
    const lcx = x + lx * R,
      lcy = cy + ly * R,
      rad = lr * R;
    discs.push([lcx, lcy, rad * 0.82]);
    const n = 11;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.3;
      discs.push([
        lcx + Math.cos(a) * rad * 0.68,
        lcy + Math.sin(a) * rad * 0.62,
        rad * (0.3 + r() * 0.08),
      ]);
    }
  }
  const crown = (grow = 0) => {
    c.beginPath();
    for (const [dx, dy, dr] of discs) {
      c.moveTo(dx + dr + grow, dy);
      c.arc(dx, dy, dr + grow, 0, Math.PI * 2);
    }
  };
  crown(pen(2) * 0.5);
  c.fillStyle = inkCss(0.6);
  c.fill();
  crown();
  c.fillStyle = css(VALE.leafDeep);
  c.fill();
  crown();
  grain(
    c,
    { x: x - R * 1.4, y: cy - R * 1.1, w: R * 2.8, h: R * 2 },
    1.5,
    (tx, ty) => {
      // The lobe this texel sits deepest in, and where in it.
      let best = -1,
        u = 0,
        v = 0;
      for (const [lx, ly, lr] of lobes) {
        const dx = (tx - (x + lx * R)) / (lr * R),
          dy = (ty - (cy + ly * R)) / (lr * R);
        const inside = 1 - Math.hypot(dx, dy);
        if (inside > best) {
          best = inside;
          u = dx;
          v = dy;
        }
      }
      const clump = fbm(tx / 9, ty / 7, seed + 3, 3) - 0.5;
      const whole = ((ty - cy) / R) * 0.25 + ((tx - x) / R) * 0.12;
      const light = clamp01(0.55 - u * 0.4 - v * 0.5 + clump * 0.9 - whole);
      const col =
        light < 0.4
          ? mix(VALE.leafDeep, VALE.leaf, light / 0.4)
          : mix(VALE.leaf, VALE.leafLit, (light - 0.4) / 0.6);
      return [...col, 255] as [number, number, number, number];
    },
  );
}

/** A round tree's shade on the ground, a long oval east of its foot. */
export function roundTreeShade(c: Ctx, x: number, y: number, h: number) {
  castShade(c, (s) => {
    s.beginPath();
    s.ellipse(x + h * 0.75, y + h * 0.03, h * 0.7, h * 0.07, 0, 0, Math.PI * 2);
    s.fill();
  });
}

/**
 * A dry-stone wall along `path` (its foot), `height(y)` tall where its
 * foot is at y (nearer is bigger): rough stones in courses, a row of
 * coping stones on edge along its top, lit on top and west, moss in its
 * shade, its own shade cast on the ground to the east and north.
 */
export function stoneWall(
  c: Ctx,
  path: readonly (readonly [number, number])[],
  height: (y: number) => number,
  seed: number,
  far = 0,
) {
  const r = rng(seed);
  const steps: [number, number, number][] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, y0] = path[i],
      [x1, y1] = path[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const y = y0 + (y1 - y0) * t;
      steps.push([x0 + (x1 - x0) * t, y, height(y)]);
    }
  }
  castShade(
    c,
    (s) => {
      s.beginPath();
      steps.forEach(([x, y, hh], i) =>
        i ? s.lineTo(x + hh * 0.9, y + 1) : s.moveTo(x + hh * 0.9, y + 1),
      );
      for (let i = steps.length - 1; i >= 0; i--)
        s.lineTo(steps[i][0], steps[i][1] + 2);
      s.closePath();
      s.fill();
    },
    3,
  );
  // The wall's body, then its stones over it.
  c.beginPath();
  steps.forEach(([x, y, hh], i) =>
    i ? c.lineTo(x, y - hh) : c.moveTo(x, y - hh),
  );
  for (let i = steps.length - 1; i >= 0; i--)
    c.lineTo(steps[i][0], steps[i][1]);
  c.closePath();
  c.fillStyle = css(far$(VALE.pebbleShade, far));
  c.fill();
  const outline = new Path2D();
  steps.forEach(([x, y, hh], i) =>
    i ? outline.lineTo(x, y - hh) : outline.moveTo(x, y - hh),
  );
  for (let i = steps.length - 1; i >= 0; i--)
    outline.lineTo(steps[i][0], steps[i][1]);
  outline.closePath();
  c.save();
  c.clip(outline);
  let i = 0;
  while (i < steps.length) {
    const [x, y, hh] = steps[i];
    const courses = 3;
    for (let k = 0; k < courses; k++) {
      const sh = hh / (courses + 0.6);
      const sw = sh * (1.2 + r() * 1.3);
      const sy = y - sh * (k + 0.5) - (k % 2) * 0.5;
      const sx = x + (k % 2) * sw * 0.4;
      const col = far$(
        tone(mix(VALE.pebble, VALE.stone, r() * 0.5), (r() - 0.45) * 0.4),
        far,
      );
      c.fillStyle = css(col);
      c.beginPath();
      c.ellipse(sx, sy, sw * 0.5, sh * 0.48, (r() - 0.5) * 0.3, 0, Math.PI * 2);
      c.fill();
      // Its lit top-west edge.
      c.fillStyle = css(tone(col, 0.3), 0.8);
      c.beginPath();
      c.ellipse(
        sx - sw * 0.1,
        sy - sh * 0.18,
        sw * 0.32,
        sh * 0.2,
        -0.2,
        0,
        Math.PI * 2,
      );
      c.fill();
      if (r() < 0.18) {
        c.fillStyle = css(far$(VALE.moss, far), 0.7);
        c.beginPath();
        c.ellipse(
          sx + sw * 0.15,
          sy + sh * 0.2,
          sw * 0.25,
          sh * 0.15,
          0,
          0,
          Math.PI * 2,
        );
        c.fill();
      }
    }
    i += Math.max(1, Math.round((hh * 0.55) / 4));
  }
  c.restore();
  // Coping stones on edge along its top.
  for (let j = 0; j < steps.length; j += 2) {
    const [x, y, hh] = steps[j];
    const cw = hh * 0.22,
      chh = hh * (0.28 + r() * 0.1);
    const col = far$(tone(VALE.pebble, (r() - 0.3) * 0.35), far);
    c.fillStyle = css(col);
    c.fillRect(x - cw / 2, y - hh - chh * 0.7, cw, chh);
    c.fillStyle = css(tone(col, 0.35), 0.8);
    c.fillRect(x - cw / 2, y - hh - chh * 0.7, cw * 0.4, chh);
  }
  if (far < 0.4) {
    c.beginPath();
    steps.forEach(([x, y, hh], k) =>
      k ? c.lineTo(x, y - hh * 1.12) : c.moveTo(x, y - hh * 1.12),
    );
    ink(c, 1.4, 0.35);
  }
}

/**
 * A field gate of five weathered rails between two stone posts, in a
 * wall's gap from x0 to x1, its foot at y, `h` tall.
 */
export function fieldGate(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  h: number,
) {
  const pw = h * 0.32;
  for (const px of [x0, x1 - pw]) {
    rock(c, px + pw / 2, y, pw * 0.6, Math.round(px));
    wood(c, [
      [px + pw * 0.15, y],
      [px + pw * 0.15, y - h * 1.15],
      [px + pw * 0.85, y - h * 1.18],
      [px + pw * 0.85, y],
    ]);
  }
  const rail = h * 0.11;
  for (let k = 0; k < 4; k++) {
    const ry = y - h * (0.2 + k * 0.24);
    wood(c, [
      [x0 + pw * 0.8, ry - rail],
      [x1 - pw * 0.8, ry - rail],
      [x1 - pw * 0.8, ry],
      [x0 + pw * 0.8, ry],
    ]);
  }
  // The brace, corner to corner.
  wood(c, [
    [x0 + pw * 0.8, y - h * 0.2],
    [x0 + pw * 1.2, y - h * 0.2],
    [x1 - pw * 0.8, y - h * 0.92],
    [x1 - pw * 1.2, y - h * 0.92],
  ]);
}

/**
 * A stone cottage of Pillarfoot, far off (03-chapter-1.md: "six stone
 * houses round a square"): a lit west wall, a shaded gable end, a red
 * tiled roof, a chimney with a thread of smoke. `far` pales it.
 */
export function cottage(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  far: number,
) {
  const r = rng(seed);
  const w = s,
    h = s * 0.55,
    end = s * 0.45;
  // The long wall, lit; the gable end east of it, in shade.
  c.fillStyle = css(far$(tone(VALE.stone, 0.15), far));
  c.fillRect(x - w / 2, y - h, w, h);
  trace(c, [
    [x + w / 2, y],
    [x + w / 2, y - h],
    [x + w / 2 + end * 0.5, y - h - s * 0.32],
    [x + w / 2 + end, y - h],
    [x + w / 2 + end, y],
  ]);
  c.fillStyle = css(far$(VALE.stoneShade, far));
  c.fill();
  // The roof.
  trace(c, [
    [x - w / 2 - s * 0.05, y - h],
    [x - w / 2 + end * 0.5, y - h - s * 0.32],
    [x + w / 2 + end * 0.5, y - h - s * 0.32],
    [x + w / 2 + s * 0.02, y - h],
  ]);
  c.fillStyle = css(far$(VALE.rockMid, far));
  c.fill();
  // A door and two windows, dark.
  c.fillStyle = css(far$(VALE.stoneDeep, far));
  c.fillRect(x - w * 0.08, y - h * 0.6, w * 0.16, h * 0.6);
  for (const wx of [-0.32, 0.24])
    c.fillRect(x + wx * w, y - h * 0.68, w * 0.12, h * 0.26);
  // The chimney and its smoke, leaning east on the morning air.
  const cx = x + w * 0.28;
  c.fillStyle = css(far$(VALE.stoneShade, far));
  c.fillRect(cx, y - h - s * 0.45, s * 0.1, s * 0.2);
  for (let k = 0; k < 7; k++)
    bloomAt(
      c,
      cx + s * 0.05 + k * s * 0.09 + r() * 3,
      y - h - s * (0.5 + k * 0.12),
      s * (0.07 + k * 0.025),
      far,
    );
}

/** A soft puff of chimney smoke, thinning as it rises. */
function bloomAt(c: Ctx, x: number, y: number, s: number, far: number) {
  c.fillStyle = css(far$(VALE.cloudShade, far), 0.35);
  c.beginPath();
  c.ellipse(x, y, s, s * 0.7, 0, 0, Math.PI * 2);
  c.fill();
}

/** A rough stone shape around (x, y) of radius `s`: points for trace(). */
function stoneShape(x: number, y: number, s: number, seed: number, flat = 0.7) {
  const r = rng(seed);
  const pts: [number, number][] = [];
  const n = 9;
  for (let k = 0; k < n; k++) {
    const a = Math.PI + (k / (n - 1)) * Math.PI;
    const rr = s * (0.8 + r() * 0.3);
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * flat]);
  }
  pts.push([x + s * 0.95, y + s * 0.06]);
  pts.push([x - s * 0.95, y + s * 0.06]);
  return pts;
}

/**
 * A rock sitting on the ground at (x, y), `s` across its half: facets lit
 * on the west, a moss cap, grit, a rim of the pen, its shade cast east.
 */
export function rock(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  far = 0,
) {
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(
        x + s * 0.9,
        y + s * 0.03,
        s * 1.3,
        s * 0.18,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
    },
    Math.max(2, s * 0.1),
  );
  const pts = stoneShape(x, y, s, seed);
  trace(c, pts);
  c.fillStyle = css(far$(VALE.pebble, far));
  c.fill();
  trace(c, pts);
  grain(
    c,
    { x: x - s * 1.1, y: y - s, w: s * 2.2, h: s * 1.2 },
    Math.max(1, s / 30),
    (tx, ty) => {
      const u = (tx - x) / s,
        v = (ty - y) / s;
      const facet = Math.floor(
        (u + fbm(tx / (s * 0.6), ty / (s * 0.6), seed, 2) * 0.8) * 2.2,
      );
      const light =
        0.28 - u * 0.4 - (v + 0.5) * 0.25 + (hash01(facet, seed) - 0.5) * 0.25;
      let col = tone(VALE.pebble, light);
      col = tone(col, (fbm(tx / 3, ty / 3, seed + 4, 2) - 0.5) * 0.22);
      if (v < -0.55 + fbm(tx / (s * 0.4), 0, seed + 8, 2) * 0.25 && u < 0.3)
        col = mix(col, VALE.moss, 0.55);
      return [...far$(col, far), 255] as [number, number, number, number];
    },
  );
  trace(c, pts);
  ink(c, far > 0.3 ? 1.2 : 2, 0.7 * (1 - far));
}

/** A small pebble on the ground: a lit top and a dark foot. */
export function pebble(c: Ctx, x: number, y: number, s: number, seed: number) {
  const r = rng(seed);
  const col = tone(VALE.pebble, (r() - 0.5) * 0.4);
  c.fillStyle = css(VALE.soilDeep, 0.35);
  c.beginPath();
  c.ellipse(x + s * 0.5, y + s * 0.15, s * 1.2, s * 0.35, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = css(col);
  c.beginPath();
  c.ellipse(x, y - s * 0.3, s, s * 0.62, (r() - 0.5) * 0.4, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = css(tone(col, 0.4));
  c.beginPath();
  c.ellipse(x - s * 0.3, y - s * 0.5, s * 0.45, s * 0.25, -0.3, 0, Math.PI * 2);
  c.fill();
}

/**
 * The Trail's End signpost (03-chapter-1.md, "The region"): a weathered
 * post on a heap of stones, two arrow boards, east and west, worn blank,
 * a nail in each.
 */
export function signpost(c: Ctx, x: number, y: number, h: number) {
  castShade(c, (s) => {
    s.beginPath();
    s.moveTo(x, y);
    s.lineTo(x + h * 1.1, y + h * 0.05);
    s.lineTo(x + h * 1.1, y + h * 0.09);
    s.lineTo(x, y + h * 0.05);
    s.closePath();
    s.fill();
  });
  for (let i = 0; i < 7; i++)
    rock(c, x + (i - 3) * h * 0.06, y + (i % 2) * 2, h * 0.07, 70 + i);
  const pw = h * 0.07;
  wood(c, [
    [x - pw / 2, y],
    [x - pw / 2, y - h],
    [x + pw / 2, y - h * 1.02],
    [x + pw / 2, y],
  ]);
  const board = (by: number, dir: number, len: number) => {
    const bh = h * 0.16;
    const x0 = x - dir * pw * 0.8,
      x1 = x + dir * len;
    wood(c, [
      [x0, by],
      [x1 - dir * bh * 0.5, by],
      [x1, by + bh / 2],
      [x1 - dir * bh * 0.5, by + bh],
      [x0, by + bh],
    ]);
    c.fillStyle = inkCss(0.8);
    c.beginPath();
    c.arc(x, by + bh / 2, Math.max(1.2, h * 0.012), 0, Math.PI * 2);
    c.fill();
  };
  board(y - h * 0.9, 1, h * 0.5);
  board(y - h * 0.66, -1, h * 0.42);
}

/** A weathered board or post: grain lit on the west, the pen round it. */
function wood(c: Ctx, pts: readonly (readonly [number, number])[]) {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const box = {
    x: Math.min(...xs) - 1,
    y: Math.min(...ys) - 1,
    w: Math.max(...xs) - Math.min(...xs) + 2,
    h: Math.max(...ys) - Math.min(...ys) + 2,
  };
  const wide = box.w > box.h;
  trace(c, pts);
  c.fillStyle = css(VALE.wood);
  c.fill();
  trace(c, pts);
  grain(c, box, 1, (x, y) => {
    const along = wide ? y : x;
    const across = wide ? x : y;
    const streak = fbm(along / 1.5, across / 40, 21, 3);
    const u = (x - box.x) / box.w,
      v = (y - box.y) / box.h;
    const light = wide ? 0.2 - v * 0.45 : 0.25 - u * 0.6;
    return [...tone(mix(VALE.woodLit, VALE.woodShade, streak), light), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
  trace(c, pts);
  ink(c, 2, 0.8);
}

/**
 * A stone well (the Vale's wells: 03-chapter-1.md, panels 8 and 17): a
 * round wall of fitted stones, a wooden frame with a little shingled roof,
 * a crank, a rope and a bucket on the rim. Its foot at (x, y), `s` across.
 */
export function well(c: Ctx, x: number, y: number, s: number) {
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + s * 0.85, y, s * 1.2, s * 0.13, 0, 0, Math.PI * 2);
    g.fill();
  });
  const rw = s * 0.5,
    rh = s * 0.42,
    lip = s * 0.11;
  // The wall: a drum of stones, lit on the west.
  const body = () => {
    c.beginPath();
    c.moveTo(x - rw, y - rh);
    c.lineTo(x - rw, y);
    c.ellipse(x, y, rw, lip, 0, Math.PI, 0, true);
    c.lineTo(x + rw, y - rh);
    c.closePath();
  };
  body();
  c.fillStyle = css(VALE.pebble);
  c.fill();
  body();
  grain(
    c,
    { x: x - rw, y: y - rh - lip, w: rw * 2, h: rh + lip * 2 },
    1,
    (tx, ty) => {
      const u = (tx - x) / rw;
      const course = Math.floor((ty - (y - rh)) / (rh / 4));
      const off = (course % 2) * 0.5;
      const brick = Math.floor(
        (Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI) * 8 + off,
      );
      const joint =
        (ty - (y - rh)) % (rh / 4) < 1.2 ||
        Math.abs(
          ((Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI) * 8 + off) % 1,
        ) < 0.07;
      let col = tone(
        mix(VALE.pebble, VALE.stone, hash01(brick, course)),
        0.2 - (u + 1) * 0.3,
      );
      if (joint) col = tone(col, -0.3);
      return [...col, 255] as [number, number, number, number];
    },
  );
  body();
  ink(c, 2.2, 0.8);
  // The rim: the dark water-shaft inside, the lit lip round it.
  c.beginPath();
  c.ellipse(x, y - rh, rw, lip, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(VALE.stone, 0.15));
  c.fill();
  ink(c, 2, 0.8);
  c.beginPath();
  c.ellipse(
    x + rw * 0.04,
    y - rh + lip * 0.1,
    rw * 0.8,
    lip * 0.62,
    0,
    0,
    Math.PI * 2,
  );
  c.fillStyle = css(VALE.soilDeep);
  c.fill();
  // The frame: two posts, a crossbar with a crank, a small roof.
  const ph = s * 0.95,
    pw = s * 0.06;
  for (const side of [-1, 1])
    wood(c, [
      [x + side * rw * 0.82 - pw / 2, y - rh + lip * 0.4],
      [x + side * rw * 0.82 - pw / 2, y - rh - ph * 0.62],
      [x + side * rw * 0.82 + pw / 2, y - rh - ph * 0.62],
      [x + side * rw * 0.82 + pw / 2, y - rh + lip * 0.4],
    ]);
  wood(c, [
    [x - rw * 0.9, y - rh - ph * 0.5],
    [x + rw * 0.95, y - rh - ph * 0.5],
    [x + rw * 0.95, y - rh - ph * 0.44],
    [x - rw * 0.9, y - rh - ph * 0.44],
  ]);
  // The rope down into the shaft.
  c.beginPath();
  c.moveTo(x + rw * 0.1, y - rh - ph * 0.44);
  c.lineTo(x + rw * 0.1, y - rh - lip * 0.2);
  ink(c, 1.4, 0.9);
  // The roof, shingled, lit on its west slope.
  const ry = y - rh - ph * 0.62;
  const roof: [number, number][] = [
    [x - rw * 1.2, ry + s * 0.06],
    [x, ry - s * 0.36],
    [x + rw * 1.2, ry + s * 0.06],
  ];
  trace(c, roof);
  c.fillStyle = css(VALE.rockMid);
  c.fill();
  trace(c, roof);
  grain(
    c,
    { x: x - rw * 1.2, y: ry - s * 0.36, w: rw * 2.4, h: s * 0.44 },
    1,
    (tx, ty) => {
      const row = Math.floor((ty - ry) / (s * 0.07));
      const joint = (((ty - ry) % (s * 0.07)) + s * 0.07) % (s * 0.07) < 1.3;
      const lit = tx < x ? 0.2 : -0.25;
      let col = tone(
        mix(
          VALE.rockMid,
          VALE.rockLit,
          hash01(Math.floor(tx / (s * 0.08)), row),
        ),
        lit,
      );
      if (joint) col = tone(col, -0.35);
      return [...col, 255] as [number, number, number, number];
    },
  );
  trace(c, roof);
  ink(c, 2.2, 0.85);
  // A wooden bucket on the rim, banded.
  const bx = x - rw * 0.55,
    by = y - rh - lip * 0.2,
    bw = s * 0.15,
    bh = s * 0.15;
  wood(c, [
    [bx - bw / 2, by - bh],
    [bx + bw / 2, by - bh],
    [bx + bw * 0.42, by],
    [bx - bw * 0.42, by],
  ]);
  c.fillStyle = css(VALE.stoneDeep, 0.8);
  c.fillRect(bx - bw * 0.48, by - bh * 0.7, bw * 0.96, Math.max(1, bh * 0.1));
  c.fillRect(bx - bw * 0.45, by - bh * 0.3, bw * 0.9, Math.max(1, bh * 0.1));
}

/**
 * A windmill on a far rise: a tapered stone tower, a cap, four lattice
 * sails. Small with distance; `far` pales it.
 */
export function windmill(c: Ctx, x: number, y: number, h: number, far: number) {
  const tw = h * 0.22;
  const tower: [number, number][] = [
    [x - tw, y],
    [x - tw * 0.62, y - h * 0.78],
    [x + tw * 0.62, y - h * 0.78],
    [x + tw, y],
  ];
  trace(c, tower);
  const g = c.createLinearGradient(x - tw, 0, x + tw, 0);
  g.addColorStop(0, css(far$(tone(VALE.stone, 0.2), far)));
  g.addColorStop(1, css(far$(VALE.stoneShade, far)));
  c.fillStyle = g;
  c.fill();
  trace(c, tower);
  ink(c, 1.4, 0.45);
  c.fillStyle = css(far$(VALE.stoneDeep, far));
  c.fillRect(x - tw * 0.18, y - h * 0.22, tw * 0.36, h * 0.22);
  // The cap.
  trace(c, [
    [x - tw * 0.8, y - h * 0.76],
    [x, y - h * 0.98],
    [x + tw * 0.8, y - h * 0.76],
  ]);
  c.fillStyle = css(far$(VALE.rockShade, far));
  c.fill();
  // Four sails from the hub, a little turned.
  const hx = x + tw * 0.1,
    hy = y - h * 0.8;
  for (let k = 0; k < 4; k++) {
    const a = 0.35 + (k * Math.PI) / 2;
    const ca = Math.cos(a),
      sa = Math.sin(a);
    const L = h * 0.62,
      sw = h * 0.13;
    const q = (u: number, v: number): [number, number] => [
      hx + ca * u - sa * v,
      hy + sa * u + ca * v,
    ];
    trace(c, [q(L * 0.12, 0), q(L, 0), q(L, sw), q(L * 0.12, sw)]);
    c.fillStyle = css(far$(VALE.woolShade, far), 0.85);
    c.fill();
    trace(c, [q(0, -1), q(L, -1), q(L, sw), q(0, sw)]);
    ink(c, 1, 0.4);
  }
  c.fillStyle = css(far$(VALE.woodShade, far));
  c.beginPath();
  c.arc(hx, hy, h * 0.04, 0, Math.PI * 2);
  c.fill();
}

/**
 * A sheep of the Vale (stone-grey wool, like Cragmuff's coat: 03-chapter-1.md,
 * the region's name), grazing or looking up, `s` long, facing left or right.
 */
export function sheep(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  facing: 1 | -1,
  grazing: boolean,
  far = 0,
) {
  const r = rng(seed);
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + s * 0.35, y, s * 0.7, s * 0.1, 0, 0, Math.PI * 2);
      g.fill();
    },
    Math.max(1.5, s * 0.06),
  );
  const face = far$(VALE.face, far);
  // Legs.
  c.fillStyle = css(face);
  for (const lx of [-0.28, -0.12, 0.14, 0.3])
    c.fillRect(x + lx * s - s * 0.03, y - s * 0.22, s * 0.06, s * 0.22);
  // The fleece: puffs, shaded under and east, lit on the west.
  const puffs: [number, number, number][] = [];
  for (let i = 0; i < 14; i++)
    puffs.push([
      x + (r() - 0.5) * s * 0.75,
      y - s * 0.38 + (r() - 0.5) * s * 0.22,
      s * (0.13 + r() * 0.08),
    ]);
  c.fillStyle = inkCss(0.5 * (1 - far));
  for (const [px, py, pr] of puffs) {
    c.beginPath();
    c.arc(px, py, pr + pen(1.6) * 0.5, 0, Math.PI * 2);
    c.fill();
  }
  for (const [px, py, pr] of puffs) {
    c.fillStyle = css(far$(VALE.woolShade, far));
    c.beginPath();
    c.arc(px, py, pr, 0, Math.PI * 2);
    c.fill();
  }
  for (const [px, py, pr] of puffs) {
    if (px > x + s * 0.2) continue;
    c.fillStyle = css(far$(VALE.wool, far));
    c.beginPath();
    c.arc(px - pr * 0.25, py - pr * 0.3, pr * 0.7, 0, Math.PI * 2);
    c.fill();
  }
  // The head: down in the grass, or up and looking.
  const hx = x + facing * s * 0.46,
    hy = grazing ? y - s * 0.16 : y - s * 0.5;
  c.fillStyle = css(face);
  c.beginPath();
  c.ellipse(
    hx,
    hy,
    s * 0.11,
    s * 0.085,
    facing * (grazing ? 0.9 : 0.2),
    0,
    Math.PI * 2,
  );
  c.fill();
  // An ear.
  c.beginPath();
  c.ellipse(
    hx - facing * s * 0.06,
    hy - s * 0.06,
    s * 0.06,
    s * 0.025,
    -facing * 0.5,
    0,
    Math.PI * 2,
  );
  c.fill();
  if (!grazing) {
    c.fillStyle = css([255, 255, 255], 0.8 * (1 - far));
    c.beginPath();
    c.arc(
      hx + facing * s * 0.03,
      hy - s * 0.02,
      Math.max(0.7, s * 0.016),
      0,
      Math.PI * 2,
    );
    c.fill();
  }
}

/**
 * A low bush of the dry hills (broom, juniper): a mound of small leaf
 * clusters, deep inside, lit on the west, its shade cast east. `far`
 * pales it.
 */
export function bush(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  far = 0,
) {
  const r = rng(seed);
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + s * 0.8, y, s * 1.3, s * 0.16, 0, 0, Math.PI * 2);
      g.fill();
    },
    Math.max(1.5, s * 0.12),
  );
  const balls: [number, number, number][] = [];
  for (let i = 0; i < 16; i++) {
    const u = r() * 2 - 1;
    balls.push([
      x + u * s * 0.85,
      y - s * 0.3 - r() * s * 0.5 * Math.cos((u * Math.PI) / 2),
      s * (0.2 + r() * 0.16),
    ]);
  }
  if (far < 0.4) {
    c.fillStyle = inkCss(0.5 * (1 - far));
    for (const [bx, by, br] of balls) {
      c.beginPath();
      c.arc(bx, by, br + pen(1.6) * 0.5, 0, Math.PI * 2);
      c.fill();
    }
  }
  for (const [bx, by, br] of balls) {
    const light = clamp01(
      0.5 - ((bx - x) / s) * 0.5 - ((by - y + s * 0.5) / s) * 0.4,
    );
    c.fillStyle = css(far$(mix(VALE.leafDeep, VALE.leaf, light), far));
    c.beginPath();
    c.arc(bx, by, br, 0, Math.PI * 2);
    c.fill();
    if (light > 0.55) {
      c.fillStyle = css(far$(VALE.leafLit, far), 0.85);
      c.beginPath();
      c.arc(bx - br * 0.3, by - br * 0.35, br * 0.5, 0, Math.PI * 2);
      c.fill();
    }
  }
}
