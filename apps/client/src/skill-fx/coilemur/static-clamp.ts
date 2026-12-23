import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import {
  ARC,
  boltTones,
  currentLine,
  drawCurrent,
  drawSpurs,
} from "../../fx-bits/current";
import type { Follow, Shot } from "../../fx-kits";
import { landmark } from "../../fx-bits/landmarks";
import { hold } from "../../ultimate-fx/held";
import type { Pt } from "../../ultimate-fx/lightning";
import { SQ, footShade } from "../../ultimate-fx/solids";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import type { MoveFx } from "../move";
import { COPPER, drawCable, drawSpring, type Metal } from "./hardware";
import {
  NEGATIVE,
  POSITIVE,
  cableEnd,
  drawClip,
  type Clip,
} from "./jumper-clip";
import { looped } from "./looped";

/**
 * Coilemur · Static Clamp: two jumper clips, red and black, bite an enemy. A
 * heating coil hangs between them and glows from both ends to the middle;
 * when the two meet, it goes off and the current jumps to those nearby.
 */
const FEET = WORLD_ART.fighterFeet;
const SNAPS = 240;

function snap(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    spread = Math.acos(a.arc ?? 0.35);
  shot(SNAPS, (k) => {
    const me = at?.() ?? { x, y },
      // The clank is at the very start: they are shut within 60 ms.
      shut = fx.reduced ? 1 : smoothstep(0, 0.2, k),
      alpha = smoothstep(0, 0.08, k) * (1 - smoothstep(0.4, 1, k)),
      from = landmark(at, "coilemur", "tail") ?? me,
      far = a.range * 0.68;
    fx.floorSolid
      .fillStyle(color, 0.16 * (1 - smoothstep(0.3, 1, k)))
      .slice(me.x, me.y, a.range, angle - spread, angle + spread)
      .fillPath();
    for (const side of [-1, 1]) {
      const way = angle + side * (0.17 + 0.75 * (1 - shut)),
        clip: Clip = {
          x: me.x + Math.cos(way) * far,
          y: me.y + Math.sin(way) * far,
          angle: way - side * 0.5,
          open: 1 - shut,
          tones: side < 0 ? POSITIVE : NEGATIVE,
        },
        end = cableEnd(clip);
      drawCable(
        // Behind Coilemur, clear of its face.
        fx.stand(me.y - 2),
        slack(from, end, 12),
        3,
        side < 0 ? POSITIVE : NEGATIVE,
        alpha,
      );
      drawClip(fx.solid, clip, alpha);
    }
  });
}
const slack = (a: Pt, b: Pt, sag: number, n = 10): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return {
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k + sag * 4 * k * (1 - k),
    };
  });

/** The clips on whoever wears them: how far out and down, smaller than
 * thrown, and how deep the coil hangs between them, round the feet. */
const WORN_OUT = 27,
  WORN_DOWN = 4,
  HANGS = 27;
const worn = (side: number) => ({
  angle: side < 0 ? 0.3 : Math.PI - 0.3,
  tones: side < 0 ? POSITIVE : NEGATIVE,
  size: 0.72,
});

/** The charge on whoever is clamped, held while the server keeps it. */
export interface ClampFuse {
  /** Who wears it, and where they are drawn. */
  id: string;
  x: number;
  y: number;
  /** Seconds until it goes off. */
  left: number;
}
const HOT = [COPPER.body, 0xff6a1f, 0xffc53d, 0xfff4c8];
/** The coil's metal at `heat` 0..1: copper, orange, yellow, white. */
function heated(heat: number): Metal {
  const step = Math.min(HOT.length - 1.001, heat * (HOT.length - 1)),
    i = Math.floor(step),
    body = mixColour(HOT[i], HOT[i + 1], step - i);
  return {
    body,
    lit: mixColour(body, 0xffffff, 0.6),
    shade: mixColour(body, COPPER.shade, 0.7 - 0.5 * heat),
  };
}

export function holdClampFuse(scene: Phaser.Scene, fuse: ClampFuse) {
  hold(scene, `clamp-fuse${fuse.id}`, fuse, 0.1, (fx, { held, age, gone }) => {
    const alpha = smoothstep(0, 0.06, age) * (1 - gone),
      burnt = age / Math.max(0.01, age + held.left),
      clips = [-1, 1].map((side): Clip => ({
        ...worn(side),
        x: held.x + side * WORN_OUT,
        y: held.y + WORN_DOWN,
        open: 0.25,
      })),
      [a, b] = clips.map(cableEnd),
      line = (u: number): Pt => ({
        x: a.x + (b.x - a.x) * u,
        y: a.y + (b.y - a.y) * u + 4 * HANGS * u * (1 - u),
      });
    fx.essential(() => {
      drawSpring(
        fx.solid,
        { line, turns: 7, half: [4, 4], wire: 2.6 },
        alpha,
        (u) => {
          const reach = Math.min(u, 1 - u) * 2;
          return heated(smoothstep(-0.12, 0.3, burnt * 1.15 - reach));
        },
      );
      for (const u of [burnt / 2, 1 - burnt / 2]) {
        const p = line(u);
        fx.glow(p.x, p.y, 13 + 7 * burnt, 0xff8a2b, 0.7 * alpha);
      }
    });
    for (const clip of clips) drawClip(fx.solid, clip, alpha);
  });
}

/** How far its current jumps to someone else when the data doesn't say. */
const JUMP = 200;
/** It goes off: the clips are thrown wide, the current runs to the floor. */
const GOES_OFF = 520;
/** How far behind whoever wore them the thrown clips stand: more than half
 * the step `stand` rounds to, so they are never in front. */
const BEHIND = 10;
function goesOff(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    reach = a.explosion ?? JUMP,
    tones = boltTones(color),
    seed = Math.round(x * 3 + y);
  fx.shake(120, 0.004);
  fx.decal({ kind: "scorch", x, y: y + FEET, r: 26, color, life: 2.5 });
  if (fx.lavish)
    fx.burst({
      x,
      y,
      z: 12,
      count: 8,
      kind: "debris",
      color: [COPPER.body, 0xffc53d],
      speed: [90, 240],
      up: [80, 220],
      life: [0.35, 0.6],
      size: [1.4, 2.4],
      grav: 1000,
      bounce: 0.4,
    });
  shot(GOES_OFF, (k) => {
    const strike = fadeInOut(Math.min(1, k / 0.6), 0.1, 0.4),
      now = fx.reduced ? 0 : k * GOES_OFF,
      // Its first tenth of a second is its biggest.
      kick = 1 - smoothstep(0.12, 0.34, k),
      long = 52 + 18 * kick;
    // As far as it can jump to someone else, there and gone.
    fx.essential(() => {
      const edge = fadeInOut(Math.min(1, k / 0.55), 0.12, 0.35);
      for (const [wide, tone] of [
        [4.2, tones.shade],
        [1.8, tones.lit],
      ])
        fx.floorSolid
          .lineStyle(wide, tone, 0.75 * edge)
          .strokeEllipse(x, y + FEET, reach * 2, reach * 2 * SQ, 56);
    });
    for (let i = 0; i < 5; i++) {
      const way = (i / 5) * Math.PI * 2 + (seed % 7) * 0.3,
        line = currentLine(
          {
            x: x + Math.cos(way) * 20,
            y: y + FEET + Math.sin(way) * 20 * SQ,
          },
          {
            x: x + Math.cos(way) * long,
            y: y + FEET + Math.sin(way) * long * SQ,
          },
          { now, seed: seed + i * 9, step: 11, stray: 5 },
        );
      // Along the floor, under everyone.
      drawSpurs(fx.floorSolid, line, 7, tones, strike);
      drawCurrent(
        fx.floorSolid,
        line,
        3.2,
        tones,
        strike,
        // Thick where it leaves the clips.
        (along) => 1 + 1.6 * kick * (1 - along),
      );
    }
    // Up, over and on to the floor beside them.
    const t = k * 1.5,
      fall = Math.min(0, -70 * t + 92 * t * t),
      alpha = 1 - smoothstep(0.65, 1, k);
    for (const side of [-1, 1]) {
      const cx = x + side * (WORN_OUT + 66 * Math.min(1, t / 0.7));
      footShade(fx, cx, y + FEET, 16, 0.8 * alpha);
      drawClip(
        // Behind anyone level with it: it flies past faces and lies at feet.
        fx.stand(y + FEET - BEHIND),
        {
          ...worn(side),
          x: cx,
          y: y + WORN_DOWN + fall + (FEET - 8) * Math.min(1, t),
          angle:
            worn(side).angle +
            (fx.reduced ? 0 : side * 4.4 * Math.min(1, t / 0.76)),
          open: 0.7 * (1 - k),
        },
        alpha,
      );
    }
  });
}

/** The jump to someone near: two strands crossing over and under each other. */
function jumps(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  tx: number,
  ty: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    seed = Math.round(x + ty);
  shot(320, (k) => {
    const alpha = fadeInOut(k, 0.1, 0.45),
      // Behind both, so it crosses neither face, whichever way it jumps.
      g = fx.stand(Math.min(y, ty) - 2),
      strand = (n: number) =>
        currentLine(
          { x, y: y - 8 },
          { x: tx, y: ty - 8 },
          {
            now: fx.reduced ? 0 : k * 320,
            seed: seed + n * 31,
            step: 17,
            stray: n ? -8 : 8,
            sag: -22,
          },
        );
    drawCurrent(
      g,
      strand(1),
      2.4,
      { body: ARC, lit: 0xffffff, shade: ARC },
      alpha,
    );
    drawCurrent(g, strand(0), 3.4, boltTones(color), alpha);
  });
}

export const staticClamp: MoveFx = {
  cast: snap,
  impact: goesOff,
  beam: jumps,
  hit: looped(300, 1),
};
