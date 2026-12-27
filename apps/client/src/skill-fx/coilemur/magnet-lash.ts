import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { shotLayer } from "../../fx-bits/aimed";
import { landmark } from "../../fx-bits/landmarks";
import { INK, currentLine } from "../../fx-bits/current";
import { liveCurrent } from "../../fx-bits/live-current";
import { flightTo, noteFlight } from "../../fx-bits/flight";
import type { Follow, G, Shot } from "../../fx-kits";
import type { Pt } from "../../ultimate-fx/lightning";
import { footShade } from "../../ultimate-fx/solids";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import type { HitFx, MoveFx } from "../move";
import { noteStruck, struckNear, type Struck } from "../struck";
import { COPPER, STEEL, WHITE, drawCable, drawMagnet } from "./hardware";
import { lashLane } from "./lash-lane";

/**
 * Coilemur · Magnet Lash: a red horseshoe magnet thrown on a braided copper
 * cable, poles first. It clanks on to whoever it hits and is reeled in.
 */
const R = 13;

/** The magnet at work: the current that leaps from pole to pole. */
function atWork(
  fx: Fx,
  g: G,
  at: Pt,
  angle: number,
  color: number,
  alpha: number,
) {
  drawMagnet(g, { ...at, angle, r: R }, alpha);
  const pole = (side: number): Pt => ({
      x: at.x + (Math.cos(angle) * 1.5 - Math.sin(angle) * side) * R,
      y: at.y + (Math.sin(angle) * 1.5 + Math.cos(angle) * side) * R,
    }),
    [a, b] = [pole(-1), pole(1)],
    now = fx.reduced ? 0 : fx.time;
  liveCurrent(
    g,
    currentLine(a, b, { now, seed: 11, step: 7, stray: 4 }),
    3,
    color,
    alpha,
  );
  fx.glow((a.x + b.x) / 2, (a.y + b.y) / 2, 24, color, 0.6 * alpha);
}

/** The cable from `from` to the magnet's bend: waves run out of it as it tightens. */
function cable(from: Pt, to: Pt, wave: number, now: number): Pt[] {
  const dx = to.x - from.x,
    dy = to.y - from.y,
    long = Math.hypot(dx, dy) || 1,
    n = Math.max(3, Math.min(40, Math.round(long / 13)));
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n,
      off =
        Math.sin(k * long * 0.035 - now / 45) * wave * Math.sin(k * Math.PI);
    return {
      x: from.x + dx * k - (dy / long) * off,
      y: from.y + dy * k + (dx / long) * off,
    };
  });
}

/** The cable is behind Coilemur (at `feet`), so it never crosses the face. */
const cableOf = (fx: Fx, feet: number, line: Pt[], alpha = 1) =>
  drawCable(fx.stand(feet - 2), line, 3.6, COPPER, alpha, true);
const bendOf = (at: Pt, angle: number): Pt => ({
  x: at.x - Math.cos(angle) * R,
  y: at.y - Math.sin(angle) * R,
});

function windup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  _ax: number,
  _ay: number,
  color: number,
  k: number,
  _now: number,
  at?: Follow,
) {
  const fx = fxFor(g.scene);
  fx.essential(() => lashLane(fx, a, x, y, angle, color, k));
  // Swung back over the tail, then round to the aim.
  const tip = landmark(at, "coilemur", "tail") ?? { x, y: y - 20 },
    turn = angle + Math.PI + (fx.reduced ? 0 : k * k * 2.6),
    hangs = 14 + 12 * k,
    way = turn,
    magnet = {
      x: tip.x + Math.cos(way) * hangs,
      y: tip.y + Math.sin(way) * hangs,
    };
  const alpha = smoothstep(0, 0.25, k);
  cableOf(fx, y, [tip, bendOf(magnet, way)], alpha);
  drawMagnet(fx.stand(y - 2), { ...magnet, angle: way, r: R }, alpha);
}

function flying(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    angle = Math.atan2(pr.vy, pr.vx),
    flown = pr.ability.range - pr.remaining,
    from = landmark(fx.follow(pr.owner), "coilemur", "tail") ?? {
      x: pr.x - Math.cos(angle) * flown,
      y: pr.y - Math.sin(angle) * flown,
    },
    at = { x: pr.x, y: pr.y };
  noteFlight(g.scene, pr);
  footShade(fx, at.x, at.y + WORLD_ART.fighterFeet, 24, 0.9);
  const line = cable(
    from,
    bendOf(at, angle),
    fx.reduced ? 0 : 9 * (1 - 0.6 * Math.min(1, flown / pr.ability.range)),
    now,
  );
  cableOf(fx, fx.follow(pr.owner)()?.y ?? at.y, line);
  atWork(fx, shotLayer(fx, pr), at, angle, pr.color, 1);
}

/** How long it takes to reel in and go, and how far from the tail it stops
 * when it brings nobody. */
const REELS = 340,
  SHORT = 52,
  /** Your own lands ahead of the server (ImpactPrediction): on somebody, it
   * waits this long for the word that it caught them (ms). */
  WAITS = 400,
  /** From where it lands to the middle of whom it can have bitten (px). */
  BITES = 56,
  /** Where it holds whom it pulls: this far to Coilemur's side of their
   * middle, and this far down, clear of the face. */
  HOLDS = { near: 22, down: 16 };

/** Whom this screen shows where the magnet landed, besides its owner. */
const onSomebody = (fx: Fx, owner: string, spot: Pt) =>
  [...fx.fighters(owner)].some(
    (at) => Math.hypot(at.x - spot.x, at.y - spot.y) <= BITES,
  );

/** Reeled in: with whoever it bit, on their body all the way, or alone. */
function reeledIn(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    since = fx.time,
    spot = { x, y },
    flight = flightTo(scene, a.id, x, y);
  if (!flight) return;
  const { angle, owner } = flight,
    waits = onSomebody(fx, owner, spot) ? WAITS : 0,
    lasts = waits + REELS;
  let caught: Struck | undefined,
    /** When it was first pulled (ms from the landing). */
    pulled: number | undefined;
  shot(lasts, (share) => {
    const home = landmark(fx.follow(owner), "coilemur", "tail"),
      t = share * lasts;
    if (!home) return;
    if (pulled === undefined) {
      caught = struckNear(scene, spot, since, waits || undefined);
      if (caught || t >= waits) pulled = t;
    }
    const k = pulled === undefined ? 0 : (t - pulled) / REELS;
    if (k > 1) return;
    const at = caught
        ? heldOn(caught, spot, home, smoothstep(0, 0.3, k))
        : reeling(spot, home, k),
      alpha = 1 - smoothstep(0.55, 1, k);
    footShade(fx, at.x, at.y + WORLD_ART.fighterFeet, 24, 0.9 * alpha);
    cableOf(
      fx,
      fx.follow(owner)()?.y ?? at.y,
      cable(home, bendOf(at, angle), 0, 0),
      alpha,
    );
    atWork(fx, fx.solid, at, angle, color, alpha);
  });
}

/** Nobody on it: `k` of the way home (0 → 1). */
function reeling(spot: Pt, home: Pt, k: number): Pt {
  const far = Math.hypot(home.x - spot.x, home.y - spot.y),
    back = Math.max(0, 1 - SHORT / far) * smoothstep(0, 0.16, k);
  return {
    x: spot.x + (home.x - spot.x) * back,
    y: spot.y + (home.y + 24 - spot.y) * back,
  };
}

/** On `them` as drawn now: from where it bit, `settled` (0 → 1) at the waist
 * on the side it pulls to. */
function heldOn(them: Struck, spot: Pt, home: Pt, settled: number): Pt {
  const me = them.at?.() ?? them,
    way = Math.atan2(home.y - me.y, home.x - me.x),
    bit = { x: spot.x - them.x, y: spot.y - them.y },
    waist = {
      x: Math.cos(way) * HOLDS.near,
      y: Math.sin(way) * HOLDS.near + HOLDS.down,
    };
  return {
    x: me.x + bit.x + (waist.x - bit.x) * settled,
    y: me.y + bit.y + (waist.y - bit.y) * settled,
  };
}

/** Clank: steel chips and two hard strokes where the poles bite. */
const clank: HitFx = (scene, x, y, _color, shot, at) => {
  const fx = fxFor(scene);
  noteStruck(scene, { x, y }, at);
  if (fx.lavish)
    fx.burst({
      x,
      y,
      z: 16,
      count: 4,
      kind: "debris",
      color: [STEEL, COPPER.body],
      speed: [50, 140],
      up: [60, 160],
      life: [0.35, 0.55],
      size: [1.4, 2.4],
      grav: 900,
      bounce: 0.4,
    });
  shot(240, (k) => {
    const me = at?.() ?? { x, y },
      alpha = fadeInOut(k, 0.08, 0.4);
    for (const way of [-2.5, -2, -1.1, -0.6]) {
      const [c, s] = [Math.cos(way), Math.sin(way)],
        near = 22 + 8 * k,
        far = near + 13 * (1 - k);
      for (const [w, tone] of [
        [5.4, INK],
        [2.6, WHITE],
      ] as const)
        fx.solid
          .lineStyle(w, tone, alpha)
          .lineBetween(
            me.x + c * near,
            me.y - 6 + s * near,
            me.x + c * far,
            me.y - 6 + s * far,
          );
    }
  });
};

export const magnetLash: MoveFx = {
  windup,
  projectile: flying,
  impact: reeledIn,
  hit: clank,
};
