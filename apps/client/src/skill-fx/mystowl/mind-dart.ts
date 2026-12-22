import type { Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { MIND } from "../../ultimate-fx/mind-maze";
import { leaf, type Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";

/**
 * Mind Dart: a thought of its own. A sleepy little owl's eye, round and pink,
 * its lid half down and two tufts over it, and the dots of a thought bubble
 * behind it. It nods off for good on whoever it meets.
 */
/** How far its lid hangs as it leaves, and at the end of its way. */
const DROWSY = 0.2,
  NODDING = 0.52;

/** The eye at `at`, `shut` 0 to 1, `flat` 1 round to 0 squashed. */
function sleepyEye(
  g: G,
  at: Pt,
  r: number,
  look: number,
  shut: number,
  flat: number,
  color: number,
  alpha: number,
) {
  const h = r * flat,
    lidTone = mixColour(color, MIND.violet, 0.3),
    // Where the lid's edge crosses the eye: -1 its top, 1 its bottom.
    lid = -1 + 2 * shut,
    round = (from: number, to: number, grow = 0) =>
      Array.from({ length: 13 }, (_, i) => {
        const a = from + ((to - from) * i) / 12;
        return {
          x: at.x + Math.cos(a) * (r + grow),
          y: at.y + Math.sin(a) * (h + grow),
        };
      });
  // An owl's two tufts, swept up from the lid.
  for (const side of [-1, 1]) {
    const root = { x: at.x + side * r * 0.45, y: at.y - h * 0.7 },
      tip = { x: at.x + side * r * 1.5, y: at.y - h * 1.05 - r * 0.5 };
    leaf(
      g,
      root,
      { x: tip.x + side * 1.6, y: tip.y - 1.8 },
      r * 0.27 + 1.4,
      MIND.ink,
      alpha,
    );
    leaf(g, root, tip, r * 0.27, lidTone, alpha);
  }
  g.fillStyle(MIND.ink, alpha).fillEllipse(
    at.x,
    at.y,
    (r + 1.8) * 2,
    (h + 1.8) * 2,
    24,
  );
  g.fillStyle(MIND.pale, alpha).fillEllipse(at.x, at.y, r * 2, h * 2, 24);
  // The iris looks where it goes, low under the lid.
  const iris = {
    x: at.x + Math.cos(look) * r * 0.24,
    y: at.y + h * 0.2 + Math.sin(look) * h * 0.2,
  };
  for (const [k, tone] of [
    [0.68, mixColour(color, MIND.ink, 0.25)],
    [0.56, color],
    [0.34, MIND.ink],
  ])
    g.fillStyle(tone, alpha).fillEllipse(
      iris.x,
      iris.y,
      r * 2 * k,
      h * 2 * k,
      18,
    );
  g.fillStyle(0xffffff, alpha).fillCircle(
    iris.x - r * 0.16,
    iris.y - h * 0.12,
    r * 0.15,
  );
  // The lid: the top of the ball down to its edge, which sags in the middle.
  const cut = Math.asin(Math.max(-1, Math.min(1, lid))),
    top = round(Math.PI - cut, 2 * Math.PI + cut, 0.4),
    [right, left] = [top[top.length - 1], top[0]],
    edge = [0.75, 0.5, 0.25].map((u) => ({
      x: left.x + (right.x - left.x) * u,
      y:
        left.y +
        (right.y - left.y) * u +
        h * 0.24 * (1 - shut) * Math.sin(Math.PI * u),
    }));
  g.fillStyle(lidTone, alpha).fillPoints([...top, ...edge], true);
  g.lineStyle(1.8, MIND.ink, alpha).strokePoints([right, ...edge, left]);
  g.lineStyle(1.4, mixColour(color, 0xffffff, 0.55), 0.9 * alpha).strokePoints(
    round(Math.PI * 1.2, Math.PI * 1.5, -r * 0.2),
  );
}

/** Dots of a thought bubble behind it, biggest first: [how far, how big]. */
const DOTS = [
  [1.9, 0.36],
  [2.75, 0.25],
  [3.4, 0.16],
] as const;

function dart(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius - 1,
    a = Math.atan2(pr.vy, pr.vx),
    flown = Math.max(0, pr.ability.range - pr.remaining),
    time = fx.reduced ? 0 : now / 1000,
    bob = fx.reduced ? 0 : 1.6 * Math.sin(time * 11 + pr.id),
    at = { x: pr.x, y: pr.y + bob };
  fx.floorSolid
    .fillStyle(MIND.ink, 0.22)
    .fillEllipse(pr.x, pr.y + 20, r * 1.9, r * 0.6);
  for (const [far, big] of DOTS) {
    const shown = smoothstep(far * r, far * r + 14, flown);
    if (shown <= 0) continue;
    const x = pr.x - Math.cos(a) * far * r,
      y =
        pr.y -
        Math.sin(a) * far * r +
        (fx.reduced ? 0 : 1.8 * Math.sin(time * 11 + pr.id - far));
    fx.solid
      .fillStyle(MIND.ink, shown)
      .fillCircle(x, y, r * big + 1.4)
      .fillStyle(mixColour(pr.color, MIND.pale, 0.55), shown)
      .fillCircle(x, y, r * big);
  }
  sleepyEye(
    fx.solid,
    at,
    r,
    a,
    // The farther it goes, the heavier its lid.
    DROWSY + (NODDING - DROWSY) * Math.min(1, flown / pr.ability.range),
    1,
    pr.color,
    1,
  );
}

export const mindDart: MoveFx = {
  projectile: dart,
  // It falls asleep: the lid shuts, it drops to the floor and is gone. On
  // the floor, or it would hang in the air once its target is thrown back.
  impact: (scene, a, x, y, color, shot) => {
    const fx = fxFor(scene),
      r = a.radius - 1;
    shot(280, (k) =>
      sleepyEye(
        fx.solid,
        { x, y: y + 3 + 13 * smoothstep(0, 0.45, k) },
        r * (0.8 + 0.2 * k),
        0,
        Math.min(0.84, NODDING + 1.6 * k),
        1 - 0.55 * smoothstep(0.25, 1, k),
        color,
        1 - smoothstep(0.5, 1, k),
      ),
    );
  },
  hit: drawnByImpact,
};
