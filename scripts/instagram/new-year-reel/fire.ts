/**
 * Fire that burns: a field of heat rising through noise, painted pixel by
 * pixel for the moment `t`, so tongues tear off, thin out and go. The same
 * moment always gives the same fire (four browsers paint the film).
 */
import {
  canvas,
  clamp01,
  ellipse,
  glow,
  hash,
  lerp,
  type G,
} from "../christmas-reel/kit";

/** Smooth noise over a plane, 0..1. */
function noise(x: number, y: number, salt: number) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const fx = x - ix,
    fy = y - iy;
  const u = fx * fx * (3 - 2 * fx),
    v = fy * fy * (3 - 2 * fy);
  const at = (a: number, b: number) => hash(a + b * 57, salt);
  return lerp(
    lerp(at(ix, iy), at(ix + 1, iy), u),
    lerp(at(ix, iy + 1), at(ix + 1, iy + 1), u),
    v,
  );
}
/** Heat to color: deep red at the edge, orange, gold, a pale heart. */
const RAMP: [number, number, number, number, number][] = [
  [0.0, 196, 40, 14, 0],
  [0.1, 214, 52, 16, 0.82],
  [0.26, 244, 96, 22, 0.97],
  [0.46, 255, 152, 38, 1],
  [0.68, 255, 208, 82, 1],
  [0.9, 255, 246, 196, 1],
  [1.01, 255, 252, 232, 1],
];
function color(h: number) {
  let i = 0;
  while (i + 2 < RAMP.length && RAMP[i + 1][0] <= h) i++;
  const a = RAMP[i],
    b = RAMP[i + 1];
  const k = clamp01((h - a[0]) / (b[0] - a[0]));
  return [1, 2, 3, 4].map((n) => lerp(a[n], b[n], k));
}
const LUT = Array.from({ length: 256 }, (_, i) => color(i / 255));

const GW = 84,
  GH = 140;
const grid = canvas(GW, GH);

/**
 * A fire with its foot at (x, y), `w` wide at its belly and about `h` tall,
 * leaning `lean` px at its top; `turn` 0 burns up, Math.PI burns down (a
 * rocket's jet). `fast` is how quickly it climbs.
 */
export function fire(
  g: G,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  o: { lean?: number; turn?: number; fast?: number; salt?: number } = {},
) {
  if (w < 1 || h < 1) return;
  const { lean = 0, turn = 0, fast = 2.6, salt = 1 } = o;
  const d = grid.g.createImageData(GW, GH);
  for (let j = 0; j < GH; j++) {
    // 0 at the foot, 1 at the top of the room it has.
    const up = 1 - (j + 0.5) / GH;
    for (let i = 0; i < GW; i++) {
      let u = ((i + 0.5) / GW) * 2 - 1;
      // The whole flame sways more the higher, and curls at its edges.
      u -=
        0.95 *
        up ** 1.2 *
        (noise(up * 1.5 - t * fast * 0.8, 3.1, salt + 9) - 0.5);
      u +=
        0.8 *
        up ** 0.8 *
        (noise(u * 2.4 + 7, up * 3.1 - t * fast * 1.3, salt) - 0.5);
      // Its shape: a round foot, a full belly, a drawn-out point.
      const wide =
        up < 0.24
          ? 0.6 * Math.sqrt(clamp01(1 - (1 - up / 0.24) ** 2))
          : 0.6 * (1 - (up - 0.24) / 0.8) ** 0.8;
      const edge = 1 - Math.abs(u) / Math.max(0.02, wide);
      const n1 = noise(u * 3.4 + 11, up * 2.6 - t * fast * 1.7, salt + 1),
        n2 = noise(u * 7.1 + 5, up * 5.6 - t * fast * 2.7, salt + 2);
      const n = 0.62 * n1 + 0.38 * n2;
      // The higher, the more the noise eats into it: tongues tear off.
      const heat =
        1.16 * Math.sign(edge) * Math.abs(edge) ** 0.85 * (1 - 0.5 * up) -
        (0.34 + 1.15 * up) * clamp01(n * 1.5 - 0.36);
      const c = LUT[Math.round(clamp01(heat) * 255)];
      const at = (j * GW + i) * 4;
      d.data[at] = c[0];
      d.data[at + 1] = c[1];
      d.data[at + 2] = c[2];
      d.data[at + 3] = c[3] * 255;
    }
  }
  grid.g.putImageData(d, 0, 0);
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.transform(1, 0, -lean / h, 1, 0, 0);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(grid.c, -w * 0.8, -h, w * 1.6, h * 1.02);
  g.restore();
}

/** A fire's light on what is round it: gold laid over (not added), so pale
 *  snow turns warm instead of burning out to white. */
export function firelight(g: G, x: number, y: number, r: number, k: number) {
  if (k <= 0) return;
  const f = g.createRadialGradient(x, y, 0, x, y, r);
  f.addColorStop(0, `rgba(255,186,92,${k})`);
  f.addColorStop(0.4, `rgba(255,164,78,${k * 0.5})`);
  f.addColorStop(1, "rgba(255,140,60,0)");
  g.fillStyle = f;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Embers leaving a fire: each is born at its foot's middle, wavers up and
 *  goes out. `from` says where the fire was, and how strong (0 to 1). */
export function embers(
  g: G,
  t: number,
  from: (born: number) => { x: number; y: number; k: number },
  { rate = 26, life = 0.95, rise = 210, salt = 1 } = {},
) {
  g.save();
  for (let j = Math.floor((t - life) * rate); j <= Math.floor(t * rate); j++) {
    const born = j / rate + 0.02 * hash(j, salt);
    const mine = life * (0.5 + 0.5 * hash(j, salt + 1));
    const age = (t - born) / mine;
    if (age < 0 || age >= 1) continue;
    const a = from(born);
    if (hash(j, salt + 2) > a.k) continue;
    const s = t - born;
    const px =
      a.x +
      (hash(j, salt + 3) - 0.5) * 34 +
      (hash(j, salt + 4) - 0.5) * 90 * s +
      7 * Math.sin(s * 9 + j);
    const py = a.y - 20 - rise * s * (0.6 + 0.6 * hash(j, salt + 5));
    const r = (1.5 + 1.7 * hash(j, salt + 6)) * (1 - 0.5 * age);
    const al = clamp01(age / 0.12) * (1 - age);
    glow(g, px, py, r * 5, "255,130,40", 0.5 * al);
    ellipse(
      g,
      px,
      py,
      r,
      r,
      `rgba(255,${Math.round(214 - 90 * age)},96,${al})`,
    );
  }
  g.restore();
}
