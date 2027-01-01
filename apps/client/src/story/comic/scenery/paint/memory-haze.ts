/**
 * `memory-haze`: a cream haze closing in from the frame's edges round
 * something told (chapter 1, over Pillarfoot's square).
 */
import { FRAME } from "../vale-frame";
import { clamp01, fbm, grain, type Ctx } from "./brush";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;

/** Clear in the middle, cream at the edges, its inner edge like breath. */
function haze(c: Ctx) {
  c.beginPath();
  c.rect(0, 0, W, H);
  grain(c, { x: 0, y: 0, w: W, h: H }, 6, (x, y) => {
    // Of what a full-width panel shows (vale-frame.ts SAFE), not the frame.
    const u = (x - W / 2) / (W * 0.4),
      v = (y - H * 0.46) / (H * 0.62);
    const out =
      Math.hypot(u, v * 0.8) + (fbm(x / 210, y / 150, 71, 3) - 0.5) * 0.34;
    return [252, 243, 224, 242 * clamp01((out - 0.62) / 0.36) ** 1.5];
  });
}

export const MEMORY_HAZE_SET = {
  id: "memory-haze",
  pictures: {
    // All soft: a quarter of the pixels hold it.
    "memory-haze": { w: W, h: H, scale: DEN_SCALE / 4, paint: haze },
  },
} satisfies ScenerySet;
