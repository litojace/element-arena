/**
 * The night-shift band's stage on the works floor (chapter 7): decks at one
 * end, eight chairs in a row. Seven hold an instrument, waiting for its
 * player. The eighth is empty, and somebody dusts it: the finale comes back
 * to it, so it stays in plain sight wherever this stage is painted, near or
 * far. The band itself is cast, never painted.
 */
import { bloom, css, ink, mix, pen, type Ctx, type RGB } from "./brush";
import {
  form,
  glowAt,
  plate,
  slab,
  stormShade,
  underfoot,
} from "./coilworks-form";
import { hazardBand } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";

type Instrument =
  "guitar" | "horn" | "drum" | "keys" | "bass" | "tambourine" | "triangle";
/** What waits on each chair, left to right; null is the eighth, empty. */
export const CHAIRS: readonly (Instrument | null)[] = [
  "guitar",
  "horn",
  "keys",
  "drum",
  "tambourine",
  null,
  "triangle",
  "bass",
];

/** A stage `w` wide, its front edge's middle at (x, y). */
export function bandStage(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  lit: boolean,
  /** How high its frame stands over the deck, in stage widths. */
  rise = 0.36,
) {
  const lip = w * 0.05,
    deep = w * 0.16;
  // The back frame: a truss with working lights along it.
  const top = y - deep - w * rise;
  for (const side of [-1, 1])
    truss(
      c,
      x + side * w * 0.47,
      y - deep * 0.7,
      y - deep * 0.7 - top + w * 0.02,
      w * 0.022,
    );
  slab(c, x - w * 0.5, top, w, w * 0.024, COIL.steelLit, {
    line: 2,
    brushed: "along",
  });
  // A dark screen between the posts, and a curtain of cable behind.
  slab(
    c,
    x - w * 0.3,
    top + w * rise * 0.14,
    w * 0.6,
    w * rise * 0.47,
    COIL.glassDark,
    {
      line: 2.6,
      r: w * 0.01,
      grain: 0.2,
      pattern: (p) =>
        lit &&
        equalizer(
          p,
          x - w * 0.27,
          top + w * rise * 0.555,
          w * 0.54,
          w * rise * 0.305,
        ),
    },
  );
  plate(
    c,
    [
      [x - w * 0.48, y - deep],
      [x + w * 0.48, y - deep],
      [x + w * 0.54, y - lip],
      [x - w * 0.54, y - lip],
    ],
    COIL.steel,
    {
      brushed: "along",
      foot: 0,
      line: 2.4,
      pattern: (p) => {
        for (let k = -4; k <= 4; k++) {
          p.beginPath();
          p.moveTo(x + (k / 4.5) * w * 0.48, y - deep);
          p.lineTo(x + (k / 4.5) * w * 0.54, y - lip);
          ink(p, 1.6, 0.4);
        }
        if (lit)
          bloom(p, x, y - deep * 0.6, w * 0.5, deep * 0.6, COIL.glassLit, 0.3);
      },
    },
  );
  hazardBand(c, x - w * 0.54, y - lip, w * 1.08, lip);
  decks(c, x - w * 0.4, y - deep * 0.62, w * 0.15, lit);
  const pitch = (w * 0.8) / CHAIRS.length;
  chairRow(c, x - w * 0.27, y - deep * 0.55, pitch, lit);
  // The lamps on the truss, last.
  for (let k = 0; k < 6; k++) {
    const lx = x - w * 0.42 + (k / 5) * w * 0.84,
      ly = top + w * 0.045;
    slab(c, lx - w * 0.012, top + w * 0.018, w * 0.024, w * 0.022, COIL.iron, {
      line: 1.6,
      grain: 0,
    });
    c.beginPath();
    c.arc(lx, ly, w * 0.009, 0, Math.PI * 2);
    c.fillStyle = css(lit ? COIL.glassCore : COIL.glassDark);
    c.fill();
    ink(c, 1.4);
    if (lit) glowAt(c, lx, ly, w * 0.014, k % 2 ? COIL.east : COIL.west, 1);
  }
}

/** The eight chairs and what waits on them, from `x` on, their feet at `y`. */
export function chairRow(
  c: Ctx,
  x: number,
  y: number,
  pitch: number,
  lit: boolean,
) {
  const at = (i: number) => x + (i + 0.2) * pitch * 0.98;
  stormShade(
    c,
    (s) => CHAIRS.forEach((_, i) => underfoot(s, at(i), y, pitch * 0.66)),
    pitch * 0.08,
  );
  CHAIRS.forEach((held, i) => {
    if (!held && lit)
      bloom(
        c,
        at(i),
        y - pitch * 0.5,
        pitch * 0.8,
        pitch * 1.1,
        COIL.glassCore,
        0.34,
      );
    chair(c, at(i), y, pitch * 0.78, !held);
    if (held) INSTRUMENTS[held](c, at(i), y - pitch * 0.36, pitch * 0.78);
  });
}

export function truss(c: Ctx, x: number, y: number, h: number, w: number) {
  for (const d of [-1, 1])
    slab(c, x + d * w * 0.5 - w * 0.14, y - h, w * 0.28, h, COIL.steelLit, {
      line: 1.7,
      brushed: "upright",
    });
  const n = Math.max(3, Math.round(h / (w * 1.3)));
  c.beginPath();
  for (let k = 0; k <= n; k++) {
    const px = x + (k % 2 ? 1 : -1) * w * 0.5,
      py = y - (h * k) / n;
    if (k) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  ink(c, 2.6, 0.9);
}

/** The screen's bars: a sound, seen. No words on it. */
export function equalizer(c: Ctx, x: number, y: number, w: number, h: number) {
  const n = 26;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    const v = 0.25 + 0.75 * Math.abs(Math.sin(k * 1.9) * Math.cos(k * 0.63));
    const col = mix(COIL.west, COIL.east, t);
    c.fillStyle = css(col, 0.9);
    const bh = h * v;
    c.fillRect(x + (w * k) / n, y - bh, (w / n) * 0.62, bh);
  }
}

function decks(c: Ctx, x: number, y: number, w: number, lit: boolean) {
  const h = w * 0.62;
  slab(c, x - w / 2, y - h, w, h, COIL.steelDeep, {
    line: 2.4,
    r: w * 0.04,
    foot: 0.2,
    pattern: (p) => {
      p.fillStyle = css(COIL.east, 0.85);
      p.fillRect(x - w / 2, y - h * 0.72, w, h * 0.05);
      p.fillStyle = css(COIL.west, 0.85);
      p.fillRect(x - w / 2, y - h * 0.62, w, h * 0.05);
    },
  });
  plate(
    c,
    [
      [x - w * 0.5, y - h * 1.3],
      [x + w * 0.5, y - h * 1.3],
      [x + w * 0.56, y - h * 0.94],
      [x - w * 0.56, y - h * 0.94],
    ],
    COIL.iron,
    { line: 2.4, foot: 0 },
  );
  for (const d of [-0.26, 0.26]) {
    form(
      c,
      (p) => {
        p.beginPath();
        p.ellipse(
          x + d * w,
          y - h * 1.12,
          w * 0.19,
          h * 0.13,
          0,
          0,
          Math.PI * 2,
        );
      },
      { x: x + d * w - w * 0.2, y: y - h * 1.26, w: w * 0.4, h: h * 0.27 },
      COIL.night,
      { line: 1.8, grain: 0.2, foot: 0 },
    );
    c.beginPath();
    c.ellipse(x + d * w, y - h * 1.12, w * 0.06, h * 0.045, 0, 0, Math.PI * 2);
    c.fillStyle = css(d < 0 ? COIL.west : COIL.east);
    c.fill();
    ink(c, 1.3);
  }
  if (lit) bloom(c, x, y - h * 1.1, w * 0.6, h * 0.4, COIL.westCore, 0.25);
}

/** A canteen chair from the front: tube legs, a padded seat, a round back. */
export function chair(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  dusted: boolean,
) {
  const seat = y - s * 0.62;
  const cloth: RGB = dusted
    ? mix(COIL.tram, COIL.cream, 0.12)
    : mix(COIL.tram, COIL.night, 0.3);
  c.beginPath();
  for (const d of [-1, 1]) {
    c.moveTo(x + d * s * 0.36, seat);
    c.lineTo(x + d * s * 0.44, y);
    c.moveTo(x + d * s * 0.28, seat - s * 0.1);
    c.lineTo(x + d * s * 0.3, y - s * 0.12);
  }
  ink(c, s * 0.055 + 2.6, 0.95);
  c.lineWidth = pen(s * 0.05);
  c.strokeStyle = css(COIL.steelLit);
  c.stroke();
  slab(c, x - s * 0.37, seat - s * 0.82, s * 0.74, s * 0.52, cloth, {
    r: s * 0.16,
    line: 2.2,
    grain: 0.3,
    foot: 0.25,
  });
  c.beginPath();
  for (const d of [-1, 1]) {
    c.moveTo(x + d * s * 0.26, seat - s * 0.32);
    c.lineTo(x + d * s * 0.3, seat - s * 0.06);
  }
  ink(c, s * 0.05 + 2, 0.95);
  slab(c, x - s * 0.44, seat - s * 0.1, s * 0.88, s * 0.17, cloth, {
    r: s * 0.07,
    line: 2.2,
    grain: 0.3,
    foot: 0.3,
  });
  if (!dusted) return;
  // Clean enough to shine: a highlight on the seat and the back.
  c.strokeStyle = css(COIL.cream, 0.8);
  c.lineWidth = pen(s * 0.05);
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x - s * 0.24, seat - s * 0.7);
  c.lineTo(x + s * 0.06, seat - s * 0.7);
  c.moveTo(x - s * 0.32, seat - s * 0.045);
  c.lineTo(x + s * 0.1, seat - s * 0.045);
  c.stroke();
}

/** Each instrument leaning on its chair: its foot at (x, y), `s` the seat. */
const INSTRUMENTS: Record<
  Instrument,
  (c: Ctx, x: number, y: number, s: number) => void
> = {
  guitar: (c, x, y, s) => strings(c, x, y, s, COIL.verdigris, 1),
  bass: (c, x, y, s) => strings(c, x, y, s * 1.12, COIL.plum, -1),
  horn: (c, x, y, s) => {
    const cy = y - s * 0.3;
    c.beginPath();
    c.moveTo(x - s * 0.42, cy - s * 0.1);
    c.lineTo(x + s * 0.3, cy);
    ink(c, s * 0.09 + 2.4);
    c.lineWidth = pen(s * 0.09);
    c.strokeStyle = css(COIL.hazard);
    c.stroke();
    form(
      c,
      (p) => {
        p.beginPath();
        p.moveTo(x + s * 0.16, cy - s * 0.05);
        p.quadraticCurveTo(
          x + s * 0.36,
          cy - s * 0.07,
          x + s * 0.52,
          cy - s * 0.24,
        );
        p.lineTo(x + s * 0.5, cy + s * 0.27);
        p.quadraticCurveTo(
          x + s * 0.34,
          cy + s * 0.07,
          x + s * 0.16,
          cy + s * 0.03,
        );
        p.closePath();
      },
      { x: x + s * 0.16, y: cy - s * 0.24, w: s * 0.36, h: s * 0.52 },
      COIL.hazard,
      { line: 2, grain: 0.2 },
    );
    for (const k of [0, 1, 2])
      slab(
        c,
        x - s * 0.18 + k * s * 0.11,
        cy - s * 0.2,
        s * 0.06,
        s * 0.17,
        COIL.copperLit,
        { line: 1.4, grain: 0 },
      );
  },
  drum: (c, x, y, s) => {
    slab(c, x - s * 0.34, y - s * 0.42, s * 0.68, s * 0.4, COIL.tram, {
      line: 2.2,
      grain: 0.3,
      pattern: (p) => {
        for (let k = 0; k < 6; k++) {
          p.beginPath();
          p.moveTo(x - s * 0.34 + k * s * 0.136, y - (k % 2 ? 0.02 : 0.42) * s);
          p.lineTo(
            x - s * 0.34 + (k + 1) * s * 0.136,
            y - (k % 2 ? 0.42 : 0.02) * s,
          );
          p.lineWidth = pen(s * 0.035);
          p.strokeStyle = css(COIL.cream, 0.8);
          p.stroke();
        }
      },
    });
    form(
      c,
      (p) => {
        p.beginPath();
        p.ellipse(x, y - s * 0.42, s * 0.36, s * 0.12, 0, 0, Math.PI * 2);
      },
      { x: x - s * 0.36, y: y - s * 0.54, w: s * 0.72, h: s * 0.24 },
      COIL.cream,
      { line: 2, grain: 0.2, foot: 0 },
    );
  },
  keys: (c, x, y, s) => {
    slab(c, x - s * 0.52, y - s * 0.3, s * 1.04, s * 0.24, COIL.steelDeep, {
      line: 2.2,
      r: s * 0.04,
    });
    slab(c, x - s * 0.46, y - s * 0.22, s * 0.92, s * 0.14, COIL.cream, {
      line: 1.4,
      grain: 0,
      pattern: (p) => {
        for (let k = 1; k < 12; k++) {
          p.fillStyle = css(COIL.night, 0.9);
          p.fillRect(
            x - s * 0.46 + (k * s * 0.92) / 12 - s * 0.012,
            y - s * 0.22,
            k % 3 ? s * 0.036 : s * 0.01,
            k % 3 ? s * 0.085 : s * 0.14,
          );
        }
      },
    });
  },
  tambourine: (c, x, y, s) => {
    const cy = y - s * 0.32;
    c.beginPath();
    c.arc(x, cy, s * 0.26, 0, Math.PI * 2);
    ink(c, s * 0.12 + 2.6);
    c.lineWidth = pen(s * 0.13);
    c.strokeStyle = css(COIL.woodLit);
    c.stroke();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.3;
      c.beginPath();
      c.arc(
        x + Math.cos(a) * s * 0.26,
        cy + Math.sin(a) * s * 0.26,
        s * 0.05,
        0,
        Math.PI * 2,
      );
      c.fillStyle = css(COIL.steelLit);
      c.fill();
      ink(c, 1.3);
    }
  },
  triangle: (c, x, y, s) => {
    c.beginPath();
    c.moveTo(x + s * 0.18, y - s * 0.04);
    c.lineTo(x - s * 0.28, y - s * 0.04);
    c.lineTo(x, y - s * 0.52);
    c.lineTo(x + s * 0.26, y - s * 0.08);
    ink(c, s * 0.06 + 2.6);
    c.lineWidth = pen(s * 0.07);
    c.strokeStyle = css(COIL.steelLit);
    c.stroke();
  },
};

/** A guitar or a bass, leaning back on its chair, neck up. */
function strings(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  col: RGB,
  dir: -1 | 1,
) {
  c.save();
  c.translate(x, y);
  c.rotate(dir * 0.2);
  slab(c, -s * 0.04, -s * 1.22, s * 0.08, s * 0.9, COIL.wood, {
    line: 1.8,
    brushed: "upright",
  });
  slab(c, -s * 0.07, -s * 1.36, s * 0.14, s * 0.18, COIL.woodDeep, {
    line: 1.8,
    r: s * 0.03,
  });
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(0, -s * 0.52);
      p.bezierCurveTo(
        -s * 0.3,
        -s * 0.66,
        -s * 0.3,
        -s * 0.36,
        -s * 0.2,
        -s * 0.3,
      );
      p.bezierCurveTo(-s * 0.4, -s * 0.12, -s * 0.24, s * 0.04, 0, s * 0.02);
      p.bezierCurveTo(
        s * 0.24,
        s * 0.04,
        s * 0.4,
        -s * 0.12,
        s * 0.2,
        -s * 0.3,
      );
      p.bezierCurveTo(s * 0.3, -s * 0.36, s * 0.3, -s * 0.66, 0, -s * 0.52);
      p.closePath();
    },
    { x: -s * 0.36, y: -s * 0.62, w: s * 0.72, h: s * 0.66 },
    col,
    { line: 2.2, grain: 0.3 },
  );
  slab(c, -s * 0.09, -s * 0.24, s * 0.18, s * 0.06, COIL.cream, {
    line: 1.3,
    grain: 0,
  });
  c.beginPath();
  for (const k of [-0.02, 0.02]) {
    c.moveTo(k * s, -s * 1.22);
    c.lineTo(k * s, -s * 0.2);
  }
  c.lineWidth = pen(1);
  c.strokeStyle = css(COIL.cream, 0.8);
  c.stroke();
  c.restore();
}
