/**
 * The way to the Lagoon Court, and the look down into it (chapter 2, before
 * panel 10), painted by scripts/story-paint over the evening:
 *
 * - `shallows-road`: the old stone road to the idol, three stretches of it
 *   gone under the water; `shallows-road-ice`, Glacelle's ice in the gaps;
 * - `shallows-below`: the plaza from the top of its wall, straight down,
 *   the last of the tide a mirror over its star;
 * - `shallows-rim`: the top of that wall, for who lies on it;
 *   `shallows-rim-front`, the same stones from the plaza's side.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { LANDING, PLINTH, againstSun } from "./shallows-way";
import { DUSK, duskFlood, sunRoad } from "./shallows-dusk-sky";
import { idolHead } from "./shallows-idol";
import { courtStone } from "./shallows-lagoon";
import { onLayer, relight } from "./shallows-light";
import { mossed } from "./shallows-moss";
import { SHALLOWS } from "./shallows-palette";
import {
  floor,
  floorShape,
  lightOn,
  nosing,
  project,
  riser,
  stair,
  stairTop,
} from "./shallows-paving";
import { brokenColumn, masonry } from "./shallows-steps";
import { lapping } from "./shallows-tide";
import { hangingWeed } from "./shallows-village";
import { clearIce } from "./shallows-waves";
import { barnacle } from "./shallows-wood";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
type Pixel = [number, number, number, number];

// ── The road ──

/** What still stands of it, from X to X in units (shallows-paving.ts). */
const STRETCHES = [
  [-700, -128],
  [-80, -36],
  [8, 46],
  [90, 700],
] as const;
/** The water between them. */
const GAPS = STRETCHES.slice(1).map(
  ([to], i) => [STRETCHES[i][1], to] as const,
);
/** The road's courses, the farthest first: from Z to Z, and how much farther
 *  or shorter than its stretch each one broke off, by which end it is. */
const DEPTH = LANDING.far - LANDING.near;
const COURSES = [
  { far: LANDING.far, near: LANDING.near + DEPTH * 0.56, bite: [5, -6] },
  {
    far: LANDING.near + DEPTH * 0.56,
    near: LANDING.near + DEPTH * 0.24,
    bite: [-5, 3],
  },
  { far: LANDING.near + DEPTH * 0.24, near: LANDING.near, bite: [4, -3] },
] as const;
/** The stretches' stones as they lie: each course with its own broken ends. */
const STONES = COURSES.flatMap(({ far, near, bite }, course) =>
  STRETCHES.map(([x0, x1], i) => ({
    ...LANDING,
    far,
    near,
    // (No two breaks alike: every other one the other way about.)
    x0: x0 + bite[i % 2] * (i % 3 === 1 ? 0.6 : 1),
    x1: x1 - bite[(i + 1) % 2] * (i % 3 === 0 ? 0.7 : 1),
    course,
    stretch: i,
  })),
);
type Stone = (typeof STONES)[number];

/** The idol, at the far end of the way. */
const IDOL = { ...PLINTH, x: 176 };

/** The end of a stretch, going down into a gap: we see it from the middle. */
function brokenEnd(c: Ctx, X: number, { near, far }: Stone, seed: number) {
  masonry(
    c,
    [
      project(X, 0, far),
      project(X, 0, near),
      project(X, -16, near),
      project(X, -16, far),
    ],
    { seed, block: 150, light: -0.42, wet: 1 },
  );
}

function road(c: Ctx) {
  duskFlood(c);
  sunRoad(c, HY + 210, 0.75);
  for (const [k, y, size, drums, seed, rim] of [
    [0.352, HY + 60, 44, 3, 650, -4],
    [0.247, HY + 104, 76, 5, 654, -4],
    [0.82, HY + 96, 64, 4, 653, 4],
  ] as const) {
    againstSun(
      c,
      () => y + size * 0.07,
      rim,
      (s) => brokenColumn(s, W * k, y, size, drums, seed),
    );
    lapping(c, W * k, y, size, SHALLOWS.duskSun);
  }
  const [middle, foot] = project(IDOL.x, 0, IDOL.z);
  againstSun(
    c,
    () => foot,
    5,
    (s) => {
      stair(s, IDOL);
      const [h, z] = stairTop(IDOL);
      idolHead(s, ...project(IDOL.x, h, z), 176, 0);
    },
    SHALLOWS.backShade,
  );
  lapping(c, middle, foot, 780, SHALLOWS.duskSun);
  onLayer(c, (s) => {
    for (const stone of STONES) {
      const { x0, x1, near, course, stretch } = stone;
      const seed = 700 + course * 4 + stretch;
      if (x1 < 0) brokenEnd(s, x1, stone, seed);
      if (x0 > 0) brokenEnd(s, x0, stone, seed + 20);
      const face = { ...stone, z: near, h0: -16, h1: 0, light: -0.3, wet: 1 };
      riser(s, { ...face, seed: 662 + course });
      floor(s, stone);
    }
    relight(s, HY + 200, H - 50, SHALLOWS.duskLight, SHALLOWS.duskShade);
  });
  for (const stone of STONES) {
    lightOn(c, stone, {
      x: DUSK.sun[0],
      slant: 0,
      col: SHALLOWS.duskSun,
      a: 0.5,
    });
    if (stone.near === LANDING.near)
      nosing(c, { ...stone, z: stone.near }, SHALLOWS.duskSun, 0.7);
    if (stone.far === LANDING.far)
      nosing(c, { ...stone, z: stone.far }, SHALLOWS.duskSun, 0.35);
  }
  // Chips and stones left lying where it broke.
  STRETCHES.forEach((ends, i) => {
    const r = rng(720 + i);
    ends.forEach((X, end) => {
      if (Math.abs(X) > 600) return;
      for (let n = 0; n < 4; n++) {
        const Z = LANDING.near + r() * DEPTH * 0.8;
        const [px, py] = project(X + (end ? -1 : 1) * (8 + r() * 9), 0, Z);
        rubble(c, px, py, 12 + r() * 16, 730 + n + i * 5);
      }
    });
  });
}

/** One fallen stone, `s` px across, lit from behind. */
function rubble(c: Ctx, x: number, y: number, s: number, seed: number) {
  const pts = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2;
    const k = 0.75 + hash01(seed, i) * 0.4;
    return [
      x + Math.cos(a) * s * k,
      y - s * 0.4 + Math.sin(a) * s * 0.55 * k,
    ] as const;
  });
  c.beginPath();
  c.ellipse(x + 3, y + s * 0.12, s * 1.1, s * 0.3, 0, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.duskGround, 0.45);
  c.fill();
  trace(c, pts);
  const g = c.createLinearGradient(0, y - s, 0, y + s * 0.2);
  g.addColorStop(0, css([214, 176, 160]));
  g.addColorStop(1, css([110, 90, 110]));
  c.fillStyle = g;
  c.fill();
  trace(c, pts);
  ink(c, 2.2, 0.75);
}

/** The gaps frozen over, a hand below the road: a slide in three pieces. */
function roadIce(c: Ctx) {
  const { ice, iceLit, iceDeep, foam } = SHALLOWS;
  for (const [i, [x0, x1]] of GAPS.entries()) {
    const top = { ...LANDING, x0: x0 - 9, x1: x1 + 9, h: -3 };
    onLayer(c, (s) => {
      const shape = floorShape(top);
      const [, y1] = shape[2];
      const y0 = shape[0][1];
      const left = Math.min(shape[0][0], shape[3][0]),
        right = Math.max(shape[1][0], shape[2][0]);
      // Its thick near edge, down to the water.
      const lip = [
        shape[3],
        shape[2],
        [shape[2][0], y1 + 58],
        [shape[3][0], y1 + 58],
      ] as const;
      trace(s, lip);
      s.fillStyle = css(iceDeep);
      s.fill();
      trace(s, lip);
      grain(s, { x: left, y: y1, w: right - left, h: 60 }, 1, (x, y) => {
        const d = (y - y1) / 58;
        const col = clearIce(x * 1.1 + i * 300, y * 1.4, 0.35 - d * 0.35);
        return [...mix(col, foam, clamp01(1 - d * 9) * 0.8), 255] as Pixel;
      });
      trace(s, lip);
      ink(s, 2.4, 0.7);
      trace(s, shape);
      s.fillStyle = css(ice);
      s.fill();
      trace(s, shape);
      grain(s, { x: left, y: y0, w: right - left, h: y1 - y0 }, 1, (x, y) => {
        const d = (y - y0) / (y1 - y0);
        let col = clearIce(x * 0.9 + i * 420, y * 2.2, 0.55 + d * 0.3);
        // The run down its middle, where everybody goes.
        const run = Math.abs(d - 0.56) * 4 + (fbm(x / 70, y / 6, 741, 2) - 0.5);
        col = mix(col, iceLit, clamp01(1 - run) * 0.75);
        // Rime where it holds on to the stone.
        const side = Math.min(x - left, right - x) / 26;
        const rime = fbm(x / 9, y / 7, 742, 3) - 0.5;
        col = mix(col, foam, clamp01(1 - side + rime * 2) * 0.85);
        return [...col, 255] as Pixel;
      });
      trace(s, shape);
      ink(s, 2.2, 0.6);
      relight(s, y0, y1 + 60, [255, 232, 214], [206, 190, 224]);
      // It ends where the stone begins, bite for bite.
      s.globalCompositeOperation = "destination-out";
      for (const stone of STONES) {
        const [, , nearRight, nearLeft] = floorShape(stone);
        trace(s, floorShape(stone));
        s.fill();
        if (stone.near === LANDING.near)
          s.fillRect(
            nearLeft[0],
            nearLeft[1] - 1,
            nearRight[0] - nearLeft[0],
            H,
          );
      }
      s.globalCompositeOperation = "source-over";
    });
  }
}

// ── The plaza from its wall ──

/** The eye: how steeply it looks down, how far its picture stands, and how
 *  high over the plaza (the Flats' units). */
const DOWN = { pitch: 0.84, far: 1500, up: 250 } as const;
const [SIN, COS] = [Math.sin(DOWN.pitch), Math.cos(DOWN.pitch)];
/** Where the star's middle falls. */
const STAR = { x: W / 2, y: H * 0.42 } as const;
/** The plaza's ground at a pixel, before it is set on the star. */
function plazaAt(x: number, y: number): readonly [number, number] {
  const v = (y - H / 2) / DOWN.far;
  const t = DOWN.up / (SIN + v * COS);
  return [(t * (x - W / 2)) / DOWN.far, t * (COS - v * SIN)];
}
const [, STAR_AWAY] = plazaAt(STAR.x, STAR.y);

/** The pool the tide left: where its edge is, this way from the star. */
const poolReach = (a: number) =>
  58 + (fbm(Math.cos(a) * 1.4 + 3, Math.sin(a) * 1.4 + 3, 751, 3) - 0.5) * 34;

function below(c: Ctx) {
  texture(c, 0, 0, W, H, 1, (x, y) => {
    const [u, away] = plazaAt(x, y);
    // Toward the eye is toward the star's foot.
    const v = away - STAR_AWAY;
    const near = y / H;
    const [r0, g0, b0] = courtStone(u, v, near * 0.6);
    let col: RGB = [r0, g0, b0];
    const r = Math.hypot(u, v),
      reach = poolReach(Math.atan2(v, u));
    // Wet stone round the pool, darkest at its edge.
    const damp = clamp01(1 - (r - reach) / 26);
    col = mix(col, SHALLOWS.ruinDeep, damp * 0.42);
    const into = reach - r;
    // Evening's light on the stone; the water keeps the sky's own.
    col = [
      (col[0] * (SHALLOWS.duskLight[0] - near * 60)) / 255,
      (col[1] * (SHALLOWS.duskLight[1] - near * 50)) / 255,
      (col[2] * (SHALLOWS.duskLight[2] - near * 10)) / 255,
    ];
    if (into > 0) {
      // A mirror: the sky over the far wall, from the glow to the zenith.
      const up = clamp01((v + 60) / 120);
      const sky =
        up > 0.5
          ? mix(SHALLOWS.duskMid, SHALLOWS.duskLow, (up - 0.5) * 2)
          : mix(SHALLOWS.duskHigh, SHALLOWS.duskMid, up * 2);
      const streak = fbm(u / 26, v / 5, 752, 3) - 0.5;
      const sheen = mix(sky, SHALLOWS.duskSun, clamp01(streak * 2.4) * 0.5);
      col = mix(col, sheen, 0.62 + clamp01(into / 14) * 0.24);
      // A bright line where it wets the stone, there and gone.
      const line = clamp01((fbm(u / 9, v / 9, 753, 3) - 0.42) * 5);
      if (into < 1.5) col = mix(col, SHALLOWS.foam, line * 0.7);
      // The wall we look from, dark in its near end.
      col = mix(col, SHALLOWS.duskZenith, clamp01((-v - 22) / 26) * 0.4);
    } else if (into > -1.2) col = tone(col, -0.3);
    // The far side goes into the evening's haze, and the wall's shade.
    const haze = clamp01((away - STAR_AWAY - 60) / 130);
    col = mix(col, SHALLOWS.duskHigh, haze * 0.45);
    return [...col, 255] as Pixel;
  });
}

// ── The wall's top ──

/** The line of its edge: old stone, knocked about. */
const edgeAt = (x: number, seed: number) =>
  (fbm(x / 150, 1, seed, 3) - 0.5) * 26 + (fbm(x / 22, 2, seed, 2) - 0.5) * 7;

const RIM_TOP = H * 0.735;
/** From behind: a broad flat top to lie on, its far edge against the drop. */
function rim(c: Ctx) {
  const pts: (readonly [number, number])[] = [];
  for (let x = -20; x <= W + 20; x += 20)
    pts.push([x, RIM_TOP + edgeAt(x, 760)]);
  pts.push([W + 20, H + 10], [-20, H + 10]);
  onLayer(c, (s) => {
    trace(s, pts);
    s.fillStyle = css(SHALLOWS.ruin);
    s.fill();
    trace(s, pts);
    grain(
      s,
      { x: 0, y: RIM_TOP - 30, w: W, h: H - RIM_TOP + 30 },
      1,
      (x, y) => {
        const d = clamp01((y - RIM_TOP) / (H - RIM_TOP));
        // Slabs, their joints running back a little toward the middle.
        const at = (x - W / 2) / (0.86 + d * 0.2) / 430 + 0.31;
        const n = Math.floor(at);
        const joint = Math.min(at - n, 1 - (at - n)) * 430;
        let col = tone(
          SHALLOWS.ruin,
          0.2 -
            d * 0.24 +
            (hash01(n, 761) - 0.5) * 0.16 +
            (fbm(x / 44, y / 17, 762, 4) - 0.5) * 0.4,
        );
        col = mossed(col, x / 80, y / 26, 763, 0.5);
        if (joint < 2.6) col = tone(col, -0.42);
        else if (joint < 6) col = tone(col, 0.12);
        return [...col, 255] as Pixel;
      },
    );
    trace(s, pts);
    ink(s, 3, 0.8);
    relight(s, RIM_TOP, H, SHALLOWS.duskLight, SHALLOWS.duskShade);
  });
  // The low sun, along its far edge.
  for (let x = 0; x < W; x += 14) {
    const worn = clamp01((fbm(x / 90, 5, 764, 3) - 0.36) * 4);
    c.beginPath();
    c.moveTo(x, RIM_TOP + edgeAt(x, 760) + 5);
    c.lineTo(x + 14, RIM_TOP + edgeAt(x + 14, 760) + 5);
    c.lineWidth = pen(8);
    c.strokeStyle = css(SHALLOWS.duskSun, 0.25 + worn * 0.5);
    c.stroke();
  }
}

const FRONT_TOP = H * 0.7;
/** From the plaza's side: coping stones, and the wall going down. */
function rimFront(c: Ctx) {
  const COPING = 92;
  onLayer(c, (s) => {
    for (const [top, foot, block, light, seed] of [
      [FRONT_TOP + COPING, H + 12, 250, -0.24, 772],
      [FRONT_TOP, FRONT_TOP + COPING, 380, 0.1, 771],
    ] as const) {
      const pts: (readonly [number, number])[] = [];
      for (let x = -20; x <= W + 20; x += 20)
        pts.push([x, top + edgeAt(x, seed) * 0.5]);
      pts.push([W + 20, foot], [-20, foot]);
      masonry(s, pts, { seed, block, light, wet: 0.3 });
    }
    const r = rng(775);
    for (let i = 0; i < 20; i++)
      hangingWeed(
        s,
        (i + r()) * 180,
        FRONT_TOP + COPING - 6,
        28 + r() * 46,
        i + 780,
      );
    for (let i = 0; i < 60; i++)
      barnacle(
        s,
        r() * W,
        FRONT_TOP + COPING + 20 + r() * 150,
        2.6 + r() * 3.4,
      );
    relight(s, FRONT_TOP, H, SHALLOWS.duskLight, SHALLOWS.duskShade);
  });
}

export const SHALLOWS_PRACTICE_SET = {
  id: "shallows-practice",
  pictures: {
    "shallows-road": { w: W, h: H, scale: DEN_SCALE, paint: road },
    "shallows-road-ice": { w: W, h: H, scale: DEN_SCALE, paint: roadIce },
    "shallows-below": {
      w: W,
      h: H,
      opaque: true,
      scale: DEN_SCALE,
      paint: below,
    },
    "shallows-rim": { w: W, h: H, scale: DEN_SCALE, paint: rim },
    "shallows-rim-front": { w: W, h: H, scale: DEN_SCALE, paint: rimFront },
  },
} satisfies ScenerySet;
