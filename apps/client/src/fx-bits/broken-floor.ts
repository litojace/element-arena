import { TAU, hash } from "../fx-kits";
import { SQ, type Pt } from "../ultimate-fx/solids";

/**
 * A court's floor broken into rough plates. The plates are the court's own:
 * they stay where they are, however an area moves over them, and an area
 * breaks only those inside its edge. What is drawn in and round them is each
 * move's own.
 */
/** Half a plate across. */
export const PLATE = 54;

export interface Plate {
  /** Its own number, for what differs from plate to plate. */
  seed: number;
  at: Pt;
  corners: Pt[];
}
const plates = new Map<number, Plate>();

/** The court's plate in this row and column, always the same one. */
function plateAt(row: number, col: number): Plate {
  const seed = row * 997 + col,
    known = plates.get(seed);
  if (known) return known;
  const at = {
      x: PLATE * Math.sqrt(3) * (col + (row & 1) / 2),
      y: PLATE * 1.5 * row * SQ,
    },
    corners = Array.from({ length: 6 }, (_, i) => {
      const a = Math.PI / 6 + (i * TAU) / 6,
        x = at.x + Math.cos(a) * PLATE,
        y = at.y + Math.sin(a) * PLATE * SQ,
        // Pushed about by where it is, so neighbours share the corner.
        n = Math.round(x) * 3.1 + Math.round(y) * 7.7;
      return {
        x: x + (hash(n) - 0.5) * PLATE * 0.62,
        y: y + (hash(n + 1.7) - 0.5) * PLATE * 0.62 * SQ,
      };
    }),
    made = { seed, at, corners };
  plates.set(seed, made);
  return made;
}

/** The plates within `r` of (x, y), those further back first. */
export function platesNear(x: number, y: number, r: number): Plate[] {
  const high = PLATE * 1.5 * SQ,
    wide = PLATE * Math.sqrt(3),
    near: Plate[] = [];
  for (
    let row = Math.ceil((y - r * SQ) / high);
    row <= (y + r * SQ) / high;
    row++
  )
    for (let col = Math.floor((x - r) / wide); col <= (x + r) / wide; col++)
      near.push(plateAt(row, col));
  return near;
}

/** A corner of a plate, cut off at the edge of what shakes. */
export interface Corner extends Pt {
  cut: boolean;
}
export function cutAtEdge(corners: Pt[], from: Pt, r: number): Corner[] {
  return corners.map((q) => {
    const dx = q.x - from.x,
      dy = (q.y - from.y) / SQ,
      d = Math.hypot(dx, dy) / r;
    return d <= 1
      ? { ...q, cut: false }
      : { x: from.x + dx / d, y: from.y + (dy / d) * SQ, cut: true };
  });
}
