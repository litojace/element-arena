import type { Projectile } from "@arena/shared";
import type Phaser from "phaser";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { chips, shard } from "../../fx-bits/crystal";
import { PLUME, flutter, plume } from "../../fx-bits/feather";
import { shotLayer } from "../../fx-bits/aimed";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor, type Fx } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { hold, type Moment } from "../../ultimate-fx/held";
import { footShade, type Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { beakTones, loose } from "./nib";

/**
 * Pinning Quill: "A heavy quill that leashes its target: it can't stray far
 * from where it was hit." A great feather with a crystal nib and a cord bound
 * to it. It stands in the floor where it hit them for as long as the
 * leash holds, the cord round their waist: slack beside it, straight and
 * trembling at the end of the leash.
 */
const LONG = 62,
  NIB = 20;

/** A cord through `pts`: inked, orange, a pale thread along it. */
function cord(g: G, pts: Pt[], alpha: number) {
  g.lineStyle(4.4, PLUME.ink, alpha).strokePoints(pts);
  g.lineStyle(2.4, PLUME.rust, alpha).strokePoints(pts);
  g.lineStyle(0.9, 0xffe3c4, alpha).strokePoints(pts);
}

/** The quill itself from the tip of its nib toward `tail`, `sunk` px of it hidden. */
function heavyQuill(
  g: G,
  tip: Pt,
  rot: number,
  long: number,
  half: number,
  color: number,
  alpha: number,
  sunk = 0,
) {
  const at = (d: number, side = 0): Pt => ({
      x: tip.x - Math.cos(rot) * d - Math.sin(rot) * side,
      y: tip.y - Math.sin(rot) * d + Math.cos(rot) * side,
    }),
    shows = NIB + 4 - sunk;
  plume(g, at(NIB * 0.7), at(long), half, color, alpha);
  shard(
    g,
    at(sunk + shows * 0.62),
    rot,
    shows,
    6,
    0.3,
    beakTones(color),
    alpha,
  );
  // The cord's turns round the quill.
  for (const d of [NIB, NIB + 4]) cord(g, [at(d, -4), at(d, 4)], alpha);
}

function flying(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    { radius, range } = pr.ability,
    rot = Math.atan2(pr.vy, pr.vx),
    [dx, dy] = [Math.cos(rot), Math.sin(rot)],
    flown = Math.max(0, range - pr.remaining),
    long = Math.min(LONG, 30 + flown),
    tip = { x: pr.x + dx * (radius + 4), y: pr.y + dy * (radius + 4) },
    time = fx.reduced ? 0 : now / 1000,
    // The cord streams from its binding, never longer than it has flown.
    streams = Math.min(58, flown),
    layer = shotLayer(fx, pr);
  fx.floorSolid
    .fillStyle(PLUME.ink, 0.22)
    .fillEllipse(pr.x - dx * 12, pr.y + 20, 36, 8);
  if (streams > 8)
    cord(
      layer,
      Array.from({ length: 11 }, (_, i) => {
        const u = i / 10,
          d = NIB + 2 + (long - NIB + streams * 0.62) * u,
          side = (3 + 7 * u) * Math.sin(u * 7 - time * 26 + pr.id) * u ** 0.5;
        return {
          x: tip.x - dx * d - dy * side,
          y: tip.y - dy * d + dx * side + 6 * u,
        };
      }),
      1,
    );
  heavyQuill(layer, tip, rot, long, radius * 0.75, pr.color, 1);
}

/** Someone on the leash: where they are drawn, and where they were hit. */
export interface Pinned {
  /** The leashed fighter's id. */
  id: string;
  at: Pt;
  from: Pt;
  /** How far from there they can go (px). */
  reach: number;
  color: number;
}

function drawPin(fx: Fx, { held, age, gone }: Moment<Pinned>) {
  const { at, from, reach, color } = held,
    alpha = 1 - smoothstep(0.2, 1, gone),
    comes = smoothstep(-0.02, 0.07, age),
    // In the very middle of the leash: it is what holds them.
    foot = from,
    shiver = fx.reduced ? 0 : 0.16 * Math.sin(age * 62) * Math.exp(-age * 9),
    // It leans away from them, and falls over as it lets go.
    rot = Math.PI / 2 + 0.3 + shiver + 0.9 * gone * gone,
    back = fx.stand(foot.y - 6);
  // A true circle, not the floor's squashed one: it is as far as they can
  // really walk from the pin, any way.
  fx.essential(() => {
    fx.floorSolid
      .lineStyle(4.5, PLUME.ink, 0.5 * comes * alpha)
      .strokeCircle(from.x, from.y, reach)
      .lineStyle(2.2, mixColour(color, PLUME.pale, 0.4), comes * alpha)
      .strokeCircle(from.x, from.y, reach);
  });
  footShade(fx, foot.x, foot.y, 18, comes * alpha);
  heavyQuill(
    back,
    // Driven in from above.
    { x: foot.x + 10 * (1 - comes), y: foot.y + 9 - 26 * (1 - comes) },
    rot,
    LONG + 9,
    9,
    color,
    comes * alpha,
    9,
  );
  // The cord: slack beside the quill, straight at the leash's end.
  const bound = { x: foot.x + 3, y: foot.y - 13 },
    waist = { x: at.x, y: at.y + 9 },
    far = Math.hypot(at.x - from.x, at.y - from.y),
    pull = Math.min(1, far / reach),
    sag = 17 * (1 - pull ** 2) + 30 * gone,
    hum =
      fx.reduced || pull < 0.8
        ? 0
        : 2 * ((pull - 0.8) / 0.2) * Math.sin(fx.time / 14),
    n = 12,
    front = fx.stand(inFrontOf(Math.max(at.y, from.y)));
  cord(
    front,
    Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n,
        hangs = Math.sin(Math.PI * u);
      return {
        x: bound.x + (waist.x - bound.x) * u,
        y: bound.y + (waist.y - bound.y) * u + (sag + hum) * hangs,
      };
    }),
    comes * alpha,
  );
  // Round the waist, on the side we see.
  cord(
    front,
    Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI * (0.02 + 0.96 * (i / 8));
      return {
        x: waist.x + Math.cos(a) * 11,
        y: waist.y + Math.sin(a) * 4.5 + 10 * gone,
      };
    }),
    comes * alpha,
  );
}

/** Every frame while a leash holds somebody. */
export const holdPin = (scene: Phaser.Scene, pin: Pinned) =>
  hold(
    scene,
    `pin:${pin.id}`,
    { ...pin, at: { ...pin.at }, from: { ...pin.from } },
    0.32,
    drawPin,
  );

export const pinningQuill: MoveFx = {
  projectile: flying,
  impact: (scene, _a, x, y, color, shot) => {
    const fx = fxFor(scene),
      seed = x * 3 + y,
      lasts = 0.6,
      tones = beakTones(color);
    shot(lasts * 1000, (k) => {
      const t = k * lasts;
      flutter(
        fx,
        { x, y: y + 4 },
        15,
        fx.lavish ? 4 : 2,
        30,
        t,
        lasts,
        loose(color),
        seed,
      );
      if (!fx.reduced)
        chips(
          (footY, aloft) => fx.stand(footY, aloft),
          { x, y: y + 9 },
          9,
          fx.lavish ? 4 : 2,
          38,
          9,
          t,
          lasts,
          seed,
          tones,
        );
    });
  },
  hit: drawnByImpact,
};
