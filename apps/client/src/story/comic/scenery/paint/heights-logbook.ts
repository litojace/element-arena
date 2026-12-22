/**
 * Skye's logbook (chapter 4, the airship's deck): open on the barrel behind
 * the wheel, a page half written, and the pencil that writes it by itself.
 * Two pictures: the comic moves the pencil. What is written are strokes, not
 * words (docs/scenery-style.md).
 */
import { css, ink, mix, pen, rng, trace, type Ctx } from "./brush";
import { duskShade, form, solid } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";

export const LOGBOOK_BOX = { w: 200, h: 96 } as const;
export const PENCIL_BOX = { w: 76, h: 84 } as const;

/** The book's gutter, its far edge and its near edge, in the box. */
const MID = LOGBOOK_BOX.w / 2,
  FAR = 26,
  NEAR = 78;
/** Half its width at the far edge and at the near one (nearer is wider). */
const HALF = { far: 70, near: 86 } as const;

type Pt = [number, number];
/** A place on the page on `side`: `u` from the gutter out, `v` far to near. */
const onPage = (side: -1 | 1, u: number, v: number): Pt => {
  const half = HALF.far + (HALF.near - HALF.far) * v;
  // The leaves swell up from the gutter, then lie down to the edge.
  const swell = Math.sin(Math.min(1, u * 1.25) * Math.PI) * 9;
  return [MID + side * u * half, FAR + (NEAR - FAR) * v + 5 - swell];
};
const across = Array.from({ length: 13 }, (_, i) => i / 12);

/**
 * The same book from right over it, on the barrel's lid: its right page
 * blank, for the comic to letter what Skye writes in its sleep.
 */
export const CLOSE_BOX = { w: 430, h: 246 } as const;
export function logbookClose(c: Ctx, light: HeightsLight) {
  const LID = { x: CLOSE_BOX.w / 2, y: 144, rx: 212, ry: 88 };
  const rim = (p: Ctx, dy: number) => {
    p.beginPath();
    p.ellipse(LID.x, LID.y + dy, LID.rx, LID.ry, 0, 0, Math.PI * 2);
  };
  const box = {
    x: LID.x - LID.rx,
    y: LID.y - LID.ry,
    w: LID.rx * 2,
    h: LID.ry * 2 + 12,
  };
  // The hoop round it, then the lid's planks.
  form(c, (p) => rim(p, 11), box, HEIGHTS.gold, light, {
    line: 3,
    grain: 0.3,
    seed: 77,
  });
  form(c, (p) => rim(p, 0), box, HEIGHTS.wood, light, {
    line: 3,
    wood: 0,
    grain: 1,
    round: 0.3,
    seed: 78,
  });
  c.save();
  rim(c, 0);
  c.clip();
  for (const dy of [-44, -14, 18, 50]) {
    c.beginPath();
    c.moveTo(LID.x - LID.rx, LID.y + dy);
    c.lineTo(LID.x + LID.rx, LID.y + dy);
    ink(c, 2.2, 0.4);
  }
  c.restore();
  c.save();
  c.translate(LID.x - LOGBOOK_BOX.w * 0.9, 6);
  c.scale(1.8, 1.9);
  logbook(c, light, { blank: true });
  c.restore();
}

export function logbook(
  c: Ctx,
  light: HeightsLight,
  { blank = false }: { blank?: boolean } = {},
) {
  const cover: Pt[] = [
    [MID - HALF.far - 6, FAR + 2],
    [MID + HALF.far + 6, FAR + 2],
    [MID + HALF.near + 8, NEAR + 12],
    [MID - HALF.near - 8, NEAR + 12],
  ];
  duskShade(c, (s) => {
    trace(
      s,
      cover.map(([x, y]): Pt => [x - light.side * 6, y + 3]),
    );
    s.fill();
  });
  solid(c, cover, HEIGHTS.plum, light, { line: 2.4, grain: 0.7, seed: 71 });
  for (const side of [-1, 1] as const) {
    // The leaves under the open one, a hair further out each.
    for (const k of [3, 2, 1, 0]) {
      const page: Pt[] = [
        ...across.map((u): Pt => {
          const [x, y] = onPage(side, u, 0);
          return [x + side * k * u, y + k * 1.4];
        }),
        ...[...across].reverse().map((u): Pt => {
          const [x, y] = onPage(side, u, 1);
          return [x + side * k * u, y + k * 1.8];
        }),
      ];
      form(
        c,
        (p) => trace(p, page),
        { x: MID - 96, y: FAR - 8, w: 192, h: 76 },
        mix(HEIGHTS.cream, HEIGHTS.plasterShade, k ? 0.3 : 0.05),
        light,
        { line: k ? 1.1 : 1.8, grain: 0.25, round: 0.55, seed: 72 + side },
      );
    }
    if (side < 0 || !blank) writing(c, side);
  }
  // The gutter's shade, and a ribbon out over the near edge.
  c.beginPath();
  c.moveTo(MID, FAR + 5);
  c.lineTo(MID, NEAR + 5);
  ink(c, 2.4, 0.55);
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(MID + 3, NEAR + 2);
      p.quadraticCurveTo(MID + 9, NEAR + 8, MID + 7, NEAR + 17);
      p.lineTo(MID + 11, NEAR + 13);
      p.lineTo(MID + 15, NEAR + 17);
      p.quadraticCurveTo(MID + 16, NEAR + 6, MID + 8, NEAR + 1);
      p.closePath();
    },
    { x: MID + 3, y: NEAR, w: 14, h: 18 },
    HEIGHTS.cloth.rose,
    light,
    { line: 1.5, grain: 0.2 },
  );
}

/** Rows of a small looped hand; the right page stops half way. */
function writing(c: Ctx, side: -1 | 1) {
  const r = rng(80 + side);
  const rows = side < 0 ? 6 : 3;
  for (let row = 0; row < rows; row++) {
    const v = 0.14 + row * 0.135;
    const end = side > 0 && row === rows - 1 ? 0.5 : 0.8 + r() * 0.08;
    c.beginPath();
    for (let u = 0.14; u < end; u += 0.004) {
      const [x, y] = onPage(side, side < 0 ? 0.98 - u : u, v);
      const word = Math.sin(u * 40 + row * 2) > -0.72;
      const loop =
        Math.sin(u * 170 + row) * (1.1 + Math.sin(u * 53 + row * 5) * 0.9);
      if (word) c.lineTo(x, y + loop);
      else c.moveTo(x, y);
    }
    c.lineWidth = pen(1.5);
    c.lineJoin = "round";
    c.strokeStyle = css(HEIGHTS.plumDeep, 0.78);
    c.stroke();
  }
}

/** Upright on its point, leaning back as if a paw held it. */
export function pencil(c: Ctx, light: HeightsLight) {
  c.save();
  c.translate(12, PENCIL_BOX.h - 6);
  c.rotate(0.52);
  const part = (
    from: number,
    to: number,
    w0: number,
    w1: number,
    col: Parameters<typeof solid>[2],
    grain = 0.3,
  ) =>
    solid(
      c,
      [
        [-w0, -from],
        [w0, -from],
        [w1, -to],
        [-w1, -to],
      ],
      col,
      light,
      { line: 1.9, lineAlpha: 0.9, grain, cell: 1, seed: from + 3 },
    );
  part(6, 18, 2.2, 6.4, HEIGHTS.woodLit);
  part(0, 7, 0.3, 2.4, HEIGHTS.rockDeep, 0);
  part(18, 66, 6.4, 6.4, HEIGHTS.cloth.butter);
  // The edge between two of its sides.
  c.beginPath();
  c.moveTo(1.6, -19);
  c.lineTo(1.6, -65);
  ink(c, 1.3, 0.35);
  part(66, 73, 6.8, 6.8, HEIGHTS.gold, 0.1);
  part(73, 82, 6.2, 5.6, HEIGHTS.cloth.rose);
  c.restore();
}
