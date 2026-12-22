/**
 * The tram stop, close (chapter 7, panel 7): the platform the cast stands
 * on, its shelter at the left, the track behind it with the town beyond, and
 * a second rail across the foot of the frame, close to the eye, which is
 * where the wrong note hums from. The tram is a picture of its own, so it
 * can come in along the track behind the platform.
 */
import { FRAME, HORIZON, ROAD_TOP } from "../vale-frame";
import { bloom, css, fbm, ink, mix, texture, type Ctx } from "./brush";
import {
  footprint,
  lightPool,
  plate,
  puddle,
  slab,
  stormShade,
  underfoot,
} from "./coilworks-form";
import { layer, piece } from "./coilworks-frame";
import { house, streetLamp, type House } from "./coilworks-houses";
import { catenaryPole, hazardBand, wire } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import type { ScenerySet } from "./scene-picture";
import { tram, TRAM_LENGTH } from "./coilworks-tram";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** The platform's back edge, and the rail the tram runs on behind it. */
const EDGE = H * (ROAD_TOP - 0.04);
export const STOP_RAIL_Y = EDGE - 6;
const WIRE_Y = 178;

/** Houses across the track, dark on this side of the storm line. */
const ACROSS: House[] = Array.from({ length: 15 }, (_, k) => ({
  x: 60 + k * 252 + (k % 3) * 14,
  y: 598 + (k % 2) * 12,
  s: 178 + (k % 4) * 14,
  floors: ([2, 1, 2, 1] as const)[k % 4],
  roof: (["gable", "vault", "flat", "gable", "spool"] as const)[k % 5],
  wall: (["plum", "slate", "teal", "rust"] as const)[k % 4],
  side: k < 7 ? "west" : "east",
  seed: 420 + k,
  far: 0.2,
}));

function back(c: Ctx) {
  // The ballast the track lies in.
  slab(c, -10, HY + 74, W + 20, H, COIL.cinder, {
    line: 0,
    grain: 1,
    foot: 0.4,
    round: 0,
  });
  stormShade(c, (s) =>
    ACROSS.forEach((h) => underfoot(s, h.x, h.y, h.s * 0.92)),
  );
  ACROSS.forEach((h) => house(c, h, h.side === "west"));
  bloom(c, W / 2, 604, W * 0.7, 40, COIL.haze, 0.3);
  for (let x = 6; x < W; x += 62)
    slab(c, x, STOP_RAIL_Y - 12, 30, 40, COIL.wood, {
      line: 1.7,
      grain: 0.8,
      brushed: "upright",
      round: 0.2,
    });
  slab(c, -10, STOP_RAIL_Y - 4, W + 20, 9, COIL.steelLit, {
    line: 2,
    brushed: "along",
    foot: 0.4,
  });
  // The overhead wire, from bracket to bracket.
  const hung = [150, 1130, 2110, 3090].map((x) =>
    catenaryPole(c, x, STOP_RAIL_Y - 26, STOP_RAIL_Y - 26 - WIRE_Y + 40, 150),
  );
  wire(c, [-300, hung[0][1]], hung[0], 12, 4, COIL.copper);
  for (let k = 0; k < hung.length; k++)
    wire(c, hung[k], hung[k + 1] ?? [W + 300, hung[k][1]], 14, 4, COIL.copper);
}

/** The platform: worn slabs, a striped edge, the shelter and its lamp. */
function platform(c: Ctx) {
  c.fillStyle = css(COIL.slate);
  c.fillRect(0, EDGE, W, H - EDGE);
  texture(c, 0, EDGE, W, H - EDGE, 3, (x, y) => {
    const n = fbm(x / 110, y / 26, 19, 3) - 0.48;
    const to = n > 0 ? COIL.streetLit : COIL.night;
    return [to[0], to[1], to[2], Math.abs(n) * 190];
  });
  // Slabs in perspective, their joints meeting far behind the houses.
  const rows = [EDGE + 24, EDGE + 60, EDGE + 108, EDGE + 172, H];
  rows.forEach((y, i) => {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    ink(c, 1.8 + i * 0.3, 0.45);
    const y0 = i ? rows[i - 1] : EDGE + 24;
    for (let k = -22; k <= 22; k++) {
      const u = (k + (i % 2) * 0.5) * 96;
      const at = (yy: number) => W / 2 + u * (1 + (yy - EDGE) / 260);
      c.beginPath();
      c.moveTo(at(y0), y0);
      c.lineTo(at(y), y);
      ink(c, 1.6 + i * 0.2, 0.4);
    }
  });
  bloom(c, W * 0.24, EDGE + 90, W * 0.3, 110, COIL.west, 0.16);
  bloom(c, W * 0.8, EDGE + 90, W * 0.3, 110, COIL.east, 0.12);
  puddle(c, 1330, EDGE + 150, 130, COIL.west);
  puddle(c, 2520, EDGE + 118, 170, COIL.east);
  puddle(c, 3240, EDGE + 160, 120, COIL.east);
  hazardBand(c, -10, EDGE - 2, W + 20, 20);
  stormShade(c, (s) => footprint(s, 690, EDGE + 74, 590, 64));
  shelter(c, 690, EDGE + 54);
  lightPool(c, 1110, EDGE + 74, 190, COIL.west, 0.5);
  streetLamp(c, 1190, EDGE + 60, 400, "west", true, -1);
  streetLamp(c, 2960, EDGE + 60, 400, "east", true, -1);
  lightPool(c, 2880, EDGE + 74, 190, COIL.east, 0.4);
}

/** The stop's shelter: a vaulted copper roof on posts, a bench, a blank board. */
function shelter(c: Ctx, x: number, y: number) {
  const w = 620,
    h = 356;
  slab(
    c,
    x - w * 0.44,
    y - h * 0.86,
    w * 0.88,
    h * 0.62,
    mix(COIL.glassDark, COIL.haze, 0.3),
    {
      line: 2.4,
      grain: 0.2,
      foot: 0.2,
      pattern: (p) => {
        p.fillStyle = css(COIL.westCore, 0.12);
        for (const k of [-0.3, 0.02, 0.26]) {
          p.beginPath();
          p.moveTo(x + k * w, y - h);
          p.lineTo(x + (k + 0.1) * w, y - h);
          p.lineTo(x + (k - 0.02) * w, y);
          p.lineTo(x + (k - 0.12) * w, y);
          p.fill();
        }
      },
    },
  );
  for (const k of [-0.15, 0.15])
    slab(c, x + k * w - 5, y - h * 0.86, 10, h * 0.62, COIL.iron, {
      line: 1.8,
    });
  // A timetable board with nothing on it but its rows.
  slab(c, x - w * 0.4, y - h * 0.76, w * 0.17, h * 0.36, COIL.cream, {
    line: 2.2,
    grain: 0.3,
    r: 4,
    pattern: (p) => {
      for (let k = 1; k < 8; k++) {
        p.beginPath();
        p.moveTo(x - w * 0.385, y - h * 0.76 + k * h * 0.043);
        p.lineTo(x - w * 0.245, y - h * 0.76 + k * h * 0.043);
        ink(p, 1.6, 0.35);
      }
    },
  });
  for (const k of [-0.46, 0.46]) {
    slab(c, x + k * w - 9, y - h * 0.92, 18, h * 0.92, COIL.iron, {
      line: 2.2,
      brushed: "upright",
    });
    slab(c, x + k * w - 18, y - 16, 36, 16, COIL.iron, { line: 2, r: 3 });
  }
  for (const [dy, tone] of [
    [0.33, COIL.woodLit],
    [0.25, COIL.wood],
    [0.14, COIL.woodLit],
  ] as const)
    slab(c, x - w * 0.18, y - h * dy, w * 0.5, 16, tone, {
      line: 2,
      brushed: "along",
      r: 4,
    });
  for (const k of [-0.14, 0.28])
    slab(c, x + k * w - 6, y - h * 0.13, 12, h * 0.13, COIL.iron, {
      line: 1.8,
    });
  plate(
    c,
    [
      [x - w * 0.56, y - h * 0.9],
      [x - w * 0.48, y - h * 1.12],
      [x + w * 0.48, y - h * 1.12],
      [x + w * 0.56, y - h * 0.9],
    ],
    COIL.copper,
    {
      line: 2.6,
      foot: 0.3,
      pattern: (p) => {
        for (let k = -10; k <= 10; k++) {
          p.beginPath();
          p.moveTo(x + k * w * 0.048, y - h * 1.12);
          p.lineTo(x + k * w * 0.056, y - h * 0.9);
          ink(p, 1.8, 0.4);
        }
      },
    },
  );
  slab(c, x - w * 0.58, y - h * 0.91, w * 1.16, 14, COIL.copperDeep, {
    line: 2.2,
    r: 5,
    brushed: "along",
  });
}

/** The near rail, wet and close: its head, its web, a bolted joint. */
function nearRail(c: Ctx) {
  const y = H - 74;
  for (let x = -40; x < W; x += 330)
    slab(c, x, y + 26, 190, 70, COIL.woodDeep, {
      line: 3,
      grain: 0.9,
      brushed: "along",
      round: 0.3,
    });
  slab(c, -20, y + 24, W + 40, 34, COIL.steelDeep, {
    line: 2.6,
    brushed: "along",
    foot: 0.4,
    round: 0.3,
  });
  slab(c, -20, y, W + 40, 28, COIL.steelLit, {
    line: 3,
    brushed: "along",
    r: 8,
    foot: 0.3,
    round: 0.6,
    pattern: (p) => {
      p.fillStyle = css([255, 255, 255], 0.35);
      p.fillRect(-20, y + 4, W + 40, 4);
    },
  });
  for (const x of [1180, 2420]) {
    slab(c, x - 90, y + 30, 180, 22, COIL.iron, { line: 2.4, r: 5 });
    for (const d of [-60, -20, 20, 60])
      slab(c, x + d - 8, y + 34, 16, 14, COIL.copper, {
        line: 1.8,
        r: 4,
        grain: 0,
      });
  }
}

const TRAM_H = 372;
const TRAM_BOX = { w: TRAM_H * TRAM_LENGTH + 340, h: 600 } as const;

export const COILWORKS_STOP_SET = {
  id: "coilworks-stop",
  pictures: {
    "coilworks-stop": layer(back),
    "coilworks-platform": layer(platform),
    "coilworks-rail": layer(nearRail),
    "coilworks-tram": piece(TRAM_BOX.w, TRAM_BOX.h, (c) =>
      tram(c, {
        x: TRAM_BOX.w / 2,
        y: TRAM_BOX.h - 48,
        h: TRAM_H,
        lit: true,
        pole: [TRAM_BOX.w * 0.7, 30],
      }),
    ),
  },
} satisfies ScenerySet;
