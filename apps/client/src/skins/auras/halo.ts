import { mix } from "../fx-timing";
import {
  blend,
  flatRing,
  dot,
  glint,
  layerAt,
  line,
  nearness,
  passerSize,
  passing,
  SHADE,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import {
  loft,
  slab,
  solidFaces,
  solidInk,
  standAt,
  type Corner3,
  type Matter,
  type Stand,
} from "./solid";

/**
 * Halo (Legendary, Prismell's raid): a baby prism snail slides round the
 * fighter, its shell cut like a gem in every color, and the trail it leaves is
 * a rainbow.
 */
const BODY: Matter = {
  ink: 0x5a3560,
  shade: 0xe39aa8,
  base: 0xffcfc4,
  lit: 0xfff3e2,
};
const SHELL_INK = 0x3b2a78;
/** The shell's cuts, round it: pale where the light falls. */
const CUTS: Matter[] = (
  [
    [0xe8609a, 0xff93bb, 0xffdcea],
    [0xef8a45, 0xffb978, 0xffecd2],
    [0xd9ab2e, 0xffe07a, 0xfffbdc],
    [0x3fb57c, 0x86e9b0, 0xe0ffee],
    [0x3b9ad6, 0x7fd3ff, 0xe2f7ff],
    [0x7a66dd, 0xb0a0ff, 0xebe6ff],
  ] as const
).map(([shade, base, lit]) => ({ ink: SHELL_INK, shade, base, lit }));

/** The rainbow, from its outer edge in. */
const BANDS = [0xff8f8a, 0xffbe6e, 0xffe983, 0x8ceab2, 0x7ccfff, 0xa9a4ff];
const TRAIL = {
  /** Its middle line, how wide, and how far it reaches behind the snail. */
  r: 49,
  wide: 15,
  long: 0.86 * TAU,
  steps: 26,
};

function trail(s: AuraStage, head: number) {
  const g = s.back,
    { r, wide, long, steps } = TRAIL,
    // It narrows to nothing behind.
    broad = (k: number) => wide * Math.min(1, (1 - k) * 1.9) ** 0.8,
    at = (across: number, h: number) =>
      line(
        (k) =>
          spot(
            s,
            head - 0.1 - k * long,
            r + (across - 0.5) * broad(k),
            h,
          ),
        0,
        0.995,
        steps,
      );
  // Its own thin shade, then color beside color.
  strip(g, at(1.16, -1.6), at(-0.12, -0.6), SHADE, 0.34);
  BANDS.forEach((color, i) =>
    strip(
      g,
      at(1 - i / BANDS.length, 1),
      at(1 - (i + 1.06) / BANDS.length, 1),
      color,
    ),
  );
  // Wet still: a line of light along it, gone toward its end.
  strip(g, at(0.8, 1.4).slice(0, 15), at(0.7, 1.4).slice(0, 15), 0xffffff, 0.7);
}

/** The shell: a brilliant standing on its edge, `u` along the snail. */
const SHELL = { u: -2.5, h: 15.5, r: 13.5, cap: 8, half: 6.6, sides: 6 };
const shellRing = (r: number, v: number) =>
  Array.from({ length: SHELL.sides * 2 }, (_, i): Corner3 => {
    const a = (i / (SHELL.sides * 2)) * TAU;
    return [SHELL.u + Math.cos(a) * r, v, SHELL.h + Math.sin(a) * r];
  });
const GEM = loft(
  shellRing(SHELL.cap, -SHELL.half),
  shellRing(SHELL.r, 0),
  shellRing(SHELL.cap, SHELL.half),
);
/** The two caps come first (loft), then the cuts round them. */
const cutOf = (face: number) =>
  face < 2 ? CUTS[4] : CUTS[Math.floor((face - 2) / 2) % SHELL.sides];
/** The shell's coil on its cap, from the rim inward, on side `v`. */
const COIL = [-1, 1].map((side) =>
  [1.15, -1.15].map((w) =>
    line(
      (a) => ({
        x: SHELL.u + Math.cos(a) * (7.6 - a * 0.78 + w),
        y: SHELL.h + Math.sin(a) * (7.6 - a * 0.78 + w),
      }),
      0,
      1.35 * TAU,
      13,
    ).map((p): Corner3 => [p.x, side * SHELL.half, p.y]),
  ),
);

const FOOT = slab(
  [
    [-19, 0],
    [-9, 4.2],
    [11, 4.6],
    [16.5, 0],
  ],
  4.2,
);
const NECK = loft(
  [
    [8, -3.6, 1],
    [16.5, -3.6, 1],
    [16.5, 3.6, 1],
    [8, 3.6, 1],
  ],
  [
    [12, -3.8, 12],
    [20.5, -3.8, 11],
    [20.5, 3.8, 11],
    [12, 3.8, 12],
  ],
  [
    [13.6, -2.2, 15],
    [18.6, -2.2, 14.4],
    [18.6, 2.2, 14.4],
    [13.6, 2.2, 15],
  ],
);
/** Its eyes on their stalks: from, to. */
const EYES = [-1, 1].map((side) => ({
  root: [15.6, side * 1.8, 13.5] as Corner3,
  eye: [18, side * 4, 22] as Corner3,
}));

function stalk(g: G, on: Stand, k: number, i: number) {
  const [p, q] = [on.at(EYES[i].root), on.at(EYES[i].eye)],
    bar = (w: number, color: number) =>
      strip(
        g,
        [
          { x: p.x - w, y: p.y },
          { x: q.x - w, y: q.y },
        ],
        [
          { x: p.x + w, y: p.y },
          { x: q.x + w, y: q.y },
        ],
        color,
      );
  bar(2.1 * k, BODY.ink);
  dot(g, q, 4.1 * k, BODY.ink);
  bar(0.95 * k, BODY.base);
  dot(g, q, 3 * k, 0xffffff);
  dot(g, { x: q.x + on.at([1, 0, 0]).x - on.at([0, 0, 0]).x, y: q.y + 0.3 }, 1.7 * k, 0x2b1b3d);
}

function snail(s: AuraStage, a: number) {
  const g = layerAt(s, a),
    near = (nearness(a) + 1) / 2,
    k = mix(1.12, 1.18, near) * passerSize(s),
    // It stretches and draws up as a snail does.
    on = standAt(s, a, TRAIL.r, 1 + 0.4 * swing(s, 1800), k),
    /** Going away from the camera, its head is behind its shell. */
    away = Math.cos(a) < 0;
  const head = () => {
    stalk(g, on, k, 0);
    solidInk(g, on, NECK, BODY.ink);
    solidFaces(g, on, NECK, BODY);
    stalk(g, on, k, 1);
  };
  const shell = () => {
    solidInk(g, on, GEM, SHELL_INK, 1.5);
    solidFaces(g, on, GEM, cutOf);
    const side = Math.sin(a) > 0 ? 1 : 0;
    if (Math.abs(Math.sin(a)) > 0.12)
      strip(
        g,
        COIL[side][0].map(on.at),
        COIL[side][1].map(on.at),
        SHELL_INK,
        0.75,
      );
  };
  solidInk(g, on, FOOT, BODY.ink);
  solidFaces(g, on, FOOT, BODY);
  if (away) head();
  shell();
  if (!away) head();
}

export function drawHalo(s: AuraStage) {
  const a = turnAt(s) + 0.9;
  trail(s, a);
  snail(s, a);
}
