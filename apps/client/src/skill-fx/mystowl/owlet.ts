import { mixColour } from "../../animation/colour-cycle";
import type { G } from "../../fx-kits";
import { MIND } from "../../ultimate-fx/mind-maze";
import { leaf, type Pt } from "../../ultimate-fx/solids";

/** How an owlet looks this frame. */
export interface OwletPose {
  /** Where it looks (radians). */
  look: number;
  /** How far its lid is down, 0 to 1. */
  shut: number;
  /** 1 as it is, less as it is squashed. */
  flat: number;
  /** Its wings: 1 up, -1 down. */
  flap: number;
}

/**
 * An owlet no bigger than a thought: one great sleepy eye for a face, two
 * tufts, a small beak, a round body and two stub wings. `at` is its eye's
 * middle, `r` the eye's radius.
 */
export function owlet(
  g: G,
  at: Pt,
  r: number,
  pose: OwletPose,
  color: number,
  alpha: number,
) {
  const h = r * pose.flat,
    down = mixColour(color, MIND.violet, 0.3),
    lit = mixColour(color, MIND.pale, 0.55),
    /** A spot of it, in eye radii from the eye's middle. */
    on = (x: number, y: number): Pt => ({ x: at.x + x * r, y: at.y + y * h }),
    ball = (c: Pt, rx: number, ry: number, tone: number) =>
      g
        .fillStyle(tone, alpha)
        .fillEllipse(c.x, c.y, rx * 2 * r, ry * 2 * h, 22),
    inked = 1.7 / r;
  // Wings first, half behind its body.
  for (const side of [-1, 1]) {
    const root = on(side * 0.6, 0.95),
      tip = on(side * 1.85, 1.1 - 0.75 * pose.flap);
    leaf(g, root, tip, r * 0.42 + 1.7, MIND.ink, alpha);
    leaf(
      g,
      root,
      on(side * 1.7, 1.1 - 0.68 * pose.flap),
      r * 0.42,
      down,
      alpha,
    );
  }
  const belly = on(0, 1.2);
  ball(belly, 0.86 + inked, 0.78 + inked, MIND.ink);
  ball(belly, 0.86, 0.78, down);
  ball(on(0, 1.38), 0.52, 0.5, lit);
  // Its face: tufts swept up, the disc, the eye.
  for (const side of [-1, 1]) {
    const root = on(side * 0.45, -0.7),
      tip = on(side * 1.35, -1.6);
    leaf(
      g,
      root,
      { x: tip.x + side * 1.6, y: tip.y - 1.8 },
      r * 0.3 + 1.4,
      MIND.ink,
      alpha,
    );
    leaf(g, root, tip, r * 0.3, down, alpha);
  }
  ball(at, 1.12 + inked, 1.08 + inked, MIND.ink);
  ball(at, 1.12, 1.08, lit);
  ball(at, 0.88, 0.86, 0xffffff);
  const iris = on(Math.cos(pose.look) * 0.2, 0.12 + Math.sin(pose.look) * 0.18);
  ball(iris, 0.6, 0.6, mixColour(color, MIND.violet, 0.45));
  ball(iris, 0.38, 0.38, MIND.ink);
  g.fillStyle(0xffffff, alpha).fillCircle(
    iris.x - r * 0.18,
    iris.y - h * 0.18,
    r * 0.16,
  );
  lid(g, at, r * 1.12, h * 1.08, pose.shut, down, alpha);
  // The beak, under the eye and over the body.
  const [left, right, tip] = [on(-0.3, 0.82), on(0.3, 0.82), on(0, 1.42)];
  g.fillStyle(0xffc24d, alpha).fillPoints([left, right, tip], true);
  g.lineStyle(1.4, MIND.ink, alpha).strokePoints(
    [left, right, tip],
    true,
    true,
  );
}

/** The lid: the top of the face down to its edge, which sags in the middle. */
function lid(
  g: G,
  at: Pt,
  rx: number,
  ry: number,
  shut: number,
  tone: number,
  alpha: number,
) {
  const cut = Math.asin(Math.max(-1, Math.min(1, 2 * shut - 1))),
    from = Math.PI - cut,
    to = 2 * Math.PI + cut,
    top = Array.from({ length: 13 }, (_, i) => {
      const a = from + ((to - from) * i) / 12;
      return { x: at.x + Math.cos(a) * rx, y: at.y + Math.sin(a) * ry };
    }),
    [left, right] = [top[0], top[12]],
    edge = [0.75, 0.5, 0.25].map((u) => ({
      x: left.x + (right.x - left.x) * u,
      y:
        left.y +
        (right.y - left.y) * u +
        ry * 0.22 * (1 - shut) * Math.sin(Math.PI * u),
    }));
  g.fillStyle(tone, alpha).fillPoints([...top, ...edge], true);
  g.lineStyle(1.8, MIND.ink, alpha).strokePoints([right, ...edge, left]);
}
