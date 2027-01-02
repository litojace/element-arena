import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import type { Rest } from "../../battle/cover-order";
import { hash, shotOn, type Follow, type G, type Shot } from "../../fx-kits";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import { leftBurnt } from "../../fire/left-burnt";
import { SCORCH } from "../../floor-marks/looks/fire";
import { fireTones, type FireTones } from "../../fire/tones";
import { flameTongue, flare } from "../../ultimate-fx/flames";
import { edgeLeft, floorEdge } from "../../ultimate-fx/floor-edge";
import { floorArc, onRing } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { scorched } from "../scorched";
import { charcoal, type Lump } from "./charcoal";
import { tailKindles, tailTip } from "./launch";

/**
 * Pyranda · Hot Coals: a bed of charcoal raked out on the floor. The lumps
 * drop in one after the other like popcorn; on every beat (when it burns)
 * they flare and low flames stand up. One by one they go grey, so how much
 * longer it lasts can be seen, and at the end they are ash.
 */
const COALS = 27,
  /** All of them are down by then, and each falls this long (s). */
  THROWN = 0.24,
  FALLS = 0.13,
  BEAT = 0.3,
  GOES = 480,
  /** How far out they scorch the floor, of their radius. */
  BURNT = 0.84;
const ASH = 0x8d8280,
  BED = 0x241619;

interface Coal extends Lump {
  /** When it lands (s), and the share of the bed's life it greys at. */
  lands: number;
  greys: number;
}
/** The bed: evenly spread, each a little out of its place. */
export function rakedOut(z: Zone): Coal[] {
  return Array.from({ length: COALS }, (_, i) => {
    const s = z.id * 7 + i * 3.7,
      p = onRing(
        z.x,
        z.y,
        z.radius * 0.88 * Math.sqrt((i + 0.4 + 0.5 * hash(s)) / COALS),
        i * 2.39996 + z.id,
      );
    return {
      ...p,
      r: 8.5 + 5 * hash(s + 1),
      turn: hash(s + 2) * 6,
      seed: s,
      flat: 0.74,
      lands: FALLS + (THROWN - FALLS) * hash(s + 3),
      greys: 0.3 + 0.55 * hash(s + 4),
    };
  }).sort((a, b) => a.y - b.y);
}

/** A coal where it comes to rest, and where that is. */
interface Laid extends Coal {
  lies: Rest;
}
/** How far apart they lie, a share of the bed's radius: as rakedOut does. */
const APART = 0.88 * Math.sqrt(Math.PI / COALS);
/**
 * The bed as it lies here. What falls on a block lies on its top, which is
 * smaller than the floor it stands on: only as many as lie there as far apart
 * as the others do on the floor.
 */
export function laidOut(fx: Pick<Fx, "resting">, coals: Coal[], r: number) {
  const onTop: Rest[] = [];
  return coals.flatMap((c): Laid[] => {
    const lies = fx.resting(c, c.r);
    if (lies.up) {
      if (onTop.some((o) => Math.hypot(o.x - lies.x, o.y - lies.y) < APART * r))
        return [];
      onTop.push(lies);
    }
    return [{ ...c, x: lies.x, y: lies.y, lies }];
  });
}
/** On a block its top, else part of the floor people walk on. */
const layerOf = (fx: Fx, { lies }: Laid) =>
  lies.up ? fx.restLayer(lies) : fx.ground;

/** The floor under them: ash with the rake's furrows in it. */
function bed(fx: Fx, z: Zone, tones: FireTones, warm: number, alpha: number) {
  const g = fx.ground,
    r = z.radius;
  g.fillStyle(BED, 0.5 * alpha).fillEllipse(z.x, z.y, r * 2, r * 2, 56);
  g.fillStyle(tones.deep, 0.3 * warm * alpha).fillEllipse(
    z.x,
    z.y,
    r * 1.66,
    r * 1.66,
    40,
  );
  for (let i = 1; i <= 4; i++) {
    const at = (0.2 + 0.19 * i) * r,
      from = z.id + i * 1.9;
    floorArc(g, z.x, z.y, at, from, from + 4.2, 5, BED, 0.55 * alpha);
    floorArc(g, z.x, z.y - 2, at, from, from + 4.2, 1.6, ASH, 0.5 * alpha);
  }
}

const edge = (fx: Fx, z: Zone, tones: FireTones, alpha: number) =>
  floorEdge(
    fx,
    z.x,
    z.y,
    z.radius,
    { width: 3.5, color: tones.body, ink: tones.ink },
    alpha,
  );

const beds = drawnMemory<Zone, Coal[]>(
  (z) => String(z.id),
  rakedOut,
  (scene, z, coals) => {
    const fx = fxFor(scene),
      tones = fireTones(z.color, "coals");
    leftBurnt(fx, SCORCH, tones, { x: z.x, y: z.y, r: z.radius * BURNT });
    shotOn(scene)(GOES, (k) => {
      const heat = edgeLeft((k * GOES) / 1000),
        left = 1 - smoothstep(0.3, 1, k);
      bed(fx, z, tones, heat, left);
      for (const c of laidOut(fx, coals, z.radius))
        charcoal(layerOf(fx, c), c, 0.6 * heat, 1, tones, left);
      edge(fx, z, tones, heat);
      fx.glow(z.x, z.y, z.radius * 0.75, tones.body, 0.2 * heat, true);
    });
  },
);

function burning(g: G, z: Zone, progress: number) {
  const fx = fxFor(g.scene),
    a = z.ability,
    tones = fireTones(z.color, "coals"),
    every = a.tickInterval ?? 0.5,
    age = progress * (a.duration || 4),
    turn = Math.floor(age / every),
    beat = age % every,
    swell = smoothstep(0, 0.07, beat) * (1 - smoothstep(0.1, BEAT, beat)),
    shows = Math.min(1, age / 0.06),
    coals = laidOut(fx, beds.of(g.scene, z), z.radius);
  fx.essential(() => {
    bed(fx, z, tones, 0.7 + 0.5 * swell, shows);
    edge(fx, z, tones, shows);
    for (const c of coals) {
      const falls = fx.reduced ? 1 : (age - c.lands + FALLS) / FALLS;
      if (falls <= 0) continue;
      const down = falls >= 1,
        grey = smoothstep(c.greys - 0.12, c.greys + 0.12, progress),
        breath = fx.reduced ? 0 : 0.15 * Math.sin(age * 3 + c.seed);
      charcoal(
        down ? layerOf(fx, c) : fx.solid,
        down
          ? c
          : {
              ...c,
              y: c.y - 130 * (1 - falls),
              turn: c.turn + falls * 3,
            },
        (0.95 + breath) * (1 - 0.45 * grey) + 0.8 * swell,
        0.8 * grey,
        tones,
      );
    }
  });
  fx.glow(z.x, z.y, z.radius * 0.75, tones.body, 0.2 + 0.2 * swell, true);
  // Low flames stand up between them on the beat, never the same ones twice.
  const { tall, alpha } = flare(beat, 0.09, 0.2, 0.46);
  if (alpha > 0 && age > THROWN)
    for (let i = 0; i < (fx.lavish ? 8 : 4); i++) {
      const c = coals[(turn * 5 + i * 7) % coals.length];
      flameTongue(
        fx.restLayer(c.lies),
        c.x,
        c.y + 2,
        7,
        (24 + 12 * hash(turn + i)) * tall,
        fx.reduced ? i : beat * 11 + i * 2,
        alpha,
        { tones, seed: i },
      );
    }
  if (fx.lavish)
    fx.trail(`coal-embers${z.id}`, 0.16, () => {
      const c = coals[Math.floor(Math.random() * coals.length)];
      fx.burst({
        x: c.x,
        y: c.y,
        z: 6,
        count: 1,
        kind: "ember",
        color: [tones.gold, tones.body],
        speed: [8, 30],
        up: [50, 120],
        life: [0.5, 0.9],
        size: [1.1, 1.8],
        grav: -20,
      });
    });
}

/** A handful of them off her tail, tumbling ahead. */
const TOSSED = 260;
function tossed(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = fireTones(color, "coals"),
    from = tailTip(at, x, y);
  tailKindles(scene, x, y, angle, color, shot, at);
  if (fx.reduced) return;
  shot(TOSSED, (k) => {
    // Behind her: tossed down the court, they would cross her eyes.
    const g = fx.stand((at?.() ?? { y }).y - 2);
    for (let i = 0; i < 5; i++) {
      const way = angle + (i - 2) * 0.16,
        far = (85 + 45 * hash(i * 3)) * k;
      charcoal(
        g,
        {
          x: from.x + Math.cos(way) * far,
          y: from.y + Math.sin(way) * far - 70 * 4 * k * (1 - 0.7 * k) * 0.6,
          r: 6 + 3 * hash(i),
          turn: i + k * 9,
          seed: i * 5,
        },
        1.4,
        0,
        tones,
        smoothstep(0, 0.1, k) * (1 - smoothstep(0.7, 1, k)),
      );
    }
  });
}

export const hotCoals: MoveFx = {
  cast: tossed,
  zone: burning,
  hit: scorched(2, "coals"),
};
