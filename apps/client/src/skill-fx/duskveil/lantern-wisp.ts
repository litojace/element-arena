import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { shotLayer } from "../../fx-bits/aimed";
import { fxFor } from "../../fx-engine";
import { ease, type G, type Shot } from "../../fx-kits";
import { rounded } from "../../ultimate-fx/rounded";
import type { Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { coldOf, letOut, soot, type ColdTones } from "./cold-flame";

/**
 * Lantern Wisp: a will-o'-the-wisp let out of the lantern. A bright core in a
 * round flame, its three tongues licking back from it as it flies; it bursts
 * in curved scraps of its fire.
 */
/** The tongues' tips on a wisp of 1: how far back, how far to the side, and
 * how much of a lick each has. */
const TONGUES = [
  { back: 2.3, side: 0.92, lick: 0.34 },
  { back: 3.5, side: 0, lick: 0.5 },
  { back: 2.05, side: -0.98, lick: 0.34 },
];

/** The wisp at (x, y), heading `dir`; `swim` is how much its tongues lick. */
function wisp(
  g: G,
  x: number,
  y: number,
  r: number,
  dir: number,
  seconds: number,
  swim: number,
  tones: ColdTones,
) {
  const cos = Math.cos(dir),
    sin = Math.sin(dir),
    tips = TONGUES.map((t, i): [number, number] => {
      const beat = Math.sin(seconds * 15 + i * 2.3) * t.lick * swim;
      return [t.back * (1 + 0.22 * beat), t.side + beat];
    }),
    /** The whole flame at `share` of its size, `grow` px wider all round. */
    flame = (share: number, grow: number) => {
      const at = (back: number, side: number, out: Pt): Pt => {
        const b = back * r * share + out.x * grow,
          s = side * r * share + out.y * grow;
        return { x: x - cos * b - sin * s, y: y - sin * b + cos * s };
      };
      return rounded(
        [
          at(-0.96, 0, { x: -1, y: 0 }),
          at(-0.66, 0.74, { x: -0.7, y: 0.7 }),
          at(0.1, 1.02, { x: 0, y: 1 }),
          at(0.95, 0.98, { x: 0, y: 1 }),
          at(...tips[0], { x: 1.6, y: 0.4 }),
          at(1.25, 0.42, { x: 0.8, y: 0 }),
          at(...tips[1], { x: 1.8, y: 0 }),
          at(1.2, -0.44, { x: 0.8, y: 0 }),
          at(...tips[2], { x: 1.6, y: -0.4 }),
          at(0.85, -1, { x: 0, y: -1 }),
          at(0.1, -1.02, { x: 0, y: -1 }),
          at(-0.66, -0.74, { x: -0.7, y: -0.7 }),
        ],
        2,
      );
    };
  g.fillStyle(tones.ink, 1).fillPoints(flame(1, 2), true);
  g.fillStyle(tones.flame, 1).fillPoints(flame(1, 0), true);
  g.fillStyle(tones.light, 1).fillPoints(flame(0.68, 0), true);
  g.fillStyle(0xffffff, 1).fillPoints(flame(0.36, 0), true);
}

function flight(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius * 1.05,
    dir = Math.atan2(pr.vy, pr.vx);
  fx.floorSolid
    .fillStyle(0x17132b, 0.22)
    .fillEllipse(pr.x, pr.y + 18, r * 2, r * 0.8);
  if (!fx.reduced) fx.glow(pr.x, pr.y, r * 2.1, coldOf(pr.color).flame, 0.22);
  wisp(
    shotLayer(fx, pr),
    pr.x,
    pr.y,
    r,
    dir,
    now / 1000 + pr.id,
    fx.reduced ? 0.4 : 1,
    coldOf(pr.color),
  );
}

const POPS = 260;
/** It bursts: its skin in curved scraps, falling away to the sides. */
export function wispPops(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = coldOf(color),
    r = a.radius;
  soot(fx, x, y, 2);
  shot(fx.reduced ? 160 : POPS, (k) => {
    const out = r * (0.8 + 1.5 * ease(k)),
      fade = 1 - smoothstep(0.4, 1, k);
    for (let i = 0; i < 5; i++) {
      const way = i * 1.257 + 0.4,
        cx = x + Math.cos(way) * out,
        cy = y - 4 + Math.sin(way) * out * 0.82 + 26 * k * k,
        curl = Array.from({ length: 5 }, (_, j) => {
          const s = way + (j / 4 - 0.5) * 1.1;
          return {
            x: cx + Math.cos(s) * r * 0.6 * (1 - 0.4 * k),
            y: cy + Math.sin(s) * r * 0.6 * (1 - 0.4 * k),
          };
        });
      fx.solid.lineStyle(6, tones.ink, fade).strokePoints(curl);
      fx.solid
        .lineStyle(3.2, i % 2 ? tones.flame : tones.light, fade)
        .strokePoints(curl);
    }
  });
}

export const lanternWisp: MoveFx = {
  cast: letOut(5.5),
  projectile: flight,
  hit: drawnByImpact,
  impact: wispPops,
};
