/**
 * The Lantern Yard from inside its gate (docs/story/chapter-3.md on
 * claude/story-design, panels 8 to 12), after the raid's own court
 * (world-art/lantern-yard.ts): moonlit flagstones in a grid with moss
 * between them, the low wall with its capped pillars, niches and ivy, the
 * four bronze lantern posts, the night garden over the wall. Seen low, so
 * the wall and what sits on it stands against the sky.
 */
import { creaturePalette } from "../../../../creature-palette";
import { FRAME } from "../vale-frame";
import { PILLAR_SPAN, WALL_TOP } from "../gardens-copies";
import {
  bloom,
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  hex,
  ink,
  mix,
  rng,
  texture,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { litPaper, stoneBlock, tileRoof, type Pt, rod } from "./gardens-build";
import { glowPoint } from "./gardens-lanterns";
import { GARDEN } from "./gardens-palette";
import {
  CHERRY,
  EVERGREEN,
  MAPLE,
  cloudTree,
  ivy,
  petals,
} from "./gardens-plants";
import {
  crescentMoon,
  farHills,
  mist,
  moonClouds,
  nightSky,
} from "./gardens-sky";
import {
  paintLamplight,
  paintMoonlit,
  type Lamp,
  type Lamps,
  type NightScene,
} from "./night";

const { w: W, h: H } = FRAME;

/** The yard's own lanterns; Duskveil's, hung up on one of them. */
type Group = "posts" | "hung";

/** Eye level, and the wall's foot. */
const EYE = 520,
  FOOT = 628;

/** The four posts: the far pair by the wall, the near pair at the sides. */
const POSTS: readonly { x: number; y: number; h: number }[] = [
  { x: 1330, y: 664, h: 236 },
  { x: 2270, y: 664, h: 236 },
  { x: 850, y: 790, h: 348 },
  { x: 2750, y: 790, h: 348 },
];

/** The flagstones: big worn squares, a course of moss between them. */
function flags(c: Ctx) {
  texture(c, 0, FOOT - 6, W, H - FOOT + 6, 1, (px, py) => {
    const z = 250 / (py - EYE),
      x = (px - W / 2) * z,
      d = z * 700;
    const size = 300;
    const wob = (fbm(x / 60, d / 60, 11, 2) - 0.5) * 16;
    const u = x / size + 0.5,
      v = d / size;
    const i = Math.floor(u),
      j = Math.floor(v);
    const edge =
      Math.min(u - i, 1 - u + i, v - j, 1 - v + j) * size - 10 + wob * 0.5;
    const id = hash01(i + 40, j + 7);
    let col = tone(GARDEN.stone, (id - 0.5) * 0.22 + 0.04);
    col = tone(col, (fbm(x / 90, d / 90, 13 + id * 9, 3) - 0.5) * 0.34);
    col = tone(col, (valueNoise(x / 4, d / 4, 3) - 0.5) * 0.12);
    // A worn edge catches the moon, then falls into the joint.
    if (edge < 14) col = tone(col, 0.16 * (1 - Math.abs(edge - 7) / 7));
    const joint = clamp01((4 - edge) / (2 + z * 2));
    if (joint > 0) {
      const green = fbm(x / 50, d / 50, 17, 2) > 0.44;
      col = mix(
        col,
        green ? tone(GARDEN.moss, -0.35) : GARDEN.stoneDeep,
        joint * 0.9,
      );
    }
    // The wall's shade along its foot: the moon is behind it.
    const near = clamp01((py - FOOT) / 46);
    return [...tone(col, -0.5 * (1 - near)), 255];
  });
}

/** A leaning crack or two, drawn along the ground. */
function cracks(c: Ctx) {
  const r = rng(61);
  for (let i = 0; i < 13; i++) {
    let x = 300 + r() * 3000,
      y = 680 + r() * 180;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += (r() - 0.3) * 46;
      y += (r() - 0.35) * 13;
      c.lineTo(x, y);
    }
    ink(c, 1.4, 0.4);
  }
}

/** An arched niche with its small flame. */
export function niche(c: Ctx, x: number, y: number, s: number): Lamp {
  c.beginPath();
  c.moveTo(x - s, y);
  c.lineTo(x - s, y - s * 1.7);
  c.quadraticCurveTo(x, y - s * 3.1, x + s, y - s * 1.7);
  c.lineTo(x + s, y);
  c.closePath();
  c.fillStyle = css(GARDEN.stoneDeep);
  c.fill();
  ink(c, 1.8, 0.8);
  return glowPoint(x, y - s * 0.9, s * 0.8, 0.5);
}

/** The low wall: courses of stone, coping, pillars with pointed caps, ivy. */
function wall(c: Ctx) {
  const top = WALL_TOP + 26,
    rows = 4,
    rowH = (FOOT - top) / rows;
  for (let j = 0; j < rows; j++) {
    const r = rng(140 + j);
    for (let x = -40 - r() * 60, i = 0; x < W; i++) {
      const w = 70 + r() * 74;
      stoneBlock(
        c,
        [
          [x, top + j * rowH],
          [x + w, top + j * rowH],
          [x + w, top + (j + 1) * rowH],
          [x, top + (j + 1) * rowH],
        ],
        400 + i + j * 50,
        -0.24 - j * 0.04,
        0.05 + j * 0.03,
        1.6,
      );
      x += w;
    }
  }
  tileRoof(c, -60, W + 60, top + 8, 34, 6, 0.004);
  for (
    let x = W / 2 - PILLAR_SPAN * 3.5;
    x < W + PILLAR_SPAN;
    x += PILLAR_SPAN
  ) {
    pillar(c, x, top);
    niche(c, x, FOOT - 74, 17);
  }
  // Ivy grown over the coping from the garden behind.
  [330, 1000, 1210, 1700, 2180, 2560, 2930, 3330].forEach((x, i) =>
    ivy(
      c,
      x,
      WALL_TOP + 8,
      84 + ((i * 37) % 60),
      130 + ((i * 29) % 40),
      7,
      230 + i,
    ),
  );
}

function pillar(c: Ctx, x: number, top: number) {
  const half = 52;
  stoneBlock(
    c,
    [
      [x - half, top - 14],
      [x + half, top - 14],
      [x + half + 4, FOOT + 5],
      [x - half - 4, FOOT + 5],
    ],
    Math.round(x),
    -0.14,
    0.06,
  );
  const cap: Pt[] = [
    [x - half - 12, top - 12],
    [x, top - 62],
    [x + half + 12, top - 12],
  ];
  stoneBlock(c, cap, 77, 0.12, 0.03);
  // The slope away from the moon, which stands over the yard's middle.
  const away = x < W / 2 ? -1 : 1;
  trace(c, [
    [x, top - 62],
    [x + away * (half + 12), top - 12],
    [x + away * 10, top - 12],
  ]);
  c.fillStyle = css(GARDEN.stoneDeep, 0.4);
  c.fill();
}

/** The trees of the garden outside, over the wall. */
function beyond(c: Ctx) {
  for (const [x, h, seed, crown, lean] of [
    [160, 330, 1, CHERRY, 1],
    [560, 260, 2, EVERGREEN, -1],
    [930, 300, 3, MAPLE, 1],
    [2560, 330, 4, CHERRY, -1],
    [2960, 270, 5, EVERGREEN, 1],
    [3400, 320, 6, MAPLE, -1],
  ] as const)
    cloudTree(c, x, WALL_TOP + 60, h, 50 + seed, crown, lean);
}

/** The lantern's glass and flame, drawn at a post's scale. */
export function lanternPost(c: Ctx, x: number, y: number, h: number): Lamp {
  const s = h / 100;
  const at = (dx: number, up: number): Pt => [x + dx * s, y - up * s];
  const metal = (pts: Pt[], bronze: boolean, line = 1.8) => {
    const xs = pts.map((p) => p[0]);
    const g = c.createLinearGradient(Math.min(...xs), 0, Math.max(...xs), 0);
    const [lit, plain] = bronze
      ? [GARDEN.bronzeLit, GARDEN.bronze]
      : [GARDEN.ironLit, GARDEN.iron];
    g.addColorStop(0, css(lit));
    g.addColorStop(0.35, css(plain));
    g.addColorStop(1, css(tone(plain, -0.5)));
    trace(c, pts);
    c.fillStyle = g;
    c.fill();
    ink(c, line, 0.8);
  };
  castShade(
    c,
    (g) => {
      g.beginPath();
      // Away from the moon in the middle, and from Duskveil's lantern.
      const away = Math.sign(x - W / 2);
      g.ellipse(
        x + away * 8 * s,
        y + 2 * s,
        24 * s,
        4.4 * s,
        away * 0.08,
        0,
        Math.PI * 2,
      );
      g.fill();
    },
    6,
  );
  stoneBlock(c, [at(-15, 9), at(15, 9), at(17, 0), at(-17, 0)], 201, 0, 0.12);
  stoneBlock(c, [at(-11, 15), at(11, 15), at(12, 9), at(-12, 9)], 202, 0.06);
  metal([at(-3.2, 47), at(3.2, 47), at(3.6, 15), at(-3.6, 15)], false);
  metal([at(-6, 18), at(6, 18), at(6.6, 14.5), at(-6.6, 14.5)], true);
  metal([at(-4.6, 33), at(4.6, 33), at(4.6, 30.5), at(-4.6, 30.5)], true);
  metal([at(-13, 50), at(13, 50), at(12, 46.5), at(-12, 46.5)], true);
  const glass: Pt[] = [at(-14, 77), at(14, 77), at(11.4, 50), at(-11.4, 50)];
  const bars = (g: Ctx) => {
    for (const k of [-1, -0.34, 0.34, 1]) {
      g.beginPath();
      g.moveTo(...at(14 * k, 77));
      g.lineTo(...at(11.4 * k, 50));
      g.lineCap = "butt";
      rod(g, 1.9 * s, css(tone(GARDEN.iron, -0.35)));
    }
  };
  trace(c, glass);
  c.fillStyle = css(mix(GARDEN.waterDeep, GARDEN.iron, 0.4));
  c.fill();
  trace(c, [at(-12, 76), at(-7, 76), at(-9.4, 55), at(-11, 55)]);
  c.fillStyle = css(GARDEN.moonGlow, 0.45);
  c.fill();
  bars(c);
  metal(
    [at(-15.6, 80.5), at(15.6, 80.5), at(14.6, 76.6), at(-14.6, 76.6)],
    true,
  );
  metal(
    [at(-19, 81), at(-6, 91), at(-3, 95), at(3, 95), at(6, 91), at(19, 81)],
    false,
  );
  c.beginPath();
  c.arc(x, y - 98 * s, 2.6 * s, 0, Math.PI * 2);
  rod(c, 1.5 * s, css(GARDEN.bronze));
  return {
    x,
    y: y - 62 * s,
    reach: 190 * s,
    pool: { x, y: y + 6, rx: 225 * s, ry: 46 * s },
    power: 0.66,
    halo: 90 * s,
    shine: (g) => {
      g.save();
      trace(g, glass);
      g.clip();
      litPaper(g, x - 14 * s, y - 77 * s, 28 * s, 27 * s, 0.6);
      g.restore();
      bars(g);
    },
  };
}

/**
 * Duskveil's lantern as the champion carries it (creature-design.ts,
 * "duskveil": the case, the flame, the caps), hung on the far post at the
 * left by an arm: the only light once the rest are out. What it throws is
 * warm, as it has been all night; its flame is the champion's own teal, and
 * turns amber once it hangs there (`hungWarm`, faded in by the comic).
 */
const HUNG = { x: POSTS[0].x + 64, y: POSTS[0].y - 100, s: 1.5 };
/** The post's lower rim (lanternPost), where the arm is clamped on. */
const RIM = { x: POSTS[0].x + 27, y: POSTS[0].y - 114 };
const OWN = creaturePalette.duskveil;

function hungLantern(g: Ctx, flame: { glow: RGB; heart: RGB; air: number }) {
  const { x, y, s } = HUNG;
  const at = (dx: number, dy: number): Pt => [x + dx * s, y + dy * s];
  const frame = css(hex(OWN.dark));
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(RIM.x, RIM.y);
  g.lineTo(RIM.x + 10, RIM.y);
  g.quadraticCurveTo(x, RIM.y - 1, x, RIM.y + 9);
  rod(g, 2.4 * s, frame);
  // The clamp round the rim; the ring the lantern hangs by.
  g.fillStyle = frame;
  g.fillRect(RIM.x - 5, RIM.y - 7, 9, 14);
  g.beginPath();
  g.arc(x, RIM.y + 11, 2.6 * s, 0, Math.PI * 2);
  rod(g, 1.3 * s, frame);
  bloom(g, ...at(0, 10), 19 * s, 19 * s, flame.glow, flame.air);
  trace(g, [at(-7, 0), at(7, 0), at(5, 20), at(-5, 20)]);
  g.fillStyle = css(hex(OWN.accent));
  g.fill();
  for (const [rx, ry, dy, col] of [
    [4.5, 7, 10, flame.glow],
    [2, 3.5, 12, flame.heart],
  ] as const) {
    g.beginPath();
    g.ellipse(...at(0, dy), rx * s, ry * s, 0, 0, Math.PI * 2);
    g.fillStyle = css(col);
    g.fill();
  }
  g.beginPath();
  g.moveTo(...at(-8, -1));
  g.lineTo(...at(8, -1));
  g.moveTo(...at(-6, 21));
  g.lineTo(...at(6, 21));
  rod(g, 3 * s, frame);
}

const hung: Lamp = {
  x: HUNG.x,
  y: HUNG.y + 15,
  reach: 720,
  pool: { x: HUNG.x + 24, y: POSTS[0].y + 40, rx: 640, ry: 128 },
  power: 1.05,
  halo: 230,
  // The lantern itself is a picture over its light (`hungOwn`), so the glow
  // in the air doesn't wash its black frame out.
  shine: () => {},
};

/** The lantern as it is hung up, its flame the champion's own. */
export const hungOwn = (c: Ctx) =>
  hungLantern(c, { glow: hex(OWN.glow), heart: hex("#ffffff"), air: 0.7 });

/** The same lantern with its flame gone amber, to lie over the teal one. */
export const hungWarm = (c: Ctx) =>
  hungLantern(c, { glow: GARDEN.amber, heart: GARDEN.flame, air: 1 });

function daylight(c: Ctx, lamps: Lamps<Group>) {
  beyond(c);
  flags(c);
  cracks(c);
  wall(c);
  petals(c, 1120, 706, 260, 34, 46, 9);
  petals(c, 2440, 742, 300, 40, 52, 12);
  POSTS.forEach(({ x, y, h }) => lamps.add("posts", lanternPost(c, x, y, h)));
  lamps.add("hung", hung);
}

const SCENE: NightScene<Group> = { w: W, h: H, daylight };

const MOON = { x: W * 0.5, y: 140, r: 54 };

/** Far: the sky over the wall, the moon in the middle of it. */
export function yardFar(c: Ctx) {
  nightSky(c, 500, 21);
  moonClouds(
    c,
    [
      [W * 0.23, 170, 48],
      [W * 0.36, 90, 34],
      [W * 0.66, 200, 46],
      [W * 0.78, 100, 54],
    ],
    91,
  );
  crescentMoon(c, MOON.x, MOON.y, MOON.r);
  farHills(c, 500, 27);
  mist(c, 480, 60, 0.4, 31);
}

export const yardUnlit = (c: Ctx) => paintMoonlit(c, SCENE);
export const yardLit = (group: Group) => (c: Ctx) =>
  void paintLamplight(c, SCENE, group);
