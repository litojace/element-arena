// In the running client's page: a raid's real server arena, stepped a tick at
// a time through a script of attacks, for a clip (scripts/boss-redesign/clip.ts).
import {
  createRaidArena,
  packSnapshot,
} from "../../../tests/visual/harness/rooms";
import type { RaidAttack } from "../../../packages/shared/src/raid";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";

/** Something that happens at a moment of the clip. */
export interface Beat {
  /** Seconds in. */
  at: number;
  /** The boss starts this attack, at the second raider. */
  attack?: RaidAttack;
  /** The boss's health from here on, as a share of its full bar. */
  health?: number;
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
  /** Also filmed from near: this part of the phone's screen, three times as large. */
  near?: { x: number; y: number; width: number; height: number };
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
  arena.phase = "playing";
  arena.raid.gilded = !!scene.gilded;
  const boss = arena.boss();
  [boss.x, boss.y] = scene.from;
  const left = [...scene.beats].sort((a, b) => a.at - b.at);
  let health = scene.health,
    seconds = -Infinity;
  const tick = () => {
    if (arena.phase === "playing") {
      // Only the script attacks, and nobody falls.
      arena.nextAttack = arena.time + 1e6;
      arena.started = true;
      if (health > 0) boss.hp = arena.raid.maxHp * health;
      arena.heroes().forEach((hero: any, i: number) => {
        [hero.x, hero.y] = scene.raiders[i];
        hero.hp = hero.maxHp ?? 100;
      });
      while (left[0]?.at <= seconds) {
        const { attack, health: next } = left.shift()!;
        if (next !== undefined) boss.hp = arena.raid.maxHp * (health = next);
        if (attack) arena.startAttack(attack, arena.heroes()[1]);
      }
    }
    arena.tick();
    page.__snap = packSnapshot(arena.snapshot());
    page.__push();
  };
  return {
    /** Before the clip: the arena runs, nothing happens. */
    settle: tick,
    step(at: number) {
      seconds = at;
      tick();
    },
  };
}
