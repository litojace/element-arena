import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { chips, iceTones, spike } from "../../fx-bits/crystal";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, hash, type G } from "../../fx-kits";
import type { CrystalTones } from "../../ultimate-fx/crystal";
import { hold, type Moment } from "../../ultimate-fx/held";
import {
  floorRing,
  landingOf,
  onRing,
  type Pt,
} from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { rimed } from "./rimed";
import { edgeLeft } from "../../ultimate-fx/floor-edge";

/**
 * Frost Bloom: "Frost blooms at your aim and, after a moment, freezes
 * everyone inside." One great flower of ice opens flat on the floor, its
 * petals reaching the edge just as it freezes; then every petal's tip snaps
 * up into a crystal, knee high, and the flower cracks and melts.
 */
const PETALS = 8;
/** Seconds to crack and melt after the zone. */
const MELTS = 0.55;

/** One petal on the floor from `from` to `to` of the radius. */
export function petal(
  g: G,
  at: Pt,
  way: number,
  from: number,
  to: number,
  wide: number,
  frozen: number,
  ice: CrystalTones,
  alpha: number,
) {
  const spot = (along: number, side: number): Pt => {
      const r = from + (to - from) * along,
        a = [Math.cos(way), Math.sin(way)];
      return {
        x: at.x + a[0] * r - a[1] * side * wide,
        y: at.y + a[1] * r + a[0] * side * wide,
      };
    },
    edge = [
      [0, 0.1],
      [0.18, 0.42],
      [0.42, 0.86],
      [0.62, 1],
      [0.8, 0.8],
      [0.93, 0.36],
    ],
    half = (side: number, share = 1) =>
      edge.map(([along, w]) => spot(along, side * w * share)),
    tip = spot(1, 0),
    lit = Math.cos(way) * 0.6 + Math.sin(way) * 0.8 < 0.1 ? -1 : 1,
    tone = (c: number) => mixColour(c, 0xffffff, 0.35 * frozen);
  g.lineStyle(3, ice.ink, 0.85 * alpha).strokePoints(
    [...half(-1), tip, ...half(1).reverse()],
    true,
    true,
  );
  g.fillStyle(tone(ice.shade), 0.86 * alpha).fillPoints(
    [...half(-1), tip, ...half(1).reverse()],
    true,
  );
  g.fillStyle(tone(ice.lit), 0.86 * alpha).fillPoints(
    [...half(lit * Math.sign(Math.cos(way) || 1)), tip, spot(0, 0)],
    true,
  );
  g.lineStyle(1.6, ice.core, 0.95 * alpha).strokePoints(
    [spot(0.08, 0), spot(0.94, 0)],
    false,
  );
}

interface Bloom {
  at: Pt;
  r: number;
  seed: number;
  /** Seconds till it freezes. */
  strikes: number;
  ice: CrystalTones;
}
function drawBloom(fx: Fx, { held, age, gone }: Moment<Bloom>) {
  const { at, r, seed, strikes, ice } = held,
    opens = Math.min(1, age / strikes),
    // Slow to start, and at the edge exactly as it freezes.
    open = 0.3 + 0.7 * opens ** 1.5,
    since = age - strikes,
    frozen =
      since < 0
        ? 0
        : smoothstep(-0.02, 0.05, since) * (1 - smoothstep(0.05, 0.3, since)),
    // The wind-up left the edge at full strength: it stays, never dips.
    edge = 1 - smoothstep(0.3, 1, gone),
    // Its line goes at once when it is over, before the ice has melted.
    line = edgeLeft(gone * MELTS),
    alpha = smoothstep(-0.05, 0.08, age) * edge,
    turn = hash(seed) * TAU,
    g = fx.ground;
  fx.essential(() => {
    g.fillStyle(ice.ink, (0.14 + 0.16 * opens) * edge).fillEllipse(
      at.x,
      at.y,
      r * 2,
      r * 2,
      56,
    );
    floorRing(g, at, r, 5, ice.ink, 0.6 * line);
    floorRing(g, at, r, 2.6, ice.lit, line);
    const wide = r * 0.3 * (0.35 + 0.65 * open);
    // The long petals under, the short ones between them on top.
    for (const [shift, reach, share] of [
      [0, 0.98, 1],
      [0.5, 0.58, 0.66],
    ])
      for (let i = 0; i < PETALS; i++)
        petal(
          g,
          at,
          turn + ((i + shift) / PETALS) * TAU,
          r * 0.06,
          r * reach * open,
          wide * share,
          frozen,
          ice,
          alpha,
        );
  });
  heart(g, at, r * 0.1 * (0.6 + 0.4 * open), ice, alpha);
  if (since > 0) freeze(fx, held, turn, since, gone);
}

/** The bud in the middle. */
export function heart(
  g: G,
  at: Pt,
  r: number,
  ice: CrystalTones,
  alpha: number,
) {
  g.fillStyle(ice.ink, alpha).fillEllipse(at.x, at.y, r * 2 + 4, r * 1.7 + 4);
  g.fillStyle(ice.shade, alpha).fillEllipse(at.x, at.y, r * 2, r * 1.7);
  g.fillStyle(ice.core, alpha).fillEllipse(
    at.x - r * 0.25,
    at.y - r * 0.25,
    r * 1.1,
    r * 0.9,
  );
}

/** Every petal's tip up in crystal, low enough to see anyone over. */
function freeze(
  fx: Fx,
  { at, r, seed, ice }: Bloom,
  turn: number,
  since: number,
  gone: number,
) {
  const up =
    smoothstep(-0.02, 0.07, since) * (1 - smoothstep(0.15, 0.75, gone));
  for (let i = 0; i < PETALS; i++) {
    const foot = onRing(at.x, at.y, r * 0.88, turn + (i / PETALS) * TAU),
      g = fx.stand(foot.y),
      high = (17 + 6 * hash(seed + i)) * up;
    for (const [off, share, lean] of [
      [-6, 0.62, -0.35],
      [6, 0.55, 0.35],
      [0, 1, 0.06],
    ])
      spike(
        g,
        { x: foot.x + off, y: foot.y + (off ? 0 : 2) },
        high * share,
        4.4,
        lean,
        ice,
        1 - smoothstep(0.5, 0.8, gone),
      );
  }
  if (!gone || fx.reduced) return;
  chips(
    (y, aloft) => fx.stand(y, aloft),
    { x: at.x, y: at.y - 8 },
    10,
    fx.lavish ? 9 : 5,
    r * 0.75,
    12,
    gone * MELTS,
    MELTS,
    seed,
    ice,
  );
}

/** The bud at the aim and the true edge, before the flower opens. */
function windup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  aimX: number,
  aimY: number,
  color: number,
  k: number,
) {
  const fx = fxFor(g.scene),
    ice = iceTones(color),
    at = landingOf(a, x, y, angle, aimX, aimY),
    shown = smoothstep(-0.2, 0.5, k);
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(ice.ink, 0.14 * shown)
      .fillEllipse(at.x, at.y, a.radius * 2, a.radius * 2, 56);
    floorRing(fx.floorSolid, at, a.radius, 5, ice.ink, 0.6 * shown);
    floorRing(fx.floorSolid, at, a.radius, 2.6, ice.lit, shown);
    heart(fx.floorSolid, at, a.radius * 0.07 * shown, ice, shown);
  });
}

export const frostBloom: MoveFx = {
  windup,
  hit: rimed(6, 13),
  zone: (g, z: Zone) =>
    hold<Bloom>(
      g.scene,
      `frost-bloom:${z.id}`,
      {
        at: { x: z.x, y: z.y },
        r: z.radius,
        seed: hash(z.id) * 60,
        strikes: z.ability.tickDelay ?? 0.5,
        ice: iceTones(z.color),
      },
      MELTS,
      drawBloom,
    ),
};
