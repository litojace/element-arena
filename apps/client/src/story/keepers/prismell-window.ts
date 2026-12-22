/**
 * The sunburst window "Gray Is a Color" fills with light (prismell-fx.ts):
 * seven panes of cut glass in an arch that stands on the court. Every facet
 * is a pair of triangles with its own tone, worked out once from which way
 * it faces the light (from above, a little to the left), so the frame has
 * thickness, the glass is cut and the sill stands on its shadow. Drawn each
 * frame into the effects engine's floor layer: no picture to make or load.
 */
import { GRAY_IS_A_COLOR as G } from "../../../../../packages/shared/src/story/gray-is-a-color";
import type { Fx } from "../../fx-engine";

type Point = readonly [x: number, y: number];
/** Four corners in order round the shape; drawn as two triangles. */
type Quad = readonly [Point, Point, Point, Point];
interface Facet {
  at: Quad;
  /** The two triangles' colors. */
  tones: readonly [number, number];
}
/** A pane's facet: dark and lit, and how far from the hub it is (0–1). */
interface GlassFacet extends Facet {
  lit: readonly [number, number];
  far: number;
}

/** Radii of the half circle, and how much taller than wide it stands. */
const FAN = { inner: 58, glass: 132, frame: 150, rise: 1.1 } as const;
const SUN: Point = [-0.36, -0.93];
const LEAD = 0x1d182b;
const GILT = { shade: 0x6e4a1c, body: 0xd0a04a, shine: 0xffeeb4 } as const;
const MARBLE = { shade: 0xa89a88, body: 0xe6dccb, shine: 0xfffaf0 } as const;
const NIGHT = { shade: 0x1f1a35, body: 0x3f3866, shine: 0x8f88c4 } as const;
const LIT = { shade: 0xc9c8d8, body: 0xfffaf0, shine: 0xffffff } as const;
type Material = { shade: number; body: number; shine: number };

const mix = (a: number, b: number, k: number) =>
  [16, 8, 0].reduce((sum, s) => {
    const from = (a >> s) & 255;
    return sum + (Math.round(from + (((b >> s) & 255) - from) * k) << s);
  }, 0);
/** A material turned `facing` the light: -1 away, 0 flat on, 1 straight at it. */
const tone = (m: Material, facing: number) =>
  facing < 0
    ? mix(m.body, m.shade, Math.min(1, -facing))
    : mix(m.body, m.shine, Math.min(1, facing));
const facingSun = (x: number, y: number) => x * SUN[0] + y * SUN[1];

const onFan = (angle: number, r: number): Point => [
  G.glass.x + Math.cos(angle) * r,
  G.glass.y + Math.sin(angle) * r * FAN.rise,
];
const PANE = Math.PI / G.panes;
/** The angle `across` pane `i` (0 its left side, 1 its right). */
const paneAngle = (i: number, across: number) => Math.PI + (i + across) * PANE;

/** Where a pane's cuts run, across and out from the hub; the ends are its bevel. */
const CUTS = {
  across: [0.05, 0.17, 0.5, 0.83, 0.95],
  out: [0, 0.09, 0.32, 0.55, 0.78, 0.93, 1],
} as const;

/** One pane's cut glass: a bevel all round, and two diamonds one above the other. */
function paneFacets(i: number): GlassFacet[] {
  const { across, out } = CUTS,
    lastA = across.length - 2,
    lastR = out.length - 2;
  const middle = paneAngle(i, 0.5),
    up: Point = [Math.cos(middle), Math.sin(middle)],
    right: Point = [-up[1], up[0]];
  /** Glass leaning `x` to the pane's right and `y` out from the hub. */
  const leaning = (x: number, y: number) =>
    facingSun(right[0] * x + up[0] * y, right[1] * x + up[1] * y);
  const at = (a: number, r: number) =>
    onFan(
      paneAngle(i, across[a]!),
      FAN.inner + 5 + (FAN.glass - FAN.inner - 5) * out[r]!,
    );
  const facets: GlassFacet[] = [];
  const add = (r: number, quad: Quad, facing: readonly [number, number]) =>
    facets.push({
      at: quad,
      tones: [tone(NIGHT, facing[0]), tone(NIGHT, facing[1])],
      lit: [tone(LIT, facing[0]), tone(LIT, facing[1])],
      far: out[r]!,
    });
  for (let r = 0; r <= lastR; r++)
    for (let a = 0; a <= lastA; a++) {
      const [p, q, s, t]: Quad = [
        at(a, r),
        at(a + 1, r),
        at(a + 1, r + 1),
        at(a, r + 1),
      ];
      const x = a === 0 ? -1 : a === lastA ? 1 : 0,
        y = r === 0 ? -1 : r === lastR ? 1 : 0;
      if (x || y) {
        // The bevel: the top and the foot run the pane's whole width.
        const facing = leaning(y ? 0 : x, y) * 0.85;
        add(r, [p, q, s, t], [facing, facing]);
        continue;
      }
      // A quarter of a diamond, split along its edge: the diamond's own side
      // leans away from its middle, the corner outside it lies flat.
      const left = a === 1,
        near = r % 2 === 1;
      const side = leaning(left ? -0.7 : 0.7, near ? -0.7 : 0.7) * 0.75,
        flat = -0.12;
      if (left === near)
        add(r, [q, s, t, p], left ? [side, flat] : [flat, side]);
      else add(r, [p, q, s, t], left ? [side, flat] : [flat, side]);
    }
  return facets;
}

/** A molding round the arch from `r0` out to `r1`, leaning in (-1) or out (1). */
function molding(
  m: Material,
  r0: number,
  r1: number,
  lean: number,
  parts = 28,
): Facet[] {
  return Array.from({ length: parts }, (_, k) => {
    const from = Math.PI + (k / parts) * Math.PI,
      to = Math.PI + ((k + 1) / parts) * Math.PI,
      mid = (from + to) / 2;
    const color = tone(m, facingSun(Math.cos(mid), Math.sin(mid)) * lean);
    return {
      at: [onFan(from, r0), onFan(to, r0), onFan(to, r1), onFan(from, r1)],
      tones: [color, color],
    };
  });
}

/** A box's face between two heights below the glass, its ends drawn in by `taper`. */
const slab = (
  half: number,
  top: number,
  bottom: number,
  color: number,
  taper = 0,
): Facet => ({
  at: [
    [G.glass.x - half, G.glass.y + top],
    [G.glass.x + half, G.glass.y + top],
    [G.glass.x + half - taper, G.glass.y + bottom],
    [G.glass.x - half + taper, G.glass.y + bottom],
  ],
  tones: [color, color],
});

/** Bars between the panes: lead, with a gilt ridge the light catches. */
const BARS: Facet[] = Array.from({ length: G.panes + 1 }, (_, i) => {
  const angle = paneAngle(i, 0),
    side: Point = [-Math.sin(angle), Math.cos(angle)];
  const strip = (from: number, to: number, color: number): Facet => {
    const at = (r: number, off: number): Point => {
      const [x, y] = onFan(angle, r);
      return [x + side[0] * off, y + side[1] * off];
    };
    return {
      at: [
        at(FAN.inner, from),
        at(FAN.inner, to),
        at(FAN.glass + 2, to),
        at(FAN.glass + 2, from),
      ],
      tones: [color, color],
    };
  };
  const lit = facingSun(side[0], side[1]);
  return [
    strip(-3.6, 3.6, LEAD),
    strip(-2.2, 0, tone(GILT, -lit)),
    strip(0, 2.2, tone(GILT, lit)),
  ];
}).flat();

const FRAME: Facet[] = [
  ...molding(
    { shade: LEAD, body: LEAD, shine: LEAD },
    FAN.glass,
    FAN.frame + 3,
    0,
  ),
  ...molding(GILT, FAN.glass + 2, FAN.glass + 6, -0.9),
  ...molding(GILT, FAN.glass + 7, FAN.frame - 3, 0.35),
  ...molding(GILT, FAN.frame - 3, FAN.frame + 1, 1),
];
/** The hub: a gilt half sun, its rays cut like the glass. */
const HUB: Facet[] = [
  ...molding({ shade: LEAD, body: LEAD, shine: LEAD }, 0, FAN.inner, 0),
  ...molding(GILT, FAN.inner - 6, FAN.inner - 1, 1),
  ...Array.from({ length: 14 }, (_, k): Facet => {
    const from = Math.PI + (k / 14) * Math.PI,
      to = from + Math.PI / 14;
    const color = tone(GILT, k % 2 ? 0.35 : -0.5);
    return {
      at: [onFan(from, 0), onFan(to, 0), onFan(to, 49), onFan(from, 49)],
      tones: [color, color],
    };
  }),
];
/** The marble sill: a lit top, a front, its shaded foot, a gilt line. */
const SILL: Facet[] = [
  slab(FAN.frame + 13, -7, 17, LEAD, 3),
  slab(FAN.frame + 11, -5, 0, MARBLE.shine),
  slab(FAN.frame + 10, 0, 8, MARBLE.body),
  slab(FAN.frame + 10, 3, 5, GILT.body),
  slab(FAN.frame + 9, 8, 15, MARBLE.shade, 2),
];

const STUD = 7;
/** A cut gem on the frame over each pane: it lights when its pane is full. */
const studs = Array.from({ length: G.panes }, (_, i) => {
  const [x, y] = onFan(paneAngle(i, 0.5), FAN.glass + 12);
  const [n, e, s, w]: Quad = [
    [x, y - STUD],
    [x + STUD * 0.8, y],
    [x, y + STUD],
    [x - STUD * 0.8, y],
  ];
  const o: Point = [x, y];
  return {
    center: o,
    faces: [
      { at: [n, o, w, w], facing: 0.9 },
      { at: [n, e, o, o], facing: 0.3 },
      { at: [w, o, s, s], facing: -0.3 },
      { at: [o, e, s, s], facing: -0.8 },
    ] as { at: Quad; facing: number }[],
  };
});

/** A facet's two tones, `k` of the way from dark to lit. */
const between = (f: GlassFacet, k: number) =>
  [mix(f.tones[0], f.lit[0], k), mix(f.tones[1], f.lit[1], k)] as const;

let cut: GlassFacet[][] | undefined;
const glass = () =>
  (cut ??= Array.from({ length: G.panes }, (_, i) => paneFacets(i)));

function fill(
  g: Fx["floorSolid"],
  at: Quad,
  [one, two]: readonly [number, number],
  alpha: number,
) {
  const [a, b, c, d] = at;
  g.fillStyle(one, alpha).fillTriangle(a[0], a[1], b[0], b[1], c[0], c[1]);
  if (c !== d)
    g.fillStyle(two, alpha).fillTriangle(a[0], a[1], c[0], c[1], d[0], d[1]);
}

/** The window, each pane as far lit from the hub out as `panes` says (0–1). */
export function drawWindow(fx: Fx, panes: readonly number[], alpha: number) {
  // It stands on the floor behind Prismell: under every fighter.
  const g = fx.floorSolid;
  const all = (facets: readonly Facet[]) =>
    facets.forEach((f) => fill(g, f.at, f.tones, alpha));
  // Its shadow on the floor: darkest where it stands.
  for (const [wide, tall, dark] of [
    [2.5, 58, 0.1],
    [2.34, 42, 0.14],
    [2.2, 28, 0.22],
  ] as const)
    g.fillStyle(LEAD, dark * alpha).fillEllipse(
      G.glass.x + 6,
      G.glass.y + 16,
      FAN.frame * wide,
      tall,
    );
  all(FRAME);
  panes.forEach((lit, i) => {
    for (const f of glass()[i]!) {
      // The light runs out from the hub, each cut brightening as it passes.
      const k = Math.min(1, Math.max(0, lit * 1.25 - f.far) / 0.25);
      fill(g, f.at, k === 0 ? f.tones : k === 1 ? f.lit : between(f, k), alpha);
    }
    if (lit > 0) {
      const [x, y] = onFan(paneAngle(i, 0.5), FAN.glass * 0.7);
      fx.glow(x, y, 44, LIT.body, 0.3 * lit * alpha, true);
    }
  });
  all(BARS);
  all(HUB);
  all(SILL);
  studs.forEach(({ center, faces }, i) => {
    const full = Math.max(0, (panes[i]! - 0.85) / 0.15);
    g.fillStyle(LEAD, alpha).fillCircle(center[0], center[1], STUD + 2);
    for (const f of faces) {
      const color = mix(tone(NIGHT, f.facing), tone(LIT, f.facing), full);
      fill(g, f.at, [color, color], alpha);
    }
  });
}
