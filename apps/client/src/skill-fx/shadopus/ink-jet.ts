import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { landmark } from "../../fx-bits/landmarks";
import { fxFor } from "../../fx-engine";
import { TAU, ease, hash, type G, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { inkPool } from "../../ultimate-fx/ink-pool";
import { rounded } from "../../ultimate-fx/rounded";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { INK, inkDrops } from "./ink";

/**
 * Ink Jet: a fat glossy slug of ink, its tail breaking up into drops behind
 * it. It bursts into a splat with long wet fingers.
 */
const JOINTS = 6;

/** The slug's outline, `grow` wider than it is, heading `dir`. */
function slug(
  x: number,
  y: number,
  r: number,
  dir: number,
  seconds: number,
  grow: number,
) {
  const cos = Math.cos(dir),
    sin = Math.sin(dir),
    at = (back: number, side: number): Pt => ({
      x: x - cos * back - sin * side,
      y: y - sin * back + cos * side,
    }),
    side = (s: 1 | -1) =>
      Array.from({ length: JOINTS }, (_, i) => {
        const t = i / (JOINTS - 1),
          // It bulges and necks as liquid does before it parts.
          bulge = 1 + 0.2 * Math.sin(seconds * 24 - t * 9 + s * 0.6);
        return at(
          r * (-0.2 + 3 * t),
          s * (r * (1 - t) ** 0.75 * (t ? bulge : 1) + grow),
        );
      });
  return rounded(
    [at(-r * 1.02 - grow, 0), ...side(1), ...side(-1).reverse()],
    2,
  );
}

function flight(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius * 0.95,
    dir = Math.atan2(pr.vy, pr.vx),
    x = pr.x,
    y = pr.y - 10,
    seconds = fx.reduced ? 0 : now / 1000 + pr.id;
  fx.floorSolid
    .fillStyle(0x17132b, 0.24)
    .fillEllipse(pr.x - Math.cos(dir) * r, pr.y + 16, r * 3.4, r * 0.9);
  const s = fx.solid;
  s.fillStyle(mixColour(INK.sheen, pr.color, 0.4), 1).fillPoints(
    slug(x, y, r, dir, seconds, 2),
    true,
  );
  s.fillStyle(INK.edge, 1).fillPoints(slug(x, y, r, dir, seconds, 0), true);
  // Wet: a bright window at its shoulder and a long sheen below it.
  s.fillStyle(INK.sheen, 0.8).fillEllipse(
    x - Math.cos(dir) * r * 0.9,
    y + r * 0.28,
    r * 1.5,
    r * 0.3,
  );
  s.fillStyle(INK.wet, 0.95)
    .fillEllipse(x - r * 0.22, y - r * 0.42, r * 0.7, r * 0.34)
    .fillCircle(x + r * 0.36, y - r * 0.3, r * 0.1);
  // Drops that have already parted from the tail.
  for (let i = 0; i < (fx.lavish ? 3 : 2); i++) {
    const far = r * (3.3 + i * 0.95 + 0.4 * Math.sin(seconds * 20 + i)),
      off = Math.sin(seconds * 15 + i * 2) * r * 0.24,
      p = {
        x: x - Math.cos(dir) * far - Math.sin(dir) * off,
        y: y - Math.sin(dir) * far + Math.cos(dir) * off,
      };
    s.fillStyle(INK.edge, 1).fillCircle(p.x, p.y, r * (0.34 - 0.08 * i));
  }
}

const SPLAT = 620;
function splat(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.radius,
    foot = y + 17,
    fingers = Array.from({ length: 7 }, (_, i) => ({
      a: ((i + 0.6 * hash(i * 3 + x)) / 7) * TAU,
      far: r * (2.3 + 1.3 * hash(i * 5 + y)),
      r: r * (0.24 + 0.2 * hash(i * 7)),
    }));
  inkDrops(fx, x, y, fx.lavish ? 9 : 5, [60, 220]);
  shot(SPLAT, (k) => {
    const out = fx.reduced ? 1 : ease(clamp01((k * SPLAT + 20) / 130)),
      fade = 1 - smoothstep(0.5, 1, k),
      g = fx.floorSolid;
    for (const f of fingers) {
      const tip = {
        x: x + Math.cos(f.a) * f.far * out,
        y: foot + Math.sin(f.a) * f.far * out * SQ,
      };
      // Thin where it was drawn out, a fat drop at its end.
      g.lineStyle(f.r * 1.1, INK.edge, fade).lineBetween(x, foot, tip.x, tip.y);
      g.fillStyle(INK.edge, fade).fillEllipse(
        tip.x,
        tip.y,
        f.r * 2.5,
        f.r * 2.5 * SQ,
      );
      g.fillStyle(INK.wet, 0.6 * fade).fillEllipse(
        tip.x - f.r * 0.3,
        tip.y - f.r * 0.4,
        f.r * 0.7,
        f.r * 0.35,
      );
    }
    inkPool(
      fx,
      {
        x,
        y: foot,
        r: r * 2.1,
        angle: 0,
        half: Math.PI,
        reach: out,
        seed: x % 7,
        flat: SQ,
      },
      fade,
    );
  });
}

const SQUIRTS = 150;
/** Squeezed out of the siphon: one short neck of ink along the aim. */
const squirt: NonNullable<MoveFx["cast"]> = (
  scene,
  a,
  x,
  y,
  angle,
  _color,
  shot,
  at,
) => {
  const fx = fxFor(scene),
    siphon = () => landmark(at, "shadopus", "siphon") ?? at?.() ?? { x, y },
    from = siphon(),
    foot = y + WORLD_ART.fighterFeet + (Math.sin(angle) < -0.3 ? -6 : 6);
  inkDrops(fx, from.x, from.y + 8, 3, [60, 150], { angle, spread: 0.45 });
  shot(SQUIRTS, (k) => {
    const p = siphon();
    // Aimed away from us, it leaves from behind the head.
    fx.stand(foot)
      .fillStyle(INK.edge, 1 - smoothstep(0.35, 1, k))
      .fillPoints(
        slug(
          p.x + Math.cos(angle) * (18 + 16 * k),
          p.y + Math.sin(angle) * (15 + 14 * k),
          a.radius * 0.6 * (1 - 0.5 * k),
          angle,
          k,
          0,
        ),
        true,
      );
  });
};

export const inkJet: MoveFx = {
  cast: squirt,
  projectile: flight,
  impact: splat,
  hit: drawnByImpact,
};
