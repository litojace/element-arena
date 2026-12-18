// The three design options for Fawnfare, each a dressing of the shared body
// (anatomy.ts). All three keep what the world bible fixes
// (docs/story/01-world-bible.md, "Fawnfare"): a fawn the height of a
// champion, pale bark and new leaves, unsteady legs, two antler buds that
// fork like a tuning fork, the green of the Nature champions. And all three
// carry its own mark, a tuning fork on its face: a pale yoke across the brow
// between the buds, and a blaze down the nose for the fork's stem.
//
// A · Birchling: birch bark. Its fawn spots are the birch's dark marks, its
//     coat a collar of new leaves, its buds pale bark with green tips, its
//     tail one upright leaf. The bible's note, drawn straight.
// B · Fernfawn: moss and fern. Leaf ears, clover spots, a mane of leaves
//     down its spine, and buds that are fern fiddleheads, still curled.
// C · Chime: warm fawn bark. One antler, a real tuning fork, grows from the
//     middle of its brow; a ruff of round leaves; a bell-flower tail.
import { bare, ell, leaf, line, limb, n, path, type FawnPalette } from "./kit";
import { backline, type Ctx, type Dress } from "./anatomy";

export type OptionId = "birchling" | "fernfawn" | "chime";

/**
 * The colour of its hum (the rings its buds give, its notes) in every
 * option: Nature's green, the Poster token --el-nature, so one thing keeps
 * one colour (CLAUDE.md, design rule 3) whatever its eyes are.
 */
export const HUM = "#7fcf6a";

/** The tuning fork on the face: the yoke on the brow and the blaze. */
function forkMark(c: Ctx, colour: string) {
  const { g, hx, hy, u, v, view } = c;
  if (view === "up") return "";
  if (view === "left")
    return (
      line(
        `M${n(hx - 8 * u)} ${n(hy - 27 * v)}Q${n(hx - 18 * u)} ${n(hy - 24 * v)} ${n(hx - 24 * u)} ${n(hy - 17 * v)}`,
        colour,
        4.6 * u,
        0.95,
      ) +
      line(
        `M${n(hx - 24 * u)} ${n(hy - 17 * v)}Q${n(hx - 31 * u)} ${n(hy - 8 * v)} ${n(hx - 37 * u)} ${n(hy + 4 * v)}`,
        colour,
        3.8 * u,
        0.95,
      )
    );
  const t = hy - g.hry * 0.84,
    w = g.hrx * 0.3,
    base = hy - g.hry * 0.38;
  return (
    line(
      `M${n(100 - w)} ${n(t + 2)}Q${n(100 - w)} ${n(base)} 100 ${n(base)}Q${n(100 + w)} ${n(base)} ${n(100 + w)} ${n(t + 2)}`,
      colour,
      4.6 * u,
      0.95,
    ) +
    line(`M100 ${n(base)}L100 ${n(hy + g.hry * 0.3)}`, colour, 3.8 * u, 0.95)
  );
}

/** A soft ear, leaf-shaped with a rounded tip, with its inner in front. */
function softEar(
  c: Ctx,
  x: number,
  y: number,
  a: number,
  len: number,
  side: "near" | "far" | "back",
  inner: string,
) {
  const w = len * 0.4;
  const fill = side === "far" ? c.f.far : c.f.body;
  const shape = `M0 ${n(-w * 0.42)}Q${n(len * 0.42)} ${n(-w * 1.02)} ${n(len * 0.92)} ${n(-w * 0.32)}Q${n(len * 1.04)} 0 ${n(len * 0.92)} ${n(w * 0.3)}Q${n(len * 0.42)} ${n(w * 0.98)} 0 ${n(w * 0.42)}Z`;
  const innerShape = `M${n(len * 0.12)} ${n(-w * 0.2)}Q${n(len * 0.46)} ${n(-w * 0.62)} ${n(len * 0.82)} ${n(-w * 0.12)}Q${n(len * 0.46)} ${n(w * 0.5)} ${n(len * 0.12)} ${n(w * 0.2)}Z`;
  const flip = a > 90 && a < 270 ? ` scale(1 -1)` : "";
  const fold =
    side === "back"
      ? line(
          `M${n(len * 0.1)} 0Q${n(len * 0.5)} ${n(-w * 0.12)} ${n(len * 0.84)} 0`,
          c.p.dark,
          1.2,
          0.3,
        )
      : "";
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})${flip}">${path(shape, fill)}${side === "near" ? bare(path(innerShape, inner)) : fold}</g>`;
}

/** A blunt antler bud: velvet bark, a green tip about to open. */
function bud(
  x: number,
  y: number,
  len: number,
  w: number,
  lean: number,
  fill: string,
  tip: string,
) {
  const tx = x + lean * len * 0.22;
  return (
    path(
      `M${n(x - w / 2)} ${n(y + 2)}Q${n(x - w / 2 + lean)} ${n(y - len * 0.55)} ${n(tx - w * 0.38)} ${n(y - len)}A${n(w * 0.38)} ${n(w * 0.38)} 0 0 1 ${n(tx + w * 0.38)} ${n(y - len)}Q${n(x + w / 2 + lean)} ${n(y - len * 0.55)} ${n(x + w / 2)} ${n(y + 2)}Z`,
      fill,
    ) +
    bare(ell(tx, y - len - 0.6, w * 0.3, w * 0.3, tip)) +
    bare(
      ell(
        tx - w * 0.12,
        y - len - 1.3,
        w * 0.1,
        w * 0.1,
        "#ffffff",
        ' opacity=".8"',
      ),
    )
  );
}

/** Lenticels: a birch's dark dashes, which are also a fawn's spots. */
function dashes(pts: [number, number, number][], colour: string) {
  return line(
    pts.map(([x, y, l]) => `M${n(x - l / 2)} ${n(y)}h${n(l)}`).join(""),
    colour,
    1.9,
    0.6,
  );
}

const BIRCH: FawnPalette = {
  light: "#fffaf0",
  mid: "#e4d4b6",
  dark: "#5a4532",
  glow: "#7fcf6a",
  leaf: "#7fcf6a",
  leafLight: "#d2f5a6",
  leafDark: "#3d8a38",
  cream: "#fffdf6",
  hoof: "#6b513a",
};

export const birchling: Dress = {
  palette: BIRCH,
  faceMark: (c) => forkMark(c, "#c4eba0"),
  ear: (c, x, y, a, len, side) => softEar(c, x, y, a, len, side, c.f.leaf),
  antler(c, x, y, lean, far) {
    const fill = far ? c.f.far : c.f.cream;
    const { stage, u } = c;
    if (stage === "newborn")
      return bud(x, y, 12 * u, 6.6 * u, lean, fill, c.p.glow);
    if (stage === "tuned")
      return (
        bud(x, y, 16 * u, 6.8 * u, lean, fill, c.p.glow) +
        leaf(
          x + lean * 3.5 * u,
          y - 16 * u,
          10 * u,
          4.4 * u,
          lean > 0 ? -40 : 220,
          c.f.leaf,
          c.p.leafDark,
        )
      );
    // Grown: a lyre, the inner tines parallel like a tuning fork's.
    const s = lean || 1;
    const solid = far ? c.f.farLimb : c.f.creamSolid;
    const beam = limb(
      [
        [x, y + 2],
        [x + s * 16, y - 30],
        [x + s * 4, y - 62],
      ],
      5.6,
      solid,
      c.p.dark,
      true,
    );
    const tine = limb(
      [
        [x + s * 9, y - 22],
        [x + s * 22, y - 34],
      ],
      4.2,
      solid,
      c.p.dark,
    );
    const leaves =
      leaf(
        x + s * 4,
        y - 62,
        13,
        5,
        s > 0 ? -60 : 240,
        c.f.leaf,
        c.p.leafDark,
      ) +
      leaf(
        x + s * 22,
        y - 34,
        11,
        4.4,
        s > 0 ? -20 : 200,
        c.f.leaf,
        c.p.leafDark,
      ) +
      leaf(x + s * 12, y - 46, 10, 4, s > 0 ? 20 : 160, c.f.leaf, c.p.leafDark);
    return (
      tine + beam + leaves + bare(ell(x + s * 4, y - 63, 2.2, 2.2, c.p.glow))
    );
  },
  coat(c) {
    const { g, cy, hy, view, cx, f, p } = c;
    const k = c.stage === "grown" ? 1.25 : 1;
    if (view === "down") {
      let out = "";
      const y0 = hy + g.hry * 0.86;
      for (const i of [0, 6, 1, 5, 2, 4, 3]) {
        const t = i - 3;
        out += leaf(
          100 + t * 7.2 * k,
          y0 + Math.abs(t) * 1.6,
          16 * k,
          6.4 * k,
          90 + t * 15,
          f.leaf,
          p.leafDark,
          t * 0.08,
        );
      }
      return out;
    }
    if (view === "left") {
      let out = "";
      const start = cx - g.Bx * 0.82,
        end = cx - g.Bx * 0.05;
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        const x = start + (end - start) * t;
        const y = cy - g.B * (0.62 + 0.3 * Math.sin(t * Math.PI * 0.8));
        out += leaf(
          x,
          y,
          (17 - t * 5) * k,
          (6.4 - t * 1.4) * k,
          18 + t * 16,
          f.leaf,
          p.leafDark,
          0.15,
        );
      }
      out += leaf(
        cx - g.Bx * 0.86,
        cy - g.B * 0.4,
        14 * k,
        5.6 * k,
        100,
        f.leaf,
        p.leafDark,
      );
      return out;
    }
    let out = "";
    const y0 = hy + g.hry * 0.8;
    for (const i of [0, 6, 1, 5, 2, 4, 3]) {
      const t = i - 3;
      out += leaf(
        100 + t * 7.6 * k,
        y0 + Math.abs(t) * 1.2,
        17 * k,
        6.6 * k,
        90 - t * 17,
        f.leaf,
        p.leafDark,
        -t * 0.08,
      );
    }
    return out;
  },
  spots(c) {
    const { g, cy, cx, view } = c;
    const ink = "#7a6048";
    if (view === "down")
      return dashes(
        [
          [100 - g.Bf * 0.72, cy - 2, 5],
          [100 - g.Bf * 0.62, cy + 6, 4],
          [100 + g.Bf * 0.7, cy + 1, 5],
          [100 + g.Bf * 0.64, cy + 8, 3.6],
        ],
        ink,
      );
    if (view === "left")
      return dashes(
        [
          [cx - g.Bx * 0.2, cy - g.B * 0.45, 7],
          [cx + g.Bx * 0.1, cy - g.B * 0.62, 6],
          [cx + g.Bx * 0.32, cy - g.B * 0.35, 7.5],
          [cx - g.Bx * 0.02, cy - g.B * 0.18, 5],
          [cx + g.Bx * 0.62, cy - g.B * 0.55, 5],
          [cx + g.Bx * 0.5, cy - g.B * 0.05, 6],
          [cx - g.Bx * 0.35, cy - g.B * 0.08, 4],
        ],
        ink,
      );
    return dashes(
      [
        [100 - g.Bf * 0.62, cy - g.B * 0.5, 6],
        [100 + g.Bf * 0.6, cy - g.B * 0.4, 7],
        [100 - g.Bf * 0.75, cy - g.B * 0.05, 5],
        [100 + g.Bf * 0.78, cy + g.B * 0.05, 5],
      ],
      ink,
    );
  },
  tail(c) {
    const { g, cy, cx, view, f, p } = c;
    if (view === "down") return "";
    const up = (x: number, y: number, a: number) =>
      leaf(x, y, 16, 7, a, f.cream, p.leafDark) +
      leaf(x, y, 15, 5.2, a, f.leaf, p.leafDark);
    if (view === "left") return up(cx + g.Bx * 0.86, cy - g.B * 0.5, -68);
    return up(100, cy - g.B * 0.48, -90);
  },
};

const FERN: FawnPalette = {
  light: "#eefad6",
  mid: "#a8d877",
  dark: "#2f5a2c",
  glow: "#ffc94d",
  leaf: "#5fb44f",
  leafLight: "#c9f09a",
  leafDark: "#2c6a2a",
  cream: "#fbf7df",
  hoof: "#5b452c",
};

/** A fern's fiddlehead: a stem ending in a curl. */
function fiddle(
  x: number,
  y: number,
  len: number,
  lean: number,
  fill: string,
  edge: string,
  open: number,
) {
  const tx = x + lean * len * 0.3,
    ty = y - len;
  const r = 4.2 + open * 1.4;
  const stem = limb(
    [
      [x, y + 2],
      [x + lean * 1.5, y - len * 0.6],
      [tx, ty],
    ],
    4.2,
    fill,
    edge,
    true,
  );
  const s = lean || 1;
  const curl = `<circle cx="${n(tx + s * r * 0.7)}" cy="${n(ty - r * 0.5)}" r="${n(r)}" fill="${fill}"/>${line(`M${n(tx + s * r * 0.7)} ${n(ty - r * 0.5)}m${n(s * -r * 0.15)} ${n(r * 0.1)}a${n(r * 0.35)} ${n(r * 0.35)} 0 1 ${s > 0 ? 1 : 0} ${n(s * r * 0.5)} ${n(-r * 0.2)}a${n(r * 0.62)} ${n(r * 0.62)} 0 1 ${s > 0 ? 1 : 0} ${n(-s * r * 0.95)} ${n(r * 0.3)}`, edge, 1.3, 0.7)}`;
  return stem + curl;
}

export const fernfawn: Dress = {
  palette: FERN,
  faceMark: (c) => forkMark(c, "#fbf7df"),
  ear(c, x, y, a, len, side) {
    // Leaf ears: the ear is a leaf, with its veins.
    const fill = side === "far" ? c.f.far : c.f.leaf;
    return (
      leaf(
        x,
        y,
        len * 1.08,
        len * 0.44,
        a,
        fill,
        c.p.leafDark,
        side === "back" ? 0 : 0.05,
      ) +
      (side === "near"
        ? `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${line(`M${n(len * 0.3)} 0l${n(len * 0.12)} ${n(-len * 0.12)}M${n(len * 0.55)} 0l${n(len * 0.11)} ${n(-len * 0.1)}M${n(len * 0.3)} 0l${n(len * 0.12)} ${n(len * 0.12)}M${n(len * 0.55)} 0l${n(len * 0.11)} ${n(len * 0.1)}`, c.p.leafDark, 1, 0.45)}</g>`
        : "")
    );
  },
  antler(c, x, y, lean, far) {
    const fill = far ? c.f.farLeafSolid : c.f.leafSolid;
    const { stage, u } = c;
    if (stage === "newborn")
      return fiddle(x, y, 9 * u, lean, fill, c.p.dark, 0);
    if (stage === "tuned")
      return (
        fiddle(x, y, 14 * u, lean, fill, c.p.dark, 0.4) +
        leaf(
          x + lean * 1.5,
          y - 7 * u,
          8 * u,
          3.4 * u,
          lean > 0 ? -10 : 190,
          fill,
          c.p.leafDark,
        )
      );
    // Grown: two fronds, unrolled into a lyre, leaflets down both sides.
    const s = lean || 1;
    let out = limb(
      [
        [x, y + 2],
        [x + s * 15, y - 30],
        [x + s * 5, y - 62],
      ],
      4.6,
      fill,
      c.p.dark,
      true,
    );
    for (let i = 0; i < 6; i++) {
      const t = 0.2 + i * 0.13;
      const px = x + s * (15 * 2 * t * (1 - t) * 1.6 + 5 * t * t),
        py = y - 62 * t;
      out += leaf(
        px,
        py,
        10 - i,
        3.6,
        s > 0 ? -10 - i * 8 : 190 + i * 8,
        fill,
        c.p.leafDark,
      );
      out += leaf(
        px,
        py,
        9 - i,
        3.4,
        s > 0 ? 200 - i * 6 : -20 + i * 6,
        fill,
        c.p.leafDark,
      );
    }
    return out + fiddle(x + s * 5, y - 58, 4, s, fill, c.p.dark, 1);
  },
  coat(c) {
    // A mane of new leaves from the nape down the spine.
    const { g, cy, hy, cx, view, f, p } = c;
    const k = c.stage === "grown" ? 1.2 : 1;
    if (view === "down")
      return (
        leaf(100, hy + g.hry * 0.9, 13 * k, 5.4 * k, 112, f.leaf, p.leafDark) +
        leaf(100, hy + g.hry * 0.9, 13 * k, 5.4 * k, 68, f.leaf, p.leafDark)
      );
    if (view === "left") {
      let out = "";
      const x0 = c.hx + 16 * c.u,
        x1 = cx + g.Bx * 0.72;
      for (let i = 0; i < 8; i++) {
        const x = x0 + ((x1 - x0) * i) / 7;
        const y = backline(c, x) + 2.5;
        out += leaf(
          x,
          y,
          (15 - i * 1.1) * k,
          (5.6 - i * 0.32) * k,
          -70 + i * 5,
          i % 2 ? f.leaf : f.farLeaf,
          p.leafDark,
          0.2,
        );
      }
      return out;
    }
    let out = "";
    for (let i = 0; i < 6; i++) {
      const y = hy + g.hry * 0.7 + i * (g.B * 0.32);
      out +=
        leaf(
          100,
          y,
          (14 - i) * k,
          (5.4 - i * 0.3) * k,
          -120,
          f.leaf,
          p.leafDark,
        ) +
        leaf(
          100,
          y,
          (14 - i) * k,
          (5.4 - i * 0.3) * k,
          -60,
          f.leaf,
          p.leafDark,
        );
    }
    return out;
  },
  spots(c) {
    const { g, cy, cx, view, p } = c;
    const clover = (x: number, y: number, r = 1.9) =>
      bare(ell(x - r * 0.9, y, r, r, p.light)) +
      bare(ell(x + r * 0.9, y, r, r, p.light)) +
      bare(ell(x, y - r * 1.2, r, r, p.light));
    if (view === "down")
      return (
        clover(100 - g.Bf * 0.68, cy - 3) + clover(100 + g.Bf * 0.66, cy + 2)
      );
    if (view === "left")
      return [
        [-0.2, -0.4],
        [0.12, -0.55],
        [0.42, -0.3],
        [0.0, -0.05],
        [0.66, -0.4],
        [-0.42, -0.1],
      ]
        .map(([a, b]) => clover(cx + g.Bx * a, cy + g.B * b))
        .join("");
    return (
      clover(100 - g.Bf * 0.6, cy - g.B * 0.35) +
      clover(100 + g.Bf * 0.62, cy - g.B * 0.25) +
      clover(100 - g.Bf * 0.7, cy + g.B * 0.2)
    );
  },
  tail(c) {
    const { g, cy, cx, view, f, p } = c;
    if (view === "down") return "";
    const curl = (x: number, y: number, s: number) =>
      fiddle(x, y, 9, s, c.f.leafSolid, p.dark, 0.6);
    if (view === "left") return curl(cx + g.Bx * 0.86, cy - g.B * 0.45, 1);
    return curl(100, cy - g.B * 0.5, 1);
  },
};

const CHIME: FawnPalette = {
  light: "#fde9cc",
  mid: "#d6a066",
  dark: "#4d2f1b",
  glow: "#8fe07a",
  leaf: "#7fcf6a",
  leafLight: "#d4f5ac",
  leafDark: "#3b7f36",
  cream: "#fff6e6",
  hoof: "#4d2f1b",
};

/** The tuning fork: a stem from the brow and two parallel tines. */
function fork(
  c: Ctx,
  x: number,
  y: number,
  len: number,
  gap: number,
  far: boolean,
) {
  const fill = far ? c.f.farLimb : c.f.creamSolid;
  const stem = y - len * 0.3;
  const d = `M${n(x - gap)} ${n(y - len)}L${n(x - gap)} ${n(stem - gap * 0.6)}Q${n(x - gap)} ${n(stem + gap * 0.5)} ${n(x)} ${n(stem + gap * 0.5)}Q${n(x + gap)} ${n(stem + gap * 0.5)} ${n(x + gap)} ${n(stem - gap * 0.6)}L${n(x + gap)} ${n(y - len)}`;
  return (
    limb(
      [
        [x, y + 3],
        [x, stem + gap * 0.4],
      ],
      4.6,
      fill,
      c.p.dark,
    ) +
    `<path d="${d}" fill="none" stroke="${c.p.dark}" stroke-width="8.8"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="4.6"/>` +
    limb(
      [
        [x, y + 3],
        [x, stem + gap * 0.6],
      ],
      4.6,
      fill,
      fill,
    ) +
    bare(ell(x - gap, y - len - 0.4, 2.1, 2.1, c.p.glow)) +
    bare(ell(x + gap, y - len - 0.4, 2.1, 2.1, c.p.glow))
  );
}

export const chime: Dress = {
  palette: CHIME,
  oneFork: true,
  faceMark: (c) => forkMark(c, "#fff6e6"),
  ear: (c, x, y, a, len, side) => softEar(c, x, y, a, len, side, "#ffc9c2"),
  antler(c, x, y, _lean, far) {
    const { stage, u, view } = c;
    if (stage === "grown") {
      // The fork grown into a lyre, leaves wound round its stem.
      const tines = fork(c, x, y, 64, 15, far);
      return (
        tines +
        leaf(x - 15, y - 40, 12, 4.6, 200, c.f.leaf, c.p.leafDark) +
        leaf(x + 15, y - 52, 12, 4.6, -20, c.f.leaf, c.p.leafDark) +
        leaf(
          x,
          y - 18,
          10,
          4,
          view === "left" ? 200 : -30,
          c.f.leaf,
          c.p.leafDark,
        )
      );
    }
    const len = stage === "newborn" ? 17 * u : 22 * u;
    const gap = view === "left" ? 2.6 * u : 5.4 * u;
    return (
      fork(c, x, y, len, gap, far) +
      (stage === "tuned"
        ? leaf(
            x + gap,
            y - len * 0.62,
            8 * u,
            3.4 * u,
            -30,
            c.f.leaf,
            c.p.leafDark,
          )
        : "")
    );
  },
  coat(c) {
    // A ruff of round new leaves round the neck.
    const { g, hy, view, f, p, cx, cy } = c;
    const k = c.stage === "grown" ? 1.2 : 1;
    const round = (x: number, y: number, a: number, i: number) =>
      leaf(x, y, 12 * k, 6.8 * k, a, i % 2 ? f.leaf : f.farLeaf, p.leafDark, 0);
    if (view === "down") {
      let out = "";
      for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
        const t = (i - 4) / 4;
        out += round(
          100 + t * g.hrx * 0.82,
          hy + g.hry * (0.72 + 0.18 * (1 - t * t)),
          90 + t * 62,
          i,
        );
      }
      return out;
    }
    if (view === "left") {
      // Round the neck just under the head: the ring seen edge-on, its
      // leaves fanning down and back.
      let out = "";
      const ax = c.hx + 8 * c.u,
        ay = hy + 31 * c.v;
      for (const i of [0, 6, 1, 5, 2, 4, 3]) {
        const t = (i - 3) / 3;
        out += round(ax + t * 12, ay - Math.abs(t) * 4, 100 + t * 55, i);
      }
      return out;
    }
    let out = "";
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const t = (i - 4) / 4;
      out += round(
        100 + t * g.hrx * 0.78,
        hy + g.hry * (0.7 + 0.12 * (1 - t * t)),
        90 - t * 60,
        i,
      );
    }
    return out;
  },
  spots(c) {
    const { g, cy, cx, view, p } = c;
    const dot = (x: number, y: number, r = 2.6) =>
      bare(ell(x, y, r, r * 0.84, p.cream));
    if (view === "down")
      return (
        dot(100 - g.Bf * 0.7, cy - 2) +
        dot(100 - g.Bf * 0.62, cy + 6, 2) +
        dot(100 + g.Bf * 0.7, cy - 1) +
        dot(100 + g.Bf * 0.6, cy + 7, 2)
      );
    if (view === "left") {
      let out = "";
      for (let i = 0; i < 5; i++) {
        out += dot(
          cx - g.Bx * 0.45 + i * g.Bx * 0.27,
          cy - g.B * 0.55 + (i % 2) * 1.5,
        );
        if (i < 4)
          out += dot(cx - g.Bx * 0.3 + i * g.Bx * 0.27, cy - g.B * 0.18, 2.2);
      }
      return out;
    }
    let out = "";
    for (let i = 0; i < 3; i++) {
      out += dot(100 - g.Bf * 0.36, cy - g.B * 0.62 + i * g.B * 0.36, 2.4);
      out += dot(100 + g.Bf * 0.36, cy - g.B * 0.62 + i * g.B * 0.36, 2.4);
    }
    return out;
  },
  tail(c) {
    // A bell flower on a short stalk: it chimes when it trots.
    const { g, cy, cx, view, f, p } = c;
    if (view === "down") return "";
    const bell = (x: number, y: number, s: number) => {
      const bx = x + s * 7,
        by = y + 4;
      return (
        limb(
          [
            [x, y + 4],
            [x + s * 3, y - 6],
            [bx, by - 4],
          ],
          3.2,
          c.f.leafSolid,
          p.dark,
          true,
        ) +
        path(
          `M${n(bx - 5)} ${n(by + 6)}Q${n(bx - 5.6)} ${n(by - 4)} ${n(bx)} ${n(by - 4.4)}Q${n(bx + 5.6)} ${n(by - 4)} ${n(bx + 5)} ${n(by + 6)}Q${n(bx + 3.3)} ${n(by + 4.4)} ${n(bx + 1.7)} ${n(by + 7)}Q${n(bx)} ${n(by + 4.6)} ${n(bx - 1.7)} ${n(by + 7)}Q${n(bx - 3.3)} ${n(by + 4.4)} ${n(bx - 5)} ${n(by + 6)}Z`,
          f.cream,
        )
      );
    };
    if (view === "left") return bell(cx + g.Bx * 0.86, cy - g.B * 0.5, 1);
    return bell(100, cy - g.B * 0.55, 0.01);
  },
};

export const OPTIONS: Record<
  OptionId,
  { name: string; letter: string; dress: Dress }
> = {
  birchling: { name: "Birchling", letter: "A", dress: birchling },
  fernfawn: { name: "Fernfawn", letter: "B", dress: fernfawn },
  chime: { name: "Chime", letter: "C", dress: chime },
};
