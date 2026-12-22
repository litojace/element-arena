import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { ease, type G, type Shot } from "../../fx-kits";
import { rounded } from "../../ultimate-fx/rounded";
import type { Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { coldOf, letOut, soot, type ColdTones } from "./cold-flame";

/**
 * Lantern Wisp: a drop of cold fire let out of the lantern. A round bright
 * head and one tail that curls behind it like a comma; it bursts in curved
 * scraps of its skin.
 */
const JOINTS = 7;

/** The wisp at (x, y), heading `dir`. */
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
    at = (back: number, side: number): Pt => ({
      x: x - cos * back - sin * side,
      y: y - sin * back + cos * side,
    }),
    // The tail: narrower and swinging wider the further back.
    spine = Array.from({ length: JOINTS }, (_, i) => {
      const s = i / (JOINTS - 1);
      return {
        back: r * 0.3 + r * 3.1 * s,
        off: Math.sin(seconds * 17 - s * 4.4) * r * 0.62 * s * swim,
        half: r * 0.86 * (1 - s) ** 0.8,
      };
    }),
    body = (grow: number, share: number) => {
      const kept = spine.map((j) => ({ ...j, back: j.back * share }));
      return rounded(
        [
          at(-r * 0.95 * share - grow, 0),
          at(-r * 0.6 * share, r * 0.72 * share + grow),
          ...kept.map((j) => at(j.back, j.off + j.half * share + grow)),
          ...kept
            .map((j) => at(j.back, j.off - j.half * share - grow))
            .reverse(),
          at(-r * 0.6 * share, -r * 0.72 * share - grow),
        ],
        1,
      );
    };
  g.fillStyle(tones.ink, 1).fillPoints(body(2, 1), true);
  g.fillStyle(tones.flame, 1).fillPoints(body(0, 1), true);
  g.fillStyle(tones.light, 1).fillPoints(body(-r * 0.12, 0.72), true);
  g.fillStyle(tones.bone, 1).fillCircle(x - r * 0.24, y - r * 0.34, r * 0.24);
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
    fx.solid,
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
