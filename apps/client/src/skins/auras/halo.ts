import { mix } from "../fx-timing";
import {
  cutAt,
  layerAt,
  line,
  nearness,
  passerSize,
  SHADE,
  shape,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
} from "./aura-kit";
import { bar, mark } from "./critter";
import { posed } from "./posed";
import { bead } from "./round";
import {
  loft,
  solidFaces,
  solidInk,
  standAt,
  type Corner3,
  type Matter,
  type Stand,
} from "./solid";
import { turning, type Band, type Sheet } from "./turning-part";

/**
 * Halo (Legendary, Prismell's raid): a baby prism snail slides round the
 * fighter, its shell cut like a gem in every color, and the trail it leaves is
 * a rainbow.
 */
const BODY = {
  ink: 0x5a3560,
  shade: 0xe39aa8,
  base: 0xffcfc4,
  lit: 0xfff3e2,
  blush: 0xff8fa6,
  eye: 0x2b1b3d,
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
  r: 53,
  wide: 18,
  long: 0.86 * TAU,
  steps: 26,
};

/** How far along the trail its light reaches, in steps. */
const WET = 15;
/** The trail of a snail at angle 0, `finer` times as many steps along it. */
function trailSheets(finer: number): Sheet[] {
  const { r, wide, long } = TRAIL,
    // It narrows to nothing behind.
    broad = (k: number) => wide * Math.min(1, (1 - k) * 1.9) ** 0.8,
    at = (across: number) =>
      line(
        (k) => cutAt(-0.1 - k * long, r + (across - 0.5) * broad(k)),
        0,
        0.995,
        TRAIL.steps * finer,
      ),
    // Its own thin shade, that starts under the snail.
    [start] = at(0.5),
    under = [1.16, -0.12].map((k) => [start, ...at(k).slice(1)]),
    // Wet still: a line of light along it, to a point.
    wet = WET * finer,
    [upper, lower] = [0.8, 0.7].map((k) => at(k).slice(0, wet));
  return [
    { h: -1.2, color: SHADE, alpha: 0.34, bands: [[under[0], under[1]]] },
    ...BANDS.map((color, i) => ({
      h: 1,
      color,
      bands: [
        [at(1 - i / BANDS.length), at(1 - (i + 1.06) / BANDS.length)] as Band,
      ],
    })),
    {
      h: 1.4,
      color: 0xffffff,
      alpha: 0.7,
      bands: [[upper, [...lower.slice(0, -1), upper[wet - 1]]]],
    },
  ];
}
const trail = turning(trailSheets(1), trailSheets(2));

/** The shell: a brilliant standing on its edge, `u` along the snail. */
const SHELL = { u: -4.5, h: 15.5, r: 13.5, cap: 8, half: 6.6, sides: 6 };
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

/** A cut across the snail at `u`: `wide` to each side, from the floor up. */
const slice = (u: number, wide: number, high: number): Corner3[] => [
  [u, -wide, 0],
  [u, -wide * 0.6, high],
  [u, wide * 0.6, high],
  [u, wide, 0],
];
const FOOT = loft(
  slice(-22, 0.8, 0.6),
  slice(-9, 5, 4.4),
  slice(10, 5, 5),
  slice(17, 2.6, 1.6),
);
/** Its neck's root and its round head, and the eyes on their stalks. From the
 *  side they are clear of the shell: that is where one goes behind the other. */
const NECK: Corner3 = [12, 0, 4],
  HEAD = { at: [17.4, 0, 11.6] as Corner3, r: 5.4 },
  EYES = [-1, 1].map((side): Corner3 => [18.8, side * 4.4, 22.5]);

function head(g: G, on: Stand, k: number, a: number) {
  const [neck, at] = [NECK, HEAD.at].map(on.at),
    r = HEAD.r * k,
    eyes = EYES.map(on.at),
    // Which way it goes on the screen, and how much of its face is seen.
    facing = -Math.sin(a),
    seen = 0.4 + 0.7 * Math.cos(a);
  for (const eye of eyes) {
    bar(g, at, eye, [2.1 * k, 2.1 * k], BODY.ink);
    bead(g, eye, 4.3 * k, BODY.ink);
  }
  bar(g, neck, at, [5.4 * k, 5.4 * k], BODY.ink);
  bead(g, at, r + 1.3, BODY.ink);
  bar(g, neck, at, [4 * k, 4 * k], BODY.base);
  bead(g, at, r, BODY.base);
  // Light on its brow.
  bead(g, { x: at.x - r * 0.28, y: at.y - r * 0.34 }, r * 0.52, BODY.lit);
  for (const eye of eyes) {
    bar(g, at, eye, [0.9 * k, 0.9 * k], BODY.base);
    bead(g, eye, 3.1 * k, BODY.base);
    mark(g, eye, 3.1 * k, 0xffffff, seen);
    // It looks where it goes.
    const pupil = { x: eye.x + facing * 1.1 * k, y: eye.y + 0.4 * k };
    mark(g, pupil, 1.8 * k, BODY.eye, seen);
  }
  // A blush on each cheek.
  for (const cheek of [-1, 1])
    mark(
      g,
      {
        x: at.x + (facing * 0.42 + cheek * 0.62 * Math.cos(a)) * r,
        y: at.y + r * 0.42,
      },
      1.5 * k,
      BODY.blush,
      seen,
    );
}

/** From its end its shell is as round as from its side, and its foot short. */
const END_ON = { short: 0.42, wide: 1.8 };
/** The snail at angle `a`, its foot's middle on the stage's. */
const snail = posed((g, s, a, k) => {
  const on = standAt(s, a, k, END_ON),
    // Going away from the camera, its head is behind its shell.
    away = Math.cos(a) < 0;
  // Its shadow, a little to the right: the light comes from the left.
  shape(
    g,
    line(
      (b) => {
        const p = on.at([Math.cos(b) * 23 - 1, Math.sin(b) * 6, -0.6]);
        return { x: p.x + 2 * k, y: p.y };
      },
      0,
      TAU,
      8,
    ).slice(1),
    SHADE,
    0.3,
  );
  solidInk(g, on, FOOT, BODY.ink, 1.1 * k);
  solidFaces(g, on, FOOT, BODY);
  if (away) head(g, on, k, a);
  solidInk(g, on, GEM, SHELL_INK, 1.25 * k);
  solidFaces(g, on, GEM, cutOf);
  // Seen from the end its coil is gone; it comes up softly as it turns.
  const coil = Math.min(1, (Math.abs(Math.sin(a)) - 0.1) / 0.5);
  if (coil > 0) {
    const [outer, inner] = COIL[Math.sin(a) > 0 ? 1 : 0];
    strip(g, outer.map(on.at), inner.map(on.at), SHELL_INK, 0.75 * coil);
  }
  if (!away) head(g, on, k, a);
});

export function drawHalo(s: AuraStage) {
  const a = turnAt(s) + 1.3,
    size = mix(1, 1.19, (nearness(a) + 1) / 2) * passerSize(s) ** 1.6;
  trail(s.back, s, a);
  // It draws itself up and lies down again as it slides.
  const at = spot(s, a, TRAIL.r, 1 + 0.4 * swing(s, 1800));
  snail(layerAt(s, a), s, at, a, size);
}
