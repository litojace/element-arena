import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, life, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { faded } from "../signature/pens";
import {
  arc,
  billow,
  contactShadow,
  softPool,
  stageAt,
  TAU,
  type G,
  type Stage,
} from "../signature/shapes";
import { drawBuffaloBody } from "./buffalo-body";
import { drawBuffaloHead } from "./buffalo-head";
import type { Body, Pose } from "./buffalo-tones";
import { drawRice } from "./golden-rice";

/**
 * Hồn Việt's entrance: the Golden Buffalo of Hanoi's West Lake, which ran to
 * the sound of a bronze bell. It gallops up out of the distance and stops
 * behind its rider, tosses its horns, stamps, and rice springs up ripe on
 * both sides.
 *
 * Seconds: far away at 0, there by 0.62, the hoof comes down at 0.92, the
 * rice is up by 1.4; all of it fades from 2.
 */
const LENGTH = 2.4;
const THERE = 0.62,
  STAMP = 0.92;
/** When it breaks out of the dust it kicked up. */
const OUT = 0.1;
/** Where its hoof comes down: the ring runs out, and the rice up, from here. */
const HOOF = { x: 52, y: 0 };
/** Where it is first seen, and how small. */
const FAR = { x: -84, y: -44, size: 0.34 };
const DUST = { ink: 0xa77b3c, base: 0xf6dfa8, lit: 0xfff6d8 };

/** Puffs its hooves throw up, each left where it was. */
function dust(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const from = (THERE * (i + 0.6)) / n,
      k = span(t, from, from + 0.42);
    if (k <= 0 || k >= 1) continue;
    const near = easeOut(from / THERE),
      size = mix(FAR.size, 1, near),
      c = {
        x: mix(FAR.x, 0, near) - 66 * size - 20 * k * (1 + hash(i)),
        y: mix(FAR.y, 0, near) - 5 - 9 * k,
      },
      r = mix(7, 17, easeOut(k)) * size,
      shape = (grow: number, dy: number) =>
        billow(r * grow, r * 0.8 * grow, i, { n: plain ? 14 : 22 }).map((p) =>
          s.at({ x: Math.max(-141, c.x + p.x), y: c.y + p.y + dy }),
        );
    const a = Math.min(1, (1 - k) * 2.2);
    g.fillStyle(DUST.ink, 0.75 * a).fillPoints(shape(1.12, 0), true);
    g.fillStyle(DUST.base, a).fillPoints(shape(1, 0), true);
    g.fillStyle(DUST.lit, a).fillPoints(shape(0.62, -r * 0.2), true);
  }
}

/** The cloud far off that it gallops out of: up at once, and left behind. */
function farDust(g: G, s: Stage, t: number, plain: boolean) {
  const grown = easeOut(span(t, 0, OUT)),
    thin = 1 - smoothstep(0.2, 0.46, t);
  if (grown <= 0 || thin <= 0) return;
  const pen = faded(g, thin),
    puffs = [
      [-26, -11, 21],
      [24, -13, 22],
      [0, -20, 23],
      [-2, -6, 20],
    ],
    draw = (tone: number, grow: number, dy: number) => {
      pen.fillStyle(tone);
      for (const [i, [x, y, r]] of puffs.entries())
        pen.fillPoints(
          billow(r * grow * grown, r * 0.82 * grow * grown, i + 3, {
            roll: t * 3,
            n: plain ? 16 : 26,
          }).map((p) =>
            s.at({ x: FAR.x + x + p.x, y: FAR.y + y + dy + p.y - 8 * t }),
          ),
          true,
        );
    };
  draw(DUST.ink, 1.09, 0);
  draw(DUST.base, 1, 0);
  draw(DUST.lit, 0.66, -4);
}

/** The stamp's rings on the floor, like the rings on a drum. */
function drumRings(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  for (const late of plain ? [0] : [0, 0.1, 0.2]) {
    const k = span(t, STAMP + late, STAMP + late + 0.55);
    if (k <= 0 || k >= 1) continue;
    const r = mix(12, 82, easeOut(k)),
      c = s.at(HOOF);
    g.lineStyle(
      mix(4.4, 1.4, k) * s.u,
      0xffd65a,
      Math.sin(Math.PI * k ** 0.6),
    ).strokePoints(arc(c, r * s.u, r * flat * s.u, 0, TAU, 40), true, true);
  }
}

export const GOLDEN_BUFFALO: DrawnEntrance = {
  length: LENGTH,
  still: 1.5,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _front, flat = 0.42, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      stay = 1 - smoothstep(2, LENGTH, t),
      g = faded(under, stay),
      near = easeOut(span(t, OUT, THERE)),
      run = 1 - smoothstep(THERE - 0.14, THERE + 0.06, t),
      gait = t * 21,
      size = mix(FAR.size, 1, near),
      hop = 3 * run * Math.abs(Math.sin(gait * 0.5)),
      // It leans back as it stops, then settles.
      brake = 0.045 * life(t, THERE - 0.12, THERE, THERE + 0.02, THERE + 0.22),
      foot = { x: mix(FAR.x, -4, near), y: mix(FAR.y, -7, near) },
      body: Body = {
        u: s.u * size,
        at: (dx, dy) =>
          s.at({
            x: foot.x + (dx * Math.cos(brake) + dy * Math.sin(brake)) * size,
            y: foot.y + (dy - dx * Math.sin(brake) * 0.6) * size - hop * size,
          }),
      },
      rear = life(t, STAMP - 0.3, STAMP - 0.17, STAMP - 0.06, STAMP),
      toss =
        0.2 * life(t, STAMP - 0.02, STAMP + 0.05, STAMP + 0.1, STAMP + 0.34) +
        0.03 * Math.sin(t * 3);
    softPool(
      g,
      s,
      { x: 0, y: 2, w: 196, flat },
      0xffc848,
      0.5 * smoothstep(STAMP, STAMP + 0.3, t),
      plain ? 5 : 12,
    );
    drumRings(g, s, t, flat, plain);
    dust(g, s, t, plain);
    contactShadow(
      g,
      s,
      { x: foot.x - 8 * size, y: foot.y, w: 164 * size },
      0.75 * smoothstep(OUT, 0.3, t),
    );
    const pose: Pose = {
      gait,
      run,
      paw: rear,
      toss,
      glow: smoothstep(STAMP, STAMP + 0.2, t),
    };
    // Solid from the first: it comes out from behind its own dust.
    if (t > OUT * 0.8) drawBuffaloBody(g, body, pose, plain);
    drawRice(g, s, t - STAMP - 0.04, HOOF.x, plain);
    // Its head hangs over the rice.
    if (t > OUT * 0.8) drawBuffaloHead(g, body, pose, plain);
    farDust(g, s, t, plain);
  },
};
