/**
 * Inside the Raid Coliseum (chapter 1, panels 11 to 14 and 17): a sand
 * floor before the long, plain north wall Cragmuff braced against, stone
 * seats climbing over it to an open sky. One place in three lights: the
 * fight's dusty day, the late sun after it, the night of the cliffhanger;
 * and the sand alone, from above, for the panel that looks down.
 */
import { FRAME } from "../vale-frame";
import {
  blob,
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { column, fallenDrum, masonryAt } from "./stonework";
import { pebble, rock } from "./vale-props";

const { w: W, h: H } = FRAME;
/**
 * Heights: the rim of the seats, low enough that a caption stands on clear
 * sky, the wall's top, its foot on the sand.
 */
const RIM = H * 0.2,
  WALL_TOP = H * 0.37,
  WALL_FOOT = H * 0.7;

/** What one time of day does to the place. */
interface ArenaLight {
  /** The sky, from the top down to the rim. */
  sky: readonly [RGB, RGB];
  /** Laid over everything, multiplied: the light's own colour. */
  wash: readonly [RGB, RGB];
  /** A last glow from the west, or none. */
  sun?: { col: RGB; a: number };
  /** Dust hanging over the sand, 0 to 1. */
  dust: number;
  stars?: boolean;
}

const LIGHT = {
  day: {
    sky: [VALE.skyHigh, VALE.skyLow],
    wash: [
      [255, 246, 226],
      [236, 214, 190],
    ],
    sun: { col: VALE.sunGlow, a: 0.34 },
    dust: 0.55,
  },
  late: {
    sky: [
      [126, 128, 170],
      [250, 178, 112],
    ],
    wash: [
      [255, 208, 156],
      [214, 146, 124],
    ],
    sun: { col: [255, 186, 96], a: 0.5 },
    dust: 0.12,
  },
  night: {
    sky: [
      [18, 26, 58],
      [52, 72, 120],
    ],
    wash: [
      [96, 122, 188],
      [60, 78, 138],
    ],
    dust: 0,
    stars: true,
  },
} satisfies Record<string, ArenaLight>;

/** Two hollows worn in the wall where a pair of horns leaned for weeks. */
const WORN = [W * 0.468, W * 0.532] as const;

/** The open sky, over the rim only (it has its own light, not the wash's). */
function sky(c: Ctx, light: ArenaLight) {
  const rim = seatTop(ROWS - 1);
  c.save();
  c.beginPath();
  c.moveTo(0, 0);
  for (let x = 0; x <= W; x += 20) c.lineTo(x, rim(x) - 1);
  c.lineTo(W, 0);
  c.closePath();
  c.clip();
  const g = c.createLinearGradient(0, 0, 0, RIM + 60);
  g.addColorStop(0, css(light.sky[0]));
  g.addColorStop(1, css(light.sky[1]));
  c.fillStyle = g;
  c.fillRect(0, 0, W, RIM + 80);
  if (light.stars) {
    const r = rng(8);
    for (let i = 0; i < 130; i++)
      blob(c, r() * W, r() * RIM, 2.4, 2.4, [240, 244, 255], 0.5 + r() * 0.5);
  }
  c.restore();
}

const ROWS = 5;
/** The top of a row of seats, the last one the rim: curving up at the sides. */
const seatTop = (row: number) => (x: number) => {
  const up = (WALL_TOP - RIM) * (row / (ROWS - 1));
  return WALL_TOP - up - ((x / W - 0.5) * 2) ** 2 * (26 + up * 0.32);
};

/** Rows of stone seats behind the wall. */
function seats(c: Ctx) {
  for (let i = ROWS - 1; i >= 0; i--) {
    const top = seatTop(i);
    const path = () => {
      c.beginPath();
      c.moveTo(0, WALL_TOP + 20);
      for (let x = 0; x <= W; x += 20) c.lineTo(x, top(x));
      c.lineTo(W, WALL_TOP + 20);
      c.closePath();
    };
    path();
    const tall = (WALL_TOP - RIM) / (ROWS - 1);
    grain(
      c,
      { x: 0, y: RIM - 100, w: W, h: WALL_TOP - RIM + 130 },
      2,
      (x, y) => {
        const v = (y - top(x)) / tall;
        let col = masonryAt(x, y - top(x), {
          course: tall,
          block: 130,
          seed: 40 + i,
          base: VALE.stone,
          moss: 0.04,
        });
        // The seat's top catches the light; its riser stands in shade.
        col = tone(col, v < 0.3 ? 0.2 : -0.24 - v * 0.12);
        return [...mix(col, VALE.haze, 0.1 + i * 0.05), 255];
      },
    );
    c.beginPath();
    for (let x = 0; x <= W; x += 20)
      x ? c.lineTo(x, top(x)) : c.moveTo(x, top(x));
    ink(c, 2, 0.5);
  }
}

/** The north wall: great blocks, a coping along its top, dust at its foot. */
function wall(c: Ctx) {
  c.beginPath();
  c.rect(0, WALL_TOP, W, WALL_FOOT - WALL_TOP + 14);
  grain(
    c,
    { x: 0, y: WALL_TOP, w: W, h: WALL_FOOT - WALL_TOP + 14 },
    1.5,
    (x, y) => {
      const v = (y - WALL_TOP) / (WALL_FOOT - WALL_TOP);
      let col = masonryAt(x, y - WALL_TOP, {
        course: 54,
        block: 128,
        seed: 21,
        base: VALE.stone,
        moss: v > 0.7 ? 0.16 : 0.02,
      });
      // Under the coping's shade; sand thrown up on its lowest course.
      col = tone(col, -0.08 - clamp01(1 - (v - 0.09) / 0.1) * 0.22);
      col = mix(col, VALE.road, clamp01((v - 0.86) / 0.14) * 0.5);
      // Rain down the face from the coping's joints.
      const drip = valueNoise(x / 13, 3, 25);
      if (drip > 0.74)
        col = tone(col, -(drip - 0.74) * 0.9 * clamp01(1 - v * 1.25));
      for (const wx of WORN) {
        const d = Math.hypot((x - wx) / 62, (y - WALL_TOP - 178) / 50);
        if (d < 1)
          col = tone(
            mix(col, tone(VALE.stone, 0.18), 0.5 * (1 - d)),
            (y - WALL_TOP - 178) / 260 +
              (hash01(Math.floor((x + y * 0.4) / 5), 3) - 0.5) * 0.22 * (1 - d),
          );
      }
      return [...col, 255];
    },
  );
  // The coping.
  c.beginPath();
  c.rect(0, WALL_TOP - 16, W, 34);
  grain(c, { x: 0, y: WALL_TOP - 16, w: W, h: 34 }, 1.5, (x, y) => [
    ...tone(
      masonryAt(x, 30, {
        course: 60,
        block: 210,
        seed: 23,
        base: VALE.stone,
      }),
      y < WALL_TOP - 8 ? 0.26 : y > WALL_TOP + 12 ? -0.3 : 0.06,
    ),
    255,
  ]);
  for (const y of [WALL_TOP - 16, WALL_TOP + 18]) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    ink(c, 2.2, 0.75);
  }
}

/** Sand per texel, `near` 0 at the wall to 1 at the eye. */
function sandAt(x: number, y: number, near: number): RGB {
  const fine = 0.5 + near * 0.9;
  let col = mix(
    VALE.road,
    VALE.roadLit,
    clamp01(fbm(x / 330, y / (60 * fine), 12, 3) * 1.5 - 0.35),
  );
  // Swept by the wind, dragged by hooves, gritty.
  col = tone(col, (fbm(x / (70 * fine), y / (11 * fine), 13, 3) - 0.5) * 0.34);
  col = tone(col, (valueNoise(x / 1.8, y / 1.8, 14) - 0.5) * 0.2);
  return col;
}

/**
 * A ram's cloven print, `s` long, pointing `turn`: two toes, round at the
 * heel, drawn to a point in front and leaning together there, pressed into
 * the sand, its lower rim catching the light. `flat` is how low it is seen.
 */
function hoof(c: Ctx, x: number, y: number, s: number, flat: number, turn = 0) {
  const toes = (dy: number, col: string) => {
    c.save();
    c.translate(x, y + dy);
    c.scale(1, flat);
    c.rotate(turn);
    c.fillStyle = col;
    for (const d of [-1, 1]) {
      c.beginPath();
      c.moveTo(d * s * 0.06, -s * 0.5);
      c.bezierCurveTo(
        d * s * 0.4,
        -s * 0.3,
        d * s * 0.46,
        s * 0.42,
        d * s * 0.22,
        s * 0.46,
      );
      c.bezierCurveTo(
        d * s * 0.05,
        s * 0.46,
        d * s * 0.07,
        0,
        d * s * 0.06,
        -s * 0.5,
      );
      c.closePath();
      c.fill();
    }
    c.restore();
  };
  toes(s * 0.07, css(VALE.roadLit, 0.7));
  toes(0, css(VALE.roadRut, 0.8));
}

/**
 * A furrow dragged through the sand from `a` to `b`: it digs in, runs and
 * lifts out again, so both ends thin to nothing; dark in the trough, the
 * sand it threw up lit along its far side.
 */
function furrow(
  c: Ctx,
  a: readonly [number, number],
  b: readonly [number, number],
  seed: number,
) {
  const deep = (t: number) =>
    Math.sin(Math.PI * t) ** 0.6 * (0.7 + fbm(t * 14, 2, 41 + seed, 3) * 0.6);
  const band = (up: number, thick: number, col: string) => {
    const pts: [number, number][] = [];
    for (const side of [-1, 1])
      for (let k = 0; k <= 60; k++) {
        const t = side < 0 ? k / 60 : 1 - k / 60;
        pts.push([
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t - up + (side * thick * deep(t)) / 2,
        ]);
      }
    trace(c, pts);
    c.fillStyle = col;
    c.fill();
  };
  band(5, 6, css(VALE.roadLit, 0.5));
  band(0, 9, css(VALE.roadRut, 0.5));
}

function floor(c: Ctx) {
  c.beginPath();
  c.rect(0, WALL_FOOT, W, H - WALL_FOOT);
  grain(c, { x: 0, y: WALL_FOOT, w: W, h: H - WALL_FOOT }, 1.5, (x, y) => {
    const near = (y - WALL_FOOT) / (H - WALL_FOOT);
    // The wall's shade lies along its foot.
    return [...tone(sandAt(x, y, near), -clamp01(1 - near / 0.16) * 0.34), 255];
  });
  c.beginPath();
  c.moveTo(0, WALL_FOOT);
  c.lineTo(W, WALL_FOOT);
  ink(c, 1.8, 0.45);
  // The charge's long furrows, wall to wall.
  for (const [x0, y0, x1, y1] of [
    [0.1, 0.83, 0.47, 0.76],
    [0.92, 0.93, 0.55, 0.77],
  ])
    for (const d of [0, 1])
      furrow(
        c,
        [W * x0, H * (y0 + d * 0.022)],
        [W * x1, H * (y1 + d * 0.012)],
        d,
      );
  // Prints in walks, one foot before the other, never strewn about.
  const r = rng(52);
  for (const [x0, y0, dir, n] of [
    [0.3, 0.86, 1, 7],
    [0.71, 0.94, -1, 8],
    [0.14, 0.93, 1, 6],
  ])
    for (let i = 0; i < n; i++) {
      const y = H * (y0 + (i % 2) * 0.016 - i * 0.004);
      const s = 14 + (y / H - 0.7) * 70;
      hoof(c, W * x0 + dir * i * s * 2.3, y, s, 0.42, dir * (1.3 + r() * 0.2));
    }
  for (let i = 0; i < 90; i++)
    pebble(c, r() * W, H * (0.72 + r() * 0.27), 2 + r() * 5, 600 + i);
}

/** What the fight knocked over, outside where the cast stands. */
function ruins(c: Ctx) {
  column(c, { x: W * 0.2, y: H * 0.8, h: 500, r: 62, seed: 31 });
  column(c, {
    x: W * 0.285,
    y: H * 0.77,
    h: 170,
    r: 50,
    seed: 32,
    broken: true,
  });
  column(c, { x: W * 0.8, y: H * 0.81, h: 260, r: 62, seed: 33, broken: true });
  fallenDrum(c, W * 0.735, H * 0.84, 170, 50, 34);
  rock(c, W * 0.25, H * 0.86, 26, 35);
  rock(c, W * 0.69, H * 0.79, 20, 36);
  rock(c, W * 0.77, H * 0.9, 30, 37);
}

/** The time of day, over all of it. */
function wash(c: Ctx, light: ArenaLight) {
  c.save();
  c.globalCompositeOperation = "multiply";
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, css(light.wash[0]));
  g.addColorStop(1, css(light.wash[1]));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
}

const place = (light: ArenaLight) => (c: Ctx) => {
  seats(c);
  wall(c);
  floor(c);
  ruins(c);
  wash(c, light);
  sky(c, light);
  if (light.sun)
    bloom(c, W * 0.06, H * 0.2, W * 0.5, H * 0.75, light.sun.col, light.sun.a);
  if (light.stars)
    // The moon, out of frame to the west, on the sand and the wall.
    bloom(c, W * 0.36, H * 0.72, W * 0.26, H * 0.24, [150, 178, 240], 0.28);
  if (light.dust) {
    const r = rng(63);
    for (let i = 0; i < 34; i++)
      blob(
        c,
        r() * W,
        H * (0.6 + r() * 0.2),
        170 + r() * 260,
        26 + r() * 42,
        VALE.roadLit,
        light.dust * (0.18 + r() * 0.24),
      );
  }
};

/** The sand from above: no wall, prints leading in, nothing broken in it. */
function above(c: Ctx) {
  c.beginPath();
  c.rect(0, 0, W, H);
  grain(c, { x: 0, y: 0, w: W, h: H }, 1.5, (x, y) => [
    ...tone(sandAt(x, y * 0.55, 1), -0.02 - (y / H) * 0.08),
    255,
  ]);
  const r = rng(57);
  for (let i = 0; i < 22; i++)
    hoof(
      c,
      W * (0.16 + i * 0.033) + r() * 24,
      H * (0.2 + (i % 2) * 0.11 + r() * 0.04),
      62,
      0.85,
      1.45 + r() * 0.2,
    );
  for (let i = 0; i < 80; i++)
    pebble(c, r() * W, r() * H, 3 + r() * 8, 640 + i);
  wash(c, LIGHT.late);
  bloom(c, W * 0.2, 0, W * 0.5, H, LIGHT.late.sun.col, 0.3);
}

const whole = (light: ArenaLight) => ({
  w: W,
  h: H,
  opaque: true,
  scale: DEN_SCALE,
  paint: place(light),
});

export const ARENA_SET = {
  id: "arena",
  pictures: {
    "arena-day": whole(LIGHT.day),
    "arena-late": whole(LIGHT.late),
    "arena-night": whole(LIGHT.night),
    "arena-above": {
      w: W,
      h: H,
      opaque: true,
      scale: DEN_SCALE,
      paint: above,
    },
  },
} satisfies ScenerySet;
