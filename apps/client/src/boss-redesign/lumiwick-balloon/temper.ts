// Its anger, chapter by chapter: happy with its toasting; then put out, for
// the marshmallow has caught; then beside itself, the thing in flames and its
// own paper smoldering. Looks only: an attack's own pose takes over as it
// winds up.
import { GROUND_H, type LumiCue, type LumiPose } from "../../boss-lumiwick";
import { clamp, lerp, smooth } from "../kit/color";
import { grown, roaring } from "../kit/ladder";
import type { Riser } from "../kit/riser";
import type { LumiTemper } from "../lumiwick/temper";
import { KNOB, POST } from "./cap";
import type { ExprName } from "./eyes";
import { giltTint } from "./gilt";
import { armsAt } from "./holding";
import type { MouthName } from "./mouth";
import { SIZE, SKINS, seated } from "./shape";
import { toastingOf } from "./toasting";

/** Its fire in each chapter: how wide, and how many tongues leap over the rim. */
export interface Temper {
  wide: number;
  leaps: number;
}
export const TEMPERS: Temper[] = [
  { wide: 1, leaps: 0 },
  { wide: 1.1, leaps: 2 },
  { wide: 1.2, leaps: 4 },
];
/**
 * How high today's hovers at rest, and how much lower this one does: it is
 * taller, and its pennant stays clear of the raid's words on a phone.
 */
const HOVER = 150;
export const LOWER = 51;
export const LOWER_DOWN = 22;
/**
 * How high over the floor its pennant may stand (units), so it stays under the
 * raid's words as it roars and leaps; and how far over its middle that is.
 */
const CEILING = 318;
const TALL = -seated({ x: 0, y: -(SKINS.full.top + KNOB + POST + 4) }).y;
/** It is squashed and stretched about this height, as today's is (hemY). */
const HEM = 66;

/** 0-1: how slack its paper hangs: its fire is low and it is on the floor. */
export const slackness = (P: LumiPose) => smooth(0.04, 0.28, P.dim);
/** How much nearer its brazier a slack one sits. */
const SINKS = 15 * SIZE;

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
  /** Its temper swells it to the sides, never up into the raid's words. */
  wide: number;
  lean: number;
  lash: number;
  speed: number;
}
const POSTURE: Record<number, Posture> = {
  2: { wide: 0.015, lean: 0.03, lash: 0.05, speed: 4 },
  3: { wide: 0.03, lean: 0.06, lash: 0.1, speed: 6.5 },
};

/** 0-1: how far it is from any attack: none wound up, none just cast. */
const idling = (c: LumiCue) =>
  c.stagger || c.exposed || c.dead
    ? 0
    : (1 - smooth(0, 0.25, clamp(c.windup))) * smooth(0.5, 0.9, c.castAge);
const lowerAt = (h: number, aloft: number) =>
  lerp(LOWER_DOWN * clamp((h - GROUND_H) / 28), LOWER, aloft);

/** Faces today's tables have no name for: at its toasting, brought down, blowing. */
function ownFaces(P: LumiPose, c: LumiCue) {
  if (P.action === "idle" && P.expr === "idle" && P.phase === 1) {
    const { raised } = toastingOf(P);
    P.expr = raised > 0.5 ? "adore" : raised > 0.05 ? "idle" : "watch";
    if (raised > 0.5) P.mouth = "grin";
  }
  if ((c.exposed || c.dead) && P.expr === "wide" && P.dim > 0.2) {
    P.expr = "woe";
    if (P.mouth === "flat") P.mouth = "pout";
  }
  if (c.windKind === "snuff-gale" && !c.dead && !c.exposed && !c.stagger) {
    P.expr = "glare";
    P.mouth = "o";
  }
}
/** It swells a little as its fire does, and sinks as that burns down. */
function breathe(P: LumiPose, rest: number) {
  const breath = P.stir ? Math.sin(P.clock * 1.7 + 0.9) : 0;
  P.sx *= 1 + breath * 0.012 * rest;
  P.sy *= 1 + breath * 0.016 * rest;
  P.fl *= 1 + 0.12 * Math.sin(P.clock * 1.7 + 1.7) * (P.stir ? rest : 0);
}
/** Keeps its pennant under the raid's words, whatever a table asks for. */
function keepUnder(P: LumiPose) {
  if (P.dive > 0) return;
  P.h = Math.min(P.h, CEILING - (TALL + HEM) * P.sy + HEM);
}
export const TEMPER: LumiTemper = {
  gilt: giltTint,
  settle(P, c) {
    P.gilt = c.gilded;
    P.stir = !c.reduced && !!c.lavish;
    P.arms = armsAt(c);
    ownFaces(P, c);
    // A hit makes it flinch where it hovers: its height leaves hits alone.
    const idle = idling(c),
      rest = idle * (1 - smooth(0, 0.25, clamp(c.hurt))),
      aloft = clamp((P.h - (HOVER - 30)) / 30);
    P.aloft = idle * aloft;
    P.h -= idle * lowerAt(P.h, aloft);
    P.bdy += SINKS * slackness(P) * (1 - P.crumple);
    anger(P, c, rest);
    breathe(P, rest);
    keepUnder(P);
  },
};
/**
 * A new chapter: its burner roars up into it and it swells, then lets the
 * heat go. Reduced, only the light comes and goes.
 */
function blast(P: LumiPose, c: LumiCue) {
  const heat = smooth(0, 0.3, c.roarAge) * (1 - smooth(0.9, 1.8, c.roarAge));
  if (heat < 0.01) return;
  P.flare = Math.max(P.flare, heat);
  P.heat = Math.max(P.heat, heat * 0.8);
  if (c.reduced) return;
  P.fl *= 1 + heat * 1.1;
  P.sx *= 1 + heat * 0.1;
  P.sy *= 1 + heat * 0.07;
}
function anger(P: LumiPose, c: LumiCue, rest: number) {
  const at = POSTURE[P.phase];
  if (!at || c.dead) return;
  P.turned = c.reduced ? 1 : smooth(0.05, 0.7, c.roarAge);
  P.expr = P.blinks ? BLINKS[P.phase] : (FACES[P.phase][P.expr] ?? P.expr);
  P.mouth = MOUTHS[P.phase][P.mouth] ?? P.mouth;
  if (c.stagger || c.exposed) return;
  const roar = roaring(ROARS, P.phase, c.roarAge, P.mouth === "grin", ROAR);
  if (roar) [P.expr, P.mouth] = [roar, "roar"];
  blast(P, c);
  const has = (of: (rung: Posture) => number) =>
      grown(POSTURE, P.phase, P.turned!, of),
    lash = P.stir ? has((p) => p.lash * Math.sin(P.clock * p.speed)) : 0;
  P.sx *= 1 + has((p) => p.wide) * rest;
  P.sy *= 1 - has((p) => p.wide) * 0.5 * rest;
  P.pitch += has((p) => p.lean) * rest;
  P.liftR += (has((p) => p.lash) * 2 + lash) * rest;
}

/** Embers off its smoldering seams in the last chapter. */
export const EMBERS: Riser[] = [
  { x: -70, y: -52, dx: -22, dy: -34, late: 0, size: 1.1 },
  { x: 66, y: -66, dx: 24, dy: -36, late: 0.37, size: 0.9 },
  { x: -46, y: 18, dx: -30, dy: -50, late: 0.62, size: 0.9 },
  { x: 50, y: 20, dx: 28, dy: -54, late: 0.83, size: 1 },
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
/** Smoke off its coals once they are going out, up past its sides. */
export const SMOKES: Riser[] = [1, -1].map((way, i) => ({
  key: `smoke${i}`,
  piece: "smoke",
  from: { x: 34 * way, y: -16 },
  drift: { x: 46 * way, y: -62 },
  size: [0.8, 1.5],
  strong: 0.95,
  every: 2.6,
  lasts: 2.4,
  late: i / 2,
}));
