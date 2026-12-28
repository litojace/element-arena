/**
 * Where the prism lances' light lies, shared by its painter and what places
 * it: three beams over the Promenade's roofs (its backdrop's boxes), and
 * the spark one gathers in at a beak (a prop).
 */
import type { SceneBox } from "../backdrops/backdrop";

/** Where they rise from, behind the east shops: the Lancer's Court. */
export const LANCE_COURT = { x: 2860, y: 452 } as const;
export const LANCE_BOX: SceneBox = { x: 1500, y: 0, w: 2100, h: 480 };
/** Each beam's lean from straight up, radians: how far it has swept. */
export const LANCE_LEANS = [-1.02, -0.5, 0.16] as const;
export const LANCE_SPARK = { w: 240, h: 240 } as const;
