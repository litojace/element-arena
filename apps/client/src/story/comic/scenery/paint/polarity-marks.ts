/**
 * What the Twins' trick puts on people and things (chapter 7, stage 5): a
 * mark, plus or minus; the calm ring that holds an opposite pair; two
 * marked buckets to show it with; and the surge that runs along a street.
 * The marks are the raid's own medallions (raid-ring-pieces.ts), painted.
 */
import { bloom, css, hex, mix, pen, rng, type Ctx, type RGB } from "./brush";
import { form } from "./coilworks-form";
import { piece } from "./coilworks-frame";
import { COIL } from "./coilworks-palette";
import { spark } from "./coilworks-spark";
import { bucket } from "./magnet-yard";
import type { ScenerySet } from "./scene-picture";

const TAU = Math.PI * 2;
type Sign = "plus" | "minus";
/** The raid's mark colors, and the storm's own light behind each. */
const SIGN: Record<Sign, { glyph: RGB; light: RGB }> = {
  plus: { glyph: hex("#ffda85"), light: COIL.east },
  minus: { glyph: hex("#8edfff"), light: COIL.west },
};

const MARK = { box: 220, r: 66 } as const;

/** A copper medallion about (x, y), its sign cut through to the light. */
function medallion(c: Ctx, x: number, y: number, r: number, sign: Sign) {
  const { glyph, light } = SIGN[sign];
  bloom(c, x, y, r * 1.6, r * 1.6, light, 0.6);
  const disc = (k: number) => (p: Ctx) => {
    p.beginPath();
    p.arc(x, y, r * k, 0, TAU);
  };
  const box = (k: number) => ({
    x: x - r * k,
    y: y - r * k,
    w: r * k * 2,
    h: r * k * 2,
  });
  form(c, disc(1), box(1), COIL.copper, { line: 3.4, grain: 0.5, foot: 0.4 });
  // Its rim, lit along the top, and the dark well inside.
  c.save();
  c.lineWidth = pen(3.4);
  c.strokeStyle = css(COIL.copperLit, 0.9);
  c.beginPath();
  c.arc(x, y, r * 0.88, Math.PI * 1.08, Math.PI * 1.92);
  c.stroke();
  c.restore();
  form(c, disc(0.72), box(0.72), mix(COIL.night, light, 0.18), {
    line: 2.6,
    grain: 0.3,
    foot: 0.1,
  });
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + Math.PI / 4;
    form(
      c,
      (p) => {
        p.beginPath();
        p.arc(
          x + Math.cos(a) * r * 0.86,
          y + Math.sin(a) * r * 0.86,
          r * 0.07,
          0,
          TAU,
        );
      },
      {
        x: x + Math.cos(a) * r * 0.86 - r * 0.07,
        y: y + Math.sin(a) * r * 0.86 - r * 0.07,
        w: r * 0.14,
        h: r * 0.14,
      },
      COIL.copperLit,
      { line: 1.4, grain: 0 },
    );
  }
  bloom(c, x, y, r * 0.66, r * 0.66, light, 0.7);
  const arm = r * 0.42,
    half = r * 0.12;
  const bars = [
    [arm, half],
    ...(sign === "plus" ? [[half, arm]] : []),
  ] as const;
  for (const [grow, col, a] of [
    [r * 0.07, COIL.night, 0.7],
    [0, glyph, 1],
  ] as const) {
    c.fillStyle = css(col, a);
    c.beginPath();
    for (const [w, h] of bars)
      c.roundRect(
        x - w - grow,
        y - h - grow,
        (w + grow) * 2,
        (h + grow) * 2,
        half,
      );
    c.fill();
  }
  bloom(c, x, y - half, arm * 0.9, half * 0.8, COIL.eastCore, 0.55);
}

const mark = (sign: Sign) =>
  piece(MARK.box, MARK.box, (c) =>
    medallion(c, MARK.box / 2, MARK.box / 2, MARK.r, sign),
  );

const BUCKET = { w: 300, h: 420 } as const;

/** A tin bucket on the ground, the light of its mark on its tin. */
const markedBucket = (sign: Sign) =>
  piece(BUCKET.w, BUCKET.h, (c) => {
    const x = BUCKET.w / 2,
      foot = 392;
    bloom(c, x, foot - 2, 118, 17, COIL.night, 0.85);
    bucket(c, x, foot, 178, 0);
    bloom(c, x, foot - 150, 84, 60, SIGN[sign].light, 0.34);
    medallion(c, x, 76, 50, sign);
  });

const RING = { w: 900, h: 260 } as const;

/** Light lying on the ground in one even ring: whoever is in it is safe. */
function calmRing(c: Ctx) {
  const x = RING.w / 2,
    y = RING.h / 2,
    rx = 372,
    ry = 78;
  bloom(c, x, y, rx * 1.05, ry * 1.1, mix(COIL.west, COIL.east, 0.5), 0.26);
  const ring = (w: number, a: number, blur: number, white: number) => {
    const g = c.createLinearGradient(x - rx, 0, x + rx, 0);
    g.addColorStop(0, css(mix(COIL.east, COIL.eastCore, white), a));
    g.addColorStop(0.42, css(mix(COIL.east, COIL.eastCore, white), a));
    g.addColorStop(0.58, css(mix(COIL.west, COIL.westCore, white), a));
    g.addColorStop(1, css(mix(COIL.west, COIL.westCore, white), a));
    c.save();
    c.filter = blur ? `blur(${blur}px)` : "none";
    c.strokeStyle = g;
    c.lineWidth = pen(w);
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.stroke();
    c.restore();
  };
  ring(26, 0.5, 12, 0);
  ring(8, 0.9, 1.5, 0.45);
  ring(3, 1, 0, 1);
}

const SURGE = { w: 1800, h: 220 } as const;

/** The surge: current running along the wet ground, and what jumps off it. */
function surge(c: Ctx) {
  const y = 160;
  const r = rng(77);
  bloom(c, SURGE.w / 2, y, SURGE.w * 0.47, 44, COIL.west, 0.55);
  bloom(c, SURGE.w / 2, y, SURGE.w * 0.44, 15, COIL.westCore, 0.85);
  const step = 118;
  for (let x = 110; x < SURGE.w - 200; x += step) {
    const lift = (r() - 0.5) * 16;
    spark(c, 200 + x, [x, y + lift], [x + step + 26, y - lift * 0.6], {
      col: COIL.west,
      core: COIL.westCore,
      w: 6,
    });
  }
  // Short jumps up off it, every one a way of its own.
  for (let k = 0; k < 9; k++) {
    const x = 190 + k * 172 + r() * 60,
      up = 46 + r() * 66;
    spark(c, 900 + k * 3, [x, y], [x + (r() - 0.5) * 70, y - up], {
      col: k % 3 ? COIL.west : COIL.east,
      core: k % 3 ? COIL.westCore : COIL.eastCore,
      w: 4,
    });
  }
}

export const POLARITY_MARKS_SET = {
  id: "polarity-marks",
  pictures: {
    "mark-plus": mark("plus"),
    "mark-minus": mark("minus"),
    "bucket-plus": markedBucket("plus"),
    "bucket-minus": markedBucket("minus"),
    "calm-ring": piece(RING.w, RING.h, calmRing),
    "street-surge": piece(SURGE.w, SURGE.h, surge),
  },
} satisfies ScenerySet;
