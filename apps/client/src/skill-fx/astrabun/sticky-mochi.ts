import { CHARACTERS, type Projectile } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { shotLayer } from "../../fx-bits/aimed";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import { TAU, hash, type G } from "../../fx-kits";
import type { Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { FEET, doughTones, flour, lump, splat, stretch } from "./dough";

/**
 * Sticky Mochi: "The first enemy hit is Grounded (no dash or jump)." A soft
 * rice cake that wobbles as it flies, dripping a little of itself. It lands
 * round their feet and holds them down by strings that stretch and give.
 */
function cake(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius - 2,
    a = Math.atan2(pr.vy, pr.vx),
    flown = Math.max(0, pr.ability.range - pr.remaining),
    wobble = fx.reduced ? 0 : 0.13 * Math.sin(now / 55 + pr.id),
    drips = smoothstep(0, 60, flown),
    layer = shotLayer(fx, pr);
  fx.floorSolid
    .fillStyle(0x17132b, 0.24)
    .fillEllipse(pr.x, pr.y + 20, r * 2, r * 0.65);
  // A drop that has come off it.
  const lag = r * 2.35 * drips;
  if (drips > 0.4)
    lump(
      layer,
      {
        x: pr.x - Math.cos(a) * lag,
        y: pr.y - Math.sin(a) * lag + 5 + 14 * wobble,
      },
      r * 0.2 * drips,
      r * 0.22 * drips,
      pr.color,
      1,
    );
  blob(layer, pr, r, a + Math.PI, wobble, r * 0.95 * drips, pr.id, pr.color);
}

/**
 * The cake in the air: one uneven blob, drawn out to a short drip `tail` px
 * long at its back (`way`), squeezed and let go by `wobble`.
 */
export function blob(
  g: G,
  at: Pt,
  r: number,
  way: number,
  wobble: number,
  tail: number,
  seed: number,
  color: number,
) {
  const tones = doughTones(color),
    shape = (grow: number, share = 1, left = 0, up = 0) =>
      Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * TAU,
          behind = Math.max(0, Math.cos(a - way)),
          far =
            r * (1 + 0.09 * Math.sin(a * 3 + seed + wobble * 9)) +
            r * 0.06 * Math.sin(a * 2 - seed) +
            tail * behind ** 9;
        return {
          x: at.x - left + Math.cos(a) * (far * share * (1 + wobble) + grow),
          y: at.y - up + Math.sin(a) * (far * share * (1 - wobble) + grow),
        };
      });
  g.fillStyle(tones.ink, 1).fillPoints(shape(1.9), true);
  g.fillStyle(tones.shade, 1).fillPoints(shape(0), true);
  g.fillStyle(tones.top, 1).fillPoints(
    shape(0, 0.74, r * 0.13, r * 0.17),
    true,
  );
}

/** It leaves the mallet in a puff of flour. */
const cast: MoveFx["cast"] = (scene, _a, x, y, angle, color, shot) => {
  const fx = fxFor(scene);
  shot(260, (k) =>
    flour(
      fx,
      { x: x + Math.cos(angle) * 24, y: y + Math.sin(angle) * 24 + 10 },
      12,
      4.5,
      3,
      k,
      color,
      x,
    ),
  );
};

/** Seconds it holds them, by the move's own numbers, and lets go in. */
const HOLDS =
    CHARACTERS.astrabun.skills.find((a) => a.id === "sticky-mochi")
      ?.statusDuration ?? 0.9,
  GOES = 0.16;
/**
 * A splat round the feet, a skirt of dough and the strings between, for as
 * long as they can't dash or jump. It gives the moment they can.
 */
const hit: MoveFx["hit"] = (scene, x, y, color, shot, at) => {
  const fx = fxFor(scene),
    seed = hash(x + y) * 30;
  shot((HOLDS + GOES) * 1000, (k) => {
    // It is stuck to them: it goes where they go.
    const here = at?.() ?? { x, y },
      foot = { x: here.x, y: here.y + FEET + 2 },
      g = fx.stand(inFrontOf(here.y)),
      t = k * (HOLDS + GOES),
      gives = Math.min(1, t / HOLDS),
      lands = smoothstep(-0.06, 0.07, t),
      wobble = fx.reduced ? 0 : Math.sin(t * 43) * Math.exp(-t * 4) * 0.14,
      alpha = 1 - smoothstep(HOLDS, HOLDS + GOES, t);
    splat(fx.ground, foot, 37, color, alpha, seed, lands);
    // Strings from the splat up to them, thinner as they give.
    for (const side of [-1, 1, 0.2])
      stretch(
        g,
        { x: foot.x + side * 25 * lands, y: foot.y + (side === 0.2 ? 11 : 1) },
        { x: foot.x + side * 11, y: foot.y - 12 },
        4.4 * (1 - 0.55 * gives) * lands,
        color,
        alpha,
      );
    lump(
      g,
      foot,
      17 * lands * (1 + wobble),
      8 * (1 - wobble) * lands,
      color,
      alpha,
    );
  });
};

/** Where it bursts, on a body or a wall: bits of dough thrown off. */
const impact: MoveFx["impact"] = (scene, _a, x, y, color, shot) => {
  const fx = fxFor(scene),
    n = fx.lavish ? 5 : 3,
    seed = hash(x * 3 + y) * 40,
    lasts = 0.34;
  shot(lasts * 1000, (k) => {
    const t = k * lasts;
    for (let i = 0; i < n; i++) {
      const way = Math.PI * (1.08 + (0.84 * (i + hash(seed + i) * 0.6)) / n),
        far = fx.reduced ? 14 : 10 + 120 * t,
        size = 3.6 * (0.8 + 0.6 * hash(seed + i * 3));
      lump(
        fx.stand(inFrontOf(y)),
        {
          x: x + Math.cos(way) * far,
          y:
            y + 10 + Math.sin(way) * far * 0.5 + (fx.reduced ? 0 : 330 * t * t),
        },
        size,
        size,
        color,
        1 - smoothstep(0.6, 1, k),
      );
    }
  });
};

export const stickyMochi: MoveFx = { projectile: cake, cast, impact, hit };
