/**
 * Coilworks' one tram: red under cream, round-shouldered, with a trolley
 * pole that reaches for the overhead wire. No number or name on it: words
 * go over a picture, never in it.
 */
import { bloom, css, ink, mix, pen, type Ctx } from "./brush";
import { form, glowAt, slab } from "./coilworks-form";
import { COIL } from "./coilworks-palette";

export interface Tram {
  /** The middle of its body, on the rail. */
  x: number;
  y: number;
  /** Its body's height; it is three times as long. */
  h: number;
  lit: boolean;
  /** Where its pole's wheel is, over its roof: on the wire, or sprung loose. */
  pole: readonly [number, number];
}

export const TRAM_LENGTH = 3.05;

export function tram(c: Ctx, { x, y, h, lit, pole }: Tram) {
  const w = h * TRAM_LENGTH;
  const x0 = x - w / 2,
    top = y - h;
  // The pole, from the roof's swivel to the wire.
  const foot: [number, number] = [x + w * 0.08, top - h * 0.12];
  c.beginPath();
  c.moveTo(...foot);
  c.lineTo(...pole);
  ink(c, h * 0.032 + 2, 0.95);
  c.lineWidth = pen(h * 0.032);
  c.strokeStyle = css(COIL.steelLit);
  c.stroke();
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(...pole, h * 0.035, 0, Math.PI * 2);
    },
    { x: pole[0] - h * 0.04, y: pole[1] - h * 0.04, w: h * 0.08, h: h * 0.08 },
    COIL.copperLit,
    { line: 1.8, grain: 0 },
  );
  slab(c, foot[0] - h * 0.13, foot[1], h * 0.26, h * 0.08, COIL.iron, {
    line: 1.8,
    r: 3,
  });
  // Trucks and wheels, under its skirt.
  for (const t of [0.24, 0.76]) {
    for (const d of [-0.16, 0.16])
      wheel(c, x0 + w * t + h * d, y - h * 0.11, h * 0.11);
    slab(c, x0 + w * t - h * 0.3, y - h * 0.2, h * 0.6, h * 0.08, COIL.iron, {
      line: 1.8,
    });
  }
  // The roof, its vents along it.
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x0 + h * 0.04, top + h * 0.1);
      p.quadraticCurveTo(
        x0 + h * 0.08,
        top - h * 0.07,
        x0 + h * 0.4,
        top - h * 0.08,
      );
      p.lineTo(x0 + w - h * 0.4, top - h * 0.08);
      p.quadraticCurveTo(
        x0 + w - h * 0.08,
        top - h * 0.07,
        x0 + w - h * 0.04,
        top + h * 0.1,
      );
      p.closePath();
    },
    { x: x0, y: top - h * 0.08, w, h: h * 0.2 },
    COIL.steel,
    { brushed: "along", foot: 0.2, line: 2.4 },
  );
  for (let k = 0; k < 5; k++)
    slab(
      c,
      x0 + w * (0.14 + k * 0.17) + (k > 2 ? h * 0.1 : 0),
      top - h * 0.12,
      h * 0.18,
      h * 0.06,
      COIL.iron,
      {
        line: 1.5,
        r: 2,
        grain: 0,
      },
    );
  // Its body: cream over red, one seam between.
  const body = (p: Ctx) => {
    p.beginPath();
    p.roundRect(x0, top + h * 0.06, w, h * 0.82, [
      h * 0.12,
      h * 0.12,
      h * 0.05,
      h * 0.05,
    ]);
  };
  const box = { x: x0, y: top + h * 0.06, w, h: h * 0.82 };
  form(c, body, box, mix(COIL.tramCream, COIL.night, lit ? 0.12 : 0.3), {
    grain: 0.35,
    foot: 0.25,
    line: 0,
    pattern: (p) => {
      p.fillStyle = css(mix(COIL.tram, COIL.night, lit ? 0 : 0.2));
      p.fillRect(x0, top + h * 0.55, w, h * 0.4);
      p.fillStyle = css(COIL.copperLit, 0.9);
      p.fillRect(x0, top + h * 0.545, w, h * 0.022);
      p.fillRect(x0, top + h * 0.8, w, h * 0.014);
    },
  });
  body(c);
  ink(c, 2.6);
  openings(c, x0, top, w, h, lit);
  headlamp(c, x0 + h * 0.1, y - h * 0.36, h * 0.06, lit);
  headlamp(c, x0 + w - h * 0.1, y - h * 0.36, h * 0.06, lit);
  slab(c, x0 - h * 0.07, y - h * 0.2, h * 0.14, h * 0.07, COIL.iron, {
    line: 1.8,
    r: 3,
  });
  slab(c, x0 + w - h * 0.07, y - h * 0.2, h * 0.14, h * 0.07, COIL.iron, {
    line: 1.8,
    r: 3,
  });
  if (lit) bloom(c, x, y - h * 0.62, w * 0.6, h * 0.5, COIL.glassLit, 0.16);
}

function wheel(c: Ctx, x: number, y: number, r: number) {
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, y, r, 0, Math.PI * 2);
    },
    { x: x - r, y: y - r, w: r * 2, h: r * 2 },
    COIL.steelDeep,
    { line: 2.2, grain: 0.2 },
  );
  c.beginPath();
  c.arc(x, y, r * 0.42, 0, Math.PI * 2);
  c.fillStyle = css(COIL.steel);
  c.fill();
  ink(c, 1.5);
}

/** Its windows and its two doors: lit seats inside, or the dark. */
function openings(
  c: Ctx,
  x0: number,
  top: number,
  w: number,
  h: number,
  lit: boolean,
) {
  const pane = (x: number, y: number, pw: number, ph: number) => {
    c.beginPath();
    c.roundRect(x, y, pw, ph, h * 0.035);
    const g = c.createLinearGradient(0, y, 0, y + ph);
    g.addColorStop(
      0,
      css(lit ? COIL.glassLit : mix(COIL.glassDark, COIL.west, 0.3)),
    );
    g.addColorStop(1, css(lit ? COIL.glassCore : COIL.glassDark));
    c.fillStyle = g;
    c.fill();
    if (!lit) {
      // The sky's light lying across dark glass.
      c.save();
      c.clip();
      c.fillStyle = css(COIL.westCore, 0.16);
      c.beginPath();
      c.moveTo(x + pw * 0.2, y);
      c.lineTo(x + pw * 0.5, y);
      c.lineTo(x + pw * 0.2, y + ph);
      c.lineTo(x - pw * 0.1, y + ph);
      c.fill();
      c.restore();
    }
    c.beginPath();
    c.roundRect(x, y, pw, ph, h * 0.035);
    ink(c, 2);
  };
  const y = top + h * 0.17;
  // A window at each end, a door, then five windows between the doors.
  const doors = [0.19, 0.81];
  for (const at of [0.065, 0.32, 0.41, 0.5, 0.59, 0.68, 0.935]) {
    pane(x0 + w * (at - 0.036), y, w * 0.072, h * 0.33);
    if (lit) seat(c, x0 + w * at, y + 2, h);
  }
  for (const d of doors) {
    const dw = w * 0.13,
      dx = x0 + w * d - dw / 2;
    slab(c, dx, y - h * 0.03, dw, h * 0.74, mix(COIL.tram, COIL.night, 0.35), {
      line: 2,
      r: 4,
      grain: 0.3,
    });
    for (const k of [0, 1])
      pane(dx + dw * (0.08 + k * 0.46), y + h * 0.01, dw * 0.38, h * 0.44);
    c.beginPath();
    c.moveTo(dx + dw / 2, y - h * 0.03);
    c.lineTo(dx + dw / 2, y + h * 0.71);
    ink(c, 2);
    slab(c, dx - dw * 0.06, y + h * 0.7, dw * 1.12, h * 0.05, COIL.steel, {
      line: 1.8,
    });
  }
}

/** A hand strap hanging inside a window, and the back of a seat. */
function seat(c: Ctx, x: number, y: number, h: number) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y + h * 0.08);
  c.moveTo(x + h * 0.03, y + h * 0.11);
  c.arc(x, y + h * 0.11, h * 0.03, 0, Math.PI * 2);
  ink(c, 2.6, 0.7);
  slab(c, x - h * 0.08, y + h * 0.21, h * 0.16, h * 0.12, COIL.wood, {
    line: 1.7,
    r: h * 0.03,
    grain: 0.3,
    foot: 0,
  });
}

function headlamp(c: Ctx, x: number, y: number, r: number, lit: boolean) {
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, y, r, 0, Math.PI * 2);
    },
    { x: x - r, y: y - r, w: r * 2, h: r * 2 },
    lit ? COIL.glassCore : COIL.glassDark,
    { line: 2, grain: 0, round: lit ? 0.2 : 1 },
  );
  if (lit) glowAt(c, x, y, r * 1.4, COIL.glassLit, 0.8);
}
