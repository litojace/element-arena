import type { CanvasGraphics } from "../fx-canvas";
import { cutUp, TAU, type AuraStage, type G } from "./aura-kit";

/**
 * An aura's parts that never move, worked out once and then only sent: in a
 * match an aura is drawn anew every frame for every fighter, and the shape of
 * a doughnut or a dial is the same each time.
 */
interface Run {
  color: number;
  alpha: number;
  /** Six numbers a triangle, round the middle of the floor. */
  corners: number[];
}

/** A Graphics that keeps the triangles of what is drawn on it. */
function tape() {
  const runs: Run[] = [];
  let run: Run | undefined;
  const g = {
    fillStyle(color: number, alpha = 1) {
      runs.push((run = { color, alpha, corners: [] }));
      return g;
    },
    fillTriangle(...corners: number[]) {
      run!.corners.push(...corners);
      return g;
    },
    fillEllipse(x: number, y: number, w: number, h: number, n = 32) {
      cutUp(
        g as unknown as G,
        Array.from({ length: n }, (_, i) => ({
          x: x + (Math.cos((i / n) * TAU) * w) / 2,
          y: y + (Math.sin((i / n) * TAU) * h) / 2,
        })),
      );
      return g;
    },
  };
  return { g: g as unknown as G, runs };
}

/** A few floors by a few parts; none is ever dropped. */
const kept = new Map<string, Run[]>();

/**
 * Draw a part that stays the same on this floor onto `g`. `name` must be its
 * own; `draw` may read nothing of the stage but the floor (`flat`).
 */
export function still(
  g: G,
  s: AuraStage,
  name: string,
  draw: (g: G, s: AuraStage) => void,
) {
  // A menu's canvas draws one or two auras, and triangles would show joints.
  if ((g as CanvasGraphics).fillStrip) {
    draw(g, s);
    return;
  }
  const key = `${name} ${s.flat}`;
  let runs = kept.get(key);
  if (!runs) {
    const { g: to, runs: made } = tape();
    draw(to, { ...s, x: 0, y: 0, back: to, front: to });
    kept.set(key, (runs = made));
  }
  const { x, y } = s;
  for (const { color, alpha, corners: c } of runs) {
    g.fillStyle(color, alpha);
    for (let i = 0; i < c.length; i += 6)
      g.fillTriangle(
        x + c[i],
        y + c[i + 1],
        x + c[i + 2],
        y + c[i + 3],
        x + c[i + 4],
        y + c[i + 5],
      );
  }
}
