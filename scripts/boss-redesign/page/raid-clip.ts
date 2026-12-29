// In the running client's page: a raid's real server arena, stepped a tick at
// a time through a script of attacks, for a clip (scripts/boss-redesign/clip.ts).
import {
  createRaidArena,
  packSnapshot,
} from "../../../tests/visual/harness/rooms";
import type { RaidAttack } from "../../../packages/shared/src/raid";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { sameRaid } from "./even";

/** Something that happens at a moment of the clip. */
export interface Beat {
  /** Seconds in. */
  at: number;
  /** The boss starts this attack, at the second raider unless told which (0, 1). */
  attack?: RaidAttack;
  raider?: number;
  /** The boss's health from here on, as a share of its full bar. */
  health?: number;
  /** Its weak point stands open for this many seconds. */
  exposed?: number;
  /** The second raider, the one it goes for, walks there. */
  walks?: [number, number];
  /** The Storm Twins': the second falls, and gets up after this many seconds. */
  falls?: number;
  /** The Storm Twins': both are caught out, for this many seconds. */
  opens?: number;
}
export interface Scene {
  boss: RaidBossId;
  /** Shown over the clip. */
  words: string;
  seconds: number;
  variant?: "ascendant";
  gilded?: boolean;
  /** Its health when the clip begins, so its chapter. */
  health: number;
  /** Where it stands and the raiders do (arena px): the camera's, the target. */
  from: [number, number];
  raiders: [number, number][];
  beats: Beat[];
  /** Snoozaku's: no dream comes over it, so its temper shows. */
  awake?: boolean;
  /**
   * It keeps its place, in the picture; where it never attacks it faces the
   * first raider, so its face shows. A number: only until this many seconds in.
   */
  stays?: boolean | number;
  /** With `stays`, the Storm Twins': where the other twin keeps its place. */
  partner?: [number, number];
  /** With `copies`: it drifts there and back between these seconds. */
  drifts?: { to: [number, number]; leaves: number; returns: number };
  /** It faces the first raider all through (for attacks its heading doesn't aim). */
  watches?: boolean;
  /** Inkpurr's: these all through, and it stands where it's told too. */
  copies?: [number, number][];
  /** The phone it is filmed on, if not the usual one. */
  phone?: { width: number; height: number };
  /** Also filmed from near: this part of the phone's screen, three times as large. */
  near?: { x: number; y: number; width: number; height: number };
}

/** Units a second a raider walks at. */
const WALK = 290;
/** Units a second it drifts at. */
const DRIFT = 110;
function drifted({ from, drifts }: Scene, seconds: number): [number, number] {
  if (!drifts) return from;
  const { to, leaves, returns } = drifts,
    way = Math.hypot(to[0] - from[0], to[1] - from[1]) / DRIFT,
    along = (since: number) => Math.min(1, Math.max(0, since / way)),
    k = along(seconds - leaves) - along(seconds - returns);
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
}

/** Sets the arena up; returns what to call for each frame of the clip. */
export function playRaid(scene: Scene) {
  const page = window as any;
  const arena: any = createRaidArena("RAID42", scene.boss, {
    variant: scene.variant,
  });
  // Carry on the event numbering, or the client skips what happens.
  arena.serial = (page.__arena?.serial ?? 0) + 5000;
  arena.add("me", "Blaze", "voltkit");
  arena.add("p2", "Frost", "glacelle");
  arena.configure(3);
  arena.start();
  sameRaid(arena);
  arena.phase = "playing";
  arena.raid.gilded = !!scene.gilded;
  const boss = arena.boss(),
    other = arena.players.find((p: any) => p.raidBoss && p !== boss);
  [boss.x, boss.y] = scene.from;
  const left = [...scene.beats].sort((a, b) => a.at - b.at);
  const attacks = left.some(({ attack }) => attack);
  /** Where its raiders stand, and where the second is walking to. */
  const stand = scene.raiders.map(([x, y]) => ({ x, y }));
  let goal: [number, number] | undefined;
  const walk = (elapsed: number) => {
    if (!goal) return;
    const [x, y] = goal,
      at = stand[1],
      left = Math.hypot(x - at.x, y - at.y),
      part = left ? Math.min(1, (WALK * elapsed) / left) : 1;
    at.x += (x - at.x) * part;
    at.y += (y - at.y) * part;
  };
  let health = scene.health,
    seconds = -Infinity;
  /** Sets the bar: the Storm Twins' is one half each. */
  const setHealth = (share: number) => {
    const bodies = arena.players.filter((p: any) => p.raidBoss);
    for (const body of bodies)
      if (!arena.raid.twins?.some((t: any) => t.id === body.id && t.reviveAt))
        body.hp = (arena.raid.maxHp / bodies.length) * share;
  };
  /** The other twin is down until then: the arena revives it. */
  const fell = (forSeconds: number) => {
    other.hp = 0;
    const twin = arena.raid.twins.find((t: any) => t.id === other.id);
    twin.fallenAt = arena.time;
    twin.reviveAt = arena.time + forSeconds;
  };
  /** Where the script has them, wherever their own drifting took them. */
  const holdBodies = () => {
    if (scene.watches) {
      const [x, y] = scene.raiders[0];
      boss.angle = Math.atan2(y - boss.y, x - boss.x);
    }
    if (scene.stays && (scene.stays === true || seconds < scene.stays)) {
      const [x, y] = scene.raiders[0];
      for (const [body, at] of [
        [boss, scene.from],
        [other, scene.partner],
      ]) {
        if (!body || !at) continue;
        [body.x, body.y] = at;
        if (!attacks) body.angle = Math.atan2(y - body.y, x - body.x);
      }
    }
    if (!scene.copies) return;
    [boss.x, boss.y] = drifted(scene, seconds);
    arena.raid.decoys = scene.copies.map(([x, y], i) => ({ id: i + 1, x, y }));
  };
  const tick = () => {
    if (arena.phase === "playing") {
      // Only the script attacks, and nobody falls.
      arena.nextAttack = arena.time + 1e6;
      arena.started = true;
      if (health > 0) setHealth(health);
      // It looks at who it goes for, as in a raid (raid-boss-facing.ts).
      arena.lastTargetId ??= arena.heroes()[0]?.id;
      holdBodies();
      if (scene.awake) arena.raid.dream = undefined;
      arena.heroes().forEach((hero: any, i: number) => {
        ({ x: hero.x, y: hero.y } = stand[i]);
        hero.hp = hero.maxHp ?? 100;
      });
      while (left[0]?.at <= seconds) {
        const {
          attack,
          raider = 1,
          health: next,
          exposed,
          falls,
          opens,
          walks,
        } = left.shift()!;
        if (next !== undefined) setHealth((health = next));
        if (exposed) arena.raid.exposedUntil = arena.time + exposed;
        if (walks) goal = walks;
        if (falls) fell(falls);
        if (opens)
          for (const twin of arena.raid.twins)
            twin.exposedUntil = arena.time + opens;
        if (attack) arena.startAttack(attack, arena.heroes()[raider]);
      }
    }
    arena.tick();
    holdBodies();
    page.__snap = packSnapshot(arena.snapshot());
    page.__push();
  };
  return {
    /** Before the clip: the arena runs, nothing happens. */
    settle: tick,
    step(at: number) {
      if (Number.isFinite(seconds)) walk(at - seconds);
      seconds = at;
      tick();
    },
  };
}
