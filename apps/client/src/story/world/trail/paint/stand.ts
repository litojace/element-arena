/**
 * Where and how a placed thing is drawn (trail-placement.ts places it, a
 * place's draw.ts draws it): its foot, its size against its kind's own, the
 * haze between it and the eye.
 */
import type { Lamp } from "../../../comic/scenery/paint/night";

/** A place's lamps as its props are painted (gardens/land.ts). */
export interface Burner {
  /** Whether they burn in the picture being painted. */
  on: boolean;
  /** Light these: each shines there and then, in the paint order. */
  light(...lamps: Lamp[]): void;
  /** What shows by itself in any dark (eyes), whether the lamps burn or not. */
  glow(...lamps: Lamp[]): void;
}

export interface Stand {
  x: number;
  y: number;
  k: number;
  seed: number;
  haze: number;
  flip: boolean;
  /** At night: what its lamps are handed to. */
  burner?: Burner;
}
