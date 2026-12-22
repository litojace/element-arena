/**
 * Where and how a placed thing is drawn (trail-placement.ts places it, a
 * place's draw.ts draws it): its foot, its size against its kind's own, the
 * haze between it and the eye.
 */
export interface Stand {
  x: number;
  y: number;
  k: number;
  seed: number;
  haze: number;
  flip: boolean;
}
