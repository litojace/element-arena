import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { dust } from "../../fx-bits/earth";
import { heap, soilOf } from "../../fx-bits/soil";
import { fxFor } from "../../fx-engine";
import { ease, hash, type Follow, type Shot } from "../../fx-kits";
import { clamp01, pop } from "../../skins/fx-timing";
import { leaf, onRing, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { clodHit } from "../stone-hit";

/**
 * Rump Bump: "A sturdy rump shove." The floor in front is shoved out in one
 * low roll of earth with its turf still on, to the end of the reach, and
 * slumps there.
 */
const TOTAL = 440;
/** The roll is out at the end of the reach by now (ms). */
const OUT = 170;
const TURF = 0x5cb552;

/** Half the shove, either side of the aim: the server's arc, no more. */
export const shoveHalf = (a: Ability) => Math.acos(a.arc ?? 0.15);

function shove(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = soilOf(color),
    half = shoveHalf(a),
    far = a.range * 0.86,
    heaps = fx.lavish ? 9 : 7,
    front = onRing(x0, y0 + 12, far * 0.6, angle);
  dust(fx, front.x, front.y, 4, [60, 150], {
    angle,
    spread: half * 0.7,
    size: [9, 15],
  });
  shot(TOTAL, (k) => {
    // On Wombolder while it lasts, as every melee strike is.
    const { x, y } = at?.() ?? { x: x0, y: y0 },
      foot = y + 12,
      ms = k * TOTAL,
      out = fx.reduced ? 1 : ease(clamp01(ms / OUT)),
      fade = 1 - smoothstep(0.55, 1, k),
      d = 40 + (far - 40) * out,
      /** Along the shove at `r`, drawn in by `dip` in its middle. */
      rim = (r: number, dip: number): Pt[] =>
        Array.from({ length: 13 }, (_, i) => {
          const t = i / 6 - 1;
          return onRing(
            x,
            foot,
            (r - dip * (1 - t * t)) * (0.95 + 0.08 * hash(i * 3 + dip)),
            angle + t * half * 0.94,
          );
        });
    // The floor it was scraped off: a crescent of bare earth behind the roll.
    fx.floorSolid
      .fillStyle(tones.shade, 0.5 * fade)
      .fillPoints([...rim(d, 0), ...rim(d, 40).reverse()], true);
    // The roll: low by the time it gets there, under everyone's face.
    const high = (24 - 13 * out) * pop(clamp01(ms / 45 + (fx.reduced ? 1 : 0))),
      slump = 1 - 0.45 * smoothstep(0.45, 1, k);
    for (let i = 0; i < heaps; i++) {
      const t = (i / (heaps - 1)) * 2 - 1,
        way = angle + t * half * 0.92,
        p = onRing(x, foot, d * (0.97 + 0.06 * hash(i)), way),
        h = high * (1 - 0.4 * t * t) * (0.85 + 0.3 * hash(i * 7)) * slump,
        // Wide enough to lean on its neighbours: one roll, not molehills.
        w = 22 + (2.7 * d * half) / heaps,
        g = fx.stand(p.y);
      heap(g, p, w, h, Math.cos(way) * 8 * (1 - 0.5 * out), i * 5, fade, tones);
      // A tuft of the turf that came up with it.
      if (i % 2 && fx.lavish) continue;
      for (const lean of [-6, 0, 6])
        leaf(
          g,
          { x: p.x + lean * 0.4, y: p.y - h + 3 },
          {
            x: p.x + lean + Math.cos(way) * 5,
            y: p.y - h - (lean ? 7 : 10) * (1 - 0.45 * out),
          },
          2.2,
          TURF,
          fade,
        );
    }
  });
}

export const rumpBump: MoveFx = { cast: shove, hit: clodHit };
