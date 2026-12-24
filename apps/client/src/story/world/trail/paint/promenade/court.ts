/**
 * The Lancer's Court from the road (docs/story/chapter-5.md, section 2): a
 * marble floor sunk below the lawn, a balustrade along its near side, and a
 * lance with its pennon at each end of it.
 */
import {
  css,
  mix,
  tone,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  marbleBlock,
  turned,
} from "../../../../comic/scenery/paint/promenade-marble";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import { inkAt } from "../../../../comic/scenery/paint/promenade-view";

const clear = (col: (typeof PROM)["gold"]) => col;

/** What it covers, in its own units. */
export const COURT_BOX = { x: -360, y: -700, w: 720, h: 708 } as const;
const HALF = 268;

/** The sunk floor behind the rail: its far rim, the wall under it, slabs. */
function sunkFloor(c: Ctx) {
  const rim = -236,
    floor = -196;
  trace(c, [
    [-HALF + 40, rim - 16],
    [HALF - 40, rim - 16],
    [HALF, 0],
    [-HALF, 0],
  ]);
  c.fillStyle = css(PROM.marbleLit);
  c.fill();
  inkAt(c, 1, 2);
  const wall = c.createLinearGradient(0, rim, 0, floor);
  wall.addColorStop(0, css(tone(PROM.marbleShade, -0.24)));
  wall.addColorStop(1, css(tone(PROM.marbleShade, 0.02)));
  c.fillStyle = wall;
  c.fillRect(-HALF + 54, rim, HALF * 2 - 108, floor - rim);
  const rows = 5,
    cols = 10;
  for (let r = 0; r < rows; r++) {
    const y0 = floor + (r / rows) ** 1.15 * -floor,
      y1 = floor + ((r + 1) / rows) ** 1.15 * -floor;
    const half = (y: number) => HALF - 54 + ((y - floor) / -floor) * 40;
    for (let i = 0; i < cols; i++) {
      const at = (y: number, n: number) => -half(y) + (n / cols) * half(y) * 2;
      trace(c, [
        [at(y0, i), y0],
        [at(y0, i + 1), y0],
        [at(y1, i + 1), y1],
        [at(y1, i), y1],
      ]);
      const rose = (r + i) % 2 === 0;
      // The east wall's shade lies on the floor under it.
      const shade = i > cols - 3 ? -0.2 : -0.04;
      c.fillStyle = css(tone(rose ? PROM.rose : PROM.marble, shade));
      c.fill();
      inkAt(c, 1, 1, 0.35);
    }
  }
}

function balustrade(c: Ctx) {
  marbleBlock(c, 1, clear, {
    x: 0,
    y: 0,
    w: HALF * 2,
    h: 20,
    top: 5,
    seed: 21,
  });
  const n = 11;
  for (let i = 0; i < n; i++) {
    c.save();
    c.translate(-HALF + 50 + (i * (HALF * 2 - 100)) / (n - 1), -20);
    turned(c, 0.6, {
      side: 1,
      haze: clear,
      seed: 30 + i,
      y0: 0,
      y1: -78,
      half: (t) => 8 + 9 * Math.exp(-(((t - 0.32) / 0.2) ** 2)),
      line: 1.8,
    });
    c.restore();
  }
  marbleBlock(c, 1, clear, {
    x: 0,
    y: -98,
    w: HALF * 2,
    h: 20,
    top: 7,
    seed: 22,
  });
}

/** A lance upright in its pedestal, its pennon flying west. */
function lance(c: Ctx, x: number, cloth: number) {
  c.save();
  c.translate(x, 0);
  marbleBlock(c, 1, clear, { x: 0, y: 0, w: 84, h: 26, top: 6, seed: 40 });
  marbleBlock(c, 1, clear, { x: 0, y: -26, w: 66, h: 106, top: 8, seed: 41 });
  c.fillStyle = css(PROM.gold);
  c.fillRect(-36, -138, 72, 9);
  const gold = { side: 1, haze: clear, seed: 42, base: PROM.gold, line: 2 };
  // The grip, the round guard, and the long shaft, striped as it winds.
  turned(c, 1, { ...gold, y0: -138, y1: -190, half: () => 9 });
  turned(c, 1, { ...gold, y0: -190, y1: -236, half: (t) => 34 - 24 * t });
  turned(c, 1, {
    ...gold,
    base: PROM.marbleLit,
    y0: -236,
    y1: -600,
    half: (t) => 12 - 6 * t,
    at: (u, t, col) =>
      (t * 9 + u * 0.35 + 10) % 1 < 0.4
        ? mix(col, PROM.curtains[cloth], 0.8)
        : col,
  });
  // Its crystal point.
  trace(c, [
    [-11, -600],
    [0, -622],
    [11, -600],
    [0, -690],
  ]);
  const g = c.createLinearGradient(-11, 0, 11, 0);
  g.addColorStop(0, css(PROM.glassDeep));
  g.addColorStop(1, css(PROM.white));
  c.fillStyle = g;
  trace(c, [
    [-11, -606],
    [0, -690],
    [11, -606],
    [0, -590],
  ]);
  c.fill();
  inkAt(c, 1, 2);
  pennon(c, cloth);
  c.restore();
}

function pennon(c: Ctx, cloth: number) {
  const col = PROM.curtains[cloth];
  const shape = () => {
    c.beginPath();
    c.moveTo(-6, -580);
    c.bezierCurveTo(-40, -604, -64, -556, -122, -566);
    c.lineTo(-92, -534);
    c.lineTo(-126, -506);
    c.bezierCurveTo(-70, -500, -44, -520, -6, -490);
    c.closePath();
  };
  shape();
  const g = c.createLinearGradient(-126, 0, 0, 0);
  g.addColorStop(0, css(tone(col, -0.06)));
  g.addColorStop(0.42, css(tone(col, 0.22)));
  g.addColorStop(0.7, css(tone(col, -0.24)));
  g.addColorStop(1, css(tone(col, 0.1)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1, 2.2);
  c.beginPath();
  c.arc(-46, -541, 13, 0, Math.PI * 2);
  c.fillStyle = css(PROM.goldLit);
  c.fill();
  inkAt(c, 1, 1.5);
}

export function lancersCourt(c: Ctx) {
  sunkFloor(c);
  balustrade(c);
  lance(c, -HALF, 5);
  lance(c, HALF, 0);
}
