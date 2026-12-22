/**
 * Pillarfoot asleep (chapter 1: the week it overslept, and before the
 * village wakes), as pictures over the square's own (square.ts):
 * `square-shutters`, every house shut, gone the moment the pillar rings;
 * `square-gate-shut`, the Coliseum's great gate behind it shut, as it is
 * until its Keeper opens it; `memory-haze`, a cream haze closing in from the
 * frame's edges round something told.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { clamp01, fbm, grain, type Ctx } from "./brush";
import { shutHouse } from "./houses";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { HOUSES, SQUARE_COLISEUM } from "./square-plan";
import { coliseum } from "./vale-land";

const { w: W, h: H } = FRAME;

/** The great gate's part of the frame (backdrops/square.ts boxes it there). */
export const GATE_BOX = {
  x: SQUARE_COLISEUM.x - 116,
  y: H * HORIZON - 142,
  w: 232,
  h: 146,
} as const;

const shutters = (c: Ctx) => {
  for (const o of HOUSES) shutHouse(c, o);
};

function gateShut(c: Ctx) {
  c.translate(-GATE_BOX.x, -GATE_BOX.y);
  coliseum(c, SQUARE_COLISEUM.x, { ...SQUARE_COLISEUM.view, gate: "shut" });
}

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

export const SHUTTERS_SET = {
  id: "shutters",
  pictures: {
    "square-shutters": { w: W, h: H, scale: DEN_SCALE, paint: shutters },
    "square-gate-shut": {
      w: GATE_BOX.w,
      h: GATE_BOX.h,
      opaque: true,
      scale: DEN_SCALE,
      paint: gateShut,
    },
    // All soft: a quarter of the pixels hold it.
    "memory-haze": { w: W, h: H, scale: DEN_SCALE / 4, paint: haze },
  },
} satisfies ScenerySet;
