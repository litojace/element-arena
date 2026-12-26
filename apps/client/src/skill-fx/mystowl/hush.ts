import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fluff } from "../../fx-bits/fluff";
import { flutter } from "../../fx-bits/feather";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, ease, hash } from "../../fx-kits";
import { MIND } from "../../ultimate-fx/mind-maze";
import { SQ, floorRing, onRing, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";

/**
 * Hush: "Push back nearby enemies and Silence them. Shh." One beat of an
 * owl's wings, and an owl's wings make no sound: a low roll of down runs out
 * over the floor to the very edge of what it hits and thins out there. No
 * light, no crack, no dust.
 */
const LASTS = 0.85,
  /** Seconds to the edge. */
  ROLLS = 0.26,
  /** Seconds its edge stays drawn, going: it pushes once, and is over. */
  EDGE = [0.14, 0.36] as const;

/** The roll is uneven, as weather is: its tufts are one of these sizes. */
const PUFFS = [0.62, 0.95, 1.3] as const;

/** One tuft of the roll at `foot`: three soft heads, `high` px of them. */
function tuft(
  fx: Fx,
  foot: Pt,
  size: number,
  color: number,
  seed: number,
  alpha: number,
) {
  if (size < 1.5) return;
  const own = hash(seed),
    r = size * (0.8 + 0.35 * own);
  fluff(
    fx.stand(foot.y),
    [
      { x: foot.x - r * 0.85, y: foot.y - r * 0.55, r: r * 0.66 },
      { x: foot.x + r * 0.85, y: foot.y - r * 0.5, r: r * 0.6 },
      { x: foot.x, y: foot.y - r * 0.85, r },
    ],
    {
      ink: mixColour(MIND.violet, MIND.ink, 0.55),
      shade: mixColour(color, MIND.pale, 0.62),
      top: 0xffffff,
    },
    alpha,
  );
}

const cast: MoveFx["cast"] = (scene, a, x, y, _angle, color, shot) => {
  const fx = fxFor(scene),
    at = { x, y },
    n = fx.lavish ? 38 : 24,
    seed = x + y;
  shot(LASTS * 1000, (k) => {
    const t = k * LASTS,
      out = fx.reduced ? 1 : ease(Math.min(1, t / ROLLS)),
      alpha =
        smoothstep(-0.03, fx.reduced ? 0.12 : 0.03, t) *
        (1 - smoothstep(0.5, 1, k)),
      edge = alpha * (1 - smoothstep(...EDGE, t));
    fx.essential(() => {
      fx.ground
        .fillStyle(mixColour(color, MIND.violet, 0.4), 0.18 * edge)
        .fillEllipse(x, y, a.radius * 2 * out, a.radius * 2 * SQ * out, 56);
      floorRing(fx.floorSolid, at, a.radius, 4.5, MIND.ink, 0.55 * edge);
      floorRing(fx.floorSolid, at, a.radius, 2.2, MIND.pale, edge);
    });
    // Whole to the end: it goes by fading, never by shrinking to specks.
    const size = 13 * (0.45 + 0.55 * out);
    for (let i = 0; i < n; i++)
      tuft(
        fx,
        // Its outer side ends on the ring.
        onRing(
          x,
          y,
          (a.radius - 9) * out,
          ((i + 0.75 * hash(i * 2.9)) / n) * TAU,
        ),
        size * PUFFS[Math.floor(hash(i * 5.3) * PUFFS.length)],
        color,
        i * 1.7,
        alpha,
      );
    if (!fx.reduced)
      flutter(
        fx,
        { x, y: y + 2 },
        15,
        fx.lavish ? 9 : 4,
        a.radius * 0.5,
        t,
        LASTS,
        [MIND.pale, mixColour(color, MIND.pale, 0.4)],
        seed,
      );
  });
};

/** Down settles round whoever it hushed. */
const hit: MoveFx["hit"] = (scene, x, y, color, shot, at) => {
  const fx = fxFor(scene);
  shot(420, (k) => {
    const here = at?.() ?? { x, y };
    for (const [i, side] of [-1, 1, 0].entries())
      tuft(
        fx,
        {
          x: here.x + side * (17 + 9 * ease(k)),
          y: here.y + 18 + (side ? 0 : 5),
        },
        (side ? 7 : 6) * smoothstep(-0.2, 0.15, k),
        color,
        i + x,
        1 - smoothstep(0.5, 1, k),
      );
  });
};

export const hush: MoveFx = { cast, hit };
