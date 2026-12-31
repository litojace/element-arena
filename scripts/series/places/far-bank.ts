/**
 * Past the bridge, where the night is spent: the brook and the little bridge
 * lie behind them now, the two mountains of the evening stand near and high,
 * and birches grow in the greener grass. The road and its light are the
 * bend's (pine-bend.ts).
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hazed,
  hex,
  ink,
  mix,
  tone,
  trace,
  type RGB,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import {
  hillRow,
  plain,
  road,
  tufts,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-ground";
import {
  pineShade,
  pineTree,
  roundTree,
  roundTreeShade,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-props";
import { skyDome } from "../../../apps/client/src/story/comic/scenery/paint/vale-sky";
import { paintBirch } from "../props/birch";
import { paintFern } from "../props/fern";
import { paintSmallBridge } from "../props/small-bridge";
import { withClaws } from "../props/road-prints";
import { LOWEST, painting, type Land } from "./land";
import { fineRock, growGrass, sowFlowers } from "./meadow";
import { valeCloud } from "./vale-clouds";
import { EYE_LINE, LAND } from "./woods-ground";

const DENSE = { far: 2.7, land: 4 } as const;
/** The ground's foot here: the last look back at the three, the widest on
 *  their road, sees further down than any other. */
const FOOT = 1210;
const HERE = { x: 1160, y: 0, w: 780, h: FOOT } as const;
/** What is seen at `x` with the camera at the camp, in the far picture: it goes
 *  along with the camera most of the way (woods.ts). */
const inFar = (x: number) => x + 175;

/** A mountain: its top, how high it is and how broad to either side. */
interface Mountain {
  x: number;
  high: number;
  left: number;
  right: number;
}
const MOUNTAINS: readonly Mountain[] = [
  { x: inFar(1130), high: 150, left: 300, right: 290 },
  { x: inFar(1372), high: 258, left: 290, right: 238 },
  { x: inFar(1505), high: 120, left: 170, right: 150 },
  { x: inFar(1742), high: 222, left: 218, right: 300 },
  { x: inFar(1950), high: 150, left: 240, right: 300 },
];
const topAt = (x: number) => {
  const rises = MOUNTAINS.map(({ x: top, high, left, right }) => {
    const off = Math.abs(x - top) / (x < top ? left : right);
    return off < 1 ? high * (1 - off ** 1.7) ** 1.5 : 0;
  });
  const rough = (fbm(x / 40, 2, 71, 4) - 0.5) * 26;
  const high = Math.max(...rises);
  return EYE_LINE + 12 - high - rough * clamp01(high / 90);
};
const ROCK = {
  lit: hex("#d3b6a8"),
  body: hex("#94879f"),
  deep: hex("#6d6787"),
};
function paintMountains(c: CanvasRenderingContext2D) {
  const { from, wide } = LAND;
  c.beginPath();
  c.moveTo(from, EYE_LINE + 20);
  for (let x = from; x <= from + wide; x += 1.5) c.lineTo(x, topAt(x));
  c.lineTo(from + wide, EYE_LINE + 20);
  c.closePath();
  const box = { x: from, y: 220, w: wide, h: EYE_LINE - 200 };
  c.save();
  grain(c, box, 1, (x, y) => {
    const top = topAt(x),
      // Which way it falls there: rising to the east, it has the sun. Ribs run
      // down from the ridge.
      slope = topAt(x - 9) - topAt(x + 9),
      rib = fbm((x + (y - top) * 0.6) / 24, y / 62, 73, 4) - 0.5,
      down = clamp01((y - top) / 190);
    const sun = clamp01(0.5 + slope * 0.016 + rib * 0.95);
    const stone =
      sun > 0.5
        ? mix(ROCK.body, ROCK.lit, (sun - 0.5) * 1.7)
        : mix(ROCK.deep, ROCK.body, sun * 2);
    // Woods grow up its foot, in tongues.
    const woods = clamp01(
      (down - 0.5 + (fbm(x / 26, y / 40, 79, 3) - 0.5) * 0.9) * 3.2,
    );
    const color = mix(stone, tone(hex("#6f8264"), (sun - 0.5) * 0.3), woods);
    return [...hazed(color, 0.12 + 0.3 * down ** 1.6, VALE.haze), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
  c.restore();
  c.beginPath();
  for (let x = from; x <= from + wide; x += 1.5) c.lineTo(x, topAt(x));
  ink(c, 1.4, 0.32);
}
const FOOTHILLS = [
  { x: inFar(1180), w: 230, h: 34 },
  { x: inFar(1420), w: 200, h: 22 },
  { x: inFar(1640), w: 200, h: 27 },
  { x: inFar(1880), w: 240, h: 38 },
] as const;
const paintFar = () =>
  painting(
    { x: LAND.from, y: 0, w: LAND.wide, h: EYE_LINE + 90 },
    DENSE.far,
    (c) => {
      skyDome(c);
      valeCloud(c, "long", { x: inFar(1560), y: 190, size: 260 });
      valeCloud(c, "small", { x: inFar(1260), y: 262, size: 190 });
      valeCloud(c, "tall", { x: inFar(1830), y: 215, size: 250 });
      paintMountains(c);
      hillRow(c, EYE_LINE + 6, FOOTHILLS, EYE_LINE + 90, 27, 0.34, 7);
    },
  );

/** The brook, behind them: its middle and how much of it is seen, there. */
const BROOK = [
  [1150, 517, 3],
  [1260, 523, 5],
  [1360, 535, 9],
  [1450, 547, 13],
  [1550, 546, 12],
  [1650, 535, 9],
  [1750, 524, 5],
  [1950, 515, 2],
] as const;
function brookAt(x: number) {
  const next = Math.max(
    1,
    BROOK.findIndex(([at]) => at >= x),
  );
  const [a, y0, h0] = BROOK[next - 1],
    [b, y1, h1] = BROOK[next],
    k = (1 - Math.cos((Math.PI * (x - a)) / (b - a))) / 2;
  const worn = (fbm(x / 22, 4, 83, 3) - 0.5) * 3;
  return {
    y: y0 + (y1 - y0) * k + worn * 0.4,
    half: h0 + (h1 - h0) * k + worn * 0.5,
  };
}
function waterAt(x: number, y: number): RGB {
  const { y: middle, half } = brookAt(x),
    near = (y - middle) / half,
    ripple = fbm(x / 26, y / 1.7, 89, 3) - 0.5;
  const sky = mix(hex("#9ec6da"), hex("#f3e3c4"), clamp01(0.5 - near * 0.5));
  // The far bank stands in it upside down.
  const bank = clamp01((-near - 0.35) * 1.8 + ripple * 0.8);
  return tone(mix(sky, hex("#7d9168"), bank * 0.7), ripple * 0.3);
}
function paintBrook(c: CanvasRenderingContext2D) {
  const side = (way: 1 | -1, out: number) => {
    const line: [number, number][] = [];
    for (let x = HERE.x; x <= HERE.x + HERE.w; x += 3) {
      const { y, half } = brookAt(x);
      line.push([x, y + way * (half + out)]);
    }
    return line;
  };
  const between = (out: number) => [
    ...side(-1, out),
    ...side(1, out).reverse(),
  ];
  trace(c, between(1.5));
  c.fillStyle = css(mix(VALE.soil, VALE.grassGreen, 0.35));
  c.fill();
  c.save();
  trace(c, between(0));
  c.clip();
  c.beginPath();
  c.rect(HERE.x, 505, HERE.w, 62);
  grain(c, { x: HERE.x, y: 505, w: HERE.w, h: 62 }, 0.5, waterAt);
  c.restore();
  c.lineWidth = 0.8;
  c.strokeStyle = css(hex("#fff6dc"), 0.65);
  trace(c, side(1, -0.8));
  c.beginPath();
  for (const [x, y] of side(1, -0.8)) c.lineTo(x, y);
  c.stroke();
  // Rushes along it, in clumps.
  for (let i = 0; i < 150; i++) {
    const x = HERE.x + hash01(i, 5) * HERE.w;
    if (fbm(x / 40, 9, 91, 2) < 0.5) continue;
    const { y, half } = brookAt(x),
      way = i % 3 ? -1 : 1,
      foot = y + way * (half + 1),
      tall = (foot - EYE_LINE) * (0.14 + 0.16 * hash01(i, 7));
    c.beginPath();
    c.moveTo(x, foot);
    c.quadraticCurveTo(x, foot - tall * 0.6, x + tall * 0.25, foot - tall);
    c.lineWidth = 0.9;
    c.strokeStyle = css(
      mix(VALE.pineDeep, VALE.leafLit, hash01(i, 11) * 0.8),
      0.9,
    );
    c.stroke();
  }
}
/** The way they came: from the bridge down to the road, out of the picture on
 *  the left. Its middle and half of its width. */
const TRACK = [
  [1437, 563, 7],
  [1404, 572, 6.5],
  [1330, 584, 7],
  [1268, 604, 9],
  [1214, 634, 13],
  [1160, 676, 20],
] as const;
function paintTrack(c: CanvasRenderingContext2D) {
  const spots: [number, number, number][] = [];
  for (let i = 0; i < TRACK.length - 1; i++)
    for (let k = 0; k < 1; k += 0.05) {
      const [a, b] = [TRACK[i], TRACK[i + 1]];
      const at = (n: 0 | 1 | 2) => a[n] + (b[n] - a[n]) * k;
      spots.push([at(0), at(1), at(2) * (0.9 + 0.2 * hash01(i, k * 20))]);
    }
  c.save();
  for (const [grown, color, alpha] of [
    [1.25, VALE.roadRut, 0.35],
    [1, VALE.road, 1],
    [0.45, VALE.roadLit, 0.5],
  ] as const) {
    c.fillStyle = css(color, alpha);
    c.beginPath();
    for (const [x, y, half] of spots) {
      c.moveTo(x + half * grown * 1.7, y);
      c.ellipse(x, y, half * grown * 1.7, half * grown * 0.62, 0, 0, 7);
    }
    c.fill();
  }
  c.restore();
}
/** Greener here than up in the pines: but not on the road. */
function wetGrass(c: CanvasRenderingContext2D) {
  c.save();
  c.globalCompositeOperation = "multiply";
  const g = c.createLinearGradient(0, EYE_LINE, 0, LOWEST);
  g.addColorStop(0, "rgba(206,226,170,.5)");
  g.addColorStop(1, "rgba(176,212,140,.75)");
  c.fillStyle = g;
  c.fillRect(HERE.x, EYE_LINE, HERE.w, FOOT - EYE_LINE);
  c.restore();
}
/** Round trees across the water: [x, foot, height]. */
const ACROSS = [
  [1236, 520, 60],
  [1292, 523, 78],
  [1338, 522, 56],
  [1588, 525, 74],
  [1632, 521, 58],
  [1690, 519, 70],
] as const;
/** Woods along the foot of the hills, so far off that they are one soft row. */
function paintFarWoods(c: CanvasRenderingContext2D) {
  for (const [step, far, big] of [
    [5, 0.5, 9],
    [6, 0.36, 6.5],
  ] as const)
    for (let x = HERE.x; x < HERE.x + HERE.w; x += step) {
      const grows = fbm(x / 42, big, 97, 3),
        r = big * (0.35 + grows * (0.7 + 0.5 * hash01(x, big))),
        green = hazed(mix(VALE.leafDeep, VALE.leaf, grows), far, VALE.haze);
      const g = c.createLinearGradient(x - r, EYE_LINE - r, x + r, EYE_LINE);
      g.addColorStop(0, css(tone(green, 0.16)));
      g.addColorStop(1, css(tone(green, -0.12)));
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, EYE_LINE + 4 - r * 0.7, r, r * 1.15, 0, 0, 7);
      c.fill();
    }
}
/** On this side: they frame the camp, and leave its middle open. */
const BIRCHES = [
  [1266, 590, 290, 3],
  [1222, 624, 430, 5],
  [1790, 604, 350, 8],
  [1757, 634, 440, 12],
] as const;
/** The dark tree beside them: at the end its bough is right over the lens. */
const PINE = { x: 1826, y: 612, tall: 480 } as const;
/** Ferns by the trees and in the front corners, clear of whoever sits there:
 *  [x, foot, size]. */
const FERNS = [
  [1838, 664, 30],
  [1866, 670, 36],
  [1226, 660, 26],
  [1412, 872, 40],
  [1748, 850, 44],
] as const;
const paintLand = () =>
  painting(HERE, DENSE.land, (c) => {
    plain(c, EYE_LINE);
    growGrass(c, 822, HERE, DENSE.land, FOOT);
    wetGrass(c);
    withClaws(c, road);
    paintFarWoods(c);
    for (const [x, y, tall] of ACROSS) roundTree(c, x, y, tall, x);
    paintBrook(c);
    paintTrack(c);
    paintSmallBridge(c, { near: [1434, 561], far: [1515, 535] });
    // (Before the trees: no grass is on a trunk.)
    tufts(c, EYE_LINE + 62, 660, 260, 23, 17);
    pineShade(c, PINE.x, PINE.y, PINE.tall * 0.7);
    pineTree(c, PINE.x, PINE.y, PINE.tall, 44);
    for (const [x, y, tall, seed] of BIRCHES) {
      roundTreeShade(c, x, y, tall * 0.6);
      paintBirch(c, x, y, tall, seed);
    }
    fineRock(c, 1486, 836, 15, 21);
    tufts(c, 812, LOWEST, 1000, 14, 24);
    tufts(c, LOWEST, FOOT, 150, 15, 24);
    sowFlowers(c, FOOT);
    for (const [x, y, size] of FERNS) paintFern(c, x, y, size, x);
  });

export const paintFarBank = (): Land => ({
  far: paintFar(),
  land: paintLand(),
});
