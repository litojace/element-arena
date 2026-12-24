/**
 * What is built behind Coilworks' road, stop by stop: the depot roof's
 * parapet and its signs, the depot's own track with its one tram, the works
 * hall open on the band's stage. Each is the comic's picture of that place
 * drawn down to the trail.
 */
import { bloom, type Ctx } from "../../../../comic/scenery/paint/brush";
import {
  footprint,
  plate,
  slab,
  stormShade,
} from "../../../../comic/scenery/paint/coilworks-form";
import { hazardBand } from "../../../../comic/scenery/paint/coilworks-machines";
import { COIL } from "../../../../comic/scenery/paint/coilworks-palette";
import {
  shedFloor,
  shedWall,
} from "../../../../comic/scenery/paint/coilworks-shed";
import { bandStage } from "../../../../comic/scenery/paint/coilworks-stage";
import {
  tram,
  TRAM_LENGTH,
} from "../../../../comic/scenery/paint/coilworks-tram";
import { NEON, parapet, sign } from "../../../../comic/scenery/paint/neon-roof";
import { drawComic, type ComicArt } from "../comic-prop";
import { BACK_Y, type Zone } from "./zones";
import { overheadLine } from "./town";

/** `art` with its foot's middle at (x, y), `width` wide. */
const put = (
  c: Ctx,
  art: ComicArt,
  [x, y]: readonly [number, number],
  width: number,
  haze = 0.06,
) =>
  drawComic(
    c,
    art,
    { x, y, k: 1, seed: 0, haze, flip: false },
    width,
    COIL.haze,
  );

/** Only what falls inside `box`: a slice of a painter as wide as its frame. */
const slice = (box: ComicArt["box"], paint: (c: Ctx) => void): ComicArt => ({
  box,
  paint(c) {
    c.save();
    c.beginPath();
    c.rect(box.x, box.y, box.w, box.h);
    c.clip();
    paint(c);
    c.restore();
  },
});

/** The roof's brick parapet, in the comic's own units: cap to foot. */
const WALL = { cap: 456, foot: 600 } as const;
const PARAPET_FOOT = BACK_Y + 12;

/** The parapet along the back of the roof, two tube signs standing on it. */
export function roofEdge(c: Ctx, z: Zone) {
  const x0 = z.x0 + 24,
    x1 = z.x1 - 30,
    wide = x1 - x0;
  const k = 0.36;
  const cap = PARAPET_FOOT - (WALL.foot - WALL.cap) * k;
  const signs = [
    { x: z.x - 128, w: 520, h: 190, marks: ["bolt", "tram"], glow: "pink" },
    { x: z.x + 128, w: 420, h: 170, marks: ["gear", "cup"], glow: "cyan" },
  ] as const;
  for (const s of signs)
    put(
      c,
      {
        box: { x: 0, y: 0, w: s.w, h: s.h + 46 },
        pad: 90,
        paint: (own) =>
          sign(
            own,
            s.w / 2,
            s.h + 46,
            s.w,
            s.h,
            [
              [s.marks[0], NEON.amber],
              [s.marks[1], NEON[s.glow]],
            ],
            NEON[s.glow],
          ),
      },
      [s.x, cap + 3],
      s.w * k,
      0.02,
    );
  const from = 420;
  put(
    c,
    slice(
      { x: from, y: WALL.cap, w: wide / k, h: WALL.foot - WALL.cap },
      parapet,
    ),
    [(x0 + x1) / 2, PARAPET_FOOT],
    wide,
  );
  for (const x of [x0, x1]) pier(c, x, PARAPET_FOOT + 3, 18, 62);
  // The signs' light on the wet roof.
  for (const s of signs) {
    bloom(c, s.x, PARAPET_FOOT + 26, 110, 26, NEON[s.glow], 0.3);
    bloom(c, s.x, PARAPET_FOOT + 60, 44, 54, NEON[s.glow], 0.2);
  }
}

/** A brick pier closing a wall's end, a steel cap on it. */
function pier(c: Ctx, x: number, y: number, w: number, h: number) {
  slab(c, x - w / 2, y - h, w, h, NEON.brick, { line: 1.8, foot: 0.5 });
  slab(c, x - w * 0.62, y - h - 5, w * 1.24, 7, COIL.steelLit, {
    line: 1.7,
    r: 2,
    brushed: "along",
  });
}

const TRAM_H = 372;
const TRAM_ART: ComicArt = {
  box: { x: 0, y: 0, w: TRAM_H * TRAM_LENGTH + 40, h: 545 },
  pad: 200,
  paint: (c) =>
    tram(c, {
      x: (TRAM_H * TRAM_LENGTH + 40) / 2,
      y: 545,
      h: TRAM_H,
      lit: true,
      pole: [860, 16],
    }),
};

/** The depot's track, a buffer at each end, and the tram standing on it. */
export function tramLine(c: Ctx, z: Zone) {
  const y = 508,
    x0 = z.x - 104,
    x1 = z.x + 178;
  const wide = 232,
    k = wide / TRAM_ART.box.w;
  const wireY = y - (TRAM_ART.box.h - 16) * k;
  overheadLine(c, [x0 - 6, x1 - 8], y - 14, y - 14 - wireY + 8, 36);
  stormShade(c, (g) => g.fillRect(x0, y - 8, x1 - x0, 18), 6);
  for (let x = x0 + 8; x < x1 - 4; x += 13)
    slab(c, x, y - 6, 7, 14, COIL.wood, {
      line: 1.2,
      grain: 0.8,
      round: 0.2,
    });
  for (const [dy, h] of [
    [-6, 2.4],
    [3, 3.4],
  ] as const)
    slab(c, x0, y + dy, x1 - x0, h, COIL.steelLit, {
      line: 1.2,
      brushed: "along",
      foot: 0.4,
    });
  for (const x of [x0, x1]) buffer(c, x, y + 8);
  put(c, TRAM_ART, [z.x + 37, y + 4], wide, 0.03);
}

/** A buffer stop: two posts and a striped beam across the rails' end. */
function buffer(c: Ctx, x: number, y: number) {
  stormShade(c, (g) => footprint(g, x, y + 2, 26, 7), 4);
  for (const d of [-8, 8])
    slab(c, x + d - 2.5, y - 26, 5, 26, COIL.iron, { line: 1.4 });
  hazardBand(c, x - 13, y - 25, 26, 9);
}

/** The hall in the shed's own units: its wall, its floor, its stage. */
const HALL = { x: 1800, w: 1560, top: -96, floor: 672 } as const;
const STAGE = { y: 640, w: 1160 } as const;
const HALL_ART: ComicArt = {
  box: { x: HALL.x - HALL.w / 2, y: HALL.top, w: HALL.w, h: 768 },
  pad: 60,
  paint(c) {
    const x0 = HALL.x - HALL.w / 2,
      x1 = HALL.x + HALL.w / 2;
    c.save();
    c.beginPath();
    c.rect(x0 + 20, -10, HALL.w - 40, HALL.floor + 10);
    c.clip();
    shedWall(c);
    shedFloor(c);
    stormShade(c, (g) =>
      footprint(g, HALL.x, STAGE.y + 22, STAGE.w * 1.05, 50),
    );
    bandStage(c, HALL.x, STAGE.y, STAGE.w, true, 0.27);
    c.restore();
    // The open front: a post each side, the roof's edge across them.
    for (const x of [x0 + 8, x1 - 52])
      slab(c, x, 0, 44, HALL.floor, COIL.steel, {
        line: 4,
        brushed: "upright",
        foot: 0.5,
      });
    plate(
      c,
      [
        [x0 + 60, HALL.top + 6],
        [x1 - 60, HALL.top + 6],
        [x1 + 10, -4],
        [x0 - 10, -4],
      ],
      COIL.copper,
      { line: 4, foot: 0.3, brushed: "upright" },
    );
    slab(c, x0 - 16, -10, HALL.w + 32, 30, COIL.steelLit, {
      line: 4,
      brushed: "along",
      r: 6,
    });
  },
};

/** The works hall behind its stop, open on the band's stage. */
export function worksHall(c: Ctx, z: Zone) {
  const y = 512,
    wide = 452;
  stormShade(c, (g) => footprint(g, z.x + 8, y + 8, wide * 1.02, 16), 7);
  put(c, HALL_ART, [z.x, y], wide, 0.04);
  bloom(c, z.x, y + 14, wide * 0.42, 20, COIL.glassLit, 0.26);
}
