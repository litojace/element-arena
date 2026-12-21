/**
 * The built things along the trail, each standing on its foot (x, y) at
 * `k` times its size (trail-props.ts gives the size at 1): the Old
 * Columns, the Amber Dig's mine and
 * cart, the camp's tents, dummy and fence (the Coliseum: coliseum.ts). Lit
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

/**
 * The Amber Dig's mine: a low outcrop of bedded red rock stepping down
 * in ledges like the canyon's buttes, a timbered mouth cut into its foot,
 * and the amber they dug heaped on the ground either side of it.
 */
export function tunnel(c: Ctx, s: Stand) {
  const { x, y: foot, k, seed, haze } = s;
  const w = 190 * k,
    h = 120 * k;
  // A stepped profile, as the canyon's buttes: a low west shoulder, the
  // tall block over the mouth, a ledge, the east shoulder; ragged a little.
  const PROFILE: readonly (readonly [number, number])[] = [
    [0, 0.05],
    [0.07, 0.28],
    [0.15, 0.36],
    [0.19, 0.6],
    [0.3, 0.66],
    [0.36, 0.95],
    [0.5, 1],
    [0.56, 0.9],
    [0.64, 0.92],
    [0.69, 0.68],
    [0.8, 0.62],
    [0.86, 0.38],
    [0.94, 0.2],
    [1, 0.04],
  ];
  const pts: [number, number][] = [[x - w / 2, foot]];
  PROFILE.forEach(([u, rise], i) => {
    const rag = (fbm(u * 18, i, seed + 3, 2) - 0.5) * 0.08;
    pts.push([x - w / 2 + u * w, foot - h * Math.max(0.03, rise + rag)]);
  });
  pts.push([x + w / 2, foot]);
  redRock(c, pts, { seed, haze, split: x + w * 0.08 });
  // The mouth, cut into the foot of the rock.
  const mw = 50 * k,
    mh = 62 * k;
  c.beginPath();
  c.moveTo(x - mw / 2, foot);
  c.lineTo(x - mw / 2, foot - mh * 0.62);
  c.quadraticCurveTo(x, foot - mh * 1.15, x + mw / 2, foot - mh * 0.62);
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
  ink(c, 2);
  // Its timbers: two posts and a lintel.
  for (const fx of [x - mw / 2 - 5 * k, x + mw / 2 - 5 * k])
    planks(
      c,
      [
        [fx, foot],
        [fx, foot - mh * 0.8],
        [fx + 10 * k, foot - mh * 0.8],
        [fx + 10 * k, foot],
      ],
      { seed: seed + 3, vertical: true, haze },
    );
  planks(
    c,
    [
      [x - mw / 2 - 12 * k, foot - mh * 0.8 - 10 * k],
      [x + mw / 2 + 12 * k, foot - mh * 0.8 - 10 * k],
      [x + mw / 2 + 12 * k, foot - mh * 0.8],
      [x - mw / 2 - 12 * k, foot - mh * 0.8],
    ],
    { seed: seed + 4, haze },
  );
  // The amber dug out, on the ground beside the mouth.
  amber(c, x - mw / 2 - 26 * k, foot + 2 * k, 15 * k, seed + 5, haze);
  amber(c, x + mw / 2 + 24 * k, foot + 3 * k, 12 * k, seed + 6, haze);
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
