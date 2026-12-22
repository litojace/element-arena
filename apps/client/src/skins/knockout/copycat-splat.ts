/* Inkpurr's knockout finish: Copycat Splat (the key moment, for approval). */

import { USUAL, type G, type KnockoutFinish, type Pt } from "./finish";
import {
  arcOf,
  crescent,
  form,
  groundShadow,
  limb,
  smoothLine,
  type Tone,
} from "./shapes";

const INKPURR: Tone = {
  ink: 0x1a0c33,
  dark: 0x3b1f73,
  base: 0x5e37a6,
  light: 0x9a74e0,
};
const GOLD: Tone = {
  ink: 0x4a2c0c,
  dark: 0xd98f2a,
  base: 0xffc84d,
  light: 0xfff0b8,
};
const EAR = 0xd59ae6;
const BLUSH = 0xe75fa8;

/**
 * One ink copy of him, up out of its puddle: round, cat-eared, a tail that
 * ends in his moon. It turns to `dir` and points a paw at each of `at`.
 */
function copycat(
  g: G,
  x: number,
  y: number,
  s: number,
  dir: number,
  at: readonly Pt[],
) {
  const p = (u: number, v: number): Pt => ({ x: x + u * s, y: y + v * s });
  groundShadow(g, x, y + 3 * s, 62 * s, 1.2);
  g.fillStyle(INKPURR.ink, 1).fillEllipse(x, y + 1 * s, 48 * s, 12 * s);
  g.fillStyle(INKPURR.dark, 1).fillEllipse(x, y, 42 * s, 8 * s);
  // His tail, up behind him, and the moon at its tip.
  const back = -dir;
  limb(
    g,
    smoothLine(
      [
        p(back * 13, -7),
        p(back * 26, -6),
        p(back * 32, -17),
        p(back * 27, -29),
      ],
      6,
    ),
    (k) => (9 - 4 * k) * s,
    INKPURR,
    1.8,
  );
  const moon = p(back * 25, -34);
  form(g, crescent(moon.x, moon.y, 7 * s, back > 0 ? -0.3 : 2.6), GOLD, 1.6);
  // One round body, two ears.
  const body = [
    ...arcOf(x, y - 19 * s, 21 * s, 19 * s, -0.56, Math.PI + 0.56, 30),
    p(-17.5, -47),
    p(-7.5, -37.4),
    p(0, -38.4),
    p(7.5, -37.4),
    p(17.5, -47),
  ];
  form(g, body, INKPURR, 2.3);
  for (const side of [-1, 1])
    g.fillStyle(EAR, 0.9).fillPoints(
      [p(side * 15.6, -42.6), p(side * 14.6, -34), p(side * 9.6, -36.6)],
      true,
    );
  g.lineStyle(2.2 * s, 0xc7adf7, 0.75).strokePoints(
    arcOf(x, y - 19 * s, 17 * s, 15 * s, 3.3, 3.95, 7),
  );
  // His face, turned to the one he blames: lids half down, cheeks up.
  const f = (u: number, v: number) => p(u + dir * 3.4, v);
  form(g, [f(0, -37), f(2.6, -33), f(0, -29), f(-2.6, -33)], GOLD, 1.2);
  for (const side of [-1, 1]) {
    const e = f(side * 8.4, -23);
    g.fillStyle(INKPURR.ink, 1).fillEllipse(e.x, e.y, 12 * s, 9.6 * s);
    g.fillStyle(GOLD.base, 1).fillEllipse(e.x, e.y + 0.5 * s, 9.6 * s, 7.4 * s);
    g.fillStyle(INKPURR.ink, 1).fillEllipse(
      e.x + dir * 1.8 * s,
      e.y + 1 * s,
      3 * s,
      6 * s,
    );
    // The lid, level: smug, not cross.
    g.fillStyle(INKPURR.base, 1).fillPoints(
      arcOf(e.x, e.y - 0.4 * s, 6.4 * s, 5.4 * s, Math.PI, Math.PI * 2, 8),
      true,
    );
    g.lineStyle(2.1 * s, INKPURR.ink, 1).strokePoints([
      { x: e.x - 6.4 * s, y: e.y - (side < 0 ? -0.6 : 0.6) * s },
      { x: e.x + 6.4 * s, y: e.y - (side < 0 ? 0.6 : -0.6) * s },
    ]);
    g.fillStyle(BLUSH, 0.6).fillEllipse(
      e.x + side * 3.4 * s,
      e.y + 6.6 * s,
      7 * s,
      3.6 * s,
    );
  }
  // A wide cat grin, shut, its ends curled up, and one small tooth.
  const grin = smoothLine(
    [
      f(-9, -16.6),
      f(-6, -13.4),
      f(-1.6, -14),
      f(0, -16),
      f(1.6, -14),
      f(6, -13.4),
      f(9, -16.6),
    ],
    5,
  );
  g.fillStyle(0xfff6e4, 1).fillPoints(
    [f(dir * 3.4, -13.6), f(dir * 6.6, -13.4), f(dir * 5, -9.8)],
    true,
  );
  g.lineStyle(2 * s, INKPURR.ink, 1).strokePoints(grin);
  // A paw out at each one he blames, a toe extended; a paw left over goes
  // to his chest (who, me?).
  if (at.length === 1) {
    const chest = p(-dir * 6.5, -6.4);
    g.fillStyle(INKPURR.ink, 1).fillEllipse(chest.x, chest.y, 12 * s, 10 * s);
    g.fillStyle(INKPURR.light, 1).fillEllipse(
      chest.x,
      chest.y,
      8.6 * s,
      6.8 * s,
    );
  }
  for (const to of at) {
    const from = p(Math.sign(to.x - x) * 14, -13),
      aim = Math.atan2(to.y - from.y, to.x - from.x),
      reach = (k: number): Pt => ({
        x: from.x + Math.cos(aim) * k * s,
        y: from.y + Math.sin(aim) * k * s,
      });
    limb(g, [reach(0), reach(6), reach(13)], () => 6.6 * s, INKPURR, 1.9);
    limb(g, [reach(13), reach(21)], () => 3.4 * s, INKPURR, 1.7);
  }
}

export const copycatSplat: KnockoutFinish = {
  length: 1.35,
  still: 0.5,
  reach: { w: 220, h: 110, feet: 0.72 },
  cues: [],
  full(_behind, front, _t, _rich, body = USUAL) {
    // Round the fallen one and clear of them. The two at the sides blame the
    // one in front; he blames them both. No paw points across the fighter.
    const out = body.r + 30,
      left = { x: body.x - out, y: 0 },
      right = { x: body.x + out, y: 0 },
      near = { x: body.x, y: body.y + body.r + 52 };
    const nose = { x: near.x, y: near.y - 22 };
    copycat(front, left.x, left.y, 1.1, 1, [nose]);
    copycat(front, right.x, right.y, 1.1, -1, [nose]);
    copycat(front, near.x, near.y, 1.14, 1, [
      { x: left.x, y: left.y - 18 },
      { x: right.x, y: right.y - 18 },
    ]);
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
