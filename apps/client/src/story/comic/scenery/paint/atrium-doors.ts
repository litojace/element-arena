/**
 * The Sun Atrium's bronze doors, close, in the full Glare (chapter 5: Sir
 * Gleam guards them; backdrops/atrium-doors.ts). The light is Prismell's own,
 * from inside: it stands white in the gap between the doors, and everything
 * is lit from there.
 *
 * - `atrium-doors`: the front, its columns and potted palms, opaque;
 * - `atrium-doors-shine`: the white in the gap and what it throws out over
 *   the step, on its own so it can breathe.
 */
import { DOORS_BOX } from "../atrium-doors-places";
import { FRAME } from "../vale-frame";
import { brassRail, sunRelief } from "./brass";
import { bloom, castShade, css, mix, tone, trace, type Ctx } from "./brush";
import { ionicColumn, marbleBlock } from "./promenade-marble";
import { bright, pavement } from "./promenade-doorstep";
import { PROM } from "./promenade-palette";
import { pottedPalm } from "./promenade-planting";
import { inkAt } from "./promenade-view";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { sunPanels } from "./sun-atrium-hall";

const MIDDLE = 1800;
/** Two leaves, ajar. */
const DOOR = { top: 112, foot: 706, leaf: 262, gap: 30 } as const;
const HALF = DOOR.leaf + DOOR.gap;
/** Where its columns stand (Sir Gleam reports to the first), and its palms. */
const COLUMNS = [-1290, -470, 470, 1290] as const;
const PALMS = [-880, 880] as const;
const COLUMN = { foot: 806, h: 770, r: 70 } as const;

const at = (c: Ctx, x: number, y: number, draw: () => void) => {
  c.save();
  c.translate(x, y);
  draw();
  c.restore();
};

/** Courses of marble, each block half over the one below. */
function wall(c: Ctx) {
  const course = 149,
    long = 430;
  for (let row = 0; row * course < 760; row++)
    for (let i = -1; i * long < FRAME.w + long; i++)
      marbleBlock(c, 1, bright, {
        x: i * long + (row % 2 ? long / 2 : 0) + 60,
        y: 748 - row * course,
        w: long,
        h: course,
        top: 0,
        seed: 300 + row * 17 + i,
      });
}

/** The marble frame the doors hang in, a brass sun over it. */
function doorcase(c: Ctx) {
  const jamb = 74;
  for (const side of [-1, 1])
    marbleBlock(c, 1, bright, {
      x: MIDDLE + side * (HALF + jamb / 2),
      y: DOOR.foot,
      w: jamb,
      h: DOOR.foot - DOOR.top + jamb,
      top: 0,
      seed: 340 + side,
    });
  const lintel = {
    x: MIDDLE - HALF - jamb - 22,
    w: (HALF + jamb + 22) * 2,
  };
  marbleBlock(c, 1, bright, {
    x: MIDDLE,
    y: DOOR.top,
    w: lintel.w,
    h: jamb,
    top: 0,
    seed: 344,
  });
  brassRail(c, { x: lintel.x, y: DOOR.top - jamb - 12, w: lintel.w, h: 14 });
  sunRelief(c, 1, (col) => col, {
    x: MIDDLE,
    y: DOOR.top - jamb - 12,
    r: 62,
  });
}

/** One bronze leaf: three suns down it, its inner edge caught by the light. */
function leaf(c: Ctx, side: -1 | 1) {
  const { top, foot, leaf: w, gap } = DOOR;
  const inner = MIDDLE + side * gap,
    outer = inner + side * w;
  const x = Math.min(inner, outer);
  c.beginPath();
  c.rect(x, top, w, foot - top);
  const g = c.createLinearGradient(outer, 0, inner, 0);
  g.addColorStop(0, css(tone(PROM.bronze, -0.3)));
  g.addColorStop(0.7, css(PROM.bronze));
  g.addColorStop(1, css(mix(PROM.bronze, PROM.goldLit, 0.55)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1, 2.4);
  // The hall's own door panels, at this leaf's size.
  const k = (foot - top) / FRAME.h;
  c.save();
  c.beginPath();
  c.rect(x, top, w, foot - top);
  c.clip();
  at(c, x, top, () => {
    c.scale(k, k);
    sunPanels(c, 40, w / k - 80);
  });
  c.restore();
  // Its edge, blazing.
  c.fillStyle = css(PROM.goldLit);
  c.fillRect(side > 0 ? inner : inner - 9, top, 9, foot - top);
  // A ring to pull it by.
  const [rx, ry] = [inner + side * 38, top + (foot - top) * 0.56];
  c.beginPath();
  c.arc(rx, ry, 15, 0, Math.PI * 2);
  c.strokeStyle = css(PROM.goldShade);
  c.lineWidth = 8;
  c.stroke();
  c.beginPath();
  c.arc(rx, ry - 1, 15, 0, Math.PI * 2);
  c.strokeStyle = css(PROM.goldLit);
  c.lineWidth = 4;
  c.stroke();
}

/** Two broad steps up to them. */
function steps(c: Ctx) {
  for (const [y, w, h] of [
    [748, 1010, 42],
    [790, 1130, 42],
  ] as const)
    marbleBlock(c, 1, bright, { x: MIDDLE, y, w, h, top: 12, seed: 350 + y });
}

/** Everything's shade lies away from the doors. */
function shades(c: Ctx) {
  castShade(
    c,
    (g) => {
      const from = (x: number, y: number, r: number, long: number) => {
        const away = Math.sign(x - MIDDLE);
        trace(g, [
          [x - r, y - 8],
          [x + r, y - 8],
          [x + r + away * long, y + 26],
          [x - r + away * long, y + 26],
        ]);
        g.fill();
      };
      for (const off of COLUMNS) from(MIDDLE + off, COLUMN.foot, 104, 120);
      for (const off of PALMS) from(MIDDLE + off, 830, 74, 130);
      // On the wall, behind each column.
      for (const off of COLUMNS)
        g.fillRect(MIDDLE + off + Math.sign(off) * 44 - 62, -10, 124, 752);
    },
    9,
  );
}

function front(c: Ctx) {
  wall(c);
  pavement(c);
  doorcase(c);
  c.fillStyle = css(PROM.white);
  c.fillRect(MIDDLE - DOOR.gap, DOOR.top, DOOR.gap * 2, DOOR.foot - DOOR.top);
  leaf(c, -1);
  leaf(c, 1);
  steps(c);
  shades(c);
  for (const off of COLUMNS)
    at(c, MIDDLE + off, COLUMN.foot, () =>
      ionicColumn(c, 1, bright, {
        h: COLUMN.h,
        r: COLUMN.r,
        side: -Math.sign(off),
        seed: 360 + off,
      }),
    );
  for (const off of PALMS)
    at(c, MIDDLE + off, 830, () => {
      c.scale(1.15, 1.15);
      pottedPalm(c, 1.15, (col) => col, {
        h: 540,
        side: -Math.sign(off),
        tan: true,
        seed: 371 + off,
      });
    });
}

/** The white in the gap, and what it throws over the doors and the step. */
function shine(c: Ctx) {
  const { x, y } = DOORS_BOX.shine;
  c.translate(-x, -y);
  const mid = (DOOR.top + DOOR.foot) / 2;
  bloom(c, MIDDLE, mid, 150, 390, PROM.white, 0.9);
  bloom(c, MIDDLE, mid, 420, 440, PROM.glareHaze, 0.55);
  bloom(c, MIDDLE, DOOR.foot + 62, 430, 70, PROM.white, 0.75);
}

export const ATRIUM_DOORS_SET = {
  id: "atrium-doors",
  pictures: {
    "atrium-doors": {
      w: FRAME.w,
      h: FRAME.h,
      scale: DEN_SCALE,
      opaque: true,
      paint: front,
    },
    "atrium-doors-shine": {
      w: DOORS_BOX.shine.w,
      h: DOORS_BOX.shine.h,
      scale: 0.4,
      paint: shine,
    },
  },
} satisfies ScenerySet;
