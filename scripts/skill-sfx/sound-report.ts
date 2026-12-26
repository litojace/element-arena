/**
 * How closely the rendered sound keeps to the skills (play-match.spec.ts).
 * A skill's first and last moment come from the snapshots alone, not from
 * the game's own reading of them (skill-tracker.ts).
 */
import {
  CHARACTERS,
  RULES,
  type Ability,
  type WireSnapshot,
} from "../../packages/shared/src/index";
import { kitOf } from "../../apps/client/src/skill-audio/skill-audio";
import {
  isMovedBy,
  MOVES,
  type MovedBy,
} from "../../apps/client/src/skill-audio/held";
import type { Started } from "./offline-game";

/** The envelope's step (offline-game.ts). */
const STEP = 0.005;
/** A bed is there from, and gone under, this much of its own loudest. */
const GONE = 10 ** (-40 / 20);
const ms = (s: number) => Math.round(s * 1000);

/** Each clip the game started, and how long after its snapshot (ms). */
export const clipReport = (started: Started[]) =>
  started.map((s) => ({
    clip: `${s.champion}/${s.clip}`,
    at: +s.on.toFixed(3),
    delayMs: +((s.at - s.on) * 1000).toFixed(1),
    bed: s.loop || undefined,
  }));

interface Stretch {
  ability: string;
  from: number;
  /** The first snapshot without it. */
  to: number;
}
/** The statuses a skill leaves on its caster, and which skill leaves each. */
const WORN = {
  brace: (a) => a.kind === "taunt",
  stealth: (a) => a.kind === "veil",
  counter: (a) => a.kind === "counter",
  shield: (a) => a.kind === "barrier",
  empower: (a) => a.kind === "buff" && !a.status,
  shell: (a) => a.kind === "rest",
  giant: (a) => !!a.giant,
} satisfies Record<string, (a: Ability) => boolean>;
/** Which of your slots holds what in the snapshot (as the server set it). */
function heldSlots(snapshot: WireSnapshot): Partial<Record<string, number>> {
  const me = snapshot.players.find((p) => p.id === "me")!;
  const { skills } = CHARACTERS[me.character];
  const kinds = skills.map((a) => a.kind);
  const clamped = snapshot.players.some((p) =>
    p.statuses.some((s) => s.kind === "clamp" && s.by === "me"),
  );
  const worn = Object.entries(WORN)
    .filter(
      ([kind]) =>
        me.hp > 0 && me.statuses.some((s) => s.kind === kind && !s.by),
    )
    .map(([kind, leaves]) => [kind, skills.findIndex(leaves)]);
  const thrown = snapshot.projectiles.some(
    (p) =>
      p.owner === "me" &&
      skills.some((a) => a.boomerang && a.id === p.abilityId),
  );
  return {
    breath: me.channel?.skill,
    link: me.tether?.skill,
    double: me.clone ? kinds.indexOf("clone") : undefined,
    clamp: clamped ? kinds.indexOf("clamp") : undefined,
    grab: me.grab?.skill,
    burrow: me.burrow?.slot,
    cyclone: me.burrow ? undefined : me.cyclone?.slot,
    ...Object.fromEntries(worn),
    boomerang: thrown ? skills.findIndex((a) => a.boomerang) : undefined,
  };
}
/** When each of your skills with a bed was there, in the snapshots. */
export function bedStretches(snaps: WireSnapshot[]): Stretch[] {
  const open = new Map<string, Stretch>(),
    done: Stretch[] = [];
  let move: { ability: string; until: number; by: MovedBy } | undefined;
  let seen = 0;
  snaps.forEach((s, i) => {
    const t = i / RULES.tick;
    const me = s.players.find((p) => p.id === "me")!;
    const here = new Set<string>();
    for (const e of s.events) {
      if (e.id <= seen) continue;
      seen = e.id;
      // A plain jump is airborne too, a plain dash dashes: only the skill's
      // own cast starts its move.
      const by = kitOf(e.abilityId ?? "")?.bed?.while;
      if (e.kind === "cast" && e.owner === "me" && isMovedBy(by))
        move = { ability: e.abilityId!, until: MOVES[by](me), by };
    }
    if (s.phase === "playing") {
      for (const z of s.zones)
        if (z.owner === "me" && kitOf(z.abilityId)?.bed?.while === "zone")
          here.add(z.abilityId);
      // (A rush stops short on whoever it meets, never later.)
      if (
        move &&
        me.hp > 0 &&
        MOVES[move.by](me) <= move.until + 0.01 &&
        MOVES[move.by](me) > s.time
      )
        here.add(move.ability);
      for (const [by, slot] of Object.entries(heldSlots(s))) {
        const id = CHARACTERS[me.character].skills[slot ?? -1]?.id;
        if (id && kitOf(id)?.bed?.while === by) here.add(id);
      }
    }
    for (const id of here)
      if (!open.has(id)) open.set(id, { ability: id, from: t, to: t });
    for (const [id, stretch] of open)
      if (!here.has(id)) {
        stretch.to = t;
        done.push(stretch);
        open.delete(id);
      }
  });
  return done;
}
/**
 * Each bed's first and last sound in the samples of a render with nothing
 * but beds, against its skill's (ms; + is late). A round whose beds overlap
 * can't be told apart this way: only stretches alone are measured.
 */
export function bedReport(snaps: WireSnapshot[], envelope: number[]) {
  const all = bedStretches(snaps);
  return all
    .filter(
      (a) =>
        !all.some((b) => b !== a && b.from < a.to + 0.3 && a.from < b.to + 0.3),
    )
    .map(({ ability, from, to }) => {
      const first = Math.floor((from - 0.1) / STEP),
        last = Math.ceil((to + 0.3) / STEP);
      const heard = envelope.slice(Math.max(0, first), last);
      const loud = Math.max(...heard) * GONE;
      const at = (k: number) => (Math.max(0, first) + k) * STEP;
      return {
        ability,
        from: +from.toFixed(3),
        to: +to.toFixed(3),
        startsMs: ms(at(heard.findIndex((v) => v > loud)) - from),
        endsMs: ms(at(heard.findLastIndex((v) => v > loud) + 1) - to),
      };
    });
}
