import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { dust } from "../../fx-bits/earth";
import type { StoneTones } from "../../fx-bits/stone";
import { inFrontOf } from "../../fx-bits/around";
import { shotLayer } from "../../fx-bits/aimed";
import { fxFor, type Fx } from "../../fx-engine";
import { ease, hash, type G, type Shot } from "../../fx-kits";
import { leaf, type Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";

/**
 * Bush Boomerang: a bent blade of carved wood, two bands painted on each arm,
 * turning flat above its shadow. It tears leaves off the bush where it turns
 * back, and knocks splinters off whoever it hits.
 */
const WOOD: StoneTones = {
  ink: 0x3a2413,
  stone: 0xe0a860,
  shade: 0x8a5a2e,
  pale: 0xffe0a4,
};
const LEAVES = [0x5cb552, 0x3f8a43, 0xa8e07a];
/** It flies at chest height, over its shadow. */
const HIGH = 14;
/** And where it is caught. */
const CAUGHT = -12;
/** Seen from above and in front, as everything flat is. */
const FLAT = 0.74;

/** Half the blade's outline, elbow to tip, for an arm along +x (0 to 1). */
const ARM: [number, number][] = [
  [0.02, -0.3],
  [0.45, -0.25],
  [0.85, -0.22],
  [1, -0.1],
  [1.02, 0.06],
  [0.9, 0.16],
  [0.5, 0.16],
  [0.16, 0.2],
];
/** How far each arm is bent back from straight. */
const BEND = 0.62;

/** The blade at (x, y), `long` from elbow to tip, turned by `spin`. */
function blade(
  g: G,
  x: number,
  y: number,
  long: number,
  spin: number,
  band: number,
  alpha = 1,
) {
  const put = (side: number, along: number, across: number): Pt => {
      // Mirrored, so the two arms meet in one elbow.
      const a = side * (Math.PI / 2 - BEND),
        px = along * Math.cos(a) - across * side * Math.sin(a),
        py = along * Math.sin(a) + across * side * Math.cos(a),
        // Turns round its middle, not round its elbow.
        cx = px * long - long * 0.38,
        cy = py * long;
      return {
        x: x + cx * Math.cos(spin) - cy * Math.sin(spin),
        y: y + (cx * Math.sin(spin) + cy * Math.cos(spin)) * FLAT,
      };
    },
    outline = [
      ...ARM.map(([u, v]) => put(1, u, v)),
      ...ARM.map(([u, v]) => put(-1, u, v)).reverse(),
    ];
  // The blade's thickness under it, then its lit face.
  g.fillStyle(WOOD.shade, alpha).fillPoints(
    outline.map((p) => ({ x: p.x, y: p.y + 2.6 })),
    true,
  );
  g.lineStyle(2, WOOD.ink, alpha).strokePoints(
    outline.map((p) => ({ x: p.x, y: p.y + 2.6 })),
    true,
  );
  g.fillStyle(WOOD.stone, alpha).fillPoints(outline, true);
  for (const side of [1, -1]) {
    // The painted bands, across the arm.
    for (const [from, to] of [
      [0.56, 0.66],
      [0.74, 0.8],
    ])
      g.fillStyle(band, alpha).fillPoints(
        [
          put(side, from, -0.24),
          put(side, to, -0.23),
          put(side, to, 0.15),
          put(side, from, 0.15),
        ],
        true,
      );
    g.lineStyle(1.4, WOOD.pale, 0.9 * alpha).strokePoints([
      put(side, 0.16, -0.16),
      put(side, 0.5, -0.13),
      put(side, 0.88, -0.1),
    ]);
  }
  g.lineStyle(1.6, WOOD.ink, alpha).strokePoints(outline, true);
}

/** Painted green, with the move's own colour in it. */
const bandOf = (color: number) => mixColour(LEAVES[1], color, 0.25);

function flight(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius,
    long = r * 2.35,
    // The way it is thrown decides the way it turns.
    turn = pr.vx < 0 ? -1 : 1,
    // Coming back it is caught in front of them, whichever way it flies.
    layer = pr.back ? fx.solid : shotLayer(fx, pr),
    spin = (now / (fx.reduced ? 160 : 46)) * turn + pr.id;
  fx.floorSolid
    .fillStyle(0x17132b, 0.26)
    .fillEllipse(pr.x, pr.y + 10, r * 2.5, r * 1);
  // Caught low, in the paws: not across the face.
  const home = fx.follow(pr.owner)(),
    near = home ? Math.hypot(home.x - pr.x, home.y - pr.y) : Infinity,
    high = pr.back ? CAUGHT + (HIGH - CAUGHT) * smoothstep(8, 60, near) : HIGH;
  // Where the arms were a moment ago: two pale strokes, no more.
  if (!fx.reduced)
    for (const [i, late] of [0.55, 0.95].entries())
      blade(
        layer,
        pr.x,
        pr.y - high,
        long,
        spin - late * turn,
        bandOf(pr.color),
        0.2 - 0.09 * i,
      );
  blade(layer, pr.x, pr.y - high, long, spin, bandOf(pr.color));
  // At the far end it cuts through the bush: once, as it turns back.
  if (pr.back) fx.trail(`bb-turn${pr.id}`, 60, () => leaves(fx, pr.x, pr.y, 6));
  else if (fx.lavish && !fx.reduced)
    fx.trail(`bb-leaf${pr.id}`, 0.16, () => leaves(fx, pr.x, pr.y, 1));
}

/** Leaves torn loose, rocking down to the floor. */
function leaves(fx: Fx, x: number, y: number, count: number) {
  fx.burst({
    x,
    y,
    z: 20,
    count,
    kind: "debris",
    color: LEAVES,
    speed: [12, count > 1 ? 90 : 30],
    up: [20, 70],
    life: [0.7, 1.1],
    size: [2.4, 3.6],
    grav: 160,
    drag: 3,
  });
}

/** Thrown: a flick of dust at the feet, and the leaves it came out of. */
function thrown(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  angle: number,
) {
  const fx = fxFor(scene);
  dust(fx, x + Math.cos(angle) * 16, y + 14, 2, [30, 90], {
    angle,
    spread: 0.4,
    size: [7, 11],
  });
  // Aimed away from us they come loose past the head: they and their shadows
  // are drawn over everyone.
  const out = Math.sin(angle) < -0.3 ? 46 : 20;
  leaves(fx, x + Math.cos(angle) * out, y + Math.sin(angle) * out, 3);
}

const KNOCK = 320;
/** A wooden knock: splinters and two leaves, out to the sides and down. */
function knock(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    pieces = Array.from({ length: fx.lavish ? 8 : 5 }, (_, i) => ({
      side: i % 2 ? 1 : -1,
      out: 22 + 26 * hash(i * 3),
      up: 6 + 12 * hash(i * 5),
      fall: 12 + 14 * hash(i * 7),
      long: 9 + 6 * hash(i * 11),
      turn: 4 + 5 * hash(i * 13),
      leaf: i > 5,
    }));
  leaves(fx, x, y, 2);
  shot(fx.reduced ? 180 : KNOCK, (k) => {
    const g = fx.stand(inFrontOf(y)),
      t = Math.min(1, k * 1.4),
      fade = 1 - smoothstep(0.55, 1, k);
    for (const [i, p] of pieces.entries()) {
      const at = {
          x: x + p.side * (10 + p.out * ease(t)),
          y: y + 2 + p.fall * t * t - Math.sin(t * Math.PI) * p.up,
        },
        a = i * 1.9 + p.side * p.turn * ease(t),
        half = { x: (Math.cos(a) * p.long) / 2, y: (Math.sin(a) * p.long) / 2 },
        from = { x: at.x - half.x, y: at.y - half.y },
        to = { x: at.x + half.x, y: at.y + half.y };
      if (p.leaf) {
        leaf(g, from, to, 3, LEAVES[i % 3], fade);
        continue;
      }
      g.lineStyle(5, WOOD.ink, fade).lineBetween(from.x, from.y, to.x, to.y);
      g.lineStyle(2.4, i % 3 ? WOOD.stone : WOOD.pale, fade).lineBetween(
        from.x + half.x * 0.16,
        from.y + half.y * 0.16,
        to.x - half.x * 0.16,
        to.y - half.y * 0.16,
      );
    }
  });
}

export const bushBoomerang: MoveFx = {
  cast: thrown,
  projectile: flight,
  impact: knock,
  hit: drawnByImpact,
};
