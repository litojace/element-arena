import data from "./layout.json";

export interface Piece {
  piece: string;
  x: number;
  z: number;
  turn: number;
  size?: number;
  /** What blocks the way: circles [x, z, radius] in the piece's own frame. */
  solid?: number[][];
}
export interface Spot {
  x: number;
  z: number;
  turn: number;
  size?: number;
}
export const layout = data as unknown as {
  field: { x: number; north: number; south: number };
  land: { x: number; z: number; size: number; steps: number };
  levels: { lake: number; pond: number; plateau: number };
  pond: { x: number; z: number; r: number };
  path: [number, number][];
  pieces: Piece[];
  willows: Spot[];
  dummies: Spot[];
  start: { x: number; z: number };
};

/** Repeatable chance, so the marsh is planted the same at every visit. */
export function dice(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
