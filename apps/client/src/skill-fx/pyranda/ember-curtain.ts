import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { ease, shotOn, type Follow, type G, type Shot } from "../../fx-kits";
import { floorLane } from "../../fx-bits/floor-lane";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import { leftBurnt } from "../../fire/left-burnt";
import { SINGED } from "../../floor-marks/looks/fire";
import { fireTones, type FireTones } from "../../fire/tones";
import { flameTongue, flare } from "../../ultimate-fx/flames";
import { edgeLeft } from "../../ultimate-fx/floor-edge";
import { footShade, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { scorched } from "../scorched";
import { bamboo, norenStrip } from "./noren";

/**
 * Pyranda · Ember Curtain: a split shop curtain on a bamboo rod, across her
 * aim, that shots burn up on. Its hem is on fire all the while and eats its
 * way up the cloth: what is left of the cloth is the time that is left.
 */
const STRIPS = 6,
  /** The rod over the floor, and the cloth's length to begin with. */
  ROD = 62,
  CLOTH = 50,
  /** How much of the cloth its fire has eaten when the time is up. */
  EATEN = 0.42,
  /** The gap between two strips, a share of a strip at either side. */
  SPLIT = 0.035,
  /** The floor line, against the middle of a fighter standing on it. */
  FLOOR = 12,
  /** As thick as the server's curtain (simulation.ts, onScreen). */
  THICK = 28,
  DROPS = 0.18,
  GOES = 380;

/** A point `t` (-1..1) along it, on the floor: its true length. */
const along = (z: Zone, t: number): Pt => ({
  x: z.x + Math.cos(z.angle ?? 0) * z.radius * t,
  y: z.y + Math.sin(z.angle ?? 0) * z.radius * t + FLOOR,
});

/** How much of the cloth shows at `p`: little of it before a fighter. */
function clearOf(fx: Fx, p: Pt) {
  let shows = 1;
  for (const f of fx.fighters()) {
    const beside = Math.abs(f.x - p.x) / 44,
      behind = p.y - FLOOR - f.y;
    if (behind < -6 || behind > ROD) continue;
    shows = Math.min(shows, 0.42 + 0.58 * smoothstep(0.7, 1.3, beside));
  }
  return shows;
}

/**
 * How it hangs for the way it runs. Across the screen it falls straight down
 * from a high rod. The more it runs up the screen, the more its heat blows it
 * out, away from her, so its face is seen and not its edge; rod and hem then
 * lie on the two sides of the floor it burns.
 */
function hung(angle: number) {
  const away = Math.sin(angle),
    end = Math.abs(away);
  return {
    side: -away * THICK * 0.46,
    rod: ROD - 24 * end,
    drop: { x: away * THICK, y: CLOTH * (1 - end) + 18 * end },
  };
}

/** How it hangs now. */
interface Hangs {
  /** 0 rolled up on the rod, 1 let down. */
  down: number;
  /** How much its fire has left of it. */
  left: number;
  alpha: number;
}
function curtain(
  fx: Fx,
  z: Zone,
  { down, left, alpha }: Hangs,
  tones: FireTones,
) {
  const { side, rod, drop } = hung(z.angle ?? 0),
    now = fx.reduced ? 0 : fx.time,
    up = rod * (0.55 + 0.45 * down),
    lifted = (t: number): Pt => {
      const p = along(z, t);
      return { x: p.x + side, y: p.y - up };
    };
  for (const t of [-1, 1]) {
    const foot = along(z, t);
    foot.x += side;
    footShade(fx, foot.x, foot.y, 13, 0.9 * alpha);
    bamboo(fx.stand(foot.y), foot, lifted(t), 5, alpha);
  }
  for (let i = 0; i < STRIPS; i++) {
    const at = (u: number) => ((i + u) / STRIPS) * 2 - 1,
      mid = along(z, at(0.5)),
      g = fx.stand(mid.y),
      [p, q] = [lifted(at(SPLIT)), lifted(at(1 - SPLIT))],
      long = down * left,
      swing = 4 * Math.sin(now / 310 + i * 1.3) + 2 * Math.sin(now / 170 + i),
      ahead = p.x < q.x || (p.x === q.x && p.y < q.y);
    fx.hidesShots({
      ...mid,
      half: Math.abs(p.x - q.x) / 2 + Math.abs(drop.x * long) + 3,
      high: up,
    });
    norenStrip(
      g,
      {
        from: ahead ? p : q,
        to: ahead ? q : p,
        drop: { x: drop.x * long, y: drop.y * long },
        sway: { x: swing * long, y: 0 },
        seed: z.id + i * 11,
      },
      now / 85,
      tones,
      clearOf(fx, mid),
      alpha,
    );
    bamboo(g, lifted(at(0)), lifted(at(1)), 4.5, alpha);
  }
}

/** The floor it stands on: as long and as thick as it burns. */
const strip = (fx: Fx, z: Zone, tones: FireTones, alpha: number) =>
  floorLane(
    fx,
    { from: along(z, -1), to: along(z, 1), width: THICK, color: tones.body },
    0.24 * alpha,
    alpha,
  );

const curtains = drawnMemory<Zone, null>(
  (z) => String(z.id),
  () => null,
  // Its time is up: the fire takes what is left, up to the rod.
  (scene, z) => {
    const fx = fxFor(scene),
      tones = fireTones(z.color, "coals");
    leftBurnt(fx, SINGED, tones, {
      ...along(z, -1),
      r: THICK,
      angle: z.angle ?? 0,
      long: z.radius * 2,
    });
    shotOn(scene)(GOES, (k) => {
      strip(fx, z, tones, edgeLeft((k * GOES) / 1000));
      curtain(
        fx,
        z,
        {
          down: 1,
          left: (1 - EATEN) * (1 - ease(Math.min(1, k / 0.7))),
          alpha: 1 - smoothstep(0.5, 1, k),
        },
        tones,
      );
    });
  },
);

function hanging(g: G, z: Zone, progress: number) {
  const fx = fxFor(g.scene),
    tones = fireTones(z.color, "coals"),
    age = progress * (z.ability.duration || 3);
  curtains.of(g.scene, z);
  fx.essential(() => {
    strip(fx, z, tones, Math.min(1, age / 0.06));
    curtain(
      fx,
      z,
      {
        down: fx.reduced ? 1 : ease(Math.min(1, age / DROPS)),
        left: 1 - EATEN * progress,
        alpha: Math.min(1, age / 0.06),
      },
      tones,
    );
  });
  // Burnt threads drop off the hem.
  if (fx.lavish)
    fx.trail(`noren${z.id}`, 0.09, () => {
      const p = along(z, Math.random() * 2 - 1);
      fx.burst({
        x: p.x,
        y: p.y,
        z: 20,
        count: 1,
        kind: "ember",
        color: [tones.gold, tones.body],
        speed: [10, 40],
        up: [10, 70],
        life: [0.4, 0.8],
        size: [1.2, 2],
        grav: 160,
      });
    });
}

/** The cast: fire runs out along the floor both ways, to its two ends. */
const RUNS = 300;
function unrolls(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  _at?: Follow,
) {
  const fx = fxFor(scene),
    tones = fireTones(color, "coals"),
    ahead = a.screen?.distance ?? 90,
    half = (a.screen?.length ?? 240) / 2,
    mid = {
      x: x + Math.cos(angle) * ahead,
      y: y + Math.sin(angle) * ahead + FLOOR,
    };
  shot(RUNS, (k) => {
    const { tall, alpha } = flare(k, 0.12, 0.5);
    for (const side of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const far = side * half * Math.max(0, ease(k) - i * 0.13),
          p = {
            x: mid.x - Math.sin(angle) * far,
            y: mid.y + Math.cos(angle) * far,
          };
        flameTongue(
          fx.stand(p.y + 1),
          p.x,
          p.y + 3,
          11 - 1.6 * i,
          (44 - 8 * i) * tall,
          fx.reduced ? i : k * 9 + i,
          alpha,
          { tones, seed: i },
        );
      }
  });
}

export const emberCurtain: MoveFx = {
  cast: unrolls,
  zone: hanging,
  hit: scorched(3, "coals"),
};
