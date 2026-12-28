// A boss's breath, painted as softly as the clouds: a thin jet out of each
// nostril, joining, opening, curling over once and dissolving. Its thickness
// at each place makes its feathered edge and its own shade.
// Cragmuff snorts it, Snoozaku snores it.
type Spot = { x: number; y: number; unit: number };
export interface Breath {
  /** From where it leaves him to the middle of its curl: across and down. */
  way: readonly [number, number];
  /** How wide it is there. */
  wide: number;
  /** Which way the light comes from: across and down. */
  light: readonly [number, number];
  /** How much it hides: 1 a thick cloud, 0.4 a light puff. */
  strong: number;
  tones: Tones;
}
type Color = readonly [number, number, number];
/** Its colors from its shaded side to its lit crest, as the light where he is makes them. */
export type Tones = readonly [Color, Color, Color];
export const SUNNY: Tones = [
    [176, 146, 180],
    [240, 214, 200],
    [255, 250, 236],
  ],
  MOONLIT: Tones = [
    [108, 108, 200],
    [184, 194, 244],
    [248, 250, 255],
  ];

const hash = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** Slow noise, -1 to 1. */
function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = smooth(0, 1, x - i),
    v = smooth(0, 1, y - j),
    top = hash(i, j) * (1 - u) + hash(i + 1, j) * u,
    under = hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u;
  return 2 * (top * (1 - v) + under * v) - 1;
}

/** One place along the breath: where, how wide it is there, how much of it is left. */
type Bead = [x: number, y: number, wide: number, left: number];
/** The way it takes, in units from the first nostril. */
function wayOf(starts: [number, number][], { way: [dx, dy], wide }: Breath) {
  const beads: Bead[] = [],
    join = 0.42,
    turnR = wide * 0.36,
    side = Math.sign(dx);
  const main = (t: number): [number, number] => [dx * t, dy * t ** 1.3];
  for (const [x, y] of starts)
    for (let t = 0; t <= 1; t += 0.03) {
      const [jx, jy] = main(join);
      beads.push([
        x + (jx - x) * t,
        y + (jy - y) * t ** 1.3,
        wide * (0.022 + 0.1 * t ** 1.3),
        0.92,
      ]);
    }
  for (let t = join; t <= 1; t += 0.02) {
    const open = (t - join) / (1 - join);
    beads.push([...main(t), wide * (0.12 + 0.19 * open), 0.95]);
  }
  // Then up, over and back in, thinner and thinner.
  const [ex, ey] = main(1);
  for (let t = 0; t <= 1; t += 0.02) {
    const a = Math.PI * (0.5 - 1.08 * t),
      r = turnR * (1.1 - 0.5 * t);
    beads.push([
      ex + side * (r * Math.cos(a) * 1.25 + turnR * 0.25),
      ey - turnR * 1.05 + r * Math.sin(a),
      wide * (0.31 - 0.2 * t),
      0.95 - 0.85 * t,
    ]);
  }
  return beads;
}

export function breathe(
  c: CanvasRenderingContext2D,
  nostrils: Spot[],
  breath: Breath,
) {
  const [{ x, y, unit }] = nostrils,
    { wide, light, strong, tones } = breath;
  const beads = wayOf(
    nostrils.map((n) => [(n.x - x) / unit, (n.y - y) / unit]),
    breath,
  );
  const pad = wide * 0.55,
    left = Math.min(...beads.map(([bx]) => bx)) - pad,
    top = Math.min(...beads.map(([, by]) => by)) - pad,
    w = Math.ceil((Math.max(...beads.map(([bx]) => bx)) + pad - left) * unit),
    h = Math.ceil((Math.max(...beads.map(([, by]) => by)) + pad - top) * unit);
  // How thick it is at each place, over 0 inside it, and how much is left there.
  const thick = new Float32Array(w * h),
    remains = new Float32Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const px = left + i / unit,
        py = top + j / unit,
        n = px / wide,
        m = py / wide,
        qx = px + wide * 0.05 * noise(n * 4, m * 4),
        qy = py + wide * 0.05 * noise(n * 4 + 9, m * 4 + 9);
      let best = -1,
        sum = 0,
        weight = 1e-6;
      for (const [bx, by, bw, rest] of beads) {
        const d = bw - Math.hypot(qx - bx, qy - by),
          share = Math.exp((d / wide) * 26);
        if (d > best) best = d;
        sum += rest * share;
        weight += share;
      }
      const puff =
          0.6 * noise(n * 6 + 3, m * 6) + 0.3 * noise(n * 13, m * 13 + 5),
        loose = smooth(0.02, 0.2, best / wide + 0.12);
      thick[j * w + i] = best / wide + 0.05 * puff * loose;
      remains[j * w + i] = sum / weight;
    }
  const at = (i: number, j: number) =>
    i < 0 || j < 0 || i >= w || j >= h
      ? -1
      : thick[Math.round(j) * w + Math.round(i)];
  const cloud = new OffscreenCanvas(w, h),
    d = cloud.getContext("2d");
  if (!d) throw new Error(`breath: no canvas of ${w}x${h}`);
  const image = d.createImageData(w, h),
    long = Math.hypot(...light);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = j * w + i,
        here = thick[k];
      if (here < -0.08) continue;
      // What the light must come through on its way here.
      let through = 0;
      for (let s = 1; s <= 6; s++) {
        const far = wide * unit * 0.022 * 1.6 ** s;
        through +=
          Math.max(
            0,
            at(
              Math.min(w - 1, Math.max(0, i + (light[0] / long) * far)),
              Math.min(h - 1, Math.max(0, j + (light[1] / long) * far)),
            ) -
              here * 0.7,
          ) /
          1.3 ** s;
      }
      const key = Math.exp(-through * 5.5),
        low = smooth(0, 0.5, key),
        high = smooth(0.4, 0.95, key);
      for (let q = 0; q < 3; q++) {
        const shade = tones[0][q] + (tones[1][q] - tones[0][q]) * low;
        image.data[k * 4 + q] = shade + (tones[2][q] - shade) * high;
      }
      image.data[k * 4 + 3] =
        255 * strong * smooth(-0.035, 0.075, here) * Math.min(1, remains[k]);
    }
  d.putImageData(image, 0, 0);
  c.drawImage(cloud, x + left * unit, y + top * unit);
}
