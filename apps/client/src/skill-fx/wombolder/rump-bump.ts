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
      rim = (r: number, wide: number): Pt[] =>
        Array.from({ length: 13 }, (_, i) =>
          onRing(
            x,
            foot,
            r * (0.94 + 0.1 * hash(i * 3 + r)),
            angle + (i / 6 - 1) * half * wide,
          ),
        );
    // The floor it was scraped off: bare earth, rough at both ends.
    fx.floorSolid
      .fillStyle(tones.shade, 0.5 * fade)
      .fillPoints([...rim(d, 0.96), ...rim(34, 0.7).reverse()], true);
    // The roll: highest in the middle, lower the further it goes.
    const high = (24 - 8 * out) * pop(clamp01(ms / 45 + (fx.reduced ? 1 : 0))),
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
            y: p.y - h - 7 - (lean ? 0 : 3),
          },
          2.2,
          TURF,
          fade,
        );
    }
  });
}

export const rumpBump: MoveFx = { cast: shove, hit: clodHit };
