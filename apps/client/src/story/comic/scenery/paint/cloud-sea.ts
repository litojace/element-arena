/**
 * Dozy Heights' cloud, in the comics and on the trail alike. The sea the town
 * floats on is banks that run the whole width unbroken (owner, 22 Dec: "đỡ bị
 * thành từng cục rời rạc"), each one swelling surface of cotton billows lit
 * by the low sun, each foot melting into mist the next bank rises from: never
 * a heap with a dark gap round it. `cotton` and `wisp` are the same cloud
 * where something stands in it or floats over it.
 */
import {
  blob,
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  rng,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import type { HeightsLight } from "./heights-light";

/** What a bank needs of a place's light: the sun's side, the air, the cloud. */
export type CloudLight = Pick<
  HeightsLight,
  "side" | "haze" | "cloudLit" | "cloud" | "cloudShade"
>;

/** One bank of the sea. */
export interface CloudBank {
  /** The line its foot lies along, and how far that line wanders. */
  y: number;
  wander: number;
  /** A billow's size; its swells rise to about three of them. */
  s: number;
  /** 0 at the horizon, 1 at our feet. */
  near: number;
  seed: number;
  /** How uneven its crest is, 0..1: seen large, an even one is a string of beads. */
  loose?: number;
  /**
   * A heap round `x` instead of a run: how far it reaches to each side, and
   * how high. `thins`: its ends melt into the air (a long low one, whose end
   * would else be a wall of cloud).
   */
  heap?: { x: number; half: number; high: number; thins?: boolean };
}

interface Billow {
  x: number;
  y: number;
  r: number;
  /** How far toward us it lies: those lower down the bank lie nearer. */
  z: number;
}

/** A painted texel: one picture pixel (DEN_SCALE). */
const CELL = 1.25;

const smooth = (t: number) => {
  const k = clamp01(t);
  return k * k * (3 - 2 * k);
};

/** Where a bank's foot is at `x`, and how high it swells there. */
export function bankAt({ y, wander, s, seed, heap }: CloudBank, x: number) {
  const swell = smooth((fbm(x / (s * 9), 0.5, seed, 3) - 0.3) / 0.42);
  const foot = y + (fbm(x / (s * 16), 7.5, seed + 3, 2) - 0.5) * 2 * wander;
  if (heap) {
    const out = clamp01(Math.abs(x - heap.x) / heap.half);
    // A heap is domed; a long low one is level, and slopes off at its ends.
    const dome = 0.8 * clamp01((heap.high / heap.half) * 1.8);
    const uneven =
      0.35 + 1.3 * smooth((fbm(x / (s * 4), 3.5, seed + 5, 2) - 0.25) / 0.5);
    return {
      foot,
      rise:
        s * 0.3 + heap.high * Math.cos((out * Math.PI) / 2) ** dome * uneven,
    };
  }
  return {
    foot,
    // Never flat: the lowest stretch is still a billow high.
    rise: s * (0.9 + 1.7 * swell),
  };
}

/** The bank's billows from `x0` to `x1`, so close that none stands alone. */
export function billowsOf(bank: CloudBank, x0: number, x1: number): Billow[] {
  const { s, seed, loose = 0 } = bank;
  const out: Billow[] = [];
  const past = bank.heap ? 0 : 3; // a run goes on past the picture
  const from = Math.floor(x0 / (s * 0.5)) - past,
    to = Math.ceil(x1 / (s * 0.5)) + past;
  for (let i = from; i <= to; i++) {
    const r = rng(seed * 131 + i * 7 + 1e6);
    const x = (i + (r() - 0.5) * 0.7) * s * 0.5;
    if (bank.heap && Math.abs(x - bank.heap.x) > bank.heap.half) continue;
    const { foot, rise } = bankAt(bank, x);
    // Mostly middling billows, now and then a great one.
    const crown =
      s * (0.34 + 0.62 * r() ** 2) * (1 + loose * 0.7 * hash01(seed + i * 3));
    let y = foot - rise + crown + loose * s * (hash01(seed + i * 5 + 1) - 0.4);
    const add = (dx: number, at: number, size: number) =>
      out.push({ x: x + dx, y: at, r: size, z: (at - foot + rise) * 0.55 });
    add(0, y, crown);
    // The bank's body behind them, whole from crown to foot.
    for (let at = rise * 0.62; at > -s * 0.4; at -= s * 0.6)
      out.push({ x, y: foot - at, r: s * 0.56, z: -s * 0.35 });
    // Buds swelling out of the crown.
    for (let k = 0; k < 2; k++) {
      const turn = (r() - 0.5) * 2.4;
      const bud = crown * (0.38 + r() * 0.26);
      add(Math.sin(turn) * crown * 0.8, y - Math.cos(turn) * crown * 0.72, bud);
    }
    // Down the bank they lie wider and nearer.
    while (y < foot + s * 0.3) {
      const size = s * (0.46 + 0.6 * r() ** 1.6);
      y += size * (0.6 + r() * 0.3);
      add((r() - 0.5) * s * 0.7, y, size);
    }
  }
  return out;
}

/** Paint one bank from `x0` to `x1`. */
export function cloudBank(
  c: Ctx,
  bank: CloudBank,
  light: CloudLight,
  x0: number,
  x1: number,
) {
  const { s, near, seed, y, wander, heap } = bank;
  const billows = billowsOf(bank, x0, x1);
  // Each billow in every column it reaches, so a texel asks only a few.
  const wide = s;
  const columns = new Map<number, Billow[]>();
  for (const b of billows)
    for (
      let k = Math.floor((b.x - b.r) / wide);
      k <= Math.floor((b.x + b.r) / wide);
      k++
    )
      columns.set(k, [...(columns.get(k) ?? []), b]);
  const air = (col: RGB, most: number) =>
    mix(light.haze, col, most + (1 - most) * near);
  const sunny = air(light.cloudLit, 0.72),
    body = air(light.cloud, 0.6),
    shade = air(light.cloudShade, 0.3),
    mist = mix(shade, body, 0.55);
  // Low sun: from its side, a little up and a little toward us.
  const [lx, ly, lz] = [light.side * 0.66, -0.62, 0.42];
  const top = y - wander - s * 3.2 - (heap?.high ?? 0);
  const bottom = y + wander + s * 1.6;
  texture(c, x0, top, x1 - x0, bottom - top, CELL, (px, py) => {
    let sum = 0,
      nx = 0,
      ny = 0,
      nz = 0,
      cover = 0;
    for (const b of columns.get(Math.floor(px / wide)) ?? []) {
      const dx = (px - b.x) / b.r,
        dy = (py - b.y) / b.r;
      const d = dx * dx + dy * dy;
      if (d >= 1) continue;
      const up = Math.sqrt(1 - d);
      const w = Math.exp((b.z + up * b.r) / (s * 0.11));
      sum += w;
      nx += dx * w;
      ny += dy * w;
      nz += up * w;
      cover = Math.max(cover, clamp01((1 - Math.sqrt(d)) * b.r * 0.55));
    }
    const { foot, rise } = bankAt(bank, px);
    const below = clamp01((py - (foot - s * 0.7)) / (s * 1.9));
    if (!sum) return [0, 0, 0, 0];
    const facing = (nx * lx + ny * ly + nz * lz) / sum;
    const grain =
      (fbm(px / (s * 0.3), py / (s * 0.24), seed + 9, 3) - 0.5) * 0.3;
    // High on the bank the sun reaches; its lower half is in its own shade.
    const high = clamp01((foot - py) / rise);
    const light01 = clamp01(0.42 + facing * 0.52 + (high - 0.5) * 0.34 + grain);
    let col = mix(shade, body, smooth(light01 / 0.55));
    col = mix(col, sunny, smooth((light01 - 0.5) / 0.48) * 0.92);
    col = mix(col, mist, smooth(below * 1.25) * 0.9);
    // A run's foot melts late, over the next bank; a heap's at once: it
    // lies in the air, on nothing.
    const [melts, over] = heap ? [0.05, 0.75] : [0.55, 0.45];
    const end = heap?.thins
      ? 1 - smooth((Math.abs(px - heap.x) / heap.half - 0.7) / 0.36)
      : 1;
    const solid = cover * end * (1 - smooth((below - melts) / over));
    return [...col, 255 * solid] as [number, number, number, number];
  });
}

/** Long soft veils of mist lying in the hollows, tying bank to bank. */
function veils(c: Ctx, bank: CloudBank, light: CloudLight, w: number) {
  const r = rng(bank.seed + 41);
  const { s, near } = bank;
  const pale = mix(light.haze, light.cloudLit, 0.3 + near * 0.1);
  for (let x = r() * s * 3; x < w; x += s * (2.4 + r() * 3.4)) {
    const len = s * (2.6 + r() * 3.6);
    const at = bankAt(bank, x).foot + (0.2 + r() * 0.9) * s;
    blob(c, x, at, len, s * (0.3 + r() * 0.3), pale, 0.26);
    blob(c, x + len * 0.25, at - s * 0.08, len * 0.6, s * 0.14, pale, 0.3);
  }
}

/** The banks from the horizon at `hy` down to `bottom`, far to near. */
export function banksOf(hy: number, bottom: number, seed = 500): CloudBank[] {
  const rows = 9;
  return Array.from({ length: rows }, (_, i) => {
    const near = i / (rows - 1);
    const depth = (k: number) =>
      hy + 5 + (bottom - hy) * (k / (rows - 1)) ** 1.6;
    return {
      y: depth(i),
      // Far enough to break any row's line, never past its neighbour's.
      wander: (depth(i + 1) - depth(i)) * 0.42,
      s: 9 + 52 * near ** 1.15,
      near,
      seed: seed + i * 97,
    };
  });
}

/** The bank before everything, along the picture's foot at `y`: what stands
 *  in the sea rises out of it. */
export const frontBank = (y: number): CloudBank => ({
  y: y + 30,
  wander: 8,
  s: 27,
  near: 1,
  seed: 1723,
});

/**
 * One heap of cloud on a foot at `cy`, about `3 * s` wide and `s` tall: round
 * the foot of what stands in the sea, or alone in the sky. `near` as a bank's.
 */
export function cotton(
  c: Ctx,
  cx: number,
  cy: number,
  s: number,
  seed: number,
  light: CloudLight,
  near = 0.5,
) {
  const half = s * 1.45;
  const billow = s * 0.42;
  cloudBank(
    c,
    {
      y: cy - billow * 0.4,
      wander: 0,
      s: billow,
      near,
      seed,
      loose: 1,
      heap: { x: cx, half, high: s * 0.8 },
    },
    light,
    cx - half - billow * 2,
    cx + half + billow * 2,
  );
}

/** One long low run of cloud, `w` wide, that a stone's hanging foot sinks in. */
export function wisp(
  c: Ctx,
  cx: number,
  cy: number,
  w: number,
  seed: number,
  light: CloudLight,
) {
  const s = 22;
  const half = w * 0.56;
  cloudBank(
    c,
    {
      y: cy + 4,
      wander: 12,
      s,
      near: 0.5,
      seed,
      loose: 1,
      heap: { x: cx, half, high: 46, thins: true },
    },
    light,
    cx - half - s * 2,
    cx + half + s * 2,
  );
}

/** The whole sea across `w`, from the horizon at `hy` to `bottom`. */
export function cloudSeaOf(
  c: Ctx,
  light: CloudLight,
  {
    hy,
    bottom,
    w,
    loose = 0,
  }: { hy: number; bottom: number; w: number; loose?: number },
) {
  const g = c.createLinearGradient(0, hy - 6, 0, bottom);
  const lie = (deep: number) =>
    mix(light.haze, mix(light.cloudShade, light.cloud, 0.4), deep);
  g.addColorStop(0, css(lie(0.2), 0));
  g.addColorStop(0.03, css(lie(0.2)));
  g.addColorStop(1, css(lie(0.85)));
  c.fillStyle = g;
  c.fillRect(0, hy - 6, w, bottom - hy + 6);
  for (const row of banksOf(hy, bottom)) {
    const bank = { ...row, loose };
    cloudBank(c, bank, light, 0, w);
    veils(c, bank, light, w);
  }
}
