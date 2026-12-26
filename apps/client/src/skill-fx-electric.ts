import { BOLT_BURN } from "./floor-marks/looks/lightning";
import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { fxFor } from "./fx-engine";
import type { FxKit } from "./fx-kits";
import { electromagnet } from "./ultimate-fx/electromagnet";
/**
 * What still wears the electric element's shared drawings: the jump drill's
 * grid, the spark trail and a plain electric hit. Voltkit's and Coilemur's own
 * moves are in skill-fx/.
 */
type G = Phaser.GameObjects.Graphics;
const TAU = Math.PI * 2;
const WHITE = 0xffffff;
const PALE = 0xfff6c2;
const BLUE = 0x9fe8ff;
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

// ───────────── Practice Grid (free practice's jump drill) ─────────────
export function stormGrid(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    c = z.color,
    r = z.radius,
    x = z.x,
    y = z.y,
    fade = progress > 0.85 ? (1 - progress) / 0.15 : 1,
    born = Math.min(1, progress / 0.06),
    seed = Math.floor(now / 90) + z.id;
  // The strike that lays the grid: a bolt from the sky, once.
  if (progress < 0.07) {
    const k = progress / 0.07;
    fx.bolt(x + 20, y - 520, x, y, WHITE, {
      width: 5 * (1 - k) + 1,
      jag: 0.12,
      branches: 3,
      seed: z.id * 5,
    });
    fx.glow(x, y, r * 2.2 * (1 - k * 0.5), PALE, 1 - k);
    fx.trail(`zs${z.id}`, 999, () => {
      fx.burst({
        x,
        y,
        count: 34,
        kind: "spark",
        color: [c, WHITE, PALE],
        speed: [120, 420],
        up: [120, 420],
        life: [0.35, 0.8],
        size: [1.2, 2],
        grav: 1000,
        drag: 1.5,
      });
      fx.mark({ look: BOLT_BURN, x, y, r: r * 0.45, life: 4.6 });
      fx.shake(140, 0.003);
    });
  }
  // Charged floor: dark base, glowing lattice and a live rim.
  g.fillStyle(0x0d1430, 0.28 * fade * born).fillEllipse(
    x,
    y,
    r * 2,
    r * 2 * 0.82,
  );
  fx.glow(x, y, r * 1.15, c, 0.22 * fade, true);
  const sq = 0.82,
    lines = 6;
  fx.floor.lineStyle(1.5, c, 0.38 * fade * born);
  for (let i = 1; i < lines; i++) {
    const o = -r + (2 * r * i) / lines,
      h = Math.sqrt(Math.max(0, r * r - o * o));
    fx.floor.lineBetween(x + o, y - h * sq, x + o, y + h * sq);
    fx.floor.lineBetween(x - h, y + o * sq, x + h, y + o * sq);
  }
  // Current pulses running along the lattice.
  for (let i = 0; i < 8; i++) {
    const row = (i % (lines - 1)) + 1,
      o = -r + (2 * r * row) / lines,
      h = Math.sqrt(Math.max(0, r * r - o * o)),
      t = ((now / 700 + hash(z.id + i)) % 1) * 2 - 1,
      vertical = i % 2 === 0;
    const px = vertical ? x + o : x + t * h,
      py = vertical ? y + t * h * sq : y + o * sq;
    fx.floor.fillStyle(WHITE, 0.85 * fade).fillCircle(px, py, 2.2);
    fx.glow(px, py, 16, c, 0.6 * fade, true);
  }
  fx.floor.lineStyle(3, c, 0.8 * fade).strokeEllipse(x, y, r * 2, r * 2 * sq);
  // Six pylons on the rim, arcing to each other and into the field.
  const nodes = Array.from({ length: 6 }, (_, i) => {
    const a = (i * TAU) / 6 + now / 2400;
    return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * sq };
  });
  for (const n of nodes) {
    fx.glow(n.x, n.y, 22, c, 0.75 * fade, true);
    fx.floor.fillStyle(WHITE, 0.9 * fade).fillCircle(n.x, n.y, 3);
  }
  for (let i = 0; i < 3; i++) {
    const a = Math.floor(hash(seed + i) * 6),
      b = hash(seed - i) > 0.5 ? (a + 1) % 6 : (a + 3) % 6;
    fx.bolt(nodes[a].x, nodes[a].y, nodes[b].x, nodes[b].y, c, {
      width: 1.8,
      jag: 0.25,
      seed: seed + i * 11,
      alpha: fade,
      onFloor: true,
    });
  }
  // Static lifting off the ground.
  fx.trail(`zm${z.id}`, 0.05, () => {
    const a = Math.random() * TAU,
      d = Math.sqrt(Math.random()) * r;
    fx.burst({
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d * sq,
      count: 1,
      kind: "mote",
      color: [c, BLUE, WHITE],
      speed: [0, 15],
      up: [40, 110],
      life: [0.5, 1],
      size: [1, 1.8],
      drag: 1.5,
    });
  });
}

/** A flash where Coilemur's current leaves it. */
export function electricCast(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: (ms: number, draw: (k: number) => void) => void,
) {
  const fx = fxFor(scene),
    mx = x + Math.cos(angle) * 26,
    my = y - 14 + Math.sin(angle) * 26;
  fx.burst({
    x: mx,
    y: my + 14,
    z: 14,
    count: 4,
    kind: "spark",
    color: [color, WHITE],
    angle,
    spread: 0.6,
    speed: [120, 260],
    up: [20, 140],
    life: [0.15, 0.35],
    size: [1, 1.6],
    grav: 900,
  });
  shot(120, (k) => {
    fx.glow(mx, my, 24 * (1 - k * 0.4), color, 0.9 * (1 - k));
    fx.glow(mx, my, 10, WHITE, 1 - k);
  });
}

/** Electric hit: arcs crawl over the target and sparks bounce off the floor. */
export function electricHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: (ms: number, draw: (k: number) => void) => void,
) {
  const fx = fxFor(scene),
    cy = y - 18;
  fx.burst({
    x,
    y,
    z: 18,
    count: 12,
    kind: "spark",
    color: [color, WHITE],
    speed: [80, 300],
    up: [60, 260],
    life: [0.25, 0.55],
    size: [1, 1.6],
    grav: 1000,
    drag: 2,
  });
  shot(fx.reduced ? 140 : 360, (k) => {
    fx.glow(x, cy, 40 * (1 - k * 0.5), color, 0.8 * (1 - k));
    fx.glow(x, cy, 14, WHITE, Math.max(0, 1 - k * 2.5));
    const seed = Math.floor((k * 360) / 45);
    for (let i = 0; i < 3; i++) {
      const a0 = hash(seed + i) * TAU,
        a1 = a0 + 1.4 + hash(seed - i) * 1.6;
      fx.bolt(
        x + Math.cos(a0) * 24,
        cy + Math.sin(a0) * 26,
        x + Math.cos(a1) * 24,
        cy + Math.sin(a1) * 26,
        color,
        { width: 1.5, jag: 0.4, depth: 3, seed: seed + i * 3, alpha: 1 - k },
      );
    }
  });
}

/**
 * Spark Trail: a crackling line along where Coilemur has been, brightest
 * where it was laid last and fading as each stretch runs out.
 */
function sparkTrail(g: G, z: Zone, _progress: number, now: number) {
  const fx = fxFor(g.scene),
    pts = z.points ?? [],
    c = z.color,
    fadeFor = z.ability.trail?.fade ?? 1.5,
    newest = pts.length ? pts[pts.length - 1].t : 0,
    seed = Math.floor(now / 80) + z.id;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      life = Math.max(0, 1 - (newest - b.t) / fadeFor);
    fx.floor
      .lineStyle(10, 0x0d1430, 0.25 * life)
      .lineBetween(a.x, a.y, b.x, b.y);
    fx.floor.lineStyle(5, c, 0.55 * life).lineBetween(a.x, a.y, b.x, b.y);
    if (i % 2 === 0)
      fx.bolt(a.x, a.y - 4, b.x, b.y - 4, BLUE, {
        width: 1.6 + life,
        jag: 0.35,
        branches: 0,
        seed: seed + i,
        alpha: life,
      });
  }
  const head = pts[pts.length - 1];
  if (head) fx.glow(head.x, head.y, 22, PALE, 0.5);
  // Sparks jump off the live wire, and it leaves a scorched line behind.
  if (pts.length > 1) {
    fx.trail(`st-spark${z.id}`, 0.05, () => {
      const q = pts[(Math.random() * pts.length) | 0];
      fx.burst({
        x: q.x,
        y: q.y,
        z: 4,
        count: 2,
        kind: "spark",
        color: [WHITE, BLUE, PALE],
        speed: [40, 140],
        up: [80, 220],
        life: [0.25, 0.5],
        size: [0.8, 1.4],
        grav: 1050,
        bounce: 0.4,
      });
    });
    fx.trail(`st-scorch${z.id}`, 0.2, () =>
      fx.mark({
        look: BOLT_BURN,
        x: head!.x,
        y: head!.y,
        r: 14,
      }),
    );
  }
}

export const electricKit: FxKit = {
  zone: {
    "practice-grid": stormGrid,
    "spark-trail": sparkTrail,
    electromagnet,
  },
  cast: {
    "spark-trail": electricCast,
  },
  hit: { electric: electricHit },
};
