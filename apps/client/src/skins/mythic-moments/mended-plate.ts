import { smoothstep } from "../../animation/fade-curves";
import { easeOut, mix, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  contactShadow,
  cutStar,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import {
  brokenRound,
  cameIn,
  drawShard,
  goldSeams,
  PORCELAIN,
  shardPts,
  type GoldTone,
} from "./porcelain";
import type { MythicScene } from "./scene";

const LENGTH = 2;
const PLATE = brokenRound(8, 3);
/** It stands on its rim behind the winner, whatever the champion's height,
 *  and stays there while they jump. */
const RADIUS = 54;

const round = (r: number, n = 48): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => ({
    x: Math.sin((i / n) * TAU) * r,
    y: -Math.cos((i / n) * TAU) * r,
  }));
/** Its gilded rim, from the top down both sides. */
const RIM = [1, -1].map((way) =>
  round(1)
    .slice(0, 25)
    .map((p) => ({ x: p.x * way, y: p.y })),
);

/** The pieces fly in from the sides and fit together. */
function pieces(g: G, plate: Stage, t: number, plain: boolean) {
  for (const [i, p] of PLATE.pieces.entries()) {
    const k = cameIn(t, i, PLATE.pieces.length, 0, 0.5),
      out = 1 - k,
      way = p.mid.x >= 0 ? 1 : -1;
    if (k <= 0) continue;
    const off = {
      x: way * out * 0.75 + p.mid.x * out * 0.6,
      y: out * (0.7 - p.mid.y * 0.2),
    };
    drawShard(
      faded(g, smoothstep(0, 0.4, k)),
      plate,
      shardPts(p, off, out * 2.4 * way, mix(0.7, 1, k)),
      p.dark,
      plain,
    );
  }
}
/** The painted border in the element's colour, and a white middle: the
 *  winner's own gold halo turns in front of it and stays the brightest. */
function paint(g: G, plate: Stage, a: number, tone: GoldTone, plain: boolean) {
  if (a <= 0) return;
  const c = plate.at({ x: 0, y: 0 });
  for (const [r, share] of plain
    ? [[0.66, 0.6]]
    : [
        [0.72, 0.3],
        [0.66, 0.35],
        [0.6, 0.4],
      ])
    g.fillStyle(PORCELAIN.white, share * a).fillEllipse(
      c.x,
      c.y,
      2 * r * RADIUS * plate.u,
      2 * r * RADIUS * plate.u,
      40,
    );
  g.lineStyle(1.8 * plate.u, tone.light, 0.6 * a).strokePoints(
    round(0.8).map(plate.at),
    true,
    true,
  );
  if (plain) return;
  for (let i = 0; i < 12; i++) {
    const an = ((i + 0.5) / 12) * TAU,
      at = (r: number, o: number) =>
        plate.at({ x: Math.cos(an + o) * r, y: Math.sin(an + o) * r });
    g.fillStyle(tone.light, 0.7 * a).fillPoints(
      [at(0.94, 0), at(0.89, 0.06), at(0.84, 0), at(0.89, -0.06)],
      true,
    );
  }
}

/**
 * Goldmend's victory: the pieces of a great plate fly in behind the winner's
 * halo, and gold runs along the breaks and mends them.
 *
 * Seconds: whole by 0.5, mended by 0.92; it fades from 1.6.
 */
export const MENDED_PLATE: MythicScene<GoldTone> = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 236, h: 130, feet: 0.75 },
  draw(under, _front, x, y, sc, t, flat, plain, tone) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(1.6, LENGTH, t),
      g = aboveFloor(faded(under, a), s.at({ x: 0, y: 1 }).y),
      plate: Stage = {
        ...s,
        at: (p) => s.at({ x: p.x * RADIUS, y: (p.y - 1) * RADIUS }),
      },
      glow = Math.sin(Math.PI * span(t, 0.42, 1.15));
    softPool(
      under,
      s,
      { x: 0, y: 0, w: 130, flat },
      tone.light,
      0.35 * glow * a,
      plain ? 4 : 8,
    );
    contactShadow(under, s, { x: 0, y: 0, w: 46 }, span(t, 0.35, 0.55) * a);
    pieces(g, plate, t, plain);
    goldSeams(
      g,
      plate,
      PLATE.seams,
      easeOut(span(t, 0.42, 0.86)),
      glow,
      tone,
      0.7,
    );
    paint(g, plate, smoothstep(0.6, 1, t), tone, plain);
    goldSeams(g, plate, RIM, span(t, 0.62, 0.92), glow, tone, 0.8);
    const wink = Math.sin(Math.PI * span(t, 0.88, 1.3)),
      p = plate.at({ x: -0.7, y: -0.72 });
    cutStar(
      g,
      p.x,
      p.y,
      15 * wink * s.u,
      { ink: PORCELAIN.giltDark, lit: 0xffffff, shade: PORCELAIN.gilt },
      wink,
    );
  },
};
