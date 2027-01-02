// Reduce motion: every attack keeps its new picture, held still. It fades in
// where it strikes, stays a moment, melts into what is left once it is over
// (cold, dull) and fades out; nothing leaps, turns or spreads. What the fight itself moves (a wave, a bubble) moves as it does.
import type Phaser from "phaser";
import type { BossCast } from "../../boss-performance";
import type { Fx } from "../../fx-engine";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clamp, smooth, swell } from "./motion";
import { lasting, type Moment, type MomentKind } from "./moments";
import type { Stage } from "./stage";

/**
 * The one moment of an attack that tells it best, held for Reduce motion.
 * `false`: nothing is drawn (what falls or flies would hang in the air).
 */
export interface Still {
  /** Of its wind-up: the share of the way to the hit (0 to 1). `true`: as it goes. */
  warning?: number | boolean;
  /** Of what it leaves: its age (s). `true`: it follows the fight as it goes. */
  hit?: number | boolean;
  /** The age that shows it over: what glowed is out, what stood is down. */
  over?: number;
  /** When its strike arrives, where the boss has to get there first (s). */
  from?: (cast: BossCast) => number;
  /**
   * A part of its own body does it (`stage.body`): whole from the wind-up into
   * the strike, where everything else gives way.
   */
  joins?: boolean;
}
export const STILL = { warning: 0.7, hit: 0.3 } as const;
/** A boss's own moments. Hurt comes many times a second: never held. */
export const STILL_MOMENT: Record<MomentKind, number | false> = {
  chapter: 0.75,
  hurt: false,
  stagger: 0.35,
  beaten: 0.9,
};
/** How long a held picture takes to come, and to go (s). */
const COMES = 0.12,
  GOES = 0.42;
/** A wind-up's picture gives way to its strike over this long (s). */
const HANDS_OVER = 0.1;
/** A strike is held this long, then gives way to what is left (s). */
const HOLDS = 0.3,
  MELTS = 0.3;
/** The share of that in which only what is left comes up, over the strike. */
const COVERS = 0.25;

/** The stage at `show`, a part of the boss's own body on it at `body`. */
const heldStage = (stage: Stage, show: number, body: number, at?: number) => {
  const held = stage.still(show, at);
  if (body !== show) held.body = stage.still(body, at);
  return held;
};

/**
 * Draws something that happened at its age now or, under Reduce motion, held
 * at one age (then at the age it is `over`), faded in and out over its `life`.
 */
export function play<T extends { age: number; warned?: number }>(
  stage: Stage,
  it: T,
  life: number,
  held: number | boolean,
  draw: (stage: Stage, it: T) => void,
  { over, joins }: Pick<Still, "over" | "joins"> = {},
) {
  if (!stage.calm || held === true) return draw(stage, it);
  const show = swell(it.age, life, COMES, GOES);
  if (held === false || it.age >= life) return;
  const melted = over === undefined ? 0 : clamp((it.age - HOLDS) / MELTS),
    // The one comes up over the other before that is gone: little shows through.
    stays = 1 - smooth((melted - COVERS) / (1 - COVERS)),
    strike = show * stays,
    body = joins ? smooth((life - it.age) / GOES) * stays : strike,
    after = show * smooth(melted * 2);
  if (body > 0.01) draw(heldStage(stage, strike, body), { ...it, age: held });
  // `life` already ends it early for the next warning.
  if (after > 0.01)
    draw(stage.still(after), { ...it, age: over!, warned: undefined });
}
/** One of a boss's own moments; `held` where another age tells its own best. */
export const playMoment = (
  stage: Stage,
  m: Moment,
  life: Record<MomentKind, number>,
  draw: (stage: Stage, m: Moment) => void,
  held: Partial<typeof STILL_MOMENT> = {},
) =>
  play(
    m.cut === undefined ? stage : stage.still(lasting(m)),
    m,
    life[m.kind],
    held[m.kind] ?? STILL_MOMENT[m.kind],
    draw,
  );
/** A warning's own picture: growing or, under Reduce motion, held. */
export function playWarning(
  stage: Stage,
  w: RaidWarning,
  held: number | boolean,
  draw: (stage: Stage, w: RaidWarning) => void,
  joins = false,
) {
  if (!stage.calm || held === true) return draw(stage, w);
  if (held === false) return;
  const start = w.startedAt ?? w.at - 1.2,
    comes = smooth((stage.time - start) / (COMES * 2)),
    show = comes * smooth((w.at - stage.time) / HANDS_OVER),
    body = joins ? comes : show;
  if (body > 0.01)
    draw(heldStage(stage, show, body, start + clamp(held) * (w.at - start)), w);
}

type Pen = Phaser.GameObjects.Graphics;
const PENS = ["g", "solid", "floor", "floorSolid", "ground"];
/** Everything drawn with it is that much fainter. */
const fainter = (pen: Pen, show: number): Pen =>
  new Proxy(pen, {
    get(target, key, self) {
      const own = Reflect.get(target, key) as unknown;
      if (typeof own !== "function") return own;
      return (...args: unknown[]) => {
        // A color is always followed by how solid it is.
        const at = key === "fillStyle" ? 1 : key === "lineStyle" ? 2 : 0;
        if (at) args[at] = ((args[at] as number | undefined) ?? 1) * show;
        const out = own.apply(target, args) as unknown;
        return out === target ? self : out;
      };
    },
  });
/** The effects engine as ever, with fainter pens. */
export const faded = (fx: Fx, show: number): Fx =>
  new Proxy(fx, {
    get(target, key) {
      const own = Reflect.get(target, key) as unknown;
      if (PENS.includes(key as string)) return fainter(own as Pen, show);
      if (key === "stand")
        return (...at: Parameters<Fx["stand"]>) =>
          fainter(target.stand(...at), show);
      return typeof own === "function" ? own.bind(target) : own;
    },
  });
