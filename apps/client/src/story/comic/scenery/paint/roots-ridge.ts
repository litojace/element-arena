/**
 * The top of the Long Root, from the hall's dark below it (docs/story-scenery.md;
 * the finale's panel 4), painted whole by scripts/story-paint: the way out of
 * Pangrove's tunnel, bright behind whoever stands in it with the lamps the
 * hunt carries, the root running down from it to the right, and the dark. The
 * hunt stands along the root, against the light.
 *
 * `roots-far-light` is the one small light on the hall's floor, a long way
 * down: a prop, so a panel can put it out.
 */
import { FRAME } from "../vale-frame";
import { bloom, clamp01, css, fbm, grain, ink, mix, pen, trace } from "./brush";
import type { Ctx, RGB } from "./brush";
import { bedded } from "./roots-hall";
import { ROOTS } from "./roots-palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import {
  drawLimbs,
  limb,
  rootlets,
  type Limb,
  type Point,
  type RootLook,
} from "./roots-wood";

const { w: W, h: H } = FRAME;
const BLACK: RGB = [16, 12, 18];
/** The hunt's lamps, seen through the dust they raise. */
const LAMPLIGHT: RGB = [255, 206, 132];
const GLOW: RGB = [206, 120, 58];

/** The way out of the tunnel: its middle, half its width, its height. */
const MOUTH = { x: W * 0.4, foot: 760, rx: 1130, top: 96 };
const mouthAt = (a: number): Point => {
  const rough =
    1 +
    (fbm(Math.cos(a) * 2 + 9, Math.sin(a) * 2 + 9, 871, 3) - 0.5) * 0.22 +
    (fbm(Math.cos(a) * 11 + 9, Math.sin(a) * 11 + 9, 872, 2) - 0.5) * 0.06;
  return [
    MOUTH.x - Math.cos(a) * MOUTH.rx * rough,
    MOUTH.foot - Math.sin(a) ** 0.8 * (MOUTH.foot - MOUTH.top) * rough,
  ];
};
const mouth: readonly Point[] = Array.from({ length: 121 }, (_, i) =>
  mouthAt((i / 120) * Math.PI),
);

/**
 * The tunnel going back, its earth in spadefuls round it, warmer the nearer
 * the lamps, which stand in it behind whoever comes out.
 */
function tunnel(c: Ctx) {
  trace(c, mouth);
  const box = { x: MOUTH.x - 1400, y: 0, w: 2800, h: MOUTH.foot + 10 };
  grain(c, box, 2, (x, y) => {
    const dx = (x - MOUTH.x) / MOUTH.rx,
      dy = (y - MOUTH.foot) / (MOUTH.foot - MOUTH.top);
    const out = Math.hypot(dx, dy),
      a = Math.atan2(dy, dx);
    // How deep in: rings of digging, closer together the farther back.
    const deep = 1 / Math.max(0.16, out);
    const spade = fbm(a * 7, deep * 4.5, 873, 3) - 0.5;
    const clods = fbm(x / 24, y / 18, 874, 4) - 0.5;
    const near = clamp01(1.12 - out * 1.12);
    const earth = mix(
      ROOTS.earthDeep,
      ROOTS.earthLit,
      clamp01(0.34 + near * 0.7 + spade * 0.55 + clods * 0.6),
    );
    const warm = mix(GLOW, LAMPLIGHT, clamp01(near * 1.35 - 0.1));
    return [...mix(earth, warm, clamp01(near * 1.5 - 0.16)), 255];
  });
  trace(c, mouth);
  ink(c, 3, 0.9);
}

/** Two roots grown round the way out, one from each side, and their ends. */
const FRAMES: readonly (readonly [readonly Point[], RootLook])[] = [
  [
    [
      [MOUTH.x - MOUTH.rx - 50, 770],
      [MOUTH.x - MOUTH.rx - 10, 560],
      [MOUTH.x - 880, 280],
      [MOUTH.x - 430, 108],
      [MOUTH.x + 60, 44],
      [MOUTH.x + 420, -90],
    ],
    { from: 190, to: 60, seed: 891, moss: 0.3, holds: 1.6 },
  ],
  [
    [
      [MOUTH.x + MOUTH.rx + 80, 850],
      [MOUTH.x + MOUTH.rx + 20, 600],
      [MOUTH.x + 900, 330],
      [MOUTH.x + 520, 166],
      [MOUTH.x + 150, 66],
      [MOUTH.x - 170, -90],
    ],
    { from: 230, to: 70, seed: 894, moss: 0.3, holds: 1.6 },
  ],
];
function frames(c: Ctx) {
  const limbs = FRAMES.map(([points, look]) => limb(points, look));
  for (const [i, { spine }] of limbs.entries())
    rootlets(c, spine, 22, 130, 896 + i);
  drawLimbs(c, limbs);
  for (const one of limbs) unlit(c, one, 0.5, 0.62);
  for (const one of limbs) rim(c, one, -1);
}

/** The Long Root: across under their feet, then down into the dark. */
const LONG: readonly Point[] = [
  [-90, 742],
  [W * 0.14, 772],
  [W * 0.38, 792],
  [W * 0.6, 806],
  [W * 0.72, 850],
  [W * 0.79, 960],
  [W * 0.82, 1120],
];
const ridge = (): Limb =>
  limb(LONG, { from: 214, to: 190, seed: 861, moss: 0.4, worn: 1 });

/**
 * The edge of a root that looks at the light behind it (`side`: 1 its top, -1
 * its underside), broken by its bark, brightest where the light is.
 */
function rim(c: Ctx, { spine }: Limb, side: 1 | -1) {
  for (const [wide, inset, a] of [
    [35, 0.86, 0.13],
    [17, 0.92, 0.22],
    [6.7, 0.965, 0.6],
  ] as const)
    for (let i = 1; i < spine.length; i++) {
      const p = spine[i - 1],
        q = spine[i];
      const way = (q.ny < 0 ? 1 : -1) * side;
      const near = Math.exp(
        -(((q.x - MOUTH.x) / 1000) ** 2) - ((q.y - 620) / 760) ** 2,
      );
      const bark = clamp01(fbm(q.at / 34, wide, 877, 3) * 2.2 - 0.45);
      c.beginPath();
      c.moveTo(p.x + p.nx * p.r * way * inset, p.y + p.ny * p.r * way * inset);
      c.lineTo(q.x + q.nx * q.r * way * inset, q.y + q.ny * q.r * way * inset);
      c.lineWidth = pen(Math.min(wide, q.r * 0.8));
      c.strokeStyle = css(LAMPLIGHT, a * near * bark);
      c.stroke();
    }
}

/** A root with its back to the light: darkened, `top` to `foot` of the frame. */
function unlit(c: Ctx, { spine }: Limb, top: number, foot: number) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, css(BLACK, top));
  g.addColorStop(1, css(BLACK, foot));
  c.beginPath();
  for (const s of spine)
    c.lineTo(s.x + s.nx * (s.r + 4), s.y + s.ny * (s.r + 4));
  for (const s of [...spine].reverse())
    c.lineTo(s.x - s.nx * (s.r + 4), s.y - s.ny * (s.r + 4));
  c.closePath();
  c.fillStyle = g;
  c.fill();
}

/** The hall's wall round the way out: packed earth, no light of its own. */
function wallInTheDark(c: Ctx) {
  c.beginPath();
  c.rect(0, 0, W, H);
  grain(c, { x: 0, y: 0, w: W, h: H }, 2, (x, y) => {
    const bed = fbm(x / 700, y / 80 + fbm(x / 260, y / 300, 5, 3) * 1.6, 11, 4);
    const clods = fbm(x / 34, y / 24, 17, 4) - 0.5;
    const k = clamp01(0.4 + (bed - 0.5) * 1.3 + clods * 0.7);
    const glow = Math.exp(
      -(((x - MOUTH.x) / 1450) ** 2) - ((y - 430) / 620) ** 2,
    );
    const col = mix(ROOTS.earthDeep, ROOTS.earth, k);
    return [...mix(BLACK, col, 0.12 + glow * 0.5), 255];
  });
  for (const [x, y, s] of STONES)
    bedded(c, x * W, y, s, Math.round(x * 1000), false);
  c.fillStyle = css(BLACK, 0.3);
  c.fillRect(0, 0, W, H);
}
const STONES: readonly (readonly [number, number, number])[] = [
  [0.79, 250, 26],
  [0.84, 330, 15],
  [0.055, 210, 20],
  [0.88, 190, 20],
  [0.91, 470, 24],
];

function fromBelow(c: Ctx) {
  wallInTheDark(c);
  tunnel(c);
  frames(c);
  const one = ridge();
  rootlets(c, one.spine, 12, 90, 865);
  drawLimbs(c, [one]);
  unlit(c, one, 0, 0.9);
  rim(c, one, 1);
}

/** The light's pool on the floor and the light, far enough down to be small. */
const FAR_LIGHT = { w: 240, h: 130 } as const;
function farLight(c: Ctx) {
  const { w, h } = FAR_LIGHT;
  bloom(c, w / 2, h * 0.7, w * 0.48, h * 0.26, GLOW, 0.6);
  bloom(c, w / 2, h * 0.62, w * 0.2, h * 0.34, LAMPLIGHT, 0.55);
  bloom(c, w / 2, h * 0.6, 15, 15, [255, 244, 214], 1);
}

export const ROOTS_RIDGE_SET = {
  id: "roots-ridge",
  pictures: {
    "roots-ridge": {
      w: W,
      h: H,
      opaque: true,
      scale: DEN_SCALE,
      paint: fromBelow,
    },
    "roots-far-light": { ...FAR_LIGHT, paint: farLight },
  },
} satisfies ScenerySet;
