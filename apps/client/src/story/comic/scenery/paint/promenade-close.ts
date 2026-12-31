/**
 * The Promenade close to: a lamp post, the photo spot. Each is cut to its
 * box in the frame and laid over the boulevard out of focus.
 */
import { PROMENADE_BOXES } from "../promenade-places";
import { castShade, type Ctx, type RGB } from "./brush";
import {
  LAMP_GLOBE,
  TAU,
  glint,
  lampPost,
  photoFrame,
} from "./promenade-props";

const plain = (col: RGB) => col;
export const CLOSE_LAMP = { x: 170, foot: 760, k: 1.22 } as const;
export function closeLamp(c: Ctx) {
  const { x, foot, k } = CLOSE_LAMP;
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + 16, foot + 6, 96, 13, 0, 0, TAU);
      g.fill();
    },
    12,
  );
  c.save();
  c.translate(x, foot);
  c.scale(k, k);
  lampPost(c, k, plain, { side: 1, on: true, seed: 3 });
  c.restore();
}
export function lampGlow(c: Ctx) {
  const x = PROMENADE_BOXES.lamp.x + CLOSE_LAMP.x - PROMENADE_BOXES.lampGlow.x,
    y =
      PROMENADE_BOXES.lamp.y +
      CLOSE_LAMP.foot -
      LAMP_GLOBE * CLOSE_LAMP.k -
      PROMENADE_BOXES.lampGlow.y;
  const g = c.createRadialGradient(x, y, 20, x, y, 240);
  g.addColorStop(0, "rgba(255,247,206,0.85)");
  g.addColorStop(0.3, "rgba(255,226,150,0.42)");
  g.addColorStop(1, "rgba(255,206,110,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, PROMENADE_BOXES.lampGlow.w, PROMENADE_BOXES.lampGlow.h);
}

export function photoSpot(c: Ctx) {
  const k = 1.12;
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(430, 536, 410, 16, 0, 0, TAU);
      g.fill();
    },
    12,
  );
  c.save();
  c.translate(430, 536);
  c.scale(k, k);
  photoFrame(c, k, plain);
  for (const [x, y] of [
    [-268, -300],
    [262, -160],
  ])
    glint(c, x, y, 20);
  c.restore();
}
