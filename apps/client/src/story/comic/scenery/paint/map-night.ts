/**
 * The story's world map at night (chapter 7, panel 18): the regions where
 * the player's map has them (world/world-regions.ts), each a medallion in
 * its Keeper's color, round the Spire; and, apart, so the comic can bring
 * each in: the way back from Coilworks, and the light under Stonewool Vale.
 * No words: a small sign stands for each place.
 */
import { RAID_BOSSES } from "../../../../../../../packages/shared/src/raid-roster";
import {
  WORLD_REGIONS,
  WORLD_SPIRE,
  WORLD_START,
  type WorldRegion,
} from "../../../world/world-regions";
import {
  SPIRE_LANDMARK_BOX,
  spireStair,
  spireWindows,
} from "../../../world/spire-landmark";
import { FRAME } from "../vale-frame";
import {
  bloom,
  css,
  fbm,
  hex,
  mix,
  pen,
  texture,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { layer } from "./coilworks-frame";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
type XY = readonly [number, number];

/** The map's box in the frame: whole in the narrowest panel, over the caption. */
const MAP = { x: W / 2 - 960, y: 212, w: 1920, h: 570 };
const at = ([x, y]: XY): XY => [
  MAP.x + (x / 100) * MAP.w,
  MAP.y + (y / 100) * MAP.h,
];

const NIGHT: RGB = [24, 27, 54];
const LAND: RGB = [47, 54, 88];
const INK: RGB = [13, 15, 32];
const CREAM: RGB = [255, 243, 214];
const SPIRE: RGB = [132, 108, 196];
const SPIRE_DEEP: RGB = [70, 50, 126];
const DISC = 62;

const region = (order: number) => {
  const found = WORLD_REGIONS.find((r) => r.order === order);
  if (!found) throw new Error(`map-night: no region ${order}`);
  return found;
};

/** Stroke the path with the dens' pen, `w` den units wide. */
function line(c: Ctx, w: number, col: RGB, a = 1) {
  c.lineWidth = pen(w);
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = css(col, a);
  c.stroke();
}

/** Old paper in the dark, a rise of land under every region. */
function ground(c: Ctx) {
  c.fillStyle = css(NIGHT);
  c.fillRect(0, 0, W, H);
  for (const r of WORLD_REGIONS) {
    const [x, y] = at(r.at);
    bloom(c, x, y + 30, 330, 210, LAND, 0.95);
  }
  const [sx] = at([WORLD_SPIRE.x, 0]);
  bloom(c, sx, MAP.y + MAP.h * 0.6, 420, 330, LAND, 0.9);
  texture(c, 0, 0, W, H, 4, (x, y) => {
    const n = fbm(x / 210, y / 150, 71, 5) - 0.5;
    const to = n > 0 ? LAND : INK;
    return [to[0], to[1], to[2], Math.abs(n) * 210];
  });
}

/** Contours, as a map has them, broken by the land's own grain. */
function contours(c: Ctx) {
  for (const r of WORLD_REGIONS) {
    const [x, y] = at(r.at);
    for (const k of [1.7, 2.3, 3]) {
      const pts = Array.from({ length: 49 }, (_, i): XY => {
        const a = (i / 48) * Math.PI * 2;
        const far =
          DISC *
          k *
          (0.86 +
            0.4 *
              fbm(
                Math.cos(a) * 1.4 + r.order * 9,
                Math.sin(a) * 1.4 + k,
                5,
                3,
              ));
        return [x + Math.cos(a) * far * 1.25, y + Math.sin(a) * far * 0.8];
      });
      trace(c, pts);
      line(c, 2, CREAM, 0.1);
    }
  }
}

/** The road the player has walked, region to region, dashed as on the map. */
function road(c: Ctx) {
  const stops = [WORLD_START, ...WORLD_REGIONS.slice(0, 7).map((r) => r.at)];
  c.beginPath();
  stops.map(at).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  line(c, 17.5, INK, 0.9);
  c.setLineDash([3, 17]);
  line(c, 6.5, CREAM, 0.45);
  c.setLineDash([]);
  // Where it started: the Plaza.
  const [px, py] = at(WORLD_START);
  c.beginPath();
  c.arc(px, py, 15, 0, Math.PI * 2);
  c.fillStyle = css(mix(CREAM, NIGHT, 0.4));
  c.fill();
  line(c, 8, INK);
}

/** The Spire, from the landmark's own stair and windows. */
function spire(c: Ctx) {
  const [cx, foot] = at([WORLD_SPIRE.x, WORLD_SPIRE.foot]);
  const [, top] = at([0, WORLD_SPIRE.top]);
  const k = (foot - top) / SPIRE_LANDMARK_BOX.height;
  c.save();
  c.translate(cx - (SPIRE_LANDMARK_BOX.width / 2) * k, top);
  c.scale(k, k);
  c.fillStyle = css(mix(LAND, SPIRE_DEEP, 0.4));
  trace(c, [
    [5, 106],
    [8, 100],
    [13, 99],
    [16, 95],
    [44, 95],
    [48, 99],
    [52, 100],
    [55, 106],
    [52, 109],
    [8, 109],
    [5, 106],
  ]);
  c.fill();
  line(c, 2, INK);
  const body: XY[] = [
    [12, 97],
    [23, 22],
    [37, 22],
    [48, 97],
    [12, 97],
  ];
  const light = c.createLinearGradient(12, 0, 48, 0);
  light.addColorStop(0, css(SPIRE));
  light.addColorStop(1, css(SPIRE_DEEP));
  c.fillStyle = light;
  trace(c, body);
  c.fill();
  line(c, 2.1, INK);
  c.beginPath();
  spireStair().forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  line(c, 5, INK);
  c.setLineDash([1, 2.6]);
  line(c, 2, CREAM, 0.7);
  c.setLineDash([]);
  windows(c, mix(INK, SPIRE_DEEP, 0.5));
  trace(c, [
    [21, 22],
    [39, 22],
    [37, 18],
    [23, 18],
    [21, 22],
  ]);
  c.fillStyle = css(SPIRE_DEEP);
  c.fill();
  line(c, 2, INK);
  trace(c, [
    [30, 18],
    [30, 2],
  ]);
  line(c, 2.1, INK);
  trace(c, [
    [30.7, 2.5],
    [41.7, 6.1],
    [30.7, 9.7],
    [30.7, 2.5],
  ]);
  c.fillStyle = css(SPIRE);
  c.fill();
  line(c, 1.3, INK);
  c.restore();
}

function windows(c: Ctx, col: RGB) {
  for (const { x, foot, w, h } of spireWindows()) {
    c.beginPath();
    c.moveTo(x - w / 2, foot);
    c.lineTo(x - w / 2, foot - h + w / 2);
    c.arc(x, foot - h + w / 2, w / 2, Math.PI, 0);
    c.lineTo(x + w / 2, foot);
    c.closePath();
    c.fillStyle = css(col);
    c.fill();
    line(c, 1.3, INK);
  }
}

/** The Spire's lit windows and the glow round its top: the part that dips. */
function spireLight(c: Ctx) {
  const [cx, foot] = at([WORLD_SPIRE.x, WORLD_SPIRE.foot]);
  const [, top] = at([0, WORLD_SPIRE.top]);
  const k = (foot - top) / SPIRE_LANDMARK_BOX.height;
  bloom(c, cx, top + 14 * k, 34 * k, 34 * k, SPIRE, 0.75);
  c.save();
  c.translate(cx - (SPIRE_LANDMARK_BOX.width / 2) * k, top);
  c.scale(k, k);
  windows(c, [255, 226, 160]);
  c.restore();
}

/** A place's sign, drawn in lines about (0, 0), 1 unit the disc's radius. */
const SIGNS: Record<number, (c: Ctx) => void> = {
  // Stonewool Vale: a pillar.
  1: (c) => {
    trace(c, [
      [-0.42, 0.5],
      [0.42, 0.5],
    ]);
    c.moveTo(-0.42, -0.42);
    c.lineTo(0.42, -0.42);
    for (const x of [-0.24, 0, 0.24]) {
      c.moveTo(x, -0.42);
      c.lineTo(x, 0.5);
    }
  },
  // The Shallows: three waves.
  2: (c) => {
    c.beginPath();
    for (const y of [-0.3, 0.02, 0.34]) {
      c.moveTo(-0.5, y);
      c.bezierCurveTo(-0.25, y - 0.34, -0.2, y + 0.3, 0.02, y);
      c.bezierCurveTo(0.25, y - 0.34, 0.3, y + 0.3, 0.5, y);
    }
  },
  // The Lantern Gardens: a lantern, its caps and a tassel.
  3: (c) => {
    c.beginPath();
    c.ellipse(0, -0.02, 0.4, 0.3, 0, 0, Math.PI * 2);
    for (const y of [-0.34, 0.3]) {
      c.moveTo(-0.2, y);
      c.lineTo(0.2, y);
    }
    c.moveTo(0, -0.56);
    c.lineTo(0, -0.34);
    c.moveTo(0, 0.3);
    c.lineTo(0, 0.58);
  },
  // Dozy Heights: a moon.
  4: (c) => {
    c.beginPath();
    c.arc(0.04, 0, 0.46, Math.PI * 0.32, Math.PI * 1.68);
    c.quadraticCurveTo(-0.16, 0, 0.29, 0.4);
  },
  // The Prism's garden: a cut stone.
  5: (c) => {
    trace(c, [
      [0, 0.52],
      [-0.48, -0.08],
      [-0.26, -0.42],
      [0.26, -0.42],
      [0.48, -0.08],
      [0, 0.52],
    ]);
    c.moveTo(-0.48, -0.08);
    c.lineTo(0.48, -0.08);
  },
  // The canyon: a flame, its tongue to one side.
  6: (c) => {
    c.beginPath();
    c.moveTo(0.06, -0.58);
    c.bezierCurveTo(0.1, -0.24, 0.46, -0.1, 0.4, 0.24);
    c.bezierCurveTo(0.32, 0.6, -0.32, 0.6, -0.4, 0.22);
    c.bezierCurveTo(-0.43, 0.02, -0.34, -0.12, -0.26, -0.24);
    c.bezierCurveTo(-0.24, -0.1, -0.2, -0.04, -0.12, -0.02);
    c.bezierCurveTo(-0.12, -0.24, -0.06, -0.44, 0.06, -0.58);
    c.moveTo(0.02, 0.12);
    c.bezierCurveTo(0.2, 0.28, 0.12, 0.44, 0, 0.44);
  },
  // Coilworks: a bolt.
  7: (c) =>
    trace(c, [
      [0.14, -0.56],
      [-0.32, 0.08],
      [0, 0.08],
      [-0.14, 0.56],
      [0.32, -0.1],
      [0, -0.1],
      [0.14, -0.56],
    ]),
};

/** A region's medallion; the finale's stays empty: nobody knows it. */
function medallion(c: Ctx, r: WorldRegion) {
  const [x, y] = at(r.at);
  const col = r.keeper
    ? mix(hex(RAID_BOSSES[r.keeper].color), NIGHT, 0.24)
    : mix(CREAM, NIGHT, 0.62);
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.arc(8, 10, DISC + 7, 0, Math.PI * 2);
  c.fillStyle = css(INK, 0.5);
  c.fill();
  c.beginPath();
  c.arc(0, 0, DISC, 0, Math.PI * 2);
  c.fillStyle = css(mix(NIGHT, INK, 0.35));
  c.fill();
  line(c, 26.5, INK);
  line(c, 12, col);
  const sign = SIGNS[r.order];
  if (sign) {
    c.scale(DISC, DISC);
    sign(c);
    line(c, 0.1, col);
  }
  c.restore();
}

/** Coilworks to the Vale, low round the Spire: the way the hunt is going. */
function wayBack(c: Ctx) {
  const [ax, ay] = at(region(7).at);
  const [bx, by] = at(region(1).at);
  c.beginPath();
  c.moveTo(ax - DISC * 1.5, ay + 4);
  // Over the finale's medallion, under the Spire's foot.
  c.bezierCurveTo(
    ax - 430,
    ay - 14,
    bx + 700,
    by + 215,
    bx + DISC * 1.5,
    by + 28,
  );
  c.setLineDash([2, 25]);
  line(c, 18.5, INK, 0.9);
  line(c, 10.5, CREAM);
  c.setLineDash([]);
}

/** The Vale's medallion lit from underneath, in no Keeper's color. */
function valeLight(c: Ctx) {
  const [x, y] = at(region(1).at);
  bloom(c, x, y + DISC * 0.9, DISC * 3.4, DISC * 2.6, CREAM, 0.62);
  bloom(c, x, y + DISC * 0.5, DISC * 1.9, DISC * 1.5, CREAM, 0.5);
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.arc(0, 0, DISC, 0, Math.PI * 2);
  line(c, 12, CREAM);
  c.scale(DISC, DISC);
  SIGNS[1](c);
  line(c, 0.1, CREAM);
  c.restore();
}

export const MAP_NIGHT_SET: ScenerySet = {
  id: "map-night",
  pictures: {
    "map-night": layer(
      (c) => {
        ground(c);
        contours(c);
        road(c);
        spire(c);
        for (const r of WORLD_REGIONS) medallion(c, r);
      },
      { opaque: true },
    ),
    "map-spire-light": layer(spireLight),
    "map-way-back": layer(wayBack),
    "map-vale-light": layer(valeLight),
  },
};
