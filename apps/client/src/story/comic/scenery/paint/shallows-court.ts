/**
 * The Lagoon Court (chapter 2, panels 10 to 13), painted by
 * scripts/story-paint over shallows-marsh.ts's `shallows-dusk`:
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
  tone,
  type Ctx,
} from "./brush";
import { duskFlood, sunRoad } from "./shallows-dusk-sky";
import { dryCourt, island, islands, returned } from "./shallows-lagoon";
import { onLayer, relight } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";
import { idol } from "./shallows-sea";
import { lapping } from "./shallows-tide";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { brokenColumn, masonry } from "./shallows-steps";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

const evening = (c: Ctx) =>
  relight(c, HY - 200, H, SHALLOWS.duskLight, SHALLOWS.duskShade);

/** The colonnade: [across, foot, width, drums, seed], the farthest first. */
const COLUMNS = [
  [0.352, HY + 60, 44, 3, 650],
  [0.7, HY + 58, 42, 2, 651],
  [0.31, HY + 86, 60, 4, 652],
  [0.742, HY + 90, 64, 5, 653],
  [0.247, HY + 118, 82, 2, 654],
  [0.8, HY + 128, 90, 3, 655],
  [0.165, HY + 158, 112, 5, 656],
  [0.888, HY + 170, 118, 4, 657],
] as const;

function throne(c: Ctx) {
  duskFlood(c);
  sunRoad(c, HY + 210, 0.55);
  onLayer(c, (s) => {
    for (const [k, y, size, drums, seed] of COLUMNS)
      brokenColumn(s, W * k, y, size, drums, seed);
    idol(s, W * 0.535, HY + 172, 176, 0);
    evening(s);
  });
  // Where stone goes into the water: a broken bright line at each foot.
  for (const [k, y, size] of [...COLUMNS, [0.535, HY + 172, 830] as const])
    lapping(c, W * k, y, size, SHALLOWS.duskSun);
  onLayer(c, (s) => {
    // The landing: the first stone, wet, and its edge.
    masonry(
      s,
      [
        [W * 0.02, HY + 212],
        [W * 0.98, HY + 212],
        [W + 40, H - 62],
        [-40, H - 62],
      ],
      { seed: 660, block: 260, light: 0.16, wet: 1 },
    );
    masonry(
      s,
      [
        [-40, H - 62],
        [W + 40, H - 62],
        [W + 40, H + 10],
        [-40, H + 10],
      ],
      { seed: 662, block: 320, light: -0.24, wet: 1 },
    );
    evening(s);
  });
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
  },
  soft: {
    "shallows-court-soft": { from: "shallows-court", blur: 14 },
  },
} satisfies ScenerySet;
