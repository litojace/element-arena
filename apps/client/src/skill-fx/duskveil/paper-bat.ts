import type { Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import { ease, type G } from "../../fx-kits";
import type { Pt } from "../../ultimate-fx/solids";
import { WRAITH } from "../../ultimate-fx/wraith-figure";
import { drawnByImpact, type MoveFx } from "../move";
import { coldOf, soot } from "./cold-flame";

/**
 * What the haunted lantern shoots: a little bat folded out of violet paper.
 * Its wings beat, and it comes apart along its folds on whoever it hits.
 */
/** How high over its spot on the floor it flies. */
const HIGH = 8;
/** Its right wing, out to the side and down, on a bat of size 1 that faces
 * us: shoulder, elbow, tip, then the points and notches of its lower edge. */
const WING: [number, number][] = [
  [0.2, -0.16],
  [0.92, -0.78],
  [1.95, -0.2],
  [1.42, 0.02],
  [1.2, 0.56],
  [0.82, 0.14],
  [0.4, 0.6],
];
const ELBOW = WING[1];
/** The points its folds run to from the elbow. */
const FOLDS = [WING[4], WING[6]];
/** Its body, one folded piece with two ears. */
const BODY: [number, number][] = [
  [-0.42, -0.86],
  [-0.14, -0.5],
  [0.14, -0.5],
  [0.42, -0.86],
  [0.48, -0.1],
  [0, 0.78],
  [-0.48, -0.1],
];

/** Paper in the move's own colour: its lit side, its shaded side. */
const paperOf = (color: number) => ({
  lit: mixColour(WRAITH.rim, color, 0.35),
  shade: mixColour(WRAITH.lit, color, 0.35),
  ink: WRAITH.ink,
});

function flight(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius * 1.15,
    dir = Math.atan2(pr.vy, pr.vx),
    // It leans into its flight.
    lean = Math.cos(dir) * 0.32,
    cos = Math.cos(lean),
    sin = Math.sin(lean),
    paper = paperOf(pr.color),
    flap = fx.reduced ? 0 : Math.sin(now / 36 + pr.id),
    at = ([u, v]: readonly [number, number]): Pt => ({
      x: pr.x + (cos * u - sin * v) * r,
      y: pr.y - HIGH + (sin * u + cos * v) * r,
    }),
    s = fx.solid,
    cut = (pts: Pt[], tone: number) =>
      s
        .fillStyle(tone, 1)
        .fillPoints(pts, true)
        .lineStyle(1.8, paper.ink, 1)
        .strokePoints(pts, true, true);
  fx.floorSolid
    .fillStyle(0x17132b, 0.22)
    .fillEllipse(pr.x, pr.y + 17, r * (2.7 - 0.5 * flap), r * 0.8);
  for (const side of [-1, 1]) {
    // The further out along the wing, the more it beats.
    const put = ([u, v]: [number, number]) =>
      at([side * u * (1 - 0.1 * Math.abs(flap)), v + 0.42 * flap * u]);
    cut(WING.map(put), side < 0 ? paper.lit : paper.shade);
    const from = put(ELBOW);
    s.lineStyle(1.1, paper.ink, 0.55);
    for (const fold of FOLDS) {
      const to = put(fold);
      s.lineBetween(from.x, from.y, to.x, to.y);
    }
  }
  cut(BODY.map(at), paper.shade);
  // The fold down its middle: its left half is lit.
  s.fillStyle(paper.lit, 0.55).fillPoints(
    [
      [-0.12, -0.4],
      [-0.38, -0.06],
      [0, 0.6],
    ].map(([u, v]) => at([u, v])),
    true,
  );
  const light = coldOf(pr.color).light;
  for (const side of [-1, 1]) {
    const eye = at([side * 0.2, -0.16]);
    s.fillStyle(paper.ink, 1).fillCircle(eye.x, eye.y, r * 0.17);
    s.fillStyle(light, 1).fillCircle(eye.x, eye.y, r * 0.11);
  }
}

const FALLS = 320;
/** It comes apart: its folded pieces flutter down to the sides. */
const comesApart: NonNullable<MoveFx["impact"]> = (
  scene,
  _a,
  x,
  y,
  color,
  shot,
) => {
  const fx = fxFor(scene),
    paper = paperOf(color);
  soot(fx, x, y, 2);
  shot(fx.reduced ? 180 : FALLS, (k) => {
    const g = fx.stand(inFrontOf(y)),
      fade = 1 - smoothstep(0.55, 1, k);
    for (const [i, way] of [-1, 1, -0.55, 0.6].entries()) {
      const px = x + way * (12 + 24 * ease(k)) + Math.sin(k * 9 + i) * 3,
        py = y - 4 + (i % 2) * 5 + 22 * k * k,
        turn = i * 1.7 + way * k * 4,
        // It flips as it falls, so its width breathes.
        flat = 0.45 + 0.55 * Math.abs(Math.cos(k * 6 + i)),
        scrap = [0, 2.2, 3.9].map((o) => ({
          x: px + Math.cos(turn + o) * 7,
          y: py + Math.sin(turn + o) * 7 * flat,
        }));
      g.fillStyle(i % 2 ? paper.lit : paper.shade, fade)
        .fillPoints(scrap, true)
        .lineStyle(1.5, paper.ink, fade)
        .strokePoints(scrap, true, true);
    }
  });
};

export const paperBat: MoveFx = {
  projectile: flight,
  impact: comesApart,
  hit: drawnByImpact,
};
