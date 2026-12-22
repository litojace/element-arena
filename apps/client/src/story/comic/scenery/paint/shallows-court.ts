/**
 * The Lagoon Court (chapter 2, panels 10 to 13), painted by
 * scripts/story-paint over shallows-dusk.ts's evening:
 *
 * - `shallows-throne`: the idol from the foot of its steps, the colonnade
 *   sunk either side, the first stone wet underfoot;
 * - `shallows-court`: the plaza dry from wall to wall, four dunes round the
 *   sea-star mosaic;
 * - `shallows-island`: one island level with the eye, and `shallows-return`,
 *   the water come back round it, for a panel to fade in;
 * - `shallows-ramp`: the short slide Glacelle freezes off its edge.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { DUSK, duskFlood, sunRoad } from "./shallows-dusk-sky";
import { dryCourt, island, islands, returned } from "./shallows-lagoon";
import { idolHead } from "./shallows-idol";
import { onLayer, relight, rimLight } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";
import {
  depthOf,
  floor,
  lightOn,
  nosing,
  project,
  riser,
  stair,
  stairTop,
  type Stair,
} from "./shallows-paving";
import { standIn } from "./shallows-mirror";
import { lapping } from "./shallows-tide";
import { clearIce } from "./shallows-waves";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { brokenColumn } from "./shallows-steps";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

const evening = (c: Ctx) =>
  relight(c, HY - 200, H, SHALLOWS.duskLight, SHALLOWS.duskShade);

/** The colonnade: [across, foot, width, drums, seed], the farthest first. */
type Column = readonly [number, number, number, number, number];
/** Left of the sun, and right of it: each is lit on the side that faces it. */
const COLUMNS: { left: readonly Column[]; right: readonly Column[] } = {
  left: [
    [0.352, HY + 60, 44, 3, 650],
    [0.31, HY + 86, 60, 4, 652],
    [0.247, HY + 118, 82, 2, 654],
    [0.165, HY + 158, 112, 5, 656],
  ],
  right: [
    [0.7, HY + 58, 42, 2, 651],
    [0.742, HY + 90, 64, 5, 653],
    [0.8, HY + 128, 90, 3, 655],
    [0.888, HY + 170, 118, 4, 657],
  ],
};

/** The idol's base, five steps up out of the water. */
export const PLINTH: Stair = {
  x: 44,
  z: depthOf(HY + 172),
  half: 144,
  n: 5,
  rise: 12.2,
  run: 17,
  seed: 660,
  wet: 0.7,
  sky: SHALLOWS.duskSun,
  light: { tread: 0.3, riser: -0.06 },
  edge: [SHALLOWS.duskSun, 0.8],
};
/** The landing the cast stands on: the first stone, wet. */
export const LANDING = {
  x0: -700,
  x1: 700,
  near: depthOf(H - 66),
  far: depthOf(HY + 208),
  h: 0,
  seed: 668,
  light: 0.12,
  wet: 0.9,
  sky: SHALLOWS.duskSun,
};

/**
 * What stands in the water with the sun behind it, lit along one side.
 * `top` is the light at its top: the sky's glow, or the shade of its foot
 * for what turns a broad face to us, away from the sun.
 */
export function againstSun(
  c: Ctx,
  foot: (x: number) => number,
  rim: number,
  paint: (c: Ctx) => void,
  top = SHALLOWS.backLight,
) {
  standIn(c, foot, 0.42, (s) => {
    paint(s);
    relight(s, HY - 260, HY + 180, top, SHALLOWS.backShade);
    rimLight(s, { dx: rim, dy: 1.5, col: SHALLOWS.duskSun, a: 0.7 });
  });
}

function throne(c: Ctx) {
  duskFlood(c);
  sunRoad(c, HY + 210, 0.75);
  for (const [side, rim] of [
    ["left", -4],
    ["right", 4],
  ] as const)
    for (const [k, y, size, drums, seed] of COLUMNS[side]) {
      againstSun(
        c,
        () => y + size * 0.07,
        rim,
        (s) => brokenColumn(s, W * k, y, size, drums, seed),
      );
      lapping(c, W * k, y, size, SHALLOWS.duskSun);
    }
  const [, foot] = project(0, 0, PLINTH.z);
  againstSun(
    c,
    () => foot,
    5,
    (s) => {
      stair(s, PLINTH);
      const [h, z] = stairTop(PLINTH);
      idolHead(s, ...project(PLINTH.x, h, z), 176, 0);
    },
    SHALLOWS.backShade,
  );
  const [middle] = project(PLINTH.x, 0, PLINTH.z);
  lapping(c, middle, foot, 780, SHALLOWS.duskSun);
  onLayer(c, (s) => {
    floor(s, LANDING);
    riser(s, {
      ...LANDING,
      z: LANDING.near,
      h0: -16,
      h1: 0,
      seed: 662,
      light: -0.3,
      wet: 1,
    });
    relight(s, HY + 200, H - 50, [238, 196, 184], SHALLOWS.backShade);
  });
  lightOn(c, LANDING, {
    x: DUSK.sun[0],
    slant: -60,
    col: SHALLOWS.duskSun,
    a: 0.5,
  });
  nosing(c, { ...LANDING, z: LANDING.near }, SHALLOWS.duskSun, 0.7);
  nosing(c, { ...LANDING, z: LANDING.far }, SHALLOWS.duskSun, 0.35);
}

function court(c: Ctx) {
  dryCourt(c);
  islands(c);
  evening(c);
}

function isleOnFloor(c: Ctx) {
  dryCourt(c);
  island(c);
  evening(c);
}

const RAMP_SIZE = { w: 720, h: 300 } as const;
/** Where it stands on the sand, and its top, px from the picture's. */
const RAMP = { foot: 258, crest: 46, top: 196, end: 700 } as const;
/** The slope to slide down, from the crest to the water. */
const rampBack = (x: number) =>
  RAMP.crest +
  (RAMP.foot - RAMP.crest) *
    (1 - Math.cos(clamp01((x - RAMP.top) / (RAMP.end - RAMP.top)) * Math.PI)) *
    0.5;

/** Two worn steps up from the sand, a round crest, and the slope down. */
function rampOutline(c: Ctx) {
  const { foot, crest, top, end } = RAMP;
  c.beginPath();
  c.moveTo(16, foot);
  c.bezierCurveTo(18, foot - 34, 26, foot - 58, 46, foot - 62);
  c.lineTo(84, foot - 66);
  c.bezierCurveTo(92, foot - 96, 98, foot - 130, 116, foot - 134);
  c.lineTo(142, foot - 138);
  c.bezierCurveTo(150, crest + 34, 162, crest, top, crest);
  for (let x = top + 8; x <= end; x += 8) c.lineTo(x, rampBack(x));
  c.quadraticCurveTo(520, foot + 16, 360, foot + 14);
  c.quadraticCurveTo(150, foot + 16, 16, foot);
  c.closePath();
}

/**
 * The little slide off the island's edge into the water: a piece of the ice
 * of the wave at the Wreck (shallows-waves.ts), snow on what the sky sees.
 */
function ramp(c: Ctx) {
  const { iceLit, ice, iceDeep, foam } = SHALLOWS;
  const { foot, crest, top } = RAMP;
  // The shade it stands in, darkest right under it.
  for (const [ry, a] of [
    [24, 0.5],
    [11, 0.9],
  ] as const) {
    c.save();
    c.globalAlpha = a;
    castShade(c, (g) => {
      g.beginPath();
      g.ellipse(330, foot + 8, 330, ry, 0, 0, Math.PI * 2);
      g.fill();
    });
    c.restore();
  }
  rampOutline(c);
  c.fillStyle = css(ice);
  c.fill();
  rampOutline(c);
  grain(c, { x: 8, y: 30, w: 704, h: 250 }, 1, (x, y) => {
    const up = clamp01((foot - y) / (foot - crest));
    // The wave's own ice, from where its back is clearest.
    let col = clearIce(x * 1.25 + 640, y * 1.25 + 230, 0.1 + up * 0.7);
    // Its side falls into shade toward the sand.
    col = mix(col, iceDeep, (1 - up) * 0.4);
    // The run: a smooth bright band down the slope, a hard light on its lip.
    const down = y - rampBack(x);
    if (x > top - 30 && down < 34) {
      const across = clamp01(down / 34);
      let run = mix(iceLit, ice, across ** 2 * 0.8);
      if (down < 5) run = foam;
      if (across > 0.86) run = mix(run, iceDeep, 0.75);
      col = mix(col, run, clamp01((x - top + 30) / 60));
    }
    // Snow on the steps and the crest, drifted along the foot.
    const rime = fbm(x / 13, y / 9, 671, 3) - 0.5;
    const treads = [
      [22, 86, foot - 64],
      [104, 146, foot - 136],
      [152, 236, crest],
    ] as const;
    for (const [from, to, tread] of treads)
      if (x > from && x < to) {
        const cap = 1 - (y - tread) / 16 + rime * 1.6;
        if (y < tread + 30) col = mix(col, foam, clamp01(cap) * 0.94);
      }
    const drift = clamp01((y - foot + 12) / 14 + rime * 2);
    col = mix(col, foam, drift * 0.9);
    return [...col, 255] as [number, number, number, number];
  });
  c.save();
  c.beginPath();
  c.rect(0, 0, RAMP_SIZE.w, foot - 6);
  c.clip();
  rampOutline(c);
  ink(c, 2.4, 0.7);
  c.restore();
  // Evening on it, lightly: it is the one blue thing on the sand.
  relight(c, 0, RAMP_SIZE.h, [255, 238, 224], [204, 190, 224]);
}

export const AFLOAT_SIZE = { w: 460, h: 120 } as const;
/** The evening's own water, close to the eye (shallows-return). */
const NEAR_WATER: RGB = [110, 146, 173];
/**
 * The water in front of someone afloat: over their belly from its waterline
 * down, foam where they push it aside, gone into the sea around it.
 */
export function afloat(c: Ctx) {
  const { w, h } = AFLOAT_SIZE;
  texture(c, 0, 0, w, h, 1, (x, y) => {
    const u = (x - w / 2) / (w / 2);
    const line = 14 + 20 * (1 - u * u) + (fbm(x / 26, 1, 680, 2) - 0.5) * 9;
    const down = y - line;
    if (down < 0) return [0, 0, 0, 0];
    const swell = fbm(x / 70, y / 9, 681, 3) - 0.5;
    const froth = fbm(x / 17, y / 5, 682, 3) - 0.5;
    const col = mix(
      tone(NEAR_WATER, swell * 0.5),
      SHALLOWS.foam,
      clamp01(1 - down / 9 + froth * 1.6) * 0.85,
    );
    const out = Math.hypot(u, down / (h - 24));
    return [...col, 255 * clamp01((1 - out) * 3) * clamp01(down)] as [
      number,
      number,
      number,
      number,
    ];
  });
}

export const SHALLOWS_COURT_SET = {
  id: "shallows-court",
  pictures: {
    "shallows-throne": { w: W, h: H, scale: DEN_SCALE, paint: throne },
    "shallows-court": { w: W, h: H, scale: DEN_SCALE, paint: court },
    "shallows-island": { w: W, h: H, scale: DEN_SCALE, paint: isleOnFloor },
    "shallows-return": {
      w: W,
      h: H,
      scale: DEN_SCALE,
      paint: (c) => returned(c, duskFlood),
    },
    "shallows-ramp": { ...RAMP_SIZE, scale: DEN_SCALE, paint: ramp },
    "shallows-afloat": { ...AFLOAT_SIZE, scale: DEN_SCALE, paint: afloat },
  },
  soft: {
    "shallows-court-soft": { from: "shallows-court", blur: 14 },
  },
} satisfies ScenerySet;
