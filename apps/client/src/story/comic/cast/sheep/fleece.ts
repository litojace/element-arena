/** Its wool: locks that lie over one another, lit from above. */
import { form, jitter, line, n, path } from "./brush";
import type { SheepLook } from "./look";

export interface Fleece {
  /** Its clip's name, once in a picture. */
  id: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** How many bulges go round its edge, and where the first one is. */
  puffs: number;
  phase?: number;
  /** A lock's size beside the look's own. */
  locks?: number;
  /** How much it is in the shade, 0 to 1. */
  dim?: number;
  /** The outline's weight. */
  width: number;
}

/** Its edge: bulges round an ellipse, no two the same size. */
function edge({ cx, cy, rx, ry, puffs, phase = 0 }: Fleece, tufts: boolean) {
  const points = Array.from({ length: puffs }, (_, i) => {
    const turn = phase + ((i + jitter(i, puffs) * 0.16) / puffs) * Math.PI * 2;
    return [cx + rx * Math.cos(turn), cy + ry * Math.sin(turn)] as const;
  });
  const arcs = points.map(([x, y], i) => {
    const [x0, y0] = points[(i + puffs - 1) % puffs],
      far = Math.hypot(x - x0, y - y0);
    if (!tufts) {
      const r = n(far * 0.55);
      return `A${r} ${r} 0 0 1 ${n(x)} ${n(y)}`;
    }
    // A tuft leans the way the wool falls: out, then back to its tip.
    const ox = (y - y0) / far,
      oy = -(x - x0) / far,
      out = far * 0.5;
    const near = (k: number, o: number) =>
      `${n(x0 + (x - x0) * k + ox * out * o)} ${n(y0 + (y - y0) * k + oy * out * o)}`;
    return `C${near(0.05, 0.95)} ${near(0.85, 1.15)} ${n(x)} ${n(y)}`;
  });
  const [x, y] = points[puffs - 1];
  return `M${n(x)} ${n(y)}${arcs.join("")}Z`;
}

/** One curl: a round lock, wound in on itself. */
function curl(x: number, y: number, r: number, turn: number, k: SheepLook) {
  const u = (v: number) => n(v * r);
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)})">${path(
    `M${u(-1)} ${u(0.24)}A${u(1)} ${u(1)} 0 1 0 ${u(1)} ${u(0.24)}A${u(1)} ${u(1)} 0 1 0 ${u(-1)} ${u(0.24)}Z`,
    k.wool.under,
    'opacity=".34"',
  )}<circle r="${n(r)}" fill="url(#lock)"/>${line(
    `M${u(-0.74)} ${u(0.5)}A${u(0.82)} ${u(0.82)} 0 1 1 ${u(0.66)} ${u(0.42)}A${u(0.5)} ${u(0.5)} 0 1 1 ${u(-0.22)} ${u(0.02)}A${u(0.25)} ${u(0.25)} 0 0 1 ${u(0.24)} ${u(0.02)}`,
    k.wool.curl,
    1.15,
    'opacity=".8"',
  )}${line(
    `M${u(-0.56)} ${u(-0.42)}A${u(0.7)} ${u(0.7)} 0 0 1 ${u(0.3)} ${u(-0.62)}`,
    k.wool.light,
    1.5,
  )}</g>`;
}
/** One tuft: a full lock that falls to a soft tip. */
function tuft(x: number, y: number, r: number, turn: number, k: SheepLook) {
  const u = (v: number) => n(v * r);
  const shape = (dy: number) =>
    `M${u(-0.95)} ${u(-0.1 + dy)}C${u(-0.95)} ${u(-1.1 + dy)} ${u(0.75)} ${u(-1.2 + dy)} ${u(0.98)} ${u(-0.15 + dy)}C${u(1.1)} ${u(0.55 + dy)} ${u(0.6)} ${u(1 + dy)} ${u(-0.12)} ${u(1.12 + dy)}C${u(0.02)} ${u(0.9 + dy)} ${u(0)} ${u(0.78 + dy)} ${u(-0.1)} ${u(0.7 + dy)}C${u(-0.6)} ${u(0.68 + dy)} ${u(-0.95)} ${u(0.4 + dy)} ${u(-0.95)} ${u(-0.1 + dy)}Z`;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)})">${path(shape(0.2), k.wool.under, 'opacity=".36"')}${path(shape(0), "url(#lock)")}${line(
    `M${u(0.62)} ${u(-0.25)}C${u(0.72)} ${u(0.3)} ${u(0.42)} ${u(0.72)} ${u(0.08)} ${u(0.9)}M${u(0.16)} ${u(-0.3)}C${u(0.26)} ${u(0.1)} ${u(0.12)} ${u(0.42)} ${u(-0.16)} ${u(0.52)}`,
    k.wool.curl,
    1,
    'opacity=".75"',
  )}${line(
    `M${u(-0.7)} ${u(-0.36)}C${u(-0.5)} ${u(-0.78)} ${u(0)} ${u(-0.84)} ${u(0.36)} ${u(-0.66)}`,
    k.wool.light,
    1.6,
  )}</g>`;
}

/** One lock alone, laid over what should sink into its wool. */
export const lock = (
  x: number,
  y: number,
  r: number,
  turn: number,
  k: SheepLook,
) => (k.wool.made === "tufts" ? tuft : curl)(x, y, r, turn, k);

export function fleece(f: Fleece, k: SheepLook) {
  const tufts = k.wool.made === "tufts",
    r = k.wool.lock * (f.locks ?? 1),
    draw = tufts ? tuft : curl;
  // Rows from the belly up, so each lies over the one below it.
  const rows = Math.ceil((2 * f.ry + r) / (r * 1.12)),
    across = Math.ceil((2 * f.rx + r) / (r * 1.5));
  let locks = "";
  for (let row = 0; row < rows; row++)
    for (let i = 0; i <= across; i++) {
      const at = row * 31 + i,
        x =
          f.cx +
          (i - across / 2 + (row % 2 ? 0.5 : 0)) * r * 1.5 +
          jitter(at, 1) * r * 0.16,
        y = f.cy + f.ry - row * r * 1.12 + jitter(at, 2) * r * 0.16;
      const out =
        ((x - f.cx) / (f.rx + r)) ** 2 + ((y - f.cy) / (f.ry + r)) ** 2;
      if (out > 1) continue;
      locks += draw(x, y, r * (1 + jitter(at, 3) * 0.1), jitter(at, 4) * 16, k);
    }
  const box = `x="${n(f.cx - f.rx * 1.3)}" y="${n(f.cy - f.ry * 1.4)}" width="${n(f.rx * 2.6)}" height="${n(f.ry * 2.8)}"`;
  // (On a tail or a cuff a tuft is too small to lean.)
  const d = edge(f, tufts && f.rx > 8);
  return form(
    f.id,
    d,
    k.wool.mid,
    `${locks}<rect ${box} fill="url(#under)"/><rect ${box} fill="${k.wool.under}" opacity="${f.dim ?? 0}"/>${line(d, k.wool.light, 2.9, 'opacity=".55"')}`,
    k.ink,
    f.width,
  );
}
