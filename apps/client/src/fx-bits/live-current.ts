import type { Fx } from "../fx-engine";
import type { G } from "../fx-kits";
import type { Pt } from "../ultimate-fx/lightning";
import { ARC, boltTones, drawCurrent } from "./current";

const WHITE = 0xffffff;
/** The light close round a current, against its own width. */
const HALO = [
  [3.7, 0.16],
  [2.2, 0.34],
] as const;

/** A current at full power: white hot, with its light close round it. */
export function liveCurrent(
  g: G,
  line: Pt[],
  wide: number,
  color: number,
  alpha: number,
  swell?: (along: number) => number,
) {
  if (alpha <= 0.02) return;
  for (const [share, light] of HALO)
    g.lineStyle(wide * share, color, light * alpha).strokePoints(line, false);
  drawCurrent(g, line, wide, { ...boltTones(color), lit: WHITE }, alpha, swell);
}

export interface Contact {
  /** Its own name, for the sparks it throws while it lasts. */
  key: string;
  at: Pt;
  /** The way the current runs from here (radians). */
  into: number;
  color: number;
}
/** Where a current goes in or comes out: a small white star, and sparks. */
export function liveContact(
  fx: Fx,
  { key, at, into, color }: Contact,
  alpha: number,
) {
  fx.glow(at.x, at.y, 19, color, 0.6 * alpha);
  fx.solid.fillStyle(WHITE, alpha).fillCircle(at.x, at.y, 3.6);
  if (alpha <= 0.5 || fx.reduced) return;
  fx.trail(key, fx.lavish ? 0.07 : 0.16, () =>
    fx.burst({
      x: at.x,
      y: at.y,
      count: 1,
      kind: "spark",
      color: [color, WHITE, ARC],
      angle: into,
      spread: 2.2,
      speed: [90, 210],
      up: [30, 130],
      life: [0.18, 0.34],
      size: [1.2, 2],
      grav: 900,
    }),
  );
}
