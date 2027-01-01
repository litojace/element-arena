import type { Foot } from "./gait";
import { joint, type Pt } from "./limb";
import {
  outline,
  type AnimalKit,
  type Brushes,
  type Ctx,
  type Sprite,
} from "./kit";
import { rim } from "../tree-line";
import { feather } from "./feathers";

/**
 * What the Plaza's small birds share: pink-toed legs that bend, and wings
 * that open feather by feather. What each bird looks like is in its own
 * file (pigeon.ts, sparrow.ts).
 */

/** Their outline: as thin on so small a bird as the pen allows. */
export const BIRD_PEN = rim(1.1);

/** Where the wings are at `t` (1 up, below 0 down): down fast, up slower.
 *  At 0 they are up, as the crouch before a flight leaves them. */
export const wingbeat = (t: number, rate: number, lag = 0) => {
  const a = t * rate + 1.25 - lag;
  return 0.12 + 0.88 * Math.sin(a + Math.sin(a) * 0.35);
};
/** How far the body sinks as the wings rise, and is lifted by them. */
export const wingLift = (t: number, rate: number) =>
  Math.cos(t * rate + 1.25) * 0.9;

/** The colors of a wing. */
export interface WingLook {
  base: string;
  /** Its flight feathers' ends, and their pale edges. */
  tip: string;
  edge: string;
  line: string;
  /** The bars painted along the arm; `P` places them on the wing. */
  bars: (g: Ctx, P: (x: number, y: number) => Pt) => void;
}
/** The wingbeat is baked in this many heights, from fully down to up. */
const WING_FRAMES = 14,
  WING_LO = -0.75;

export function makeBirdParts(K: AnimalKit, B: Brushes) {
  const { memo, blit, lt, dk, rgba } = K;
  const { bake, within, soft, melt } = B;

  /** Legs in one color: `leg` from the hip to a foot of the gait's. */
  function legs(name: string, color: string, line: string) {
    /** Three toes ahead and one behind, with their claws. */
    const foot = (far: boolean): Sprite =>
      memo(`${name}-foot3:${far}`, () =>
        bake(9, 6, 3.6, 3.4, (g) => {
          for (const [c, w] of [
            [line, 0.9 + BIRD_PEN],
            [far ? dk(color, 0.2) : color, 0.9],
          ] as const) {
            g.strokeStyle = c;
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(0, -0.6);
            g.lineTo(3.9, 0);
            g.moveTo(0, -0.6);
            g.lineTo(3.1, 1.2);
            g.moveTo(0, -0.6);
            g.lineTo(3, -1.3);
            g.moveTo(0, -0.6);
            g.lineTo(-2, 0.2);
            g.stroke();
          }
        }),
      );
    function leg(g: Ctx, hip: Pt, f: Foot, far: boolean) {
      const ankle: Pt = [f.x - f.up * 0.5, f.y - 0.6 - f.up],
        knee = joint(hip, ankle, 3.6, 4.4, -1);
      for (const [c, w] of [
        [line, 1.1 + BIRD_PEN],
        [far ? dk(color, 0.2) : color, 1.1],
      ] as const) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(...hip);
        g.lineTo(...knee);
        g.lineTo(...ankle);
        g.stroke();
      }
      blit(g, foot(far), ankle[0], ankle[1] + 0.6, 1, false, 1, f.up * 0.24);
    }
    const warm = () => [false, true].forEach(foot);
    return { leg, warm };
  }

  /** One wing up from the shoulder at height `k` (1 up, below 0 down). */
  function spread(g: Ctx, look: WingLook, k: number, far: boolean) {
    const base = far ? dk(look.base, 0.16) : look.base,
      P = (x: number, y: number): Pt => [x, y * k];
    // Primaries and secondaries: the trailing feathers, fanned.
    const n = 11;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1),
        root = P(4.4 - u * 6.4, -3 - u * 10.5),
        tip = P(-5.4 - Math.sin(u * 2.3) * 5 + u * 2.2, -1.6 - u * 23.5),
        a = Math.atan2(tip[1] - root[1], tip[0] - root[0]),
        long = Math.hypot(tip[0] - root[0], tip[1] - root[1]);
      feather(
        g,
        root[0],
        root[1],
        a,
        long,
        4.2,
        lt(base, 0.1 - (i % 2) * 0.1),
        rgba(look.line, 0.55),
      );
      // Their dark tips.
      feather(
        g,
        root[0] + Math.cos(a) * long * 0.66,
        root[1] + Math.sin(a) * long * 0.66,
        a,
        long * 0.36,
        2.9,
        far ? dk(look.tip, 0.2) : look.tip,
        rgba(look.edge, 0.35),
      );
    }
    // The arm and its coverts over them.
    within(
      g,
      outline([
        P(5.6, 0.4),
        P(6.4, -6),
        P(4.6, -12),
        P(0.4, -16.4),
        P(-2.4, -15),
        P(-2, -10),
        P(-3.4, -5),
        P(-4.4, 0.4),
      ]),
      look.line,
      () => {
        g.fillStyle = lt(base, 0.18);
        g.fillRect(-20, -30, 40, 60);
        look.bars(g, P);
        soft(g, 5, -7 * k, 2.6, 9 * Math.abs(k) + 0.5, "#ffffff", 0.7);
      },
      BIRD_PEN * 0.9,
    );
    // Its root melts into the shoulder.
    melt(g, 0, -4 * k, 0, 0.6 * k);
  }
  /** The wings of one bird: `wing` at a height, near or far. */
  function wings(name: string, look: WingLook) {
    const at = (i: number, far: boolean) =>
      memo(`${name}-wing3:${far}:${i}`, () => {
        const k = WING_LO + (i / (WING_FRAMES - 1)) * (1 - WING_LO),
          // No taller than the wing stands at this height, and a margin.
          tall = Math.ceil(Math.abs(k) * 26) + 2;
        return bake(20, tall + 2, 11, k > 0 ? tall : 2, (g) =>
          spread(g, look, k, far),
        );
      });
    const wing = (k: number, far: boolean) =>
      at(
        Math.round(
          ((Math.max(WING_LO, Math.min(1, k)) - WING_LO) / (1 - WING_LO)) *
            (WING_FRAMES - 1),
        ),
        far,
      );
    const warm = () => {
      for (const far of [false, true])
        for (let i = 0; i < WING_FRAMES; i++) at(i, far);
    };
    return { wing, warm };
  }
  return { legs, wings };
}
export type BirdParts = ReturnType<typeof makeBirdParts>;
