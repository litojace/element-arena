// Snoozaku's tail: one round tuft of fur on its rump, joined at (0, 0).
import { line, type Ctx } from "../kit/brush";
import { clamp, seeded, tone } from "../kit/color";
import type { Box } from "./body";
import type { Materials } from "./palette";

const R = 12.5;
export const TAIL_BOX: Box = [-24, -24, 24, 24];
export function paintTail(ctx: Ctx, m: Materials) {
  const rand = seeded(81);
  for (let i = 0; i < 620; i++) {
    const r = Math.sqrt(1 - i / 620) * R,
      a = rand() * Math.PI * 2,
      [ux, uy] = [Math.cos(a), Math.sin(a)],
      l = 3 + rand() * 3,
      up = 0.5 - (0.42 * uy + 0.28 * ux) * (r / R),
      hair = new Path2D();
    hair.moveTo(ux * (r - l * 0.6), uy * (r - l * 0.6));
    hair.quadraticCurveTo(
      ux * r - uy * l * 0.3,
      uy * r + ux * l * 0.3,
      ux * (r + l * 0.5),
      uy * (r + l * 0.5),
    );
    line(ctx, hair, tone(m.fur, clamp(up + (rand() - 0.5) * 0.35), 0.95), 1.2);
  }
}
