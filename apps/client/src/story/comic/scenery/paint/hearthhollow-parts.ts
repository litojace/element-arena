/**
 * What stands in Hearthhollow's square (chapter 6): its flagstones, a house
 * whose door is open on its hearth, a woodpile, the soup kitchen's sign.
 * Fire is never painted here: `hearthFire` is laid in a picture of its own
 * (docs/scenery-style.md, 3).
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";
import {
  arch,
  blocksAt,
  fadeAcross,
  housePlan,
  planksAt,
  type PeaksHouse,
} from "./peaks-houses";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** Worn basalt flags in ash, seen along the ground from `top` down. */
export function flagstones(c: Ctx, top: number, light: PeaksLight, seed = 31) {
  c.beginPath();
  c.rect(0, top, W, H - top);
  const DEEP = 0.044,
    WIDE = 62;
  grain(c, { x: 0, y: top, w: W, h: H - top }, 1.5, (x, y) => {
    const z = 120 / (y - HY);
    const wander = (fbm(x / 90, y / 26, seed, 2) - 0.5) * 0.3;
    const row = Math.floor(z / DEEP + wander),
      v = z / DEEP + wander - row;
    const run = ((x - W / 2) * z) / WIDE + hash01(row, seed) * 7 + wander;
    const cell = Math.floor(run);
    const joint = (n: number) =>
      n + (hash01(n * 1.9, row + seed + 2) - 0.5) * 0.44;
    const own =
      run < joint(cell) ? cell - 1 : run >= joint(cell + 1) ? cell + 1 : cell;
    const west = run - joint(own),
      east = joint(own + 1) - run;
    const id = hash01(own * 2.7, row * 1.3 + seed);
    const n = fbm(x / 46, y / 11, seed + 3, 4);
    const grit = (valueNoise(x / 2, y / 1.6, seed + 4) - 0.5) * 0.13;
    const edge = Math.min(west, east, v * 0.6, (1 - v) * 0.6);
    // Nearer is a little darker; a worn, paler way runs along the middle.
    const depth = clamp01((y - top) / (H - top));
    const worn = Math.exp(-(((y - 745) / 70) ** 2)) * 0.1;
    const ashy = clamp01((fbm(x / 190, y / 40, seed + 5, 3) - 0.52) * 5);
    const lip = edge < 0.07 ? (v > 0.5 || west < 0.07 ? 0.1 : -0.08) : 0;
    const k =
      0.1 +
      (id - 0.5) * 0.34 +
      (n - 0.5) * 0.5 +
      lip +
      grit +
      worn -
      depth * 0.2;
    const stone = mix(PEAKS.basaltLit, PEAKS.ash, 0.45 + ashy * 0.5);
    const flag = aired(light, stone, k, 0);
    // The joint, soft at its lips and lost in the distance.
    const joints = 1 - clamp01((edge - 0.018) / 0.026);
    const slant = Math.abs(x - W / 2) / (y - HY);
    const near = clamp01((y - top) / 60) * 0.9 * clamp01((9 - slant) / 4);
    const ash = aired(light, PEAKS.ashShade, -0.24 + grit + ashy * 0.3, 0);
    return [...mix(flag, ash, joints * near), 255];
  });
}

/** The doorway of a house left open: how wide and tall, and where. */
export function hearthDoor(h: PeaksHouse) {
  const { door } = housePlan(h);
  const w = h.s * 0.33,
    tall = h.s * 0.5;
  const x = door.x,
    y = h.y;
  const floor = y - tall * 0.13;
  return {
    x,
    y,
    w,
    h: tall,
    /** Inside: the floor's far edge, and the fireplace against the wall. */
    floor,
    fire: { x: x + w * 0.02, y: floor, w: w * 0.5, h: tall * 0.4 },
  };
}

/** An open door over a house's shut one: the room, its hearth laid, cold. */
export function openHearth(c: Ctx, h: PeaksHouse, light: PeaksLight) {
  const d = hearthDoor(h),
    { s, seed, wood } = h;
  const cell = 1.3;
  // The jambs and the arch's stones.
  arch(c, d.x, d.y, d.w * 1.26, d.h + d.w * 0.14);
  c.fillStyle = fadeAcross(
    c,
    d.x - d.w * 0.7,
    d.x + d.w * 0.7,
    PEAKS.stone,
    light,
  );
  c.fill();
  ink(c, 2.4, 0.8);
  c.beginPath();
  const cy = d.y - d.h + d.w / 2;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    c.moveTo(d.x + Math.cos(a) * d.w * 0.5, cy + Math.sin(a) * d.w * 0.5);
    c.lineTo(d.x + Math.cos(a) * d.w * 0.63, cy + Math.sin(a) * d.w * 0.63);
  }
  for (const e of [-1, 1])
    for (const v of [0.25, 0.5, 0.75]) {
      const y = d.y - (d.h - d.w / 2) * v;
      c.moveTo(d.x + e * d.w * 0.5, y);
      c.lineTo(d.x + e * d.w * 0.63, y);
    }
  ink(c, 1.6, 0.5);
  // The room: a dim back wall, a plank floor.
  arch(c, d.x, d.y, d.w, d.h);
  grain(c, { x: d.x - d.w / 2, y: d.y - d.h, w: d.w, h: d.h }, cell, (x, y) => {
    if (y > d.floor) {
      const u = (x - d.x) / (1 + (y - d.floor) / (d.h * 0.4));
      return [
        ...planksAt(u, y, d.w * 0.13, seed + 3, PEAKS.wood, -0.3, light, 0),
        255,
      ];
    }
    const corner = Math.abs(x - d.x) / (d.w / 2);
    return [
      ...blocksAt(x, y, s * 0.05, seed + 4, -0.5 - corner * 0.2, light, 0),
      255,
    ];
  });
  // The fireplace: a stone surround, a black mouth, logs on the irons.
  const f = d.fire;
  c.save();
  arch(c, d.x, d.y, d.w, d.h);
  c.clip();
  c.beginPath();
  c.rect(f.x - f.w * 0.68, f.y - f.h * 1.2, f.w * 1.36, f.h * 1.2);
  grain(
    c,
    { x: f.x - f.w * 0.68, y: f.y - f.h * 1.2, w: f.w * 1.36, h: f.h * 1.2 },
    cell,
    (x, y) => [...blocksAt(x, y, s * 0.036, seed + 6, -0.2, light, 0), 255],
  );
  c.beginPath();
  c.rect(f.x - f.w * 0.68, f.y - f.h * 1.2, f.w * 1.36, f.h * 1.2);
  ink(c, 1.8, 0.75);
  c.beginPath();
  c.roundRect(f.x - f.w * 0.8, f.y - f.h * 1.3, f.w * 1.6, f.h * 0.14, 2);
  c.fillStyle = css(aired(light, PEAKS.wood, -0.1));
  c.fill();
  ink(c, 1.8, 0.75);
  arch(c, f.x, f.y, f.w * 0.92, f.h * 0.96);
  c.fillStyle = css(aired(light, PEAKS.basaltDeep, -0.3));
  c.fill();
  ink(c, 1.8, 0.75);
  logs(c, f.x, f.y, f.w * 0.66, seed, light);
  c.restore();
  arch(c, d.x, d.y, d.w, d.h);
  ink(c, 2.6, 0.85);
  // The leaf, swung out flat against the wall beside it.
  const lx = d.x - d.w * 0.66,
    lw = d.w * 0.3;
  const leaf = () => {
    trace(c, [
      [lx, d.y - 2],
      [lx, d.y - d.h * 0.86],
      [lx - lw, d.y - d.h * 0.8],
      [lx - lw, d.y + s * 0.018],
    ]);
  };
  leaf();
  grain(c, { x: lx - lw, y: d.y - d.h, w: lw, h: d.h * 1.1 }, cell, (x, y) => [
    ...planksAt(x - lx, y, lw * 0.26, seed + 7, wood, 0.1, light, 0),
    255,
  ]);
  leaf();
  ink(c, 2.4, 0.85);
  c.beginPath();
  for (const v of [0.22, 0.62]) {
    c.moveTo(lx, d.y - d.h * v);
    c.lineTo(lx - lw * 0.8, d.y - d.h * v * 0.97);
  }
  c.lineWidth = pen(5);
  c.strokeStyle = css(aired(light, PEAKS.iron, 0));
  c.stroke();
  // The doorstep.
  c.beginPath();
  c.roundRect(d.x - d.w * 0.72, d.y - 5, d.w * 1.44, s * 0.042, 5);
  c.fillStyle = css(aired(light, PEAKS.ashLit, 0.06));
  c.fill();
  ink(c, 2, 0.75);
}

/** Three logs laid crossed for a fire, `w` across, on (x, y). */
function logs(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  seed: number,
  light: PeaksLight,
) {
  const r = w * 0.11;
  for (const [x0, y0, x1, y1] of [
    [-0.5, 0.1, 0.5, 0.16],
    [-0.44, 0.24, 0.36, 0.1],
    [-0.3, 0.12, 0.46, 0.3],
  ]) {
    const line = () => {
      c.beginPath();
      c.moveTo(x + x0 * w, y - y0 * w);
      c.lineTo(x + x1 * w, y - y1 * w);
    };
    c.lineCap = "round";
    line();
    c.lineWidth = pen((r * 2 + 3) / 0.75);
    c.strokeStyle = css(aired(light, PEAKS.basaltDeep, -0.2));
    c.stroke();
    line();
    c.lineWidth = pen((r * 2) / 0.75);
    c.strokeStyle = css(
      aired(light, PEAKS.bark, 0.04 + hash01(x0, seed) * 0.1),
    );
    c.stroke();
  }
}

/** A flame: tongues `h` tall on a base `w` wide, for a light picture. */
export function flames(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
) {
  const layer = (k: number, col: RGB, a: number, n: number) => {
    c.beginPath();
    c.moveTo(x - (w / 2) * k, y);
    for (let i = 0; i < n; i++) {
      const u0 = i / n,
        u1 = (i + 1) / n,
        m = (u0 + u1) / 2;
      const tall =
        h *
        k *
        (0.45 + 0.55 * Math.sin(Math.PI * m)) *
        (0.72 + hash01(i, seed + k * 9) * 0.34);
      const at = (u: number) => x + (u - 0.5) * w * k;
      const lean = (hash01(i, seed + 5) - 0.5) * w * 0.12;
      c.bezierCurveTo(
        at(u0) - w * 0.03,
        y - tall * 0.5,
        at(m) + lean - w * 0.02,
        y - tall * 0.66,
        at(m) + lean,
        y - tall,
      );
      c.bezierCurveTo(
        at(m) + lean + w * 0.05,
        y - tall * 0.62,
        at(u1) + w * 0.03,
        y - tall * 0.44,
        at(u1),
        i === n - 1 ? y : y - h * k * 0.16,
      );
    }
    c.closePath();
    c.fillStyle = css(col, a);
    c.fill();
  };
  layer(1, PEAKS.lavaDeep, 0.85, 4);
  layer(0.78, PEAKS.lava, 0.95, 3);
  layer(0.5, PEAKS.lavaCore, 1, 3);
}

/** The hearth burning behind an open door, and what it throws outside. */
export function hearthFire(c: Ctx, h: PeaksHouse) {
  const d = hearthDoor(h),
    f = d.fire;
  c.save();
  arch(c, d.x, d.y, d.w, d.h);
  c.clip();
  bloom(c, f.x, f.y - f.h * 0.3, d.w * 0.95, d.h * 0.85, PEAKS.lava, 0.72);
  bloom(c, f.x, f.y - f.h * 0.3, d.w * 0.5, d.h * 0.4, PEAKS.lavaCore, 0.55);
  flames(c, f.x, f.y - f.h * 0.08, f.w * 0.8, f.h * 0.92, h.seed);
  c.restore();
  // Its light falls out over the step and the flags, widening.
  const spill = c.createLinearGradient(0, d.y, 0, d.y + h.s * 0.34);
  spill.addColorStop(0, css(PEAKS.flame, 0.62));
  spill.addColorStop(1, css(PEAKS.lava, 0));
  c.save();
  c.filter = "blur(9px)";
  trace(c, [
    [d.x - d.w * 0.46, d.y - 2],
    [d.x + d.w * 0.46, d.y - 2],
    [d.x + d.w * 1.5, d.y + h.s * 0.34],
    [d.x - d.w * 1.5, d.y + h.s * 0.34],
  ]);
  c.fillStyle = spill;
  c.fill();
  c.restore();
  bloom(c, d.x, d.y - d.h * 0.4, d.w * 1.5, d.h * 0.95, PEAKS.lava, 0.26);
}

/**
 * A log's sawn end. A split one lies only where nothing rests on it: in the
 * groove of the two under it like any log, round side and bark down, its
 * flat face up.
 */
function logEnd(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  seed: number,
  light: PeaksLight,
  k: number,
  halves: boolean,
) {
  const split = halves && hash01(seed, 2) > 0.5,
    turn = hash01(seed, 3) * Math.PI * 2;
  const shape = () => {
    c.beginPath();
    if (split) {
      const tilt = (hash01(seed, 5) - 0.5) * 0.36;
      c.arc(x, y, r * 0.97, tilt, Math.PI + tilt);
    } else c.ellipse(x, y, r, r * 0.95, turn, 0, Math.PI * 2);
    c.closePath();
  };
  shape();
  const pale = mix(PEAKS.woodLit, PEAKS.wax, 0.34 + hash01(seed, 4) * 0.2);
  grain(
    c,
    { x: x - r * 1.2, y: y - r * 1.2, w: r * 2.4, h: r * 2.4 },
    1.3,
    (tx, ty) => {
      const q = Math.hypot(tx - x, ty - y) / r;
      if (q > 0.86) return [...aired(light, PEAKS.bark, k + 0.1, 0), 255];
      const ring = Math.sin(q * 26 + fbm(tx / 9, ty / 9, seed, 2) * 5);
      const ray = fbm(Math.atan2(ty - y, tx - x) * 5, q, seed + 1, 2);
      return [
        ...aired(
          light,
          pale,
          k + ring * 0.09 - (ray > 0.66 ? 0.22 : 0) - (tx - x) / r / 9,
          0,
        ),
        255,
      ];
    },
  );
  shape();
  ink(c, Math.min(2.4, 1 + r / 26), 0.8);
}

/** Firewood stacked against a wall: `w` wide, rows of ends `r` in radius. */
export function woodpile(
  c: Ctx,
  o: { x: number; y: number; w: number; rows: number; r: number; seed: number },
  light: PeaksLight,
) {
  const { x, y, w, rows, r, seed } = o;
  const rise = r * 1.66;
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + r, y, w * 0.56, r * 0.5, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.55,
    r * 0.2,
  );
  // The dark between the logs, well inside their outline.
  trace(c, [
    [x - w / 2 + r * 1.2, y - r * 0.5],
    [x - w / 2 + rows * r, y - rows * rise + r],
    [x + w / 2 - rows * r, y - rows * rise + r],
    [x + w / 2 - r * 1.2, y - r * 0.5],
  ]);
  c.fillStyle = css(aired(light, PEAKS.basaltDeep, -0.1));
  c.fill();
  for (let row = 0; row < rows; row++) {
    const from = x - w / 2 + r + row * r,
      n = Math.round((w - 2 * r - 2 * row * r) / (2 * r));
    for (let i = 0; i <= n; i++) {
      const id = seed + row * 31 + i;
      logEnd(
        c,
        from + i * 2 * r + (hash01(id, 6) - 0.5) * r * 0.2,
        y - r * 0.96 - row * rise + (hash01(id, 7) - 0.5) * r * 0.12,
        r * (0.94 + hash01(id, 8) * 0.12),
        id,
        light,
        0.12 - (i / Math.max(1, n)) * 0.26 - (row === 0 ? 0.1 : 0),
        row === rows - 1,
      );
    }
  }
}

/** The soup kitchen's sign: a big iron ladle hung from a bracket. */
export function ladleSign(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  light: PeaksLight,
) {
  const stroke = (w: number, col: RGB, k: number, path: () => void) => {
    path();
    c.lineCap = "round";
    c.lineJoin = "round";
    c.lineWidth = pen(w + 3.4);
    c.strokeStyle = css(aired(light, PEAKS.basaltDeep, -0.1));
    c.stroke();
    path();
    c.lineWidth = pen(w);
    c.strokeStyle = css(aired(light, col, k));
    c.stroke();
  };
  // The bracket out of the wall, its brace, two links of chain.
  stroke(5, PEAKS.iron, 0.2, () => {
    c.beginPath();
    c.moveTo(x, y + s * 0.3);
    c.lineTo(x, y - s * 0.06);
    c.moveTo(x, y);
    c.lineTo(x + s * 0.5, y);
    c.moveTo(x, y + s * 0.26);
    c.quadraticCurveTo(x + s * 0.06, y + s * 0.04, x + s * 0.3, y);
  });
  const lx = x + s * 0.4;
  stroke(2.6, PEAKS.ironLit, 0.1, () => {
    c.beginPath();
    c.ellipse(lx, y + s * 0.06, s * 0.022, s * 0.045, 0, 0, Math.PI * 2);
  });
  stroke(7, PEAKS.ironLit, 0.24, () => {
    c.beginPath();
    c.moveTo(lx, y + s * 0.14);
    c.lineTo(lx, y + s * 0.62);
  });
  c.beginPath();
  c.moveTo(lx - s * 0.17, y + s * 0.6);
  c.lineTo(lx + s * 0.17, y + s * 0.6);
  c.arc(lx, y + s * 0.6, s * 0.17, 0, Math.PI);
  c.closePath();
  c.fillStyle = fadeAcross(
    c,
    lx - s * 0.17,
    lx + s * 0.17,
    PEAKS.ironLit,
    light,
  );
  c.fill();
  ink(c, 2.4, 0.85);
}

/** Smoke off a chimney at (x, y): wide and thin the higher it gets. */
export function chimneySmoke(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
) {
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const sway = Math.sin(t * 4.4 + seed) * s * 0.16 * t + t * t * s * 0.5;
    bloom(
      c,
      x + sway,
      y - t * s * 1.1,
      s * (0.09 + t * 0.24),
      s * (0.09 + t * 0.15),
      mix(PEAKS.ashLit, PEAKS.paper, 0.4),
      0.44 * (1 - t) ** 0.8 * Math.min(1, 0.5 + i / 4),
    );
  }
}
