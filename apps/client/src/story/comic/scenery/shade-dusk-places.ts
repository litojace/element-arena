/**
 * Where the Shade's evening stands in the frame, shared by its painter, its
 * backdrop and the page that puts Waltz in the hammock and Lumoth by it.
 */
import type { SceneBox } from "../backdrops/backdrop";

/** The camera has moved this far along the pergola (px of the frame). */
export const ALONG = 860;
/** The near side of Waltz's hammock, to lie over whoever is in it. */
export const HAMMOCK_BOX: SceneBox = { x: 1700, y: 330, w: 780, h: 300 };
/** Lumoth, where it stands and glows. */
export const NIGHT_LIGHT = { x: 1520, y: 610, foot: 780 } as const;
