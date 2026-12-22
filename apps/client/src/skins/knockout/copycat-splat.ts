/* Inkpurr's knockout finish: Copycat Splat (the key moment, for approval). */

import { USUAL, type G, type KnockoutFinish, type Pt } from "./finish";
import { arcOf, smoothLine } from "./shapes";

const INK = 0x1b0d33;
const BODY = 0x55318f;
const SHINE = 0xa884ea;
const EYE = 0xffc94d;

/** An ink copy risen out of its puddle, pointing at (px, py). `s`: size. */
function copycat(
  g: G,
  x: number,
  y: number,
  s: number,
  lean: number,
  point: Pt,
) {
  const at = (u: number, v: number): Pt => ({
    x: x + (u + lean * -v * 0.012) * s,
    y: y + v * s,
  });
  g.fillStyle(INK, 1).fillEllipse(x, y + 1, 50 * s, 15 * s);
  g.fillStyle(BODY, 1).fillEllipse(x, y, 42 * s, 10 * s);
  // The paw that points: one thick stroke of ink from its side.
  const shoulder = at(point.x > x ? 9 : -9, -15),
    arm = [shoulder, point],
    aim = Math.atan2(point.y - shoulder.y, point.x - shoulder.x),
    // One claw out: a point no one can miss.
    claw = [
      {
        x: point.x + Math.cos(aim + 1.4) * 4.6 * s,
        y: point.y + Math.sin(aim + 1.4) * 4.6 * s,
      },
      {
        x: point.x + Math.cos(aim) * 13 * s,
        y: point.y + Math.sin(aim) * 13 * s,
      },
      {
        x: point.x + Math.cos(aim - 1.4) * 4.6 * s,
        y: point.y + Math.sin(aim - 1.4) * 4.6 * s,
      },
    ];
  const body = smoothLine(
    [
      at(-14, 0),
      at(-13, -14),
      at(-20, -26),
      at(-19, -40),
      at(-17, -56),
      at(-8, -47),
      at(0, -48),
      at(8, -47),
      at(17, -56),
      at(19, -40),
      at(20, -26),
      at(13, -14),
      at(14, 0),
    ],
    5,
  );
  g.lineStyle(10.5 * s, INK, 1).strokePoints(arm);
  g.fillStyle(INK, 1).fillCircle(point.x, point.y, 7.4 * s);
  g.fillStyle(INK, 1).fillPoints(claw, true);
  g.fillStyle(BODY, 1).fillPoints(body, true);
  g.lineStyle(3 * s, INK, 1).strokePoints(body, true, true);
  g.lineStyle(5.6 * s, BODY, 1).strokePoints(arm);
  g.fillStyle(BODY, 1).fillCircle(point.x, point.y, 5 * s);
  // Wet light on its brow, a drip at its chin.
  g.lineStyle(3 * s, SHINE, 0.9).strokePoints(
    arcOf(at(-7, -36).x, at(-7, -36).y, 8 * s, 8 * s, 3.5, 4.6),
  );
  // Half-shut golden eyes and a grin full of innocence.
  for (const side of [-1, 1]) {
    const e = at(side * 8, -32);
    g.fillStyle(INK, 1).fillEllipse(e.x, e.y, 13 * s, 11 * s);
    g.fillStyle(EYE, 1).fillEllipse(e.x, e.y + 1 * s, 10 * s, 7.4 * s);
    g.fillStyle(INK, 1).fillEllipse(
      e.x + Math.sign(point.x - x) * 2 * s,
      e.y + 1.4 * s,
      3 * s,
      6.4 * s,
    );
    g.lineStyle(3 * s, INK, 1).lineBetween(
      e.x - 6.5 * s,
      e.y - (side < 0 ? 4.4 : 2) * s,
      e.x + 6.5 * s,
      e.y - (side < 0 ? 2 : 4.4) * s,
    );
  }
  const m = at(0, -23),
    grin = [...arcOf(m.x, m.y - 3 * s, 10 * s, 8.6 * s, 0.1, Math.PI - 0.1, 8)];
  g.fillStyle(INK, 1).fillPoints(grin, true);
  g.fillStyle(0xfff6e4, 1);
  for (const u of [-5, 5])
    g.fillPoints(
      [at(u - 2.6, -25.4), at(u + 2.6, -25.4), at(u * 0.9, -20.4)],
      true,
    );
}

export const copycatSplat: KnockoutFinish = {
  length: 1.35,
  still: 0.5,
  reach: { w: 170, h: 130, feet: 0.86 },
  cues: [],
  full(behind, front, _t, _rich, body = USUAL) {
    const x = body.x,
      out = body.r + 17;
    // Each blames the next: left points at right, right at the one behind,
    // and that one at the left.
    const at = (u: number, v: number, turn: number, long = 27) => ({
      x: u + Math.cos(turn) * long,
      y: v + Math.sin(turn) * long,
    });
    const back = -body.r * 1.02;
    copycat(behind, x + 6, back, 1, 0, at(x + 15, back - 15, 0.55));
    copycat(front, x - out, 6, 1.12, -1, at(x - out + 10, -11, -0.95));
    copycat(front, x + out, 6, 1.12, 1, at(x + out - 10, -11, Math.PI + 0.1));
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
