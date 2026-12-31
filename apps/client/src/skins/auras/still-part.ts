import {
  cutUp,
  drawsTriangles,
  TAU,
  TRIANGLES,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";

/**
 * An aura's parts that never move, worked out once and then only sent: in a
 * match an aura is drawn anew every frame for every fighter, and the shape of
 * a doughnut or a dial is the same each time.
 */
/** What a color becomes: a part that lights up keeps its shape. */
export type Tint = (color: number) => number;
const AS_IT_IS: Tint = (color) => color;
interface Run {
  /** Sets its color as `tint` has it, or its blend. */
  paint: (g: G, tint: Tint) => void;
  /** Six numbers a triangle, round the middle of the floor. */
  corners: number[];
}

/** A Graphics that keeps the triangles of what is drawn on it. */
function tape() {
  const runs: Run[] = [];
  let run: Run | undefined;
  const start = (paint: Run["paint"]) => {
    runs.push((run = { paint, corners: [] }));
    return g;
  };
  const g: object = {
    ...TRIANGLES,
    fillStyle: (color: number, alpha = 1) =>
      start((to, tint) => to.fillStyle(tint(color), alpha)),
    fillGradientStyle: (...tones: Parameters<G["fillGradientStyle"]>) =>
      start((to) => to.fillGradientStyle(...tones)),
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

/** `g`, with every plain color on it changed. */
function tinted(g: G, tint: Tint): G {
  const own = Object.create(g) as G;
  own.fillStyle = (color, alpha) => {
    g.fillStyle(tint(color), alpha);
    return own;
  };
  return own;
}

/** Draws a part onto `g`. */
type Part = (g: G, s: AuraStage) => void;
type StillPart = (g: G, s: AuraStage, tint?: Tint) => void;

/**
 * A part that stays the same: `draw` may read nothing of the stage but how
 * flat its floor is (`flat`). Make it once, beside the drawing, not in a
 * frame. Only its colors may change with time, through `tint`.
 */
export function still(draw: Part): StillPart {
  /** By floor: a match's, the Plaza's and the menus'. */
  const kept = new Map<number, Run[]>();
  const runsOn = (s: AuraStage) => {
    let runs = kept.get(s.flat);
    if (!runs) {
      const { g, runs: made } = tape();
      draw(g, { ...s, x: 0, y: 0, back: g, front: g });
      kept.set(s.flat, (runs = made));
    }
    return runs;
  };
  return (g, s, tint) => {
    // A menu's canvas draws one or two auras, as whole shapes.
    if (!drawsTriangles(g)) {
      draw(tint ? tinted(g, tint) : g, s);
      return;
    }
    const { x, y } = s;
    for (const { paint, corners: c } of runsOn(s)) {
      paint(g, tint ?? AS_IT_IS);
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
  };
}

/** A small thing that keeps its shape while it goes round: `draw` puts it at
 *  the middle of the floor. */
export function stillThing(draw: (g: G, p: Pt) => void) {
  const part = still((g, s) => draw(g, s));
  return (g: G, s: AuraStage, p: Pt) => part(g, { ...s, x: p.x, y: p.y });
}
