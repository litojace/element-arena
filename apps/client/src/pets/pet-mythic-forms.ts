/**
 * A Mythical pet's own body parts (docs/pets/mythic.md):
 * not an accessory worn over the classic body but parts of it, drawn on the
 * layer that carries them so the rig moves them with the bone they grow
 * from (pets/pet-rig.ts). Each form is drawn once for any skin that names
 * it (PetSkin.mythic.form), in that skin's colours, in every view:
 *
 * - comet-tail (Quillpup): its tail is a comet, a ball of starlight
 *   streaming three flames back; starlight on its quills' tips.
 * - aurora-veil (Sproutling): two curtains of aurora fall from its bloom,
 *   behind it from the front and in profile, over its back from behind;
 *   three rays of light rise behind the bloom.
 * - reef-crest (Shellkin): a reef of branching coral grows on its shell.
 *
 * Lines are drawn at the usual widths (2 for an outline): petLayers thins
 * them with the rest of the pet (art-outline.ts).
 */
import type { PetMythicForm } from "../../../../packages/shared/src/pets";
import type { PetLayerName, PetView } from "./pet-art";
import { SHELL_CROWN } from "./pet-bodies";
import { nebulaRings } from "./mythic/nebula-rings";
import { voidMane } from "./mythic/void-mane";
import { worldCanopy } from "./mythic/world-canopy";
import { dark, light, mix } from "./pet-colour";

import {
  f,
  star4,
  type FormPaint,
  type FormPiece,
  type FormPieces,
  type Pt,
} from "./mythic/kit";

export type { FormPiece, FormPieces } from "./mythic/kit";

/* ------------------------------------------------------------ comet tail */

/** Where its tail grows and where the comet streams to, by view (facing left in profile). */
const COMET: Record<PetView, { root: Pt; tip: Pt; w: number }> = {
  front: { root: [60, 81], tip: [80, 60], w: 4.2 },
  front3q: { root: [67, 80], tip: [92, 62], w: 4.6 },
  side: { root: [66, 79], tip: [95, 60], w: 5 },
  back3q: { root: [56, 81], tip: [80, 62], w: 5 },
  back: { root: [50, 82], tip: [70, 62], w: 5 },
};
/** Glints on the quills' tips, by view. */
const QUILL_STARS: Record<PetView, Pt[]> = {
  front: [
    [27, 42],
    [73, 42],
    [23, 56],
    [77, 56],
  ],
  front3q: [
    [72, 36],
    [80, 47],
    [77, 59],
    [28, 46],
  ],
  side: [
    [70, 33],
    [82, 44],
    [80, 57],
    [60, 30],
  ],
  back3q: [
    [36, 42],
    [52, 38],
    [68, 44],
    [44, 56],
    [62, 58],
  ],
  back: [
    [34, 46],
    [50, 40],
    [66, 46],
    [42, 57],
    [58, 57],
  ],
};

function cometTail(p: FormPaint, view: PetView): FormPieces {
  const { root, tip, w } = COMET[view];
  const { c, line, id } = p;
  const dx = tip[0] - root[0],
    dy = tip[1] - root[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len,
    ny = dx / len;
  // A flame from the root to a point beside the tip, `side` across.
  const flame = (side: number, reach: number, width: number, fill: string) => {
    const tx = root[0] + dx * reach + nx * side * len * 0.18,
      ty = root[1] + dy * reach + ny * side * len * 0.18;
    const mx = root[0] + dx * reach * 0.45,
      my = root[1] + dy * reach * 0.45;
    return `<path d="M${f(root[0] + nx * width)} ${f(root[1] + ny * width)} Q ${f(mx + nx * width * 1.3)} ${f(my + ny * width * 1.3)} ${f(tx)} ${f(ty)} Q ${f(mx - nx * width * 1.3)} ${f(my - ny * width * 1.3)} ${f(root[0] - nx * width)} ${f(root[1] - ny * width)} Z" fill="${fill}"/>`;
  };
  const grad = (name: string, a: string, b: string) =>
    `<linearGradient id="${id(name)}" gradientUnits="userSpaceOnUse" x1="${root[0]}" y1="${root[1]}" x2="${tip[0]}" y2="${tip[1]}"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}" stop-opacity=".85"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></linearGradient>`;
  const outer = c.body2 ?? c.accent;
  const defs =
    `<defs>` +
    grad("cometOuter", light(c.accent, 0.2), outer) +
    grad("cometMid", light(c.accent, 0.6), c.accent) +
    grad("cometCore", "#ffffff", light(c.trim, 0.3)) +
    `<radialGradient id="${id("cometBall")}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="${light(c.trim, 0.45)}"/><stop offset="1" stop-color="${c.accent}"/></radialGradient>` +
    `</defs>`;
  // Three tongues fanning from the ball, each edged in the line colour
  // that fades with the light (no hard outline round a comet's end).
  const edge = line;
  const tongue = (side: number, reach: number, width: number, fill: string) =>
    flame(side, reach, width, fill).replace(
      "/>",
      ` stroke="${edge}" stroke-opacity=".55" stroke-width="1.6" stroke-linejoin="round"/>`,
    );
  const tail =
    defs +
    tongue(-0.5, 0.82, w * 0.8, `url(#${id("cometOuter")})`) +
    tongue(0.5, 0.78, w * 0.8, `url(#${id("cometOuter")})`) +
    tongue(0, 1.05, w, `url(#${id("cometOuter")})`) +
    flame(-0.12, 0.85, w * 0.6, `url(#${id("cometMid")})`) +
    flame(0, 0.62, w * 0.36, `url(#${id("cometCore")})`) +
    `<circle cx="${root[0]}" cy="${root[1]}" r="${f(w * 1.05)}" fill="url(#${id("cometBall")})" stroke="${line}" stroke-width="2"/>` +
    `<circle cx="${f(root[0] - w * 0.3)}" cy="${f(root[1] - w * 0.35)}" r="${f(w * 0.3)}" fill="#fff" opacity=".9"/>` +
    star4(
      f(root[0] + dx * 0.55 + nx * 4),
      f(root[1] + dy * 0.55 + ny * 4),
      1.6,
      "#fff",
      0.9,
    ) +
    star4(
      f(root[0] + dx * 0.85 - nx * 3),
      f(root[1] + dy * 0.85 - ny * 3),
      1.2,
      "#fff",
      0.7,
    );
  const glints = QUILL_STARS[view]
    .map(
      ([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="3.6" fill="${light(c.accent, 0.4)}" opacity=".5"/>` +
        star4(x, y, 3.2, "#ffffff"),
    )
    .join("");
  // A rim of starlight round its quills: their own shapes drawn once more
  // under them, every fill and line turned its light accent and the lines
  // fattened. No svg filter (a blurred glow tripled its paint time: 66 to
  // 199 ms a view at the finest paint, CPU ×4; scripts/pets/paint-time.ts)
  // and no <style> (in the Shop's inline svg it would be a rule for the
  // whole page).
  const rim = light(c.accent, 0.35);
  const halo = (svg: string) =>
    `<g opacity=".6">${svg
      .replace(/(fill|stroke)="(?!none)[^"]*"/g, `$1="${rim}"`)
      .replace(/stroke-width="[^"]*"/g, 'stroke-width="4"')}</g>` + svg;
  return {
    tail: { replace: tail },
    quills: { wrap: halo, over: glints },
  };
}

/* ----------------------------------------------------------- aurora veil */

/**
 * A curtain of aurora: a band between two curves from `a` through `b` and
 * `c` to `d`, `w0` wide at its root and `w1` at its foot, fading as it falls,
 * with light streaks down it.
 */
function curtain(
  p: FormPaint,
  key: string,
  pts: [Pt, Pt, Pt, Pt],
  w0: number,
  w1: number,
  op: number,
) {
  const { c, id } = p;
  const [a, b, cc, d] = pts;
  // The band's two edges: the centre line moved across by half its width.
  const across = (t: number) => {
    const w = w0 + (w1 - w0) * t;
    return w / 2;
  };
  const at = (t: number): Pt => {
    const u = 1 - t;
    return [
      u ** 3 * a[0] +
        3 * u * u * t * b[0] +
        3 * u * t * t * cc[0] +
        t ** 3 * d[0],
      u ** 3 * a[1] +
        3 * u * u * t * b[1] +
        3 * u * t * t * cc[1] +
        t ** 3 * d[1],
    ];
  };
  const N = 10;
  const left: Pt[] = [],
    right: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x0, y0] = at(Math.max(0, t - 0.01)),
      [x1, y1] = at(Math.min(1, t + 0.01));
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / len,
      ny = (x1 - x0) / len;
    const [x, y] = at(t);
    // A ripple along its edges: a curtain's folds.
    const r = across(t) * (1 + 0.18 * Math.sin(t * 9));
    left.push([x + nx * r, y + ny * r]);
    right.push([x - nx * r, y - ny * r]);
  }
  // Its two side edges, stopping short of its foot, where it fades out.
  const side = (pts: Pt[]) =>
    `M${pts
      .slice(0, Math.round(N * 0.75) + 1)
      .map(([x, y]) => `${f(x)} ${f(y)}`)
      .join(" L ")}`;
  const edges = `${side(left)} ${side(right)}`;
  const path =
    `M${left.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L ")} L ` +
    right
      .reverse()
      .map(([x, y]) => `${f(x)} ${f(y)}`)
      .join(" L ") +
    " Z";
  const g = id(`veil${key}`);
  const top = light(c.accent, 0.25),
    mid = c.body,
    low = c.body2 ?? c.trim;
  const streaks = [0.33, 0.67]
    .map((s) => {
      const pts2: string[] = [];
      for (let i = 0; i <= 8; i++) {
        const t = (i / 8) * 0.85;
        const lp = left[Math.round(t * N)]!,
          rp = right[N - Math.round(t * N)]!;
        pts2.push(
          `${f(lp[0] + (rp[0] - lp[0]) * s)} ${f(lp[1] + (rp[1] - lp[1]) * s)}`,
        );
      }
      return `<path d="M${pts2.join(" L ")}" fill="none" stroke="#ffffff" stroke-width=".5" stroke-linecap="round" opacity=".35"/>`;
    })
    .join("");
  return (
    `<defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${d[0]}" y2="${d[1]}"><stop offset="0" stop-color="${top}" stop-opacity=".95"/><stop offset=".45" stop-color="${mid}" stop-opacity=".9"/><stop offset=".8" stop-color="${low}" stop-opacity=".72"/><stop offset="1" stop-color="${light(c.trim, 0.2)}" stop-opacity="0"/></linearGradient>` +
    `</defs>` +
    `<g opacity="${op}"><path d="${path}" fill="url(#${g})"/><path d="${edges}" fill="none" stroke="${mix(p.line, low, 0.4)}" stroke-opacity=".45" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>${streaks}</g>`
  );
}

/** Rays of light rising behind its bloom. */
function rays(p: FormPaint, x: number, y: number) {
  const { c } = p;
  return [-26, 0, 26]
    .map((deg, i) => {
      const h = i === 1 ? 26 : 20;
      return `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-2.4 0 Q -1.6 ${-h * 0.6} 0 ${-h} Q 1.6 ${-h * 0.6} 2.4 0 Z" fill="${light(i === 1 ? c.accent : c.trim, 0.15)}" stroke="${p.line}" stroke-width="1.2" stroke-opacity=".5" opacity=".9"/><path d="M0 -2 L 0 ${f(-h * 0.85)}" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".8"/></g>`;
    })
    .join("");
}

/**
 * Its own bloom, on its crown (no Legendary's lotus): four petals of
 * aurora behind, three in front round a crystal heart; from behind, the
 * petals' backs and no heart.
 */
function auroraBloom(p: FormPaint, x: number, y: number, back: boolean) {
  const { c, id, line } = p;
  const low = c.body2 ?? c.trim;
  const petal = (deg: number, h: number, w: number, fill: string) =>
    `<path d="M${x} ${y} C ${f(x - w)} ${f(y - h * 0.45)} ${f(x - w * 0.6)} ${f(y - h * 0.85)} ${x} ${f(y - h)} C ${f(x + w * 0.6)} ${f(y - h * 0.85)} ${f(x + w)} ${f(y - h * 0.45)} ${x} ${y} Z" fill="${fill}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round" transform="rotate(${deg} ${x} ${y})"/>`;
  const defs =
    `<defs><linearGradient id="${id("bloomA")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c.trim, 0.15)}"/><stop offset=".5" stop-color="${c.trim}"/><stop offset="1" stop-color="${c.accent}"/></linearGradient>` +
    `<linearGradient id="${id("bloomB")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c.body, 0.3)}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs>`;
  const behind = [-60, -24, 24, 60]
    .map((d) => petal(d, 18, 7, `url(#${id("bloomB")})`))
    .join("");
  const front = back
    ? ""
    : [-34, 0, 34]
        .map((d) => petal(d, 17, 6.6, `url(#${id("bloomA")})`))
        .join("") +
      // A crystal heart, a glint on it.
      `<path d="M${x} ${f(y - 8)} L ${f(x + 4)} ${f(y - 3.2)} L ${x} ${f(y + 1)} L ${f(x - 4)} ${f(y - 3.2)} Z" fill="#ffffff" stroke="${line}" stroke-width="1" stroke-linejoin="round"/>` +
      `<path d="M${x} ${f(y - 8)} L ${f(x + 4)} ${f(y - 3.2)} L ${x} ${f(y - 3.2)} Z" fill="${light(c.accent, 0.5)}"/>`;
  return defs + behind + front;
}

/** The curtains' path for each view (from the bloom, down past it). */
const VEIL: Record<
  PetView,
  { pts: [Pt, Pt, Pt, Pt]; w0: number; w1: number; op: number }[]
> = {
  front: [
    {
      pts: [
        [44, 37],
        [25, 40],
        [14, 60],
        [11, 88],
      ],
      w0: 8,
      w1: 20,
      op: 1,
    },
    {
      pts: [
        [56, 37],
        [75, 40],
        [86, 60],
        [89, 88],
      ],
      w0: 8,
      w1: 20,
      op: 1,
    },
  ],
  front3q: [
    {
      pts: [
        [46, 37],
        [31, 40],
        [21, 60],
        [18, 88],
      ],
      w0: 7,
      w1: 16,
      op: 0.95,
    },
    {
      pts: [
        [56, 37],
        [77, 38],
        [89, 58],
        [93, 86],
      ],
      w0: 8,
      w1: 20,
      op: 1,
    },
  ],
  side: [
    {
      pts: [
        [54, 35],
        [76, 34],
        [90, 56],
        [96, 82],
      ],
      w0: 8,
      w1: 19,
      op: 0.85,
    },
    {
      pts: [
        [52, 38],
        [70, 42],
        [80, 64],
        [84, 90],
      ],
      w0: 8,
      w1: 18,
      op: 1,
    },
  ],
  back3q: [
    {
      pts: [
        [46, 39],
        [34, 46],
        [28, 66],
        [26, 88],
      ],
      w0: 8,
      w1: 17,
      op: 0.95,
    },
    {
      pts: [
        [54, 39],
        [66, 46],
        [72, 66],
        [74, 88],
      ],
      w0: 8,
      w1: 17,
      op: 0.95,
    },
  ],
  back: [
    {
      pts: [
        [46, 39],
        [34, 46],
        [28, 66],
        [26, 88],
      ],
      w0: 8,
      w1: 17,
      op: 0.95,
    },
    {
      pts: [
        [54, 39],
        [66, 46],
        [72, 66],
        [74, 88],
      ],
      w0: 8,
      w1: 17,
      op: 0.95,
    },
  ],
};
/** Turned three-quarters round, the bloom narrows about its middle. */
const BLOOM_TURN: Record<PetView, number> = {
  front: 1,
  front3q: 0.8,
  side: 0.7,
  back3q: 0.8,
  back: 1,
};

function auroraVeil(p: FormPaint, view: PetView): FormPieces {
  const x =
    view === "side" ? 51.5 : view === "front" || view === "back" ? 50 : 50.5;
  const k = BLOOM_TURN[view];
  const behind = view === "back" || view === "back3q";
  const curtains = VEIL[view]
    .map((v, i) => curtain(p, `${i}`, v.pts, v.w0, v.w1, v.op))
    .join("");
  // The bloom and its rays: one ornament the rig sways (pet-rig.ts, "bloom").
  const crown = `<g transform="translate(${x} 0) scale(${k} 1) translate(${-x} 0)">${rays(p, x, 30)}${auroraBloom(p, x, 37, behind)}</g>`;
  return behind
    ? // From behind it falls over its back: nearer the camera than the body,
      // under its arms.
      { body: { over: curtains }, accTop: { over: crown } }
    : { accBack: { under: curtains }, accTop: { over: crown } };
}

/* ------------------------------------------------------------ reef crest */

/**
 * The reef by view, from where a piece stands on the shell (SHELL_CROWN,
 * the centre scute's middle): each coral's offset (dx, dy), height, colour
 * index and lean. The sea fan (the tallest) stands on the crown itself.
 */
const REEF_FRONT: [number, number, number, number, number][] = [
  [-26, 14.5, 9, 2, -0.5],
  [-15, 4.5, 14, 0, -0.3],
  [0, 0.5, 20, 1, 0],
  [15, 4.5, 14, 2, 0.3],
  [26, 14.5, 9, 0, 0.5],
];
const REEF_3Q: [number, number, number, number, number][] = [
  [-26, 11.5, 9, 2, -0.5],
  [-14, 2.5, 13, 0, -0.3],
  [0, 0.5, 20, 1, 0],
  [14, 1.5, 14, 2, 0.3],
  [26, 11.5, 9, 0, 0.5],
];
const REEF: Record<PetView, [number, number, number, number, number][]> = {
  front: REEF_FRONT,
  front3q: REEF_3Q,
  side: [
    [-13.5, 7, 10, 2, -0.4],
    [0, 0.5, 18, 1, -0.1],
    [13.5, 1, 14, 0, 0.25],
    [26.5, 9, 9, 2, 0.5],
  ],
  back3q: REEF_3Q.map(([dx, dy, h, k, l]) => [dx, dy, h, (2 - k) as number, l]),
  back: REEF_FRONT.map(([dx, dy, h, k, l]) => [
    dx,
    dy,
    h,
    (2 - k) as number,
    l,
  ]),
};
/** The reef in a view, placed on the shell's crown. */
const reefAt = (view: PetView) => {
  const { x, y } = SHELL_CROWN[view];
  return REEF[view].map(
    ([dx, dy, h, k, l]) => [x + dx, y + dy, h, k, l] as const,
  );
};

/** How wide the sea fan shows in each view (flat, it turns edge-on). */
const FAN_TURN: Record<PetView, number> = {
  front: 1,
  front3q: 0.72,
  side: 0.38,
  back3q: 0.72,
  back: 1,
};

/** A point along a quadratic from `a` by `c` to `b`, `t` of the way. */
const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

/**
 * A branching coral, `h` tall from its foot at (x, y), leaning: drawn rich
 * (owner, 15 Dec: "refine ... cho đẹp và sinh động hơn chứ ko vẽ quá đơn
 * giản"): each branch shaded down one side and lit up the other, forking
 * into two twigs at its tip, polyps dotted along it.
 */
function coral(
  p: FormPaint,
  x: number,
  y: number,
  h: number,
  col: string,
  lean: number,
) {
  const { line } = p;
  const tipX = x + lean * h,
    tipY = y - h;
  type Limb = { a: Pt; c: Pt; b: Pt };
  const branch = (t: number, dir: 1 | -1, len: number): Limb => {
    const bx = x + (tipX - x) * t,
      by = y + (tipY - y) * t;
    return {
      a: [bx, by],
      c: [bx + dir * len * 0.6, by - len * 0.1],
      b: [bx + dir * len * 0.7 + lean * len * 0.3, by - len * 0.75],
    };
  };
  const trunk: Limb = {
    a: [x, y],
    c: [x + lean * h * 0.2, y - h * 0.55],
    b: [tipX, tipY],
  };
  const limbs = [trunk, branch(0.35, -1, h * 0.45), branch(0.55, 1, h * 0.4)];
  if (h > 12) limbs.push(branch(0.75, -1, h * 0.28));
  const w = h > 12 ? 3 : 2.4;
  const d = (l: Limb) =>
    `M${f(l.a[0])} ${f(l.a[1])} Q ${f(l.c[0])} ${f(l.c[1])} ${f(l.b[0])} ${f(l.b[1])}`;
  // Two short twigs forking off each tip.
  const twigs = (l: Limb) => {
    const [ex, ey] = l.b,
      [px, py] = quad(l.a, l.c, l.b, 0.85);
    const a = Math.atan2(ey - py, ex - px);
    return [-0.6, 0.6]
      .map((da) => {
        const len = w * 1.15;
        return `M${f(ex)} ${f(ey)} L ${f(ex + Math.cos(a + da) * len)} ${f(ey + Math.sin(a + da) * len)}`;
      })
      .join(" ");
  };
  const all = limbs.map((l) => `${d(l)} ${twigs(l)}`).join(" ");
  const shade = dark(col, 0.28),
    lit = light(col, 0.5);
  const polyps = limbs
    .flatMap((l, k) =>
      [0.3, 0.55, 0.8].map((t) => {
        const [px, py] = quad(l.a, l.c, l.b, t);
        const side = (k + Math.round(t * 10)) % 2 ? 1 : -1;
        return `<circle cx="${f(px + side * w * 0.28)}" cy="${f(py)}" r="${f(w * 0.2)}" fill="${lit}"/>`;
      }),
    )
    .join("");
  return (
    `<path d="${all}" fill="none" stroke="${line}" stroke-width="${w + 2}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${all}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
    // Its shaded side and its lit ridge, for its roundness.
    `<path d="${all}" fill="none" stroke="${shade}" stroke-width="${f(w * 0.38)}" stroke-linecap="round" transform="translate(${f(w * 0.3)} 0)" opacity=".8"/>` +
    `<path d="${limbs.map(d).join(" ")}" fill="none" stroke="${lit}" stroke-width=".6" stroke-linecap="round" transform="translate(${f(-w * 0.25)} 0)" opacity=".85"/>` +
    polyps +
    limbs
      .map(
        (l) =>
          `<circle cx="${f(l.b[0])}" cy="${f(l.b[1])}" r="${f(w * 0.42)}" fill="${lit}"/>`,
      )
      .join("")
  );
}

/**
 * A sea fan, `h` tall from its foot at (x, y): a lattice of veins on a
 * scalloped rim, lit from its heart out, with a lit edge and polyps on its
 * lattice.
 */
function seaFan(p: FormPaint, x: number, y: number, h: number, col: string) {
  const { line, id } = p;
  const cy = y - h * 0.3,
    r = h * 0.72;
  const at = (deg: number, k = 1): Pt => [
    x + Math.cos(deg * (Math.PI / 180)) * r * k * 1.1,
    cy + Math.sin(deg * (Math.PI / 180)) * r * k,
  ];
  const a0 = at(-160),
    a1 = at(-20);
  // Its rim: scalloped, five lobes.
  let rim = `M${x} ${y} L ${f(a0[0])} ${f(a0[1])}`;
  for (let i = 1; i <= 5; i++) {
    const m = at(-160 + 28 * (i - 0.5), 1.12),
      e = at(-160 + 28 * i);
    rim += ` Q ${f(m[0])} ${f(m[1])} ${f(e[0])} ${f(e[1])}`;
  }
  rim += ` L ${f(a1[0])} ${f(a1[1])} Z`;
  const ribs = [-150, -130, -110, -90, -70, -50, -30];
  const veins = ribs
    .map((d) => {
      const e = at(d, 0.97);
      return `M${x} ${f(y - 1)} L ${f(e[0])} ${f(e[1])}`;
    })
    .join(" ");
  const arc = (k: number) => {
    const s0 = at(-155, k),
      s1 = at(-25, k);
    return `M${f(s0[0])} ${f(s0[1])} A ${f(r * k * 1.1)} ${f(r * k)} 0 0 1 ${f(s1[0])} ${f(s1[1])}`;
  };
  const polyps = ribs
    .flatMap((d, i) =>
      [0.55, 0.85].map((k) => {
        const [px, py] = at(d + (i % 2 ? 6 : -6), k);
        return `<circle cx="${f(px)}" cy="${f(py)}" r=".55" fill="#fff" opacity=".75"/>`;
      }),
    )
    .join("");
  const g = id("seaFan");
  return (
    `<defs><radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${f(y - 1)}" r="${f(r * 1.15)}"><stop offset="0" stop-color="${light(col, 0.55)}"/><stop offset=".55" stop-color="${col}"/><stop offset="1" stop-color="${dark(col, 0.12)}"/></radialGradient></defs>` +
    `<path d="${rim}" fill="url(#${g})" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="${veins} ${arc(0.4)} ${arc(0.68)} ${arc(0.9)}" fill="none" stroke="${light(col, 0.6)}" stroke-width=".75" stroke-linecap="round" opacity=".95"/>` +
    `<path d="${veins}" fill="none" stroke="${dark(col, 0.25)}" stroke-width=".4" stroke-linecap="round" opacity=".6" transform="translate(.5 .3)"/>` +
    polyps +
    // Its lit inner rim.
    `<path d="${arc(1.02)}" fill="none" stroke="#fff" stroke-width=".6" stroke-linecap="round" opacity=".55"/>` +
    `<path d="M${x} ${y} L ${x} ${f(y - 3)}" stroke="${line}" stroke-width="3" stroke-linecap="round"/>`
  );
}

function reefCrest(p: FormPaint, view: PetView): FormPieces {
  const { c } = p;
  const cols = [mix(c.trim, "#ff4d8d", 0.55), c.trim, light(c.accent, 0.1)];
  // The sea fan is its own ornament (pet-rig.ts, "fan": it sways as if
  // under water); the branching corals grow on the shell.
  const reef = reefAt(view)
    .filter(([, , h]) => h < 18)
    .map(([x, y, h, k, lean]) => coral(p, x, y, h, cols[k]!, lean))
    .join("");
  const fan = reefAt(view)
    .filter(([, , h]) => h >= 18)
    .map(
      ([x, y, h, k]) =>
        // Flat, facing front and back: edge-on in profile.
        `<g transform="translate(${x} 0) scale(${FAN_TURN[view]} 1) translate(${-x} 0)">${seaFan(p, x, y, h, cols[k]!)}</g>`,
    )
    .join("");
  // Pearls set at the corals' feet.
  const pearls = reefAt(view)
    .filter((_, i) => i % 2 === 1)
    .map(
      ([x, y]) =>
        `<circle cx="${x + 2.4}" cy="${y + 1.4}" r="1.6" fill="#fff8e7" stroke="${p.line}" stroke-width=".8"/><circle cx="${x + 2}" cy="${y + 1}" r=".5" fill="#fff"/>`,
    )
    .join("");
  return { body: { over: reef + pearls }, accTop: { over: fan } };
}

/* ----------------------------------------------------------------- entry */

const FORMS: Record<
  PetMythicForm,
  (p: FormPaint, view: PetView) => FormPieces
> = {
  "comet-tail": cometTail,
  "aurora-veil": auroraVeil,
  "reef-crest": reefCrest,
  "world-canopy": worldCanopy,
  "void-mane": voidMane,
  "nebula-rings": nebulaRings,
};

/** A form's pieces in a view (none for a form not drawn yet). */
export function mythicFormPieces(
  form: PetMythicForm,
  p: FormPaint,
  view: PetView,
): FormPieces {
  return FORMS[form](p, view);
}

/**
 * Put a form's pieces on a pet's layers: on the layer they name, under,
 * over or instead of it. A layer the pet doesn't have yet is added: behind
 * everything if it goes under, in front of everything if it goes over.
 */
export function withFormPieces(
  layers: [PetLayerName, string][],
  pieces: FormPieces,
): [PetLayerName, string][] {
  const out = layers.map(([n, svg]) => {
    const piece = pieces[n];
    if (!piece) return [n, svg] as [PetLayerName, string];
    const mid = piece.replace ?? (piece.wrap ? piece.wrap(svg) : svg);
    return [n, (piece.under ?? "") + mid + (piece.over ?? "")] as [
      PetLayerName,
      string,
    ];
  });
  for (const [n, piece] of Object.entries(pieces) as [
    PetLayerName,
    FormPiece,
  ][]) {
    if (layers.some(([m]) => m === n)) continue;
    if (piece.under || piece.replace)
      out.unshift([n, (piece.under ?? "") + (piece.replace ?? "")]);
    if (piece.over) out.push([n, piece.over]);
  }
  return out;
}
