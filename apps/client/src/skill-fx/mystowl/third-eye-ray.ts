import { facing } from "../../animation/controller";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { landmark } from "../../fx-bits/landmarks";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, type G } from "../../fx-kits";
import { MIND } from "../../ultimate-fx/mind-maze";
import { SQ, leaf, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { drawnByBeam, reachInto } from "../struck";

/**
 * Third-Eye Ray: "An instant beam toward your aim. Slows." It leaves the jewel
 * on its forehead no wider than the jewel and spreads to its true width at
 * whoever stops it: a pale core in a soft violet edge. Eyes open along it one
 * after another on the way there, and a slow spiral lies on the floor where
 * it struck.
 */
const LIFT = 10,
  FEET = 17,
  LASTS = 0.44,
  /** Seconds till the last eye is open, and the ray at its brightest. */
  OPENS = 0.1,
  /** Its width at the jewel, against its width at the hit. */
  NARROW = 0.22;

/** A spot of the ray: `u` 0 at the jewel to 1 at the hit, `side` px across. */
type Along = (u: number, side: number) => Pt;

/** The ray's shape from `from` to the hit, `k` of its width, its end round. */
export function cone(
  along: Along,
  wide: (u: number) => number,
  k: number,
  from: number,
  end: number,
) {
  const n = 10,
    side = (s: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const u = from + (1 - from) * (i / n);
        return along(u, s * wide(u) * k);
      }),
    r = wide(1) * k,
    cap = Array.from({ length: 7 }, (_, i) => {
      const a = ((i + 1) / 8) * Math.PI;
      return along(1 + Math.sin(a) * r * end, -Math.cos(a) * r);
    });
  return [...side(-1), ...cap, ...side(1).reverse()];
}

/** An eye on the ray, `open` 0 shut to 1 wide, seen along `angle`. */
function eye(
  g: G,
  at: Pt,
  angle: number,
  half: number,
  open: number,
  color: number,
  alpha: number,
) {
  if (open <= 0.04 || half < 1.5) return;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    long = half * 1.55,
    /** Two arcs that meet in points ahead and behind. */
    lids = (k: number) => {
      const side = (s: number) =>
        Array.from({ length: 7 }, (_, i) => {
          const u = i / 6 - 0.5,
            on = u * 2 * long * k,
            across = s * Math.cos(u * Math.PI) * half * k * open;
          return {
            x: at.x + cos * on - sin * across,
            y: at.y + sin * on + cos * across,
          };
        });
      return [...side(1), ...side(-1).reverse()];
    };
  g.fillStyle(MIND.ink, alpha).fillPoints(lids(1.16), true);
  g.fillStyle(0xffffff, alpha).fillPoints(lids(0.9), true);
  const round = half * 0.62 * Math.min(1, open * 1.2);
  g.fillStyle(mixColour(color, MIND.violet, 0.45), alpha).fillCircle(
    at.x,
    at.y,
    round,
  );
  g.fillStyle(MIND.ink, alpha).fillCircle(at.x, at.y, round * 0.58);
  g.fillStyle(0xffffff, alpha).fillCircle(
    at.x - round * 0.3,
    at.y - round * 0.35,
    round * 0.24,
  );
}

/** A slow spiral flat on the floor: the one it met is slowed. */
function spiral(fx: Fx, at: Pt, r: number, turn: number, alpha: number) {
  if (alpha <= 0.01) return;
  const pts = Array.from({ length: 34 }, (_, i) => {
    const u = i / 33,
      a = turn + u * TAU * 2.2;
    return {
      x: at.x + Math.cos(a) * r * u,
      y: at.y + Math.sin(a) * r * u * SQ * 0.75,
    };
  });
  fx.ground.lineStyle(6, MIND.ink, 0.75 * alpha).strokePoints(pts);
  fx.ground.lineStyle(3, MIND.pale, alpha).strokePoints(pts);
}

/** Where it strikes: points of light thrown out round the end, long ones ahead. */
function burst(
  g: G,
  at: Pt,
  angle: number,
  r: number,
  color: number,
  alpha: number,
) {
  if (alpha <= 0.02) return;
  for (const [grow, tone, strength] of [
    [1, mixColour(color, MIND.violet, 0.4), 0.7],
    [0.62, MIND.pale, 1],
  ])
    for (let i = 0; i < 9; i++) {
      const a = angle + (i / 9) * TAU,
        ahead = 0.5 + 0.5 * Math.cos(a - angle),
        long = r * (0.85 + 0.55 * ahead + (i % 2 ? 0 : 0.3)) * grow;
      leaf(
        g,
        at,
        { x: at.x + Math.cos(a) * long, y: at.y + Math.sin(a) * long },
        r * 0.24 * grow,
        tone,
        strength * alpha,
      );
    }
}

const beam: MoveFx["beam"] = (scene, a, x, y, tx, ty, color, shot, caster) => {
  const fx = fxFor(scene),
    long = Math.hypot(tx - x, ty - y),
    aim = Math.atan2(ty - y, tx - x),
    since = fx.time,
    // Behind both ends' fighters: it never lies over their faces.
    layer = Math.min(y, ty) + FEET - 10,
    // Its burst is on the side of the block that stops it.
    past = {
      x: tx + Math.cos(aim) * a.radius,
      y: ty + Math.sin(aim) * a.radius,
    },
    edge = mixColour(color, MIND.violet, 0.55),
    eyes = Math.max(2, Math.min(9, Math.floor(long / (fx.lavish ? 42 : 70))));
  /** Where it ends: in whoever it hit, while it stands. */
  let reach = long,
    /** The jewel, while she turns to her aim and after: the last place seen. */
    jewel: Pt = { x, y: y - 24 };
  shot(LASTS * 1000, (k) => {
    const t = k * LASTS;
    if (t < 0.2) reach = reachInto(scene, { x, y }, aim, long, since);
    jewel = { ...(landmark(caster, "mystowl", "jewel") ?? jewel) };
    const g = fx.reaching({ x, y }, past, () => fx.stand(layer)),
      hit = {
        x: x + Math.cos(aim) * reach,
        y: y - LIFT + Math.sin(aim) * reach,
      },
      angle = Math.atan2(hit.y - jewel.y, hit.x - jewel.x),
      far = Math.max(1, Math.hypot(hit.x - jewel.x, hit.y - jewel.y)),
      [cos, sin] = [Math.cos(angle), Math.sin(angle)],
      // Its tail follows it home once she lets go.
      from = fx.reduced ? 0 : smoothstep(0.2, LASTS, t) * 0.9,
      alpha = smoothstep(-0.02, 0.03, t) * (1 - smoothstep(0.24, LASTS, t)),
      // Brightest as the last eye opens, then it thins.
      power = smoothstep(-0.05, OPENS * 0.6, t),
      half = a.radius * power * (1 - 0.35 * smoothstep(0.2, LASTS, t)),
      wide = (u: number) =>
        half *
        // Its tail comes to a point, never a cut end.
        (from > 0 ? smoothstep(from, Math.min(1, from + 0.22), u) : 1) *
        (NARROW + (1 - NARROW) * Math.min(1, u) ** 0.8) *
        (fx.reduced ? 1 : 1 + 0.06 * Math.sin(u * far * 0.12 - t * 40)),
      along: Along = (u, side) => ({
        x: jewel.x + cos * far * u - sin * side,
        y: jewel.y + sin * far * u + cos * side,
      });
    for (const [grow, tone, strength] of [
      [1.32, edge, 0.22],
      [1.14, edge, 0.4],
      [0.96, mixColour(color, MIND.violet, 0.2), 0.9],
      [0.7, mixColour(color, MIND.pale, 0.45), 1],
      [0.42, 0xffffff, 1],
    ])
      g.fillStyle(tone, strength * alpha).fillPoints(
        cone(along, wide, grow, from, 0.7 / far),
        true,
      );
    burst(
      g,
      hit,
      angle,
      a.radius * (1.5 + 0.9 * power),
      color,
      alpha * (1 - smoothstep(0.1, 0.26, t)),
    );
    for (let i = 0; i < eyes; i++) {
      const u = (i + 0.95) / (eyes + 0.55),
        opens = OPENS * (i / eyes),
        open = fx.reduced
          ? 1
          : smoothstep(opens - 0.01, opens + 0.045, t) *
            (1 - smoothstep(from, from + 0.12, from > 0 ? 2 * from - u : 0));
      eye(g, along(u, 0), angle, wide(u) * 0.74, open, color, alpha);
    }
    // The jewel itself, lit, over its own face: behind the head once it
    // has turned its back to us.
    const face = facing(aim) === "up" ? g : fx.solid,
      lit = alpha * (1 - smoothstep(0.1, 0.24, t));
    for (const [tone, r] of [
      [edge, 9],
      [0xffffff, 6],
    ])
      for (const way of [0, 1, 2, 3])
        leaf(
          face,
          jewel,
          {
            x: jewel.x + Math.cos((way * TAU) / 4) * r,
            y: jewel.y + Math.sin((way * TAU) / 4) * r,
          },
          r * 0.24,
          tone,
          lit,
        );
    spiral(
      fx,
      { x: hit.x, y: hit.y + LIFT + FEET },
      34 * smoothstep(-0.05, 0.16, t),
      fx.reduced ? 0 : -t * 5,
      1 - smoothstep(0.2, LASTS, t),
    );
  });
};

export const thirdEyeRay: MoveFx = { beam, hit: drawnByBeam };
