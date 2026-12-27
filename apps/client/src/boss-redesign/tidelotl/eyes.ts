// Tidelotl's eyes, both on one piece per view: sleepy, wet and teal.
import type { Ctx } from "../kit/brush";
import { closedEye, dizzyEye, openEye, type Eye, type Look } from "../kit/eye";
import type { Materials } from "./palette";
import { onHead } from "./place";
import { EYE } from "./shape";

/** Every look but the two drawn as lines: closed, and dizzy's spirals. */
export const LOOKS = {
  idle: { lid: 0.27, tilt: -0.06 },
  smug: { lid: 0.46, tilt: -0.12, lower: 0.14, glance: 0.12 },
  glare: { lid: 0.36, tilt: 0.42, pupil: 0.8, crease: 0.7 },
  wide: { lid: 0.02, tilt: 0, pupil: 0.72, big: 1.08 },
  sad: { lid: 0.3, tilt: -0.42, drop: 0.12, tear: true },
  hurt: { lid: 0.6, tilt: 0.32, lower: 0.3, crease: 0.8 },
  annoyed: { lid: 0.42, tilt: 0.36, pupil: 0.84, crease: 0.75 },
  furious: {
    lid: 0.32,
    tilt: 0.52,
    pupil: 0.62,
    lit: true,
    crease: 1,
    lower: 0.1,
  },
} satisfies Record<string, Look>;
export const EYE_LOOKS = [
  ...(Object.keys(LOOKS) as (keyof typeof LOOKS)[]),
  "closed",
  "dizzy",
] as const;
export type EyeLook = (typeof EYE_LOOKS)[number];

const W = 17.5,
  H = 17;

function eyesOf(view: number, big = 1): Eye[] {
  return [1, -1].flatMap((side) => {
    const p = onHead(view, EYE.x * side, EYE.y);
    if (p.facing < 0.12) return [];
    return {
      at: p,
      w: W * big * Math.max(view === 2 ? 0.74 : 0.56, p.wide),
      h: H * big,
      out: (view === 2 ? -1 : side) as 1 | -1,
    };
  });
}

export function paintEyes(ctx: Ctx, view: number, look: EyeLook, m: Materials) {
  const { big } =
    look === "closed" || look === "dizzy" ? { big: 1 } : (LOOKS[look] as Look);
  for (const eye of eyesOf(view, big))
    if (look === "closed") closedEye(ctx, eye, m);
    else if (look === "dizzy") dizzyEye(ctx, eye, m);
    else openEye(ctx, eye, LOOKS[look], m);
}
