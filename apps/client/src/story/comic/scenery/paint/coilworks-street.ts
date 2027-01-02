/**
 * Two things of Coilworks' main street, for the world trail: Auntie Rinse's
 * laundry, and her washing, blue socks on the west half of its line and yellow
 * on the east. (The comic's street is modeled: scripts/comic-blender/
 * coil_street.)
 */

import { css, ink, mix, pen, trace, type Ctx } from "./brush";
import { form, plate, slab, stormShade, underfoot } from "./coilworks-form";
import { accent } from "./coilworks-houses";
import { sock } from "./coilworks-sock";
import { insulators, onWire, pole, wire } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
const LAUNDRY = { x: 2800, y: 660, w: 560, h: 330 } as const;
/** Its three drums: their middles, and how wide their glass is. */
const DRUMS = [-0.32, -0.08, 0.16].map((dx) => ({
  x: LAUNDRY.x + dx * LAUNDRY.w,
  y: LAUNDRY.y - LAUNDRY.h * 0.4,
  r: LAUNDRY.w * 0.096,
}));

/** Auntie Rinse's laundry: a low vault, drums turning behind round glass. */
export function laundry(c: Ctx) {
  const { x, y, w, h } = LAUNDRY;
  const top = y - h;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - w * 0.54, top + 16);
      p.bezierCurveTo(
        x - w * 0.5,
        top - h * 0.62,
        x + w * 0.5,
        top - h * 0.62,
        x + w * 0.54,
        top + 16,
      );
      p.closePath();
    },
    { x: x - w * 0.54, y: top - h * 0.5, w: w * 1.08, h: h * 0.56 },
    COIL.verdigris,
    {
      line: 2.6,
      foot: 0.2,
      pattern: (p) => {
        for (let k = -6; k <= 6; k++) {
          p.beginPath();
          p.moveTo(x + k * w * 0.05, top - h * 0.5);
          p.lineTo(x + k * w * 0.085, top + 16);
          ink(p, 1.8, 0.4);
        }
      },
    },
  );
  slab(c, x - w / 2, top, w, h, mix(COIL.stucco, COIL.night, 0.3), {
    line: 2.4,
    foot: 0.5,
    seed: 5,
  });
  slab(c, x - w * 0.53, top - 4, w * 1.06, 22, COIL.copperDeep, {
    line: 2.2,
    r: 6,
    brushed: "along",
  });
  // Three drums behind glass, and the door between them and the street.
  for (const [i, { x: cx, y: cy, r }] of DRUMS.entries()) {
    for (const [k, col] of [
      [1.22, COIL.steel],
      [1, COIL.glassDark],
    ] as const)
      form(
        c,
        (p) => {
          p.beginPath();
          p.arc(cx, cy, r * k, 0, Math.PI * 2);
        },
        { x: cx - r * k, y: cy - r * k, w: r * k * 2, h: r * k * 2 },
        col,
        {
          line: 2.2,
          grain: 0.2,
          pattern: (p) => {
            if (k !== 1) return;
            // Washing, wet and heaped at the foot of the drum.
            for (const [j, tone] of [
              COIL.west,
              COIL.east,
              COIL.cream,
              COIL.tram,
            ].entries()) {
              p.beginPath();
              p.ellipse(
                cx + (j - 1.5) * r * 0.42,
                cy + r * (0.62 - ((j + i) % 2) * 0.2),
                r * 0.42,
                r * 0.3,
                (j + i) * 0.7,
                0,
                Math.PI * 2,
              );
              p.fillStyle = css(mix(tone, COIL.night, 0.35));
              p.fill();
              ink(p, 1.6, 0.6);
            }
          },
        },
      );
    c.beginPath();
    c.arc(cx, cy, r * 0.78, Math.PI * 1.1, Math.PI * 1.42);
    c.lineWidth = pen(5);
    c.lineCap = "round";
    c.strokeStyle = css(COIL.westCore, 0.55);
    c.stroke();
  }
  const dx = x + w * 0.37,
    dw = w * 0.15,
    dh = h * 0.62;
  slab(c, dx - dw * 0.58, y - dh - 8, dw * 1.16, dh + 8, COIL.steelDeep, {
    line: 2,
  });
  slab(c, dx - dw / 2, y - dh, dw, dh, mix(accent("east"), COIL.night, 0.5), {
    line: 2,
    brushed: "upright",
  });
  // An awning along the front, striped, dark.
  plate(
    c,
    [
      [x - w * 0.49, top + 40],
      [x + w * 0.49, top + 40],
      [x + w * 0.52, top + 92],
      [x - w * 0.52, top + 92],
    ],
    mix(accent("east"), COIL.night, 0.42),
    {
      line: 2.4,
      foot: 0.4,
      pattern: (p) => {
        p.fillStyle = css(COIL.cream, 0.3);
        for (let k = -8; k < 9; k += 2) {
          trace(p, [
            [x + (k / 17) * w * 0.98, top + 40],
            [x + ((k + 1) / 17) * w * 0.98, top + 40],
            [x + ((k + 1) / 17) * w * 1.04, top + 92],
            [x + (k / 17) * w * 1.04, top + 92],
          ]);
          p.fill();
        }
      },
    },
  );
  // Its steam pipe, up the wall and out over the roof.
  slab(c, x - w * 0.46, top - 74, 20, h * 0.62, COIL.copper, {
    line: 2,
    brushed: "upright",
  });
  insulators(c, x - w * 0.46 + 10, top - 70, 19, 2, -1, COIL.steelLit);
}

/** A wooden peg over the line. */
function peg(c: Ctx, x: number, y: number, s: number) {
  slab(c, x - s * 0.05, y - s * 0.12, s * 0.1, s * 0.26, COIL.woodLit, {
    line: 1.5,
    r: 2,
    grain: 0.3,
  });
}

const LINE_FROM = [1440, 384] as const,
  LINE_TO = [2390, 372] as const,
  SAG = 22;
/** Where along the line each sock hangs, and whose it is. */
const SOCKS: readonly (readonly [number, "west" | "east"])[] = [
  [0.07, "west"],
  [0.16, "west"],
  [0.25, "west"],
  [0.34, "west"],
  [0.43, "west"],
  [0.59, "east"],
  [0.68, "east"],
  [0.77, "east"],
  [0.86, "east"],
  [0.94, "east"],
];
const SOCK = 62;

export function washing(c: Ctx) {
  for (const [x, top] of [LINE_FROM, LINE_TO]) {
    stormShade(c, (s) => underfoot(s, x, 668, 60));
    pole(c, x, 668, 668 - top + 26, 15);
    slab(c, x - 34, top - 9, 68, 12, COIL.wood, {
      line: 1.9,
      brushed: "along",
      r: 3,
    });
  }
  wire(c, LINE_FROM, LINE_TO, SAG, 2.6, COIL.cream);
  for (const [t, side] of SOCKS) {
    const [x, y] = onWire(LINE_FROM, LINE_TO, SAG, t);
    sock(c, x, y + 3, SOCK, accent(side));
    peg(c, x - 5, y, SOCK);
  }
}
