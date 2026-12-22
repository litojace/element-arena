/**
 * The Conductor Ring's near rail: the frame's last strip, the full width
 * (paint/conductor-ring.ts paints it, backdrops/conductor-ring.ts places it).
 */
import type { SceneBox } from "../backdrops/backdrop";
import { FRAME } from "./vale-frame";

export const RING_CAP: SceneBox = { x: 0, y: 810, w: FRAME.w, h: 90 };
