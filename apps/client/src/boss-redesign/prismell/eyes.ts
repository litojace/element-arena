// Prismell's eyes, both on one piece per view: round, dark-rimmed, violet
// and full of light, and very sure of themselves.
import type { Ctx } from "../kit/brush";
import {
  closedEye,
  dizzyEye,
  openEye,
  type Eye,
  type Lash,
  type Look,
} from "../kit/eye";
import type { Pt } from "../kit/view";
import type { Materials } from "./palette";
import { onHead } from "./place";
import { EYE } from "./shape";

const LOOKS = {
  idle: { lid: 0.12, tilt: -0.02 },
  glare: { lid: 0.36, tilt: 0.34, pupil: 0.86, crease: 0.55 },
  wide: { lid: 0, tilt: -0.05, pupil: 0.72, big: 1.12 },
  hurt: { lid: 0.58, tilt: 0.3, lower: 0.3, crease: 0.6 },
  // Its temper: down its nose at you, and then beside itself.
  annoyed: { lid: 0.46, tilt: 0.2, glance: 0.2, pupil: 0.9, crease: 0.45 },
  furious: {
    lid: 0.28,
    tilt: 0.56,
    pupil: 0.62,
    lit: true,
    crease: 0.9,
    big: 1.08,
  },
} satisfies Record<string, Look>;
export const EYE_LOOKS = [
  ...(Object.keys(LOOKS) as (keyof typeof LOOKS)[]),
  "closed",
  "dizzy",
] as const;
export type EyeLook = (typeof EYE_LOOKS)[number];

const W = 9.4,
  H = 10.8;
const LASHES: Lash[] = [
  [2, 0.3, -0.2, 1.1],
  [4, 0.22, -0.28, 1],
  [6, 0.12, -0.27, 0.8],
];
const eyesOf = (view: number, big = 1): Eye[] =>
  view > 2
    ? []
    : [1, -1].flatMap((side) => {
        const p = onHead(view, EYE.x * side, EYE.y);
        if (p.facing < 0.1) return [];
        return {
          at: p,
          w: W * big * Math.max(view === 2 ? 0.76 : 0.58, p.wide),
          h: H * big,
          out: (view === 2 ? -1 : side) as 1 | -1,
          lashes: LASHES,
          fine: 0.6,
          bare: true,
        };
      });
export const eyesAt = (view: number): Pt[] => eyesOf(view).map((e) => e.at);

export function paintEyes(ctx: Ctx, view: number, name: EyeLook, m: Materials) {
  const look: Look | undefined =
    name === "closed" || name === "dizzy" ? undefined : LOOKS[name];
  const colors = {
    skin: m.skin,
    iris: look?.lit ? m.blaze : m.iris,
    gleam: m.gleam,
    dark: m.dark,
    sky: m.sky,
  };
  for (const eye of eyesOf(view, look?.big))
    if (look) openEye(ctx, eye, look, colors);
    else if (name === "closed") closedEye(ctx, eye, colors);
    else dizzyEye(ctx, eye, colors);
}
