/**
 * The sunburst window "Gray Is a Color" fills with light (prismell-fx.ts):
 * seven panes of cut glass in an arch that stands on the court. Every facet
 * is a pair of triangles with its own tone, worked out once from which way
 * it faces the light (from above, a little to the left), so the frame has
 * thickness, the glass is cut and the sill stands on its shadow. Drawn each
 * frame into the effects engine's floor layer: no picture to make or load.
 */
import { GRAY_IS_A_COLOR as G } from "../../../../../packages/shared/src/story/gray-is-a-color";
import { PRISM_COLORS } from "../../../../../packages/shared/src/raid-prismatail";
import {
  type Facet,
  GILT,
  LEAD,
  MARBLE,
  type Material,
  type Point,
  type Quad,
  facingSun,
  fillFacet as fill,
  mix,
  tone,
} from "../../cut-facets";
import type { Fx } from "../../fx-engine";

/** The rainbow's seven bands: every gray has its own name (chapter-5.md). */
export const SEVEN_GRAYS = [
  0xf4f1ea, // pearl
  0xd3d8df, // silver
  0x8d99a8, // slate
  0xa3a29d, // pewter
  0x767a84, // smoke
  0xbdb9b6, // dove
  0x8f8a82, // stone
] as const;
/** Prismell's own colors (PRISM_COLORS), in a rainbow's order. */
const SEVEN_COLORS = [0, 6, 1, 2, 3, 4, 5].map((i) => PRISM_COLORS[i]!);

/** A pane's facet: dark, lit, gone gray, and how far from the hub it is (0–1). */
interface GlassFacet extends Facet {
  lit: Tones;
  gray: Tones;
  far: number;
}

/** Radii of the half circle, and how much taller than wide it stands. */
const FAN = { inner: 50, glass: 123, frame: 140, rise: 1.1 } as const;
const NIGHT = { shade: 0x1f1a35, body: 0x3f3866, shine: 0x8f88c4 } as const;
const LIT = { shade: 0xc9c8d8, body: 0xfffaf0, shine: 0xffffff } as const;
/** Pane `i` lit: white light through pale colored glass, or through its gray. */
const COLORED = SEVEN_COLORS.map((c): Material => ({
  shade: mix(LIT.shade, c, 0.75),
  body: mix(LIT.body, c, 0.55),
  shine: mix(LIT.shine, c, 0.15),
}));
const GRAYED = SEVEN_GRAYS.map((c): Material => ({
  shade: mix(c, LEAD, 0.2),
  body: c,
  shine: mix(c, LIT.shine, 0.7),
}));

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
      lit: [tone(COLORED[i]!, facing[0]), tone(COLORED[i]!, facing[1])],
      gray: [tone(GRAYED[i]!, facing[0]), tone(GRAYED[i]!, facing[1])],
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
      at: [onFan(from, 0), onFan(to, 0), onFan(to, 42), onFan(from, 42)],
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

type Tones = readonly [number, number];
/** A pair of tones, `k` of the way from one to the other. */
const between = (from: Tones, to: Tones, k: number): Tones =>
  k <= 0
    ? from
    : k >= 1
      ? to
      : [mix(from[0], to[0], k), mix(from[1], to[1], k)];

let cut: GlassFacet[][] | undefined;
const glass = () =>
  (cut ??= Array.from({ length: G.panes }, (_, i) => paneFacets(i)));

/**
 * The window, each pane as far lit from the hub out as `panes` says (0–1),
 * each in its own color; `gray` is how far those colors have drained into
 * the seven grays (0–1), as the last pane throws its rainbow.
 */
export function drawWindow(
  fx: Fx,
  panes: readonly number[],
  alpha: number,
  gray = 0,
) {
  // It stands on the floor: under every fighter.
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
      const light = between(f.lit, f.gray, gray);
      fill(g, f.at, between(f.tones, light, k), alpha);
    }
    if (lit > 0 && gray < 1) {
      const [x, y] = onFan(paneAngle(i, 0.5), FAN.glass * 0.7);
      fx.glow(x, y, 44, COLORED[i]!.body, 0.3 * lit * alpha * (1 - gray), true);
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
