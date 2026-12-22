/**
 * The works floor by its stage (chapter 7, panel 7a): the band's eight
 * chairs in a row, seven with an instrument and one empty and dusted, under
 * the shed's gantry, the Ring's own machines along the walls.
 */
import {
  cabinets,
  capBank,
  crate,
  gasRack,
  spool,
  transformer,
  type Prop,
} from "../../../../world-art/conductor-ring-parts";
import { FRAME, ROAD_TOP } from "../vale-frame";
import { bloom, css, fbm, ink, mix, texture, type Ctx } from "./brush";
import {
  footprint,
  glowAt,
  slab,
  stormShade,
  underfoot,
} from "./coilworks-form";
import { layer } from "./coilworks-frame";
import { hazardBand, insulators, machine } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import type { ScenerySet } from "./scene-picture";
import { bandStage } from "./coilworks-stage";

const { w: W, h: H } = FRAME;
const WALL_FOOT = H * 0.62;
const STAGE = { x: 1800, y: H * (ROAD_TOP + 0.02), w: 1500 } as const;

/** The shed's back wall: ribbed plate, high windows on the storm. */
function wall(c: Ctx) {
  slab(c, -10, -10, W + 20, WALL_FOOT + 10, mix(COIL.slate, COIL.night, 0.42), {
    line: 0,
    grain: 0.7,
    foot: 0.4,
    round: 0.5,
    brushed: "upright",
    pattern: (p) => {
      for (let x = 0; x < W; x += 36) {
        p.fillStyle = css(COIL.night, 0.3);
        p.fillRect(x, 0, 9, WALL_FOOT);
        p.fillStyle = css(COIL.steelLit, 0.12);
        p.fillRect(x + 9, 0, 4, WALL_FOOT);
      }
    },
  });
  for (let k = 0; k < 9; k++) {
    const x = 60 + k * 400;
    slab(c, x - 10, 64, 300, 148, COIL.steelDeep, { line: 2.4 });
    for (let j = 0; j < 3; j++) {
      const col = x < W / 2 ? COIL.west : COIL.east;
      slab(c, x + j * 95, 76, 88, 124, mix(COIL.glassDark, col, 0.42), {
        line: 2,
        grain: 0.3,
        foot: 0.3,
        round: 0.4,
      });
    }
  }
  for (let k = 0; k <= 4; k++) {
    const x = 30 + k * 885;
    slab(c, x - 26, 0, 52, WALL_FOOT, COIL.steel, {
      line: 2.4,
      brushed: "upright",
      foot: 0.5,
    });
    hazardBand(c, x - 26, WALL_FOOT - 96, 52, 34);
    insulators(c, x, 250, 17, 4);
  }
  // Pipes along the wall, and the crane's beam under the roof.
  for (const [y, h, col] of [
    [330, 20, COIL.copper],
    [362, 12, COIL.steelLit],
    [386, 12, COIL.verdigris],
  ] as const)
    slab(c, -10, y, W + 20, h, col, {
      line: 2.2,
      brushed: "along",
      foot: 0.5,
      round: 0.3,
      r: 4,
    });
  slab(c, -10, 18, W + 20, 34, COIL.hazard, {
    line: 2.6,
    grain: 0.8,
    brushed: "along",
    foot: 0.4,
    round: 0.5,
  });
}

function deck(c: Ctx) {
  const top = WALL_FOOT;
  c.fillStyle = css(COIL.steel);
  c.fillRect(0, top, W, H - top);
  texture(c, 0, top, W, H - top, 3, (x, y) => {
    const n =
      fbm(x / 160, y / 5, 9, 3) * 0.6 + fbm(x / 90, y / 40, 29, 3) * 0.4 - 0.48;
    const to = n > 0 ? COIL.steelLit : COIL.night;
    return [to[0], to[1], to[2], Math.abs(n) * 210];
  });
  // Deck plates, riveted, their seams meeting behind the stage.
  const rows = [top + 34, top + 84, top + 156, top + 250, H];
  rows.forEach((y, i) => {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    ink(c, 1.8 + i * 0.4, 0.5);
    const y0 = i ? rows[i - 1] : top;
    for (let k = -12; k <= 12; k++) {
      const u = (k + (i % 2) * 0.5) * 210;
      const at = (yy: number) => W / 2 + u * (0.9 + (yy - top) / 380);
      c.beginPath();
      c.moveTo(at(y0), y0);
      c.lineTo(at(y), y);
      ink(c, 1.7 + i * 0.3, 0.5);
      for (const d of [10, 26]) {
        c.beginPath();
        c.arc(at(y) + d, y - 7, 2.4, 0, Math.PI * 2);
        c.fillStyle = css(COIL.steelLit, 0.7);
        c.fill();
      }
    }
  });
  const g = c.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, css(COIL.night, 0.5));
  g.addColorStop(0.4, css(COIL.night, 0.12));
  g.addColorStop(1, css(COIL.night, 0.42));
  c.fillStyle = g;
  c.fillRect(0, top, W, H - top);
}

function machines(c: Ctx) {
  const things: [Prop, number, number, number][] = [
    [cabinets(0, 0, 4, 3), 70, 600, 1.25],
    [transformer(0, 0, 150, 4), 470, 622, 1.5],
    [capBank(0, 0, 4, 1), 752, 606, 1.3],
    [cabinets(0, 0, 4, 8), 3120, 600, 1.25],
    [transformer(0, 0, 150, 6), 2830, 622, 1.5],
    [gasRack(0, 0, 4), 2660, 610, 1.3],
    [crate(0, 0, 70, 50, 60, true, 1), 3380, 690, 1.5],
    [spool(0, 0, 40, "#4f86ff"), 300, 716, 1.6],
    [spool(0, 0, 40, "#ffc53d"), 3230, 716, 1.6],
  ];
  stormShade(c, (s) => {
    for (const [, x, y, k] of things) underfoot(s, x + 70 * k, y, 150 * k);
  });
  for (const [prop, x, y, k] of things) machine(c, prop, x, y, k);
}

function floor(c: Ctx) {
  wall(c);
  deck(c);
  machines(c);
  stormShade(c, (s) => footprint(s, STAGE.x, STAGE.y + 26, STAGE.w * 1.06, 60));
  bandStage(c, STAGE.x, STAGE.y, STAGE.w, true, 0.235);
  bloom(c, STAGE.x, STAGE.y + 60, STAGE.w * 0.5, 70, COIL.glassLit, 0.22);
  // Two caged lamps on the wall, their light down it.
  for (const x of [640, 2960]) {
    slab(c, x - 16, 262, 32, 16, COIL.iron, { line: 2, r: 4 });
    glowAt(c, x, 288, 15, COIL.glassLit);
    bloom(c, x, 420, 150, 190, COIL.glassLit, 0.16);
  }
}

export const COILWORKS_FLOOR_SET = {
  id: "coilworks-floor",
  pictures: { "coilworks-floor": layer(floor, { opaque: true }) },
} satisfies ScenerySet;
