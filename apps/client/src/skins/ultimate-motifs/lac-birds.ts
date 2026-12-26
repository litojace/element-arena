import type { Frame } from "../epic-signature-fx";

/**
 * Halcyra's ultimate in Hồn Việt: the Lạc birds of the bronze drums fly round
 * it, as they do round the star: a long beak, a crest that streams back, one
 * wing and a fan of a tail (tailored/props/drum-feathers.ts, drawn small).
 */
const INK = 0x3a1e0e,
  BRONZE = 0xd99a3e,
  LIT = 0xffdf94;
const TAU = Math.PI * 2;
type Outline = readonly (readonly [number, number])[];
/** Facing right, round its shoulder. */
const BODY: Outline = [
  [15, -1.4],
  [6, -3.6],
  [3, -4.8],
  [-6, -7.4],
  [-1, -2.6],
  [-8, -1.6],
  [-15, -3.4],
  [-13.4, 0.6],
  [-15, 4],
  [-7, 2],
  [1, 3],
  [6, 0.2],
];
const RIM: Outline = [
  [18, -1.6],
  [6.4, -5],
  [3.2, -6.4],
  [-9, -9.6],
  [-4, -3.4],
  [-8, -3],
  [-17.4, -5.6],
  [-15.2, 0.6],
  [-17.4, 6],
  [-7, 3.6],
  [1.4, 4.6],
  [7, 1.4],
];
/** A round of birds: how many, how long it takes, how wide. */
const ROUND = { full: 4, few: 2, lasts: 3000, across: 35, deep: 11, up: 20 };

export function lacBirdsMotif(f: Frame) {
  const count = f.full ? ROUND.full : ROUND.few,
    size = 0.78 * f.s * f.boost;
  for (let i = 0; i < count; i++) {
    const turn = (f.t / ROUND.lasts + i / count) * TAU;
    const g = Math.sin(turn) > 0 ? f.g : f.under;
    const x = f.x + Math.cos(turn) * ROUND.across * f.s * f.boost,
      y = f.body + (Math.sin(turn) * ROUND.deep * f.boost - ROUND.up) * f.s;
    // It turns about at the two ends of its round, never in one frame.
    const ahead = -Math.sin(turn),
      way =
        Math.sign(ahead) * Math.max(0.12, Math.min(1, Math.abs(ahead) * 2.6));
    const at = (shape: Outline) =>
      shape.map(([px, py]) => ({ x: x + px * way * size, y: y + py * size }));
    const lift = Math.sin(f.t / 150 + i * 1.7) * 5;
    const wing: Outline = [
      [4, -1.6],
      [-3, -8 - lift],
      [-9, -10 - lift],
      [-5, -0.4],
    ];
    g.fillStyle(INK, 1).fillPoints(at(RIM), true);
    g.fillStyle(BRONZE, 1).fillPoints(at(BODY), true);
    g.fillStyle(LIT, 1).fillPoints(at(wing), true);
    g.lineStyle(1.1 * f.s, INK, 1).strokePoints(at(wing), true);
    if (f.full)
      g.fillStyle(INK, 1).fillCircle(x + 5 * way * size, y - 2 * size, size);
  }
}
