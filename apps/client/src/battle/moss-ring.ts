import type Phaser from "phaser";
import { MOSS } from "../../../../packages/shared/src/index";
import { PresenceFades } from "../animation/presence-fade";
import { BATTLE_GROUND_FLAT } from "../ground";

/**
 * Mossloth's moss: small soft cushions growing round the rim of its shadow,
 * three for each stack, full at five. It lies on the shadow's own ground
 * (ground.ts) and keeps inside the ring round every fighter's feet.
 * Drawn live: in a fight's WebGL a few triangles cost less than a picture
 * (docs/network-performance.md, section 30).
 */
type G = Phaser.GameObjects.Graphics;
/** Half the standard champion's shadow on a court (world pixels). */
export const SHADOW_HALF = 24;
interface Spot {
  x: number;
  y: number;
}
/** What the moss needs to know of its fighter this frame. */
export interface MossUnder {
  id: string;
  /** Its shadow's centre on the ground. */
  x: number;
  feetY: number;
  /** Half its shadow's width. */
  halfWidth: number;
  stacks: number;
  /** Which way it moves (px/s): moss it sheds stays a little behind. */
  vx: number;
  vy: number;
  alpha: number;
  now: number;
}

const SHADE = 0x1f3a1c;
const MOSSY = 0x528f43;
const LIT = 0x97cb6e;
const EACH = 3;
const TUFTS = MOSS.max * EACH;
/** Which stack brings each tuft, round the rim: every stack is spread out. */
const ORDER = [0, 3, 1, 4, 2];
/** A cushion's outline and its lit top, for a tuft one unit wide. */
const CUSHION: Spot[] = [
  [-0.5, 0.02],
  [-0.46, -0.2],
  [-0.3, -0.3],
  [-0.17, -0.27],
  [-0.05, -0.43],
  [0.13, -0.42],
  [0.24, -0.27],
  [0.4, -0.24],
  [0.5, -0.05],
  [0.42, 0.14],
  [0.1, 0.22],
  [-0.32, 0.17],
].map(([x, y]) => ({ x, y }));
const TOP: Spot[] = [
  [-0.38, -0.12],
  [-0.28, -0.23],
  [-0.14, -0.2],
  [-0.03, -0.36],
  [0.11, -0.34],
  [0.16, -0.2],
  [0.02, -0.1],
  [-0.2, -0.03],
].map(([x, y]) => ({ x, y }));

/** The tufts, back to front: where round the rim, how wide, which stack. */
const RIM = Array.from({ length: TUFTS }, (_, i) => ({
  angle: ((i + 0.5 + 0.1 * Math.sin(i * 2.4)) / TUFTS) * Math.PI * 2,
  wide: 9.5 + 1.8 * Math.sin(i * 1.7),
  flip: i % 2 ? -1 : 1,
  stack: ORDER[i % MOSS.max],
  /** Its turn among its stack's three: they come and go one by one. */
  turn: Math.floor(i / MOSS.max),
})).sort((a, b) => Math.sin(a.angle) - Math.sin(b.angle));

/** How far a tuft has grown when its stack is `level` in (both 0 to 1). */
const grownOf = (level: number, turn: number) =>
  Math.min(1, Math.max(0, level * 1.5 - turn * 0.25));

export class MossRing {
  /** Each stack's coming and going; slower than a status mark's. */
  private fades = new PresenceFades(420, 420);

  draw(g: G, m: MossUnder) {
    const speed = Math.hypot(m.vx, m.vy),
      levels = Array.from({ length: MOSS.max }, (_, s) =>
        this.fades.step(`${m.id}:${s}`, s < m.stacks, m.now),
      );
    for (const t of RIM) {
      const grown = grownOf(levels[t.stack], t.turn);
      if (grown <= 0) continue;
      const shed = t.stack >= m.stacks && speed > 0 ? (1 - grown) * 9 : 0,
        at = {
          x: m.x + Math.cos(t.angle) * m.halfWidth - (m.vx / speed || 0) * shed,
          y:
            m.feetY +
            Math.sin(t.angle) * m.halfWidth * BATTLE_GROUND_FLAT -
            (m.vy / speed || 0) * shed,
        };
      tuft(g, at, t.wide * (0.45 + 0.55 * grown), t.flip, m.alpha * grown);
    }
  }

  /** Forget fighters no longer drawn since `before`. */
  prune(before: number) {
    this.fades.prune(before);
  }
}

function tuft(g: G, at: Spot, wide: number, flip: number, alpha: number) {
  const placed = (shape: Spot[], size: number, dx = 0, dy = 0) =>
    shape.map((p) => ({
      x: at.x + dx + p.x * size * flip,
      y: at.y + dy + p.y * size,
    }));
  g.fillStyle(SHADE, 0.75 * alpha).fillPoints(
    placed(CUSHION, wide + 2, 0, 0.7),
    true,
  );
  g.fillStyle(MOSSY, alpha).fillPoints(placed(CUSHION, wide), true);
  g.fillStyle(LIT, 0.9 * alpha).fillPoints(placed(TOP, wide), true);
}
