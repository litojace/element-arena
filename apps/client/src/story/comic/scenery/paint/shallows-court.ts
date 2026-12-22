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
const PLINTH: Stair = {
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
const LANDING = {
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
function againstSun(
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
/** The little slide: off the island's edge at the left, into the water. */
function ramp(c: Ctx) {
  const { ice, iceLit, iceDeep } = SHALLOWS;
  const back = (x: number) =>
    38 + 196 * (1 - Math.cos(clamp01((x - 60) / 560) * Math.PI)) * 0.5;
  const side = () => {
    c.beginPath();
    c.moveTo(24, 44);
    for (let x = 30; x <= 660; x += 10) c.lineTo(x, back(x));
    c.lineTo(688, 262);
    c.quadraticCurveTo(360, 292, 30, 236);
    c.closePath();
  };
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(360, 262, 310, 18, 0, 0, Math.PI * 2);
    g.fill();
  });
  side();
  c.fillStyle = css(ice);
  c.fill();
  side();
  grain(c, { x: 20, y: 20, w: 680, h: 272 }, 1, (x, y) => {
    const down = y - back(x);
    const cloudy = fbm(x / 60 + y / 80, y / 40, 670, 3) - 0.5;
    let col = mix(ice, cloudy > 0 ? iceLit : iceDeep, Math.abs(cloudy) * 1.8);
    if (down < 34) {
      col = mix(iceLit, ice, (down / 34) ** 2 * 0.7);
      if (down > 8 && down < 12) col = SHALLOWS.foam;
      if (down > 30) col = mix(col, iceDeep, 0.6);
    }
    const rime = fbm(x / 13, y / 9, 671, 3) - 0.5;
    col = mix(col, SHALLOWS.foam, clamp01((y - 232) / 30 + rime * 2.2) * 0.9);
    return [...tone(col, 0), 255] as [number, number, number, number];
  });
  side();
  ink(c, 2.4, 0.6);
  relight(c, 0, RAMP_SIZE.h, SHALLOWS.duskLight, SHALLOWS.duskShade);
}

const AFLOAT_SIZE = { w: 460, h: 120 } as const;
/** The evening's own water, close to the eye (shallows-return). */
const NEAR_WATER: RGB = [110, 146, 173];
/**
 * The water in front of someone afloat: over their belly from its waterline
 * down, foam where they push it aside, gone into the sea around it.
 */
function afloat(c: Ctx) {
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
