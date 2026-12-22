// Fawnfare's dressing (option C, "Chime", approved by the owner on 18 Dec
// 2026 at claude/story-fawnfare 92fa758): its palette, its one antler (a
// tuning fork from the middle of its brow), the fork's mark on its face,
// soft ears, a ruff of round new leaves, cream spots and a bell-flower tail.
// Moved unchanged from the design study (scripts/story/fawnfare/options.ts,
// `chime` and the helpers it uses); options A and B were not chosen.
import { bare, ell, leaf, limb, line, n, path, type FawnPalette } from "./kit";
import type { Ctx, Dress, Stage } from "./anatomy";

/**
 * The colour of its hum (the rings its fork gives, its notes): Nature's
 * green, the Poster token --el-nature (CLAUDE.md, design rule 3).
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
  fill = c.f.creamSolid,
) {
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

/** How tall the fork stands above its root (`u`: the head's scale). */
export const forkLength = (stage: Stage, u: number) =>
  (stage === "newborn" ? 17 : 22) * u;

/** Where the fork's tines stand, off its middle, in a view. */
const forkGap = (view: Ctx["view"], u: number) =>
  (view === "left" ? 2.6 : 5.4) * u;

/** The fork's gold while it sounds, and the light along its tines. */
const SOUNDING = { fill: "#f7c948", glint: "#fff6c9" };
/**
 * The fork as it sounds the last note, seen whole (the front view): the
 * same fork, lit gold like the bell it is. It is laid over the cream one.
 */
export function soundingFork(c: Ctx, [x, y]: readonly [number, number]) {
  const len = forkLength(c.stage, c.u),
    gap = forkGap(c.view, c.u);
  const glint = [-gap, gap]
    .map((side) =>
      line(
        `M${n(x + side - 1.1)} ${n(y - len + 3)}L${n(x + side - 1.1)} ${n(y - len * 0.5)}`,
        SOUNDING.glint,
        1.3,
        0.95,
      ),
    )
    .join("");
  return fork(c, x, y, len, gap, SOUNDING.fill) + glint;
}

export const chime: Dress = {
  palette: CHIME,
  faceMark: (c) => forkMark(c, "#fff6e6"),
  ear: (c, x, y, a, len, side) => softEar(c, x, y, a, len, side, "#ffc9c2"),
  antler(c, x, y) {
    const { stage, u, view } = c;
    const len = forkLength(stage, u);
    const gap = forkGap(view, u);
    return (
      fork(c, x, y, len, gap) +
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
    const { g, hy, view, f, p } = c;
    const round = (x: number, y: number, a: number, i: number) =>
      leaf(x, y, 12, 6.8, a, i % 2 ? f.leaf : f.farLeaf, p.leafDark, 0);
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
