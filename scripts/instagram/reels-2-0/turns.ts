/**
 * How calmly a filmed fight's fighters turn (README.md here), from its
 * snapshots: the owner stopped a Reel whose fighters turned nearly every
 * frame. cast.ts refuses a play that is not calm.
 */
import {
  AnimationController,
  facing,
} from "../../../apps/client/src/animation/controller";
import { SteadyFacing } from "../../../apps/client/src/battle/steady-facing";
import { SEATS } from "../../app-store/preview/battle-sim";
import {
  CHARACTERS,
  unpackSnapshot,
  type Fighter,
  type WireSnapshot,
} from "../../../packages/shared/src/index";
import { FPS } from "./plan";

/** Milliseconds a cast's pose lasts, as the game's own (controls.ts, castDuration). */
const CAST = { basic: 220, skill: 360, ultimate: 650 };
/** Slower than this a fighter stands, and looks where it aims (arena-scene.ts). */
const STANDS = 12;

/** The shortest a facing may last (s), and the most turns a second. */
export const CALM = { held: 0.25, turns: 1.5 };

export type Turns = {
  /** Its turns a second. */
  rate: number;
  /** Facings that last less than CALM.held. */
  flicks: number;
  /** Times it walks back the way it just came, within CALM.held. */
  reversals: number;
};

/** Whether it walks itself; one that moves without is thrown by a hit. */
const wishes = ({ lastInput }: Fighter) =>
  Math.hypot(lastInput?.dx ?? 0, lastInput?.dy ?? 0) > 0;

/** Whether an attack's pose, a wind-up or a breath shows. */
const attacks = ({ state }: AnimationController, p: Fighter) =>
  state === "basic" || state.startsWith("skill") || !!p.charge || !!p.channel;

/**
 * Each fighter's facing in every snapshot, as the game draws it (arena-scene.ts:
 * it watches its aim, and steps back when it walks away from it). One that a
 * hit throws keeps the facing it had: that turn is the hit's.
 */
export function facings(snaps: WireSnapshot[]): Map<string, string[]> {
  const rigs = new Map<string, AnimationController>();
  const steady = new SteadyFacing();
  const seen = new Map<string, string[]>();
  const hp = new Map<string, number>();
  let last = -1;
  snaps.forEach((wire, i) => {
    const now = (i * 1000) / FPS;
    const { players, events, time } = unpackSnapshot(wire);
    const casts = events.filter((e) => e.kind === "cast" && e.id > last);
    last = Math.max(last, ...events.map((e) => e.id));
    for (const p of players) {
      const rig = rigs.get(p.id) ?? new AnimationController();
      rigs.set(p.id, rig);
      if (p.hp < (hp.get(p.id) ?? p.hp)) rig.trigger("hurt", now, 160);
      hp.set(p.id, p.hp);
      const { basic, skills, speed: runs } = CHARACTERS[p.character];
      for (const cast of casts.filter((e) => e.owner === p.id)) {
        const slot = skills.findIndex((a) => a.id === cast.abilityId);
        if (slot >= 0)
          rig.trigger(
            `skill${slot}` as "skill0",
            now,
            slot === 3 ? CAST.ultimate : CAST.skill,
            cast.id,
          );
        else if (cast.abilityId === basic.id)
          rig.trigger("basic", now, CAST.basic, cast.id);
      }
      const speed = Math.hypot(p.vx, p.vy);
      const dashing = p.dashUntil > time;
      const drawn = facing(
        steady.angleOf(p.id, now, {
          aim: p.angle,
          walk: speed > STANDS ? Math.atan2(p.vy, p.vx) : undefined,
          attacking: attacks(rig, p),
          nextAttackIn: (p.basicAt - time) * 1000,
          dashing,
          charging: dashing && rig.state.startsWith("skill"),
          mine: p.id === SEATS[0],
        }),
      );
      const before = seen.get(p.id) ?? [];
      const looks =
        before.length && speed > STANDS && !attacks(rig, p) && !wishes(p)
          ? before[before.length - 1]
          : drawn;
      seen.set(p.id, [...before, looks]);
      rig.update(
        {
          hp: p.hp,
          speed,
          angle: p.angle,
          dash: dashing,
          jump: p.jumpUntil > time,
          charging: !!p.charge,
        },
        now,
        runs * 0.65,
      );
    }
  });
  return seen;
}

/** The turns in a row of facings, one a frame. */
export function countTurns(looks: string[]): Pick<Turns, "rate" | "flicks"> {
  const at = looks.flatMap((l, i) => (i && l !== looks[i - 1] ? [i] : []));
  return {
    rate: at.length / (looks.length / FPS),
    flicks: at.filter((f, i) => i && f - at[i - 1] < CALM.held * FPS).length,
  };
}

export type Way = { vx: number; vy: number; dashes: boolean; walks: boolean };

/**
 * The times a walk turns back within CALM.held. A dash is no walk (a shell
 * bounces), and neither is being thrown by a hit.
 */
export function countReversals(ways: Way[]): number {
  let count = 0;
  let walked: { vx: number; vy: number; at: number } | undefined;
  ways.forEach(({ vx, vy, dashes, walks }, at) => {
    const speed = Math.hypot(vx, vy);
    if (dashes) walked = undefined;
    if (dashes || !walks || speed <= STANDS) return;
    if (walked && at - walked.at < CALM.held * FPS) {
      const along =
        (vx * walked.vx + vy * walked.vy) /
        (speed * Math.hypot(walked.vx, walked.vy));
      if (along < -0.5) count++;
    }
    walked = { vx, vy, at };
  });
  return count;
}

/** How each of `who` turns over the snapshots shown. */
export function turnsOf(
  snaps: WireSnapshot[],
  warm: number,
  who: (id: string) => boolean = () => true,
): Map<string, Turns> {
  const shown = snaps.slice(warm).map((s) => {
    const { players, time } = unpackSnapshot(s);
    return players.map((p) => ({
      ...p,
      dashes: p.dashUntil > time,
      walks: wishes(p),
    }));
  });
  return new Map(
    [...facings(snaps)]
      .filter(([id]) => who(id))
      .map(([id, looks]) => [
        id,
        {
          ...countTurns(looks.slice(warm)),
          reversals: countReversals(
            shown.flatMap((all) => all.find((p) => p.id === id) ?? []),
          ),
        },
      ]),
  );
}

/** Whether a viewer sees it stand, step and turn on purpose. */
export const calm = ({ rate, flicks, reversals }: Turns) =>
  rate <= CALM.turns && flicks === 0 && reversals === 0;
