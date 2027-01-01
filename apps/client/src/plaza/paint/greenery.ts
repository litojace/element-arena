/**
 * The painted Plaza's trees, bushes and boulders, for the story comic's Plaza,
 * in the dens' look: crowns of leaf clumps shaded as masses, lit on
 * the top left and deep underneath, broken into clumps by noise; pines in
 * tiers of needle tufts; bark with grain; stones with facets and lichen.
 *
 * Each is painted into the same box as the drawing it replaces (gfx.ts
 * canopy, trunk, pine, bush, rock: the same size, anchor and leaf layout),
 * so a tree stands, sways and sorts in depth as before. The rim round each
 * is the Plaza's tree pen, `rim()` (hub-art/tree-line.ts, owner 6 Dec:
 * 0.6), filled a little past each clump as before, now a warm brown.
 */
import { rim } from "../../hub-art/tree-line";
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hex,
  inkCss,
  litFrom,
  mix,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
  type RGBA,
} from "./brush";

/** A crown's colours: deep inside, the mass, its lit top; fruit or bloom. */
interface Leaves {
  deep: RGB;
  mid: RGB;
  lit: RGB;
}
/**
 * The Plaza's leaves, one per palette gfx.ts names (PALS): the same
 * families, calmer and more natural, as in the dens' and the Vale's trees.
 */
export const LEAVES: Record<string, Leaves> = {
  green: { deep: hex("#2c5a2c"), mid: hex("#5a943f"), lit: hex("#b2d06e") },
  mint: { deep: hex("#1c5547"), mid: hex("#3c9173"), lit: hex("#a2d8b4") },
  deep: { deep: hex("#22492a"), mid: hex("#437a3a"), lit: hex("#8db861") },
  autumn: { deep: hex("#86391a"), mid: hex("#cf7a2c"), lit: hex("#f6c766") },
  cherry: { deep: hex("#b0577e"), mid: hex("#e99dbb"), lit: hex("#fde4ee") },
  lime: { deep: hex("#46732a"), mid: hex("#8bbb46"), lit: hex("#dcee93") },
};

const BARK = { lit: hex("#9c7049"), mid: hex("#74502f"), deep: hex("#4a3220") };
const BIRCH = {
  lit: hex("#f6f1e4"),
  mid: hex("#dcd3c0"),
  deep: hex("#a79c86"),
};
const STONE = {
  lit: hex("#c9c8bc"),
  mid: hex("#94958c"),
  deep: hex("#5c5d58"),
};
const MOSS: RGB = hex("#7d9548");

/** A disc of leaves: x, y and radius. */
type Disc = [number, number, number];

/** The current path: every disc, grown by `grow`. */
function discs(c: Ctx, list: readonly Disc[], grow = 0) {
  c.beginPath();
  for (const [x, y, r] of list) {
    c.moveTo(x + r + grow, y);
    c.arc(x, y, r + grow, 0, Math.PI * 2);
  }
}

/**
 * A crown of leaves over `lobes`: each lobe a big clump scalloped at its
 * edge by smaller ones packed close, a warm rim `rimW` past the whole,
 * then shaded per texel as masses (the Vale's round tree, lit from the top
 * left here). `seed` keeps the clumps the same every time.
 */
/** A sprite's box in its own units, round its anchor. */
interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}

function crown(
  c: Ctx,
  lobes: readonly Disc[],
  leaves: Leaves,
  seed: number,
  rimW: number,
  height: number,
  within: Box,
) {
  const r = rng(seed * 7 + 3);
  const list: Disc[] = [];
  for (const [lx, ly, lr] of lobes) {
    list.push([lx, ly, lr * 0.8]);
    const n = Math.max(7, Math.round(lr / 4.2));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.35;
      list.push([
        lx + Math.cos(a) * lr * 0.64,
        ly + Math.sin(a) * lr * 0.6,
        lr * (0.3 + r() * 0.07),
      ]);
    }
  }
  // Every clump, rim and all, inside the sprite's box: one that reached
  // past it was cut flat at the box's edge.
  const edge = rimW + 1;
  for (const d of list) {
    d[0] = Math.min(
      within.r - d[2] - edge,
      Math.max(within.l + d[2] + edge, d[0]),
    );
    d[1] = Math.min(
      within.b - d[2] - edge,
      Math.max(within.t + d[2] + edge, d[1]),
    );
  }
  discs(c, list, rimW);
  c.fillStyle = inkCss(0.62);
  c.fill();
  discs(c, list);
  c.fillStyle = css(leaves.deep);
  c.fill();
  const xs = list.map((d) => d[0]),
    ys = list.map((d) => d[1]),
    pad = Math.max(...list.map((d) => d[2])) + 2;
  const box = {
    x: Math.min(...xs) - pad,
    y: Math.min(...ys) - pad,
    w: Math.max(...xs) - Math.min(...xs) + pad * 2,
    h: Math.max(...ys) - Math.min(...ys) + pad * 2,
  };
  const top = box.y;
  // The crown as a heap of round clumps (every disc a dome, the higher
  // in the crown the nearer the sky): the dome on top at a texel says
  // which way it faces; one above and to the sun's side throws its shade.
  const domes = list;
  // Which domes reach each cell of a coarse grid, so a texel only looks
  // at the few that can be under it.
  const CELL = 8;
  const grid = new Map<number, number[]>();
  const cellKey = (gx: number, gy: number) => gx * 4096 + gy;
  domes.forEach(([dx0, dy0, rad], i) => {
    for (
      let gx = Math.floor((dx0 - rad) / CELL);
      gx <= Math.floor((dx0 + rad) / CELL);
      gx++
    )
      for (
        let gy = Math.floor((dy0 - rad) / CELL);
        gy <= Math.floor((dy0 + rad) / CELL);
        gy++
      ) {
        const k = cellKey(gx, gy);
        const at = grid.get(k);
        if (at) at.push(i);
        else grid.set(k, [i]);
      }
  });
  const topAt = (x: number, y: number) => {
    let best = -1e9,
      k = -1;
    for (const i of grid.get(
      cellKey(Math.floor(x / CELL), Math.floor(y / CELL)),
    ) ?? []) {
      const [dx0, dy0, rad] = domes[i];
      const d2 = ((x - dx0) ** 2 + (y - dy0) ** 2) / (rad * rad);
      if (d2 >= 1) continue;
      const z = Math.sqrt(1 - d2) * rad - (dy0 - top) * 0.25;
      if (z > best) {
        best = z;
        k = i;
      }
    }
    return [k, best] as const;
  };
  discs(c, list);
  grain(c, box, 0.5, (tx, ty) => {
    const [k, z] = topAt(tx, ty);
    if (k < 0) return [...leaves.deep, 255] as RGBA;
    const [dx0, dy0, rad] = domes[k];
    const u = (tx - dx0) / rad,
      v = (ty - dy0) / rad;
    // Shade cast by the clump up and to the left, where it stands higher.
    const [k2, z2] = topAt(tx - 3.2, ty - 4);
    const cast = k2 >= 0 && k2 !== k && z2 > z + 1.5 ? 0.22 : 0;
    // Leaf clusters, embossed a little: lit toward the sun.
    const here = fbm(tx / 4.5, ty / 3.8, seed + 3, 3);
    const sun = fbm((tx - 1.4) / 4.5, (ty - 1.4) / 3.8, seed + 3, 3);
    const leaf = (here - 0.5) * 0.3 + (here - sun) * 0.7;
    // The whole crown darker underneath, where the sky doesn't reach.
    const under = clamp01((ty - top) / height - 0.5) * 0.45;
    const light = clamp01(litFrom(u, v) * 1.05 + leaf - under - cast);
    const col =
      light < 0.42
        ? mix(leaves.deep, leaves.mid, light / 0.42)
        : mix(leaves.mid, leaves.lit, ((light - 0.42) / 0.58) ** 1.25);
    return [...col, 255] as RGBA;
  });
  // Leaves: small dabs over the masses, lighter than the mass where the
  // sun reaches, darker in the shade, so the crown reads as leaves.
  const lr = rng(seed * 11 + 9);
  c.save();
  discs(c, list);
  c.clip();
  const n = Math.round((box.w * box.h) / 9);
  for (let i = 0; i < n; i++) {
    const x = box.x + lr() * box.w,
      y = box.y + lr() * box.h;
    const [k] = topAt(x, y);
    if (k < 0) continue;
    const [dx0, dy0, rad] = domes[k];
    const under = clamp01((y - top) / height - 0.5) * 0.45;
    const light = clamp01(
      litFrom((x - dx0) / rad, (y - dy0) / rad) - under + (lr() - 0.5) * 0.5,
    );
    const col =
      light > 0.5
        ? mix(leaves.mid, leaves.lit, (light - 0.5) * 2)
        : mix(leaves.deep, leaves.mid, light * 1.6);
    c.fillStyle = css(col, 0.85);
    c.beginPath();
    c.ellipse(
      x,
      y,
      1.6 + lr() * 1.4,
      1 + lr() * 0.8,
      -0.5 + (lr() - 0.5) * 1.2,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  c.restore();
  return list;
}

/** A round fruit on a branch: shaded, with a glint toward the sun. */
function fruit(c: Ctx, x: number, y: number, r: number, col: RGB) {
  c.fillStyle = inkCss(0.5);
  c.beginPath();
  c.arc(x, y, r + 0.7, 0, Math.PI * 2);
  c.fill();
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, 0, x, y, r);
  g.addColorStop(0, css(tone(col, 0.35)));
  g.addColorStop(0.6, css(col));
  g.addColorStop(1, css(tone(col, -0.35)));
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "rgba(255,250,235,.8)";
  c.beginPath();
  c.arc(x - r * 0.38, y - r * 0.4, r * 0.24, 0, Math.PI * 2);
  c.fill();
}

/** A point inside the crown, toward its lit side if `lit`. */
function inside(list: readonly Disc[], r: () => number, lit = false) {
  for (let k = 0; k < 20; k++) {
    const [x, y, rad] = list[Math.floor(r() * list.length)];
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r()) * rad * 0.8;
    const px = x + Math.cos(a) * d,
      py = y + Math.sin(a) * d;
    if (!lit || Math.cos(a) + Math.sin(a) < 0.4) return [px, py] as const;
  }
  const [x, y] = list[0];
  return [x, y] as const;
}

/**
 * A tree's crown, `w` wide (gfx.ts canopy: the same ten lobes, jittered
 * by the same seed, in the same box), with its fruit or blossom.
 */
export function canopy(
  c: Ctx,
  pal: string,
  w: number,
  sd: number,
  fruitCol?: string,
) {
  const leaves = LEAVES[pal] ?? LEAVES.green;
  const H = w * 0.88;
  const j = rng(sd);
  const lobes: Disc[] = (
    [
      [0, -0.5, 0.34],
      [-0.29, -0.36, 0.25],
      [0.29, -0.38, 0.25],
      [-0.09, -0.72, 0.27],
      [0.16, -0.67, 0.23],
      [-0.2, -0.17, 0.22],
      [0.21, -0.19, 0.22],
      [0, -0.15, 0.25],
      [-0.33, -0.58, 0.17],
      [0.34, -0.6, 0.16],
    ] as const
  ).map(([x, y, r]) => [
    x * w + (j() - 0.5) * w * 0.05,
    y * H + (j() - 0.5) * H * 0.05,
    r * w * (0.92 + j() * 0.16),
  ]);
  const list = crown(c, lobes, leaves, sd, rim(2.6), H, {
    l: -(w + 24) / 2,
    r: (w + 24) / 2,
    t: -(H + 12),
    b: 12,
  });
  const r = rng(sd * 13 + 1);
  if (pal === "cherry") {
    // Blossom in sprays, white and pink, thicker on the lit side.
    for (let i = 0; i < 140; i++) {
      const [x, y] = inside(list, r, i % 3 !== 0);
      const col = r() < 0.45 ? hex("#fff6fa") : hex("#ff9fc6");
      c.fillStyle = css(tone(col, (r() - 0.5) * 0.25), 0.9);
      c.beginPath();
      c.arc(x, y, 1 + r() * 1.3, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (fruitCol)
    for (let i = 0; i < 13; i++) {
      const [x, y] = inside(list, r);
      fruit(c, x, y, 4.4 + r() * 1.2, hex(fruitCol));
    }
}

/** A trunk `h` tall (gfx.ts trunk: the same shape and its one limb). */
export function trunk(c: Ctx, h: number, birch: number) {
  const B = birch ? BIRCH : BARK;
  const body: [number, number][] = [];
  // The trunk's outline, as gfx.ts draws it, flared at the foot.
  for (let k = 0; k <= 12; k++) {
    const t = k / 12;
    body.push([-11 + 5 * Math.sqrt(t) - 0 * t, 2 - (h + 2) * t]);
  }
  for (let k = 12; k >= 0; k--) {
    const t = k / 12;
    body.push([12 - 6 * Math.sqrt(t), 2 - (h + 2) * t]);
  }
  const limb: [number, number][] = [
    [-4, -h * 0.5],
    [-12, -h * 0.68],
    [-19, -h * 0.84],
    [-16, -h * 0.86],
    [-9, -h * 0.71],
    [-3, -h * 0.62],
  ];
  for (const shape of [limb, body]) {
    trace(c, shape);
    c.lineWidth = rim(1.6) * 2;
    c.strokeStyle = inkCss(0.7);
    c.lineJoin = "round";
    c.stroke();
  }
  for (const shape of [limb, body]) {
    trace(c, shape);
    grain(c, { x: -22, y: -h - 4, w: 40, h: h + 10 }, 0.5, (tx, ty) => {
      // Round: lit on the left of the trunk, shaded on the right.
      const half = 6 + 5 * clamp01((ty + h * 0.15) / (h * 0.3));
      const u = clamp01((tx + half) / (half * 2));
      const ridge = fbm(tx / 1.3, ty / 9, 7 + birch, 3) - 0.5;
      let col = mix(B.lit, B.deep, u ** 0.9);
      col = tone(col, ridge * (birch ? 0.15 : 0.45));
      if (birch) {
        // Birch's dark marks, across the trunk.
        const row = Math.floor(ty / 7);
        const inRow = Math.abs((((ty % 7) + 7) % 7) - 3.5) < 1;
        if (
          inRow &&
          hash01(row, 11) > 0.35 &&
          hash01(row, Math.floor(tx / 3) + 40) > 0.35
        )
          col = mix(col, hex("#4a4038"), 0.85);
      }
      return [...col, 255] as RGBA;
    });
  }
  // The foot in its own shade, where the grass meets it.
  trace(c, body);
  c.save();
  c.clip();
  const foot = c.createLinearGradient(0, -8, 0, 3);
  foot.addColorStop(0, "rgba(30,24,14,0)");
  foot.addColorStop(1, "rgba(30,24,14,.4)");
  c.fillStyle = foot;
  c.fillRect(-14, -8, 28, 12);
  c.restore();
}

/**
 * A pine `w` wide (gfx.ts pine: the same box): a straight trunk and
 * drooping boughs in tiers, each a clump of needle tufts, lit on the left,
 * deep on the right, a warm rim past the whole.
 */
export function pine(c: Ctx, w: number, sd: number) {
  const H = w * 1.55;
  const r = rng(sd * 31 + 7);
  const h = H + 4,
    y = 2;
  const tw = Math.max(3, w * 0.05);
  const bark = c.createLinearGradient(-tw, 0, tw, 0);
  bark.addColorStop(0, css(BARK.lit));
  bark.addColorStop(1, css(BARK.deep));
  c.fillStyle = bark;
  c.beginPath();
  c.moveTo(-tw, y + 1);
  c.lineTo(-tw * 0.3, y - h * 0.96);
  c.lineTo(tw * 0.3, y - h * 0.96);
  c.lineTo(tw, y + 1);
  c.closePath();
  c.fill();
  const tufts: [number, number, number, number][] = [];
  const tiers = Math.max(7, Math.round(h / 14));
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const by = y - h * (0.16 + 0.8 * t);
    const reach = (w / 2) * (0.92 * (1 - t) ** 0.85 + 0.1);
    for (const side of [-1, 1]) {
      const len = reach * (0.8 + r() * 0.25);
      const steps = Math.max(3, Math.round(len / 4));
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const bx = side * len * u;
        const dy = len * 0.24 * u * u + (r() - 0.5) * 2;
        const rad = (4.6 + 3.4 * (1 - u)) * (0.85 + r() * 0.3) * (1 - t * 0.3);
        const light = clamp01(
          0.5 - side * 0.34 * u - (1 - u) * 0.1 + t * 0.15 + (r() - 0.5) * 0.2,
        );
        tufts.push([bx, by + dy, rad, light]);
      }
    }
  }
  for (let k = 0; k < 4; k++)
    tufts.push([
      (r() - 0.5) * 1.5,
      y - h * (0.97 + k * 0.012),
      3.4 - k * 0.5,
      0.6,
    ]);
  c.fillStyle = inkCss(0.6);
  for (const [tx, ty, rad] of tufts) {
    c.beginPath();
    c.arc(tx, ty, rad + rim(5) * 0.5, 0, Math.PI * 2);
    c.fill();
  }
  const deep = hex("#1d3f2a"),
    mid = hex("#336a43"),
    lit = hex("#77a45c");
  for (const pass of [0, 1])
    for (const [tx, ty, rad, light] of tufts) {
      const col =
        pass === 0
          ? mix(deep, mid, light)
          : light > 0.52
            ? mix(mid, lit, (light - 0.52) * 2.1)
            : null;
      if (!col) continue;
      c.fillStyle = css(col);
      c.beginPath();
      if (pass === 0) c.arc(tx, ty, rad, 0, Math.PI * 2);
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
  // Needles: fine dark strokes down each tuft's shaded side.
  c.lineWidth = 0.6;
  for (const [tx, ty, rad, light] of tufts) {
    if (light > 0.6) continue;
    c.strokeStyle = css(deep, 0.5);
    c.beginPath();
    c.moveTo(tx + rad * 0.1, ty);
    c.lineTo(tx + rad * 0.5, ty + rad * 0.6);
    c.stroke();
  }
}

/**
 * A bush `w` wide (gfx.ts bush: the same five lobes in the same box), its
 * flowers or roses in clusters toward the light.
 */
export function bush(c: Ctx, kind: string, sd: number, w = 70) {
  const flowering = kind === "flower" || kind === "rose";
  const leaves = LEAVES[flowering ? "deep" : kind] ?? LEAVES.green;
  const H = w * 0.66;
  const lobes: Disc[] = (
    [
      [0, -0.45, 0.34],
      [-0.3, -0.3, 0.26],
      [0.3, -0.32, 0.26],
      [-0.12, -0.62, 0.24],
      [0.16, -0.6, 0.22],
    ] as const
  ).map(([x, y, r]) => [x * w, y * H + 3, r * w]);
  const list = crown(c, lobes, leaves, sd, rim(2.2), H, {
    l: -(w + 16) / 2,
    r: (w + 16) / 2,
    t: -(w * 0.75 + 6),
    b: 8,
  });
  if (!flowering) return;
  const r = rng(sd * 17 + 5);
  const cols =
    kind === "rose"
      ? [hex("#e8476a"), hex("#ff8fa8"), hex("#c9304f")]
      : [hex("#fff8ee"), hex("#ffd65b"), hex("#ff9bd2"), hex("#c9a3ff")];
  for (let i = 0; i < 16; i++) {
    const [px, py] = inside(list, r, true);
    const col = cols[i % cols.length];
    for (let k = 0; k < 5; k++) {
      const a = k * 1.256 + r() * 0.3;
      c.fillStyle = css(tone(col, -0.12));
      c.beginPath();
      c.arc(px + Math.cos(a) * 2.6, py + Math.sin(a) * 2.6 + 0.4, 2.3, 0, 7);
      c.fill();
      c.fillStyle = css(col);
      c.beginPath();
      c.arc(
        px + Math.cos(a) * 2.6 - 0.3,
        py + Math.sin(a) * 2.6 - 0.3,
        1.9,
        0,
        7,
      );
      c.fill();
    }
    c.fillStyle = css(hex("#e8a92a"));
    c.beginPath();
    c.arc(px, py, 1.4, 0, 7);
    c.fill();
  }
}

/** A boulder `w` wide (gfx.ts rock: the same box): facets, grain, lichen. */
export function rock(c: Ctx, sd: number, w = 46) {
  const r = rng(sd * 5 + 2);
  const pts: [number, number][] = [[-w / 2, 0]];
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI,
      rad = (w / 2) * (0.8 + r() * 0.25);
    pts.push([Math.cos(a) * rad, Math.sin(a) * rad * (0.95 + r() * 0.2) - 2]);
  }
  pts.push([w / 2, 0]);
  for (let k = 1; k < 6; k++)
    pts.push([w / 2 - (w * k) / 6, 3 * Math.sin((k / 6) * Math.PI)]);
  trace(c, pts);
  c.lineWidth = rim(2) * 2;
  c.strokeStyle = inkCss(0.7);
  c.lineJoin = "round";
  c.stroke();
  trace(c, pts);
  grain(
    c,
    { x: -w / 2 - 2, y: -w * 0.62, w: w + 4, h: w * 0.7 },
    0.5,
    (tx, ty) => {
      const u = tx / (w / 2),
        v = (ty + w * 0.22) / (w * 0.3);
      const facet = Math.floor(
        (u + fbm(tx / (w * 0.3), ty / (w * 0.3), sd, 2) * 0.8) * 2.4,
      );
      const light = 0.12 - u * 0.4 - v * 0.2 + (hash01(facet, sd) - 0.5) * 0.28;
      let col =
        light > 0
          ? mix(STONE.mid, STONE.lit, clamp01(light * 1.6))
          : mix(STONE.mid, STONE.deep, clamp01(-light * 1.4));
      col = tone(col, (fbm(tx / 1.6, ty / 1.6, sd + 4, 2) - 0.5) * 0.22);
      // Lichen and moss on the top, where rain sits.
      if (v < -0.55 + fbm(tx / 6, 0, sd + 8, 2) * 0.5 && u < 0.4)
        col = mix(col, MOSS, 0.5);
      return [...col, 255] as RGBA;
    },
  );
}
