/**
 * The built things along the trail, each standing on its foot (x, y) at
 * `k` times its size (trail-props.ts gives the size at 1): the Old
 * Columns, the Coliseum Gate's wall and pillar, the Amber Dig's tunnel and
 * cart, the camp's tents, dummy and fence, and the Coliseum itself. Lit
 * from the west, in the Vale's palette.
 */
import {
  css,
  fbm,
  grain,
  hazed,
  ink,
  mix,
  pen,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";
import { coliseum as comicColiseum } from "../../../../comic/scenery/paint/vale-land";
import { FRAME, HORIZON } from "../../../../comic/scenery/vale-frame";
import { amber, planks, redRock, stoneFace } from "./materials";

export interface Stand {
  x: number;
  y: number;
  k: number;
  seed: number;
  haze: number;
  flip: boolean;
}

/** A column on its plinth: whole with its capital, or snapped off. */
export function column(c: Ctx, s: Stand, broken: boolean) {
  const { x, y: foot, k, seed, haze } = s;
  const w = 36 * k;
  const h = (broken ? 150 : 205) * k;
  stoneFace(
    c,
    [
      [x - w * 0.75, foot],
      [x - w * 0.75, foot - 12 * k],
      [x + w * 0.75, foot - 12 * k],
      [x + w * 0.75, foot],
    ],
    { seed, lit: 0.6, course: 12 * k, haze },
  );
  const top = foot - 12 * k - h;
  const snap: [number, number][] = broken
    ? [
        [x + w / 2, top + 10 * k],
        [x + w * 0.2, top + 2 * k],
        [x - w * 0.05, top + 14 * k],
        [x - w * 0.3, top - 2 * k],
        [x - w / 2, top + 6 * k],
      ]
    : [
        [x + w / 2, top],
        [x - w / 2, top],
      ];
  stoneFace(
    c,
    [[x - w / 2, foot - 12 * k], [x + w / 2, foot - 12 * k], ...snap],
    {
      seed: seed + 1,
      lit: 0.55,
      course: 22 * k,
      haze,
    },
  );
  // Flutes: each a soft shade line.
  for (let f = 1; f < 4; f++) {
    const fx = x - w / 2 + (f * w) / 4;
    c.beginPath();
    c.moveTo(fx, foot - 14 * k);
    c.lineTo(fx, top + (broken ? 14 * k : 2));
    c.strokeStyle = css(VALE.stoneShade, 0.55);
    c.lineWidth = pen(3);
    c.stroke();
  }
  if (!broken)
    stoneFace(
      c,
      [
        [x - w * 0.8, top],
        [x - w * 0.62, top - 16 * k],
        [x + w * 0.62, top - 16 * k],
        [x + w * 0.8, top],
      ],
      { seed: seed + 2, lit: 0.7, course: 16 * k, haze },
    );
}

/** A column drum fallen on its side. */
export function drum(c: Ctx, s: Stand) {
  const { x, y, k, seed, haze } = s;
  const r = 16 * k;
  stoneFace(
    c,
    [
      [x - r * 1.5, y],
      [x - r * 1.5, y - r * 1.7],
      [x + r * 1.1, y - r * 1.7],
      [x + r * 1.1, y],
    ],
    { seed, lit: 0.5, course: 30 * k, haze },
  );
  c.beginPath();
  c.ellipse(x + r * 1.1, y - r * 0.85, r * 0.42, r * 0.85, 0, 0, Math.PI * 2);
  c.fillStyle = css(hazed(tone(VALE.stone, 0.15), haze, VALE.haze));
  c.fill();
  ink(c, 2.2);
}

/** The one unbroken pillar before the Gate, and the ring round it. */
export function ringPillar(c: Ctx, s: Stand) {
  column(c, s, false);
  c.beginPath();
  c.ellipse(s.x, s.y - 120 * s.k, 32 * s.k, 9 * s.k, 0, 0, Math.PI * 2);
  c.lineWidth = pen(6);
  c.strokeStyle = css(VALE.stoneDeep);
  c.stroke();
}

/** A stretch of the Coliseum's wall with its great gate, shut. */
export function gateWall(c: Ctx, s: Stand) {
  const { x, y: foot, k, seed, haze } = s;
  const w = 210 * k,
    h = 190 * k;
  stoneFace(
    c,
    [
      [x - w / 2, foot],
      [x - w / 2, foot - h],
      [x + w / 2, foot - h],
      [x + w / 2, foot],
    ],
    { seed, lit: 0.55, course: 18 * k, haze },
  );
  const merlons = 6;
  for (let m = 0; m < merlons; m++) {
    const bx = x - w / 2 + (m + 0.15) * (w / merlons);
    stoneFace(
      c,
      [
        [bx, foot - h],
        [bx, foot - h - 22 * k],
        [bx + (w / merlons) * 0.62, foot - h - 22 * k],
        [bx + (w / merlons) * 0.62, foot - h],
      ],
      { seed: seed + 1 + m, lit: 0.6, course: 11 * k, haze },
    );
  }
  const aw = 96 * k,
    ah = 130 * k;
  const arch = () => {
    c.beginPath();
    c.moveTo(x - aw / 2, foot);
    c.lineTo(x - aw / 2, foot - ah * 0.6);
    c.arc(x, foot - ah * 0.6, aw / 2, Math.PI, 0);
    c.lineTo(x + aw / 2, foot);
    c.closePath();
  };
  arch();
  c.save();
  c.clip();
  planks(
    c,
    [
      [x - aw / 2, foot],
      [x - aw / 2, foot - ah],
      [x + aw / 2, foot - ah],
      [x + aw / 2, foot],
    ],
    { seed: seed + 9, vertical: true, base: tone(VALE.wood, -0.05), haze },
  );
  c.restore();
  for (const by of [foot - 34 * k, foot - 84 * k]) {
    c.fillStyle = css(VALE.stoneDeep);
    c.fillRect(x - aw / 2, by, aw, 6 * k);
  }
  c.beginPath();
  c.moveTo(x, foot);
  c.lineTo(x, foot - ah + 6);
  ink(c, 2.6);
  arch();
  ink(c, 3.2);
}

/** The Amber Dig: a low rocky hill, its tunnel mouth, the timber frame. */
export function tunnel(c: Ctx, s: Stand) {
  const { x, y: foot, k, seed, haze } = s;
  const w = 190 * k,
    h = 120 * k;
  redRock(
    c,
    [
      [x - w / 2, foot],
      [x - w * 0.42, foot - h * 0.55],
      [x - w * 0.2, foot - h * 0.92],
      [x + w * 0.06, foot - h],
      [x + w * 0.3, foot - h * 0.8],
      [x + w * 0.47, foot - h * 0.3],
      [x + w / 2, foot],
    ],
    { seed, haze, split: x + w * 0.05 },
  );
  const mw = 58 * k,
    mh = 72 * k;
  c.beginPath();
  c.moveTo(x - mw / 2, foot);
  c.lineTo(x - mw / 2, foot - mh * 0.6);
  c.quadraticCurveTo(x, foot - mh * 1.2, x + mw / 2, foot - mh * 0.6);
  c.lineTo(x + mw / 2, foot);
  c.closePath();
  const dark = c.createRadialGradient(
    x,
    foot - mh * 0.3,
    2,
    x,
    foot - mh * 0.3,
    mh,
  );
  dark.addColorStop(0, css([26, 16, 10]));
  dark.addColorStop(1, css(VALE.soilDeep));
  c.fillStyle = dark;
  c.fill();
  for (const fx of [x - mw / 2 - 5 * k, x + mw / 2 - 5 * k])
    planks(
      c,
      [
        [fx, foot],
        [fx, foot - mh * 0.78],
        [fx + 10 * k, foot - mh * 0.78],
        [fx + 10 * k, foot],
      ],
      { seed: seed + 3, vertical: true, haze },
    );
  planks(
    c,
    [
      [x - mw / 2 - 12 * k, foot - mh * 0.78 - 11 * k],
      [x + mw / 2 + 12 * k, foot - mh * 0.78 - 11 * k],
      [x + mw / 2 + 12 * k, foot - mh * 0.78],
      [x - mw / 2 - 12 * k, foot - mh * 0.78],
    ],
    { seed: seed + 4, haze },
  );
  amber(c, x - w * 0.3, foot - h * 0.42, 17 * k, seed + 5, haze);
  amber(c, x + w * 0.3, foot - h * 0.34, 14 * k, seed + 6, haze);
}

/** A mine cart on its short rails, heaped with amber. */
export function cart(c: Ctx, s: Stand) {
  const { x, y, k, seed, haze } = s;
  c.lineWidth = pen(4);
  c.strokeStyle = css(VALE.stoneDeep);
  for (const dy of [0, 6 * k]) {
    c.beginPath();
    c.moveTo(x - 48 * k, y + dy);
    c.lineTo(x + 48 * k, y + dy - 4 * k);
    c.stroke();
  }
  planks(
    c,
    [
      [x - 28 * k, y - 38 * k],
      [x + 28 * k, y - 40 * k],
      [x + 22 * k, y - 8 * k],
      [x - 22 * k, y - 6 * k],
    ],
    { seed, base: tone(VALE.wood, -0.1), haze },
  );
  amber(c, x, y - 36 * k, 12 * k, seed + 1, haze);
  for (const wx of [x - 15 * k, x + 15 * k]) {
    c.beginPath();
    c.arc(wx, y - 4 * k, 7 * k, 0, Math.PI * 2);
    c.fillStyle = css(VALE.stoneDeep);
    c.fill();
    ink(c, 1.8);
  }
}

/** A striped tent: canvas stripes fanning from the peak, lit west. */
export function tent(c: Ctx, s: Stand) {
  const { x, y: foot, k, seed, haze } = s;
  const stripe: RGB = seed % 2 ? VALE.amber : VALE.rockMid;
  const w = 118 * k,
    h = 112 * k;
  const body: [number, number][] = [
    [x - w / 2, foot],
    [x - w * 0.1, foot - h],
    [x + w * 0.1, foot - h],
    [x + w / 2, foot],
  ];
  trace(c, body);
  c.fillStyle = css(hazed(VALE.wool, haze, VALE.haze));
  c.fill();
  trace(c, body);
  grain(c, { x: x - w / 2, y: foot - h, w, h }, 1, (px, py) => {
    const u = (px - x) / (w / 2);
    const fan = Math.floor(((px - x) / Math.max(6, foot - py + 6)) * 6 + 20);
    let col = fan % 2 ? stripe : VALE.wool;
    col = tone(col, -u * 0.22);
    col = tone(col, (fbm(px / 5, py / 30, 5, 2) - 0.5) * 0.12);
    return [...hazed(col, haze, VALE.haze), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
  trace(c, body);
  ink(c, 2.6);
  trace(c, [
    [x - w * 0.09, foot],
    [x, foot - h * 0.55],
    [x + w * 0.09, foot],
  ]);
  c.fillStyle = css(VALE.woodShade);
  c.fill();
  ink(c, 2);
  c.beginPath();
  c.moveTo(x, foot - h);
  c.lineTo(x, foot - h - 24 * k);
  c.lineWidth = pen(3);
  c.strokeStyle = css(VALE.woodShade);
  c.stroke();
  trace(c, [
    [x, foot - h - 24 * k],
    [x + 18 * k, foot - h - 20 * k],
    [x, foot - h - 15 * k],
  ]);
  c.fillStyle = css(hazed(stripe, haze, VALE.haze));
  c.fill();
  ink(c, 1.6);
}

/** A straw training dummy on its post, arms out. */
export function dummy(c: Ctx, s: Stand) {
  const { x, y: foot, k, seed, haze } = s;
  planks(
    c,
    [
      [x - 3.5 * k, foot],
      [x - 3.5 * k, foot - 80 * k],
      [x + 3.5 * k, foot - 80 * k],
      [x + 3.5 * k, foot],
    ],
    { seed, vertical: true, haze },
  );
  const straw = hazed(mix(VALE.grassLit, VALE.amber, 0.25), haze, VALE.haze);
  c.beginPath();
  c.ellipse(x, foot - 56 * k, 16 * k, 21 * k, 0, 0, Math.PI * 2);
  c.fillStyle = css(straw);
  c.fill();
  ink(c, 2.2);
  planks(
    c,
    [
      [x - 28 * k, foot - 68 * k],
      [x + 28 * k, foot - 68 * k],
      [x + 28 * k, foot - 62 * k],
      [x - 28 * k, foot - 62 * k],
    ],
    { seed: seed + 1, haze },
  );
  c.beginPath();
  c.arc(x, foot - 88 * k, 11 * k, 0, Math.PI * 2);
  c.fillStyle = css(tone(straw, 0.1));
  c.fill();
  ink(c, 2.2);
}

/** A short fence run, posts and two rails, along the road's shoulder. */
export function fence(c: Ctx, s: Stand) {
  const { x, y: foot, k, seed, haze } = s;
  const w = 110 * k;
  const posts = 4;
  c.lineWidth = pen(3.4);
  c.strokeStyle = css(hazed(VALE.wood, haze, VALE.haze));
  for (const dy of [12 * k, 24 * k]) {
    c.beginPath();
    c.moveTo(x - w / 2, foot - dy);
    c.lineTo(x + w / 2, foot - dy);
    c.stroke();
  }
  for (let p = 0; p < posts; p++) {
    const fx = x - w / 2 + (p * w) / (posts - 1);
    planks(
      c,
      [
        [fx - 3 * k, foot],
        [fx - 3 * k, foot - 32 * k],
        [fx, foot - 35 * k],
        [fx + 3 * k, foot - 32 * k],
        [fx + 3 * k, foot],
      ],
      { seed: seed + p, vertical: true, haze },
    );
  }
}

/**
 * The Coliseum, the comic's own painter (vale-land.ts) at the trail's end:
 * its drum and arches, its flags, its great gate shut, its foot on the
 * Keeper's plaza (trail-road.ts paves it).
 */
export function coliseum(c: Ctx, s: Stand) {
  const comicHorizon = FRAME.h * HORIZON;
  c.save();
  c.translate(s.x, s.y);
  c.scale(s.k, s.k);
  c.translate(-s.x, -comicHorizon);
  comicColiseum(c, s.x);
  c.restore();
}
