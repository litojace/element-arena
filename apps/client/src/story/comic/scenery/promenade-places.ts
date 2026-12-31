/**
 * Where the Promenade's smaller pictures lie in the frame: shared by the
 * painters, which draw to these boxes, and the backdrops, which place them.
 */
import type { SceneBox } from "../backdrops/backdrop";

export const PROMENADE_BOXES = {
  /** The arch's near column and the sunglasses stall leaning on it. */
  arch: { x: 330, y: 0, w: 800, h: 900 },
  /** The stall's counter, along a close shot's foot. */
  counter: { x: 900, y: 640, w: 1800, h: 260 },
  /** The night's haze up under the roof, where a caption lies. */
  haze: { x: 0, y: 0, w: 3600, h: 400 },
  /** The lamp Lumoth can't pass, and what it gives off. */
  lamp: { x: 1890, y: 40, w: 340, h: 800 },
  lampGlow: { x: 1760, y: 0, w: 600, h: 480 },
  /** The photo spot's gilt frame, round the far doors. */
  photo: { x: 1550, y: 260, w: 860, h: 560 },
  /** What each group of the dusk's lamps lights as it catches, near to far. */
  duskNear: { x: 150, y: 0, w: 3260, h: 770 },
  duskMiddle: { x: 850, y: 180, w: 1775, h: 475 },
  duskLast: { x: 40, y: 340, w: 2160, h: 240 },
  /** One small light over the peaks. */
  highLight: { x: 2190, y: 74, w: 180, h: 180 },
} as const satisfies Record<string, SceneBox>;
