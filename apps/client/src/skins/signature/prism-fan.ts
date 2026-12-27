import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, life, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  contactShadow,
  cutStar,
  disc,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Sunburst (Prismell): a glass prism drops onto the floor beside the fighter.
 * A sunbeam slants down into it and bursts out of its other side over the
 * floor, golden at first, then parting into five colours under the
 * fighter's feet.
 *
 * Seconds: the prism lands at 0.2, the beam is in by 0.36, the gold out by
 * 0.6, the colours part 0.7–1.05, all folds away 1.6–2.05.
 */
const LENGTH = 2.1;
const LINE = -4;
const GLASS = {
  ink: 0x3d4a86,
  base: 0xcfe6ff,
  lit: 0xffffff,
  shade: 0x8fa9e6,
  deep: 0x6b7fd0,
};
const GOLD = { ink: 0x8a4d06, lit: 0xfff3b8, base: 0xffc93c, shade: 0xef9d1f };
/** Far to near across the floor, each side of gold. */
const BANDS = [0xff6b7d, 0xffa53c, 0xffd93c, 0x5fd6a0, 0x7a8dff];

/** The prism: its near face, and how far back and right it runs. */
const NEAR: Pt[] = [
  { x: -70, y: LINE + 2 },
  { x: -52, y: LINE - 47 },
  { x: -32, y: LINE + 2 },
];
const BACK = { x: 13, y: -8 };
/** Where the light goes in and comes out. */
const IN = { x: -60, y: LINE - 26 };
const OUT = { x: -32, y: LINE - 3 };
const SUN = { x: -74, y: -146 };

/**
 * Where along the beam its layers begin: it comes out of the air below the
 * fighter's health bar, strongest at the glass, and is never cut by the bar.
 */
const FADES = { from: 0.34, to: 0.78 };
function beam(g: G, s: Stage, t: number, plain: boolean) {
  const come = smoothstep(0, 1, span(t, 0.2, 0.36)),
    a = come * (1 - smoothstep(1.5, 1.8, t));
  if (a <= 0) return;
  const dx = IN.x - SUN.x,
    dy = IN.y - SUN.y,
    l = Math.hypot(dx, dy),
    at = (k: number, w: number): Pt => ({
      x: SUN.x + dx * k - (dy / l) * w,
      y: SUN.y + dy * k + (dx / l) * w,
    }),
    n = plain ? 4 : 9,
    [foot, top] = NEAR,
    /** Where the beam's line `w` off its middle meets the glass's left face. */
    lands = (w: number) => {
      const o = at(0, w),
        fx = top.x - foot.x,
        fy = top.y - foot.y;
      return ((foot.x - o.x) * fy - (foot.y - o.y) * fx) / (dx * fy - dy * fx);
    },
    tip = come;
  // Long tapered layers, each starting nearer the glass: strongest there,
  // thinning out into the sky without an edge.
  for (const [w, tone, alpha, late] of [
    [12, GOLD.base, 0.62, 0],
    [7.5, GOLD.lit, 0.85, 0.06],
    [3.2, 0xffffff, 0.95, 0.14],
  ])
    for (let i = 0; i < n; i++) {
      const from = FADES.from + late,
        k = mix(from, FADES.to, i / n);
      if (k + 0.2 > tip) break;
      g.fillStyle(tone, a * (1 - (1 - alpha * 0.92) ** (1.6 / n))).fillPoints(
        [
          at(k, 0),
          at(k + 0.2, w * 0.8),
          at(tip * lands(w), w),
          at(tip * lands(-w), -w),
          at(k + 0.2, -w * 0.8),
        ].map(s.at),
        true,
      );
    }
  if (plain) return;
  for (let i = 0; i < 9; i++) {
    const k = (hash(i + 5) + t * 0.12) % 1,
      p = s.at(at(0.3 + 0.7 * k, mix(-9, 9, hash(i + 15)))),
      r = mix(0.7, 1.6, hash(i + 25)) * s.u;
    disc(g.fillStyle(GOLD.shade, 0.9 * a * k), p.x, p.y, r);
  }
}

/** The light on the floor: bands from the glass, one beside another. */
function fan(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const out = easeOut(span(t, 0.34, 0.6)),
    fold = smoothstep(1.6, 2.02, t),
    a = Math.min(1, out * 3) * (1 - smoothstep(1.72, 2.05, t)),
    part = smoothstep(0.68, 1.02, t);
  if (a <= 0) return;
  const reach = 98 * mix(0.3, 1, out),
    half = mix(0.28, 0.64, pop(span(t, 0.5, 0.95))) * (1 - 0.8 * fold),
    n = BANDS.length,
    steps = plain ? 4 : 9,
    /** `q` across (-1 far, 1 near), `d` out from the glass. */
    at = (q: number, d: number): Pt => ({
      x: OUT.x + Math.cos(q * half) * d,
      y: LINE + 4 + Math.sin(q * half) * d * flat,
    });
  /** A long petal of light: layers that all start at the glass. */
  const ray = (
    q: number,
    w: number,
    tone: number,
    alpha: number,
    long: number,
  ) => {
    g.fillStyle(tone, a * (1 - (1 - alpha * 0.95) ** (1.7 / steps)));
    for (let j = 0; j < steps; j++) {
      const d = long * (1 - (0.55 * j) / steps);
      g.fillPoints(
        [
          at(q, 3),
          at(q - w, d * 0.8),
          at(q - w * 0.72, d * 0.93),
          at(q, d),
          at(q + w * 0.72, d * 0.93),
          at(q + w, d * 0.8),
        ].map(s.at),
        true,
      );
    }
  };
  // Rays that shoot ahead of the rest when it bursts out.
  const burst = life(t, 0.36, 0.5, 0.66, 0.95);
  if (burst > 0 && !plain)
    for (let i = 0; i < 6; i++)
      ray(
        -1.05 + 0.42 * i,
        0.05,
        i % 2 ? GOLD.lit : GOLD.base,
        0.9 * burst,
        reach * mix(0.92, 1.1, hash(i + 33)),
      );
  for (let i = 0; i < n; i++) {
    const q = -1 + (2 * i + 1) / n,
      // Its ends run out unevenly, as a burst of rays does.
      long = reach * [0.86, 0.97, 1.04, 0.95, 0.84][i];
    if (part < 1) ray(q, 1 / n, GOLD.base, 0.86 * (1 - part), long);
    if (part > 0) ray(q, 1 / n, BANDS[i], 0.9 * part, long);
    // Each band's bright heart, gold while they are one.
    ray(q, 0.07, GOLD.lit, mix(0.9, 0.5, part), long * 0.9);
  }
}

function prism(g: G, s: Stage, t: number, plain: boolean) {
  const fall = span(t, 0, 0.2),
    a = Math.min(1, fall * 5) * (1 - smoothstep(1.78, 2.06, t)),
    hop = 7 * Math.sin(Math.PI * span(t, 0.2, 0.34)),
    up = 70 * (1 - fall * fall) + hop,
    p = (q: Pt, far = 0): Pt =>
      s.at({ x: q.x + BACK.x * far, y: q.y + BACK.y * far - up });
  contactShadow(g, s, { x: -46, y: LINE + 1, w: 40 }, 0.85 * a * fall);
  if (a <= 0) return;
  const [l, top, r] = NEAR,
    hot = span(t, 0.3, 0.42) * (1 - span(t, 1.5, 1.8)),
    inner = (k: number) => ({
      x: mix(IN.x, OUT.x, k),
      y: mix(IN.y, OUT.y - 4, k),
    });
  // Whole outline, then the right side running back, then the near face.
  solidShape(
    g,
    [p(l), p(top), p(top, 1), p(r, 1), p(r)],
    GLASS.shade,
    GLASS.ink,
    2 * s.u,
    a,
  );
  g.fillStyle(GLASS.deep, 0.85 * a).fillPoints(
    [
      p({ x: mix(top.x, r.x, 0.5), y: mix(top.y, r.y, 0.5) }),
      p({ x: mix(top.x, r.x, 0.5), y: mix(top.y, r.y, 0.5) }, 1),
      p(r, 1),
      p(r),
    ],
    true,
  );
  g.fillStyle(GLASS.base, a).fillPoints([p(l), p(top), p(r)], true);
  // The far edges show through the glass.
  g.lineStyle(1.1 * s.u, GLASS.shade, 0.9 * a).strokePoints([
    p(l),
    p({ x: l.x + 12, y: l.y - 7 }),
    p({ x: top.x + 5, y: top.y + 12 }),
  ]);
  // The light bends as it goes through, wider as it goes.
  if (hot > 0) {
    const i0 = inner(0),
      i1 = inner(1);
    g.fillStyle(GOLD.base, 0.85 * hot * a).fillPoints(
      [
        p({ x: i0.x - 2, y: i0.y + 4 }),
        p({ x: i0.x + 2, y: i0.y - 5 }),
        p({ x: i1.x - 5, y: i1.y - 9 }),
        p({ x: i1.x - 1.6, y: i1.y + 1 }),
      ],
      true,
    );
    g.fillStyle(0xffffff, 0.9 * hot * a).fillPoints(
      [
        p({ x: i0.x, y: i0.y + 1.6 }),
        p({ x: i0.x + 1, y: i0.y - 2 }),
        p({ x: i1.x - 3, y: i1.y - 3 }),
        p({ x: i1.x - 2.4, y: i1.y - 0.6 }),
      ],
      true,
    );
  }
  // Polished edges: bright on the left, a long gleam down the face.
  g.fillStyle(GLASS.lit, 0.95 * a).fillPoints(
    [
      p({ x: l.x + 3.5, y: l.y - 1.6 }),
      p({ x: top.x - 0.6, y: top.y + 4 }),
      p({ x: top.x + 1.2, y: top.y + 7 }),
      p({ x: l.x + 8, y: l.y - 1.6 }),
    ],
    true,
  );
  g.lineStyle(1.4 * s.u, GLASS.lit, 0.9 * a).strokePoints([
    p({ x: top.x + 1.2, y: top.y + 1 }),
    p({ x: r.x - 1, y: r.y - 2 }),
  ]);
  if (plain) return;
  const glint = life(t, 0.34, 0.46, 0.6, 0.85) + life(t, 1.1, 1.22, 1.3, 1.5),
    c = p(top);
  if (glint > 0)
    cutStar(
      g,
      c.x + 1.5 * s.u,
      c.y + 1.5 * s.u,
      9 * glint * s.u,
      GOLD,
      glint * a,
      0.2,
    );
}

export const PRISM_FAN: DrawnEntrance = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 168, h: 170, feet: 0.69 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc);
    fan(under, s, t, flat, plain);
    beam(under, s, t, plain);
    prism(under, s, t, plain);
  },
};
