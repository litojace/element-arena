// Its anger, chapter by chapter: pleased with itself; then put out, for its
// hair won't lie down; then beside itself, its hair a mane and its paper
// burning. Looks only: an attack's own pose takes over as it winds up.
import { GROUND_H, type LumiCue, type LumiPose } from "../../boss-lumiwick";
import { clamp, lerp, smooth } from "../kit/color";
import { grown, roaring } from "../kit/ladder";
import type { Riser } from "../kit/riser";
import type { LumiTemper } from "../lumiwick/temper";
import { strokeOf } from "./combing";
import type { ExprName } from "./eyes";
import { giltTint } from "./gilt";
import type { MouthName } from "./mouth";

/** Its hair in each chapter: how tall and wide, and how many locks stand up. */
export interface Hairdo {
  tall: number;
  wide: number;
  loose: number;
}
export const HAIRDOS: Hairdo[] = [
  { tall: 1, wide: 1, loose: 0 },
  { tall: 0.98, wide: 1.06, loose: 2 },
  { tall: 0.96, wide: 1.16, loose: 3 },
];
/** How high today's hovers at rest, and how much lower this one does. */
const HOVER = 150;
export const LOWER = 34;
export const LOWER_DOWN = 18;

const FACES: Record<number, Partial<Record<string, ExprName>>> = {
  2: { idle: "annoyed" },
  3: { idle: "furious", glare: "furious" },
};
const BLINKS: Record<number, ExprName> = {
  2: "annoyedBlink",
  3: "furiousBlink",
};
const MOUTHS: Record<number, Partial<Record<string, MouthName>>> = {
  2: { smirk: "pout" },
  3: { smirk: "snarl" },
};
const ROARS: Record<number, ExprName> = { 2: "annoyed", 3: "furious" };
const ROAR = 2.3;
interface Posture {
  tall: number;
  lean: number;
  lash: number;
  speed: number;
}
const POSTURE: Record<number, Posture> = {
  2: { tall: 0.02, lean: 0.03, lash: 0.05, speed: 4 },
  3: { tall: 0.04, lean: 0.06, lash: 0.1, speed: 6.5 },
};

/** 0-1: how far it is from any attack: none wound up, none just cast. */
const idling = (c: LumiCue) =>
  c.stagger || c.exposed || c.dead
    ? 0
    : (1 - smooth(0, 0.25, clamp(c.windup))) * smooth(0.5, 0.9, c.castAge);
const lowerAt = (h: number, aloft: number) =>
  lerp(LOWER_DOWN * clamp((h - GROUND_H) / 28), LOWER, aloft);

/** Faces today's tables have no name for: at its comb, out of hair, blowing. */
function ownFaces(P: LumiPose, c: LumiCue) {
  if (P.action === "idle" && P.expr === "idle" && P.phase === 1)
    if (!c.reduced && !strokeOf(P).admired) P.expr = "preen";
  if ((c.exposed || c.dead) && P.expr === "wide" && P.dim > 0.2) {
    P.expr = "woe";
    if (P.mouth === "flat") P.mouth = "pout";
  }
  if (c.windKind === "snuff-gale" && !c.dead && !c.exposed && !c.stagger) {
    P.expr = "glare";
    P.mouth = "o";
  }
}
export const TEMPER: LumiTemper = {
  gilt: giltTint,
  settle(P, c) {
    P.gilt = c.gilded;
    P.stir = !c.reduced && !!c.lavish;
    ownFaces(P, c);
    // A hit makes it flinch where it hovers: its height leaves hits alone.
    const idle = idling(c),
      rest = idle * (1 - smooth(0, 0.25, clamp(c.hurt))),
      aloft = clamp((P.h - (HOVER - 30)) / 30);
    P.aloft = idle * aloft;
    P.h -= idle * lowerAt(P.h, aloft);
    const at = POSTURE[P.phase];
    if (!at || c.dead) return;
    P.turned = c.reduced ? 1 : smooth(0.05, 0.7, c.roarAge);
    P.expr = P.blinks ? BLINKS[P.phase] : (FACES[P.phase][P.expr] ?? P.expr);
    P.mouth = MOUTHS[P.phase][P.mouth] ?? P.mouth;
    if (c.stagger || c.exposed) return;
    const roar = roaring(ROARS, P.phase, c.roarAge, P.mouth === "grin", ROAR);
    if (roar) [P.expr, P.mouth] = [roar, "roar"];
    const has = (of: (rung: Posture) => number) =>
        grown(POSTURE, P.phase, P.turned!, of),
      lash = P.stir ? has((p) => p.lash * Math.sin(P.clock * p.speed)) : 0;
    P.sy *= 1 + has((p) => p.tall) * rest;
    P.sx *= 1 - has((p) => p.tall) * 0.7 * rest;
    P.pitch += has((p) => p.lean) * rest;
    P.liftR += (has((p) => p.lash) * 2 + lash) * rest;
  },
};

/** Embers off its hair and the burns of the last chapter. */
export const EMBERS: Riser[] = [
  { x: -52, y: -92, dx: -22, dy: -34, late: 0, size: 1.1 },
  { x: 48, y: -96, dx: 24, dy: -36, late: 0.37, size: 0.9 },
  { x: -66, y: 22, dx: -26, dy: -58, late: 0.62, size: 0.8 },
  { x: 68, y: 14, dx: 24, dy: -62, late: 0.83, size: 1 },
].map(({ x, y, dx, dy, late, size }, i) => ({
  key: `ember${i}`,
  piece: "ember",
  from: { x, y },
  drift: { x: dx, y: dy },
  size: [size, size * 0.35],
  strong: 0.95,
  every: 2.1,
  lasts: 1.9,
  late,
  glow: true,
}));
/** Smoke off the hole, from where its hair was. */
export const SMOKES: Riser[] = [0, 0.5].map((late, i) => ({
  key: `smoke${i}`,
  piece: "smoke",
  from: { x: 4 - i * 14, y: -20 },
  drift: { x: 10 - i * 22, y: -46 },
  size: [0.85, 1.6],
  strong: 0.95,
  every: 2.6,
  lasts: 2.4,
  late,
}));
