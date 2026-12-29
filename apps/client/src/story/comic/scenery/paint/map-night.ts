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
import { MAP_LIGHTS } from "../map-lights";
import { FRAME } from "../vale-frame";
import { bloom, css, fbm, hex, mix, texture, trace, type Ctx } from "./brush";
import { layer } from "./coilworks-frame";
import { cut } from "./cut-picture";
import {
  CREAM,
  DISC,
  INK,
  LAND,
  line,
  MOON,
  NIGHT,
  solid,
  type XY,
} from "./map-ink";
import { medal } from "./map-medal";
import { spire, spireLight } from "./map-spire";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;

/** The map's box in the frame: whole in the narrowest panel, over the caption. */
const MAP = { x: W / 2 - 960, y: 212, w: 1920, h: 570 };
const at = ([x, y]: XY): XY => [
  MAP.x + (x / 100) * MAP.w,
  MAP.y + (y / 100) * MAP.h,
];

const region = (order: number) => {
  const found = WORLD_REGIONS.find((r) => r.order === order);
  if (!found) throw new Error(`map-night: no region ${order}`);
  return found;
};

const PLACES = WORLD_REGIONS.map((r) => at(r.at));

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
  relief(c);
}

/** How high the land stands at (x, y): hills, and a rise under each place. */
function height(x: number, y: number) {
  let h = fbm(x / 330, y / 230, 71, 2) * 2.2;
  for (const [px, py] of PLACES) {
    const d = Math.hypot((x - px) / 1.5, y - py) / 190;
    if (d < 1) h += 0.5 * (1 - d * d) ** 2;
  }
  return h;
}

/** The land's own shade: slopes to the moon (up and left) lit, the rest dark. */
function relief(c: Ctx) {
  const step = 12;
  texture(c, 0, 0, W, H, 3, (x, y) => {
    const here = height(x, y);
    const slope =
      (height(x + step, y) - here) * 0.8 + (height(x, y + step) - here);
    const [to, most] = slope > 0 ? [MOON, 40] : [INK, 130];
    return [to[0], to[1], to[2], Math.min(1, Math.abs(slope) * 7) * most];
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
  bloom(c, px + 3, py + 12, 30, 22, INK, 0.9);
  solid(
    c,
    (p) => {
      p.beginPath();
      p.arc(px, py, 17, 0, Math.PI * 2);
    },
    { x: px - 17, y: py - 17, w: 34, h: 34 },
    mix(CREAM, NIGHT, 0.4),
    { round: 0.5, outline: 6 },
  );
}

/** Where the Spire stands: the map's middle. */
const SPIRE = {
  x: at([WORLD_SPIRE.x, 0])[0],
  foot: at([0, WORLD_SPIRE.foot])[1],
  top: at([0, WORLD_SPIRE.top])[1],
};

/** A medal's metal: its Keeper's color; the finale's has none yet. */
const metal = (r: WorldRegion) =>
  r.keeper
    ? mix(hex(RAID_BOSSES[r.keeper].color), NIGHT, 0.2)
    : mix(CREAM, NIGHT, 0.62);

/** Coilworks to the Vale, low round the Spire: the way the hunt is going. */
function wayBack(c: Ctx) {
  const [ax, ay] = at(region(7).at);
  const [bx, by] = at(region(1).at);
  c.beginPath();
  c.moveTo(ax - DISC * 1.5, ay + 4);
  // Over the finale's medallion, under the Spire's foot.
  c.bezierCurveTo(
    ax - 430,
    ay - 52,
    bx + 700,
    by + 188,
    bx + DISC * 1.5,
    by + 28,
  );
  c.setLineDash([2, 25]);
  line(c, 18.5, INK, 0.9);
  line(c, 10.5, CREAM);
  c.setLineDash([]);
}

/** The Vale's medal lit from underneath, in no Keeper's color. */
function valeLight(c: Ctx) {
  const [x, y] = at(region(1).at);
  bloom(c, x, y + DISC * 0.9, DISC * 3.4, DISC * 2.6, CREAM, 0.62);
  bloom(c, x, y + DISC * 0.5, DISC * 1.9, DISC * 1.5, CREAM, 0.5);
  medal(c, 1, [x, y], mix(metal(region(1)), CREAM, 0.72));
}

export const MAP_NIGHT_SET: ScenerySet = {
  id: "map-night",
  pictures: {
    "map-night": layer(
      (c) => {
        ground(c);
        contours(c);
        road(c);
        spire(c, SPIRE);
        for (const r of WORLD_REGIONS) medal(c, r.order, at(r.at), metal(r));
      },
      { opaque: true },
    ),
    "map-spire-light": cut(MAP_LIGHTS.spire, (c) => spireLight(c, SPIRE)),
    "map-way-back": cut(MAP_LIGHTS.wayBack, wayBack),
    "map-vale-light": cut(MAP_LIGHTS.vale, valeLight),
  },
};
