/**
 * A raid boss that attacks only on cue (README.md here), for cast.ts: its one
 * attack's blow lands on the second the scene asks for.
 */
import type { RaidAttack } from "../../../packages/shared/src/raid";
import { FPS } from "./plan";

/** World units between the Storm Twins. */
const TWINS_APART = 170;

export type BossAttack = {
  /** "shield": Prismell's light shield bursts, as when a party has carried the
   * light to it. */
  kind: RaidAttack | "shield";
  /** Its first blow lands this many seconds into the filmed part. */
  lands: number;
  /** Whom it goes for: the party's nth fighter (the first if left out). */
  target?: number;
};
export type BossCue = {
  /** Its attacks, one after the other. */
  attacks: BossAttack[];
  /** Where it stands, the party below it in the picture. */
  stands: [x: number, y: number];
  /** It looks out at us, over the party's heads, not after one of them. */
  facesUs?: true;
  /** Its attack carries it off that spot (a dive, a charge). */
  travels?: true;
  /** The raid's chapter and tier, held through the shot: from chapter 2 at
   * peril 3 Cragmuff turns a missed charge round (raid.ts chargeBack). */
  chapter?: { phase: number; peril: number };
  /** The run's own seed: Inkpurr and its copies pick their places by it. */
  run?: number;
  /** A run without a trait (a real run often has none; raid.ts raidTraitFor). */
  plain?: true;
  /** How far the Storm Twins are worn down as it starts, 0 to 100: at 100 one
   * is staggered, its core open. */
  stagger?: number;
  /** The share of its health it has left as the fight starts, 0 to 1. The chapter
   * must be the one the game gives that share (raid.ts: the last from 33%). Of
   * the Storm Twins, one share for each: Fizz's, then Crackle's. */
  health?: number | [fizz: number, crackle: number];
};

/** The raid's own rolls (its seed, its picks), the same ones for each seed. */
export function seedRolls(seed: number) {
  let state = seed >>> 0;
  const roll = () => {
    // A linear congruential step: enough to pick with, and it repeats.
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
  Object.defineProperty(globalThis.crypto, "getRandomValues", {
    configurable: true,
    value: (into: Uint32Array) => fill(into, roll),
  });
}
function fill(into: Uint32Array, roll: () => number) {
  for (let i = 0; i < into.length; i++) into[i] = roll();
  return into;
}

/** Stands the boss (both twins, side by side) on its spot, facing us. */
function hold(arena: any, { stands: [x, y] }: BossCue) {
  const bosses = arena.players.filter((p: any) => p.raidBoss);
  bosses.forEach((boss: any, i: number) => {
    boss.x = x + (i - (bosses.length - 1) / 2) * TWINS_APART;
    boss.y = y;
  });
}
/** Sets the raid to the scene's chapter, tier, seed and (no) trait. */
function chapter(arena: any, { chapter: c, plain, run }: BossCue) {
  if (plain) arena.raid.trait = undefined;
  if (run !== undefined) arena.raid.seed = run;
  if (!c) return;
  arena.raid.phase = c.phase;
  arena.raid.peril = c.peril;
}
function lookAtUs(arena: any) {
  for (const p of arena.players) if (p.raidBoss) p.angle = Math.PI / 2;
}

/** Wears both twins down that far, once. */
function wear(arena: any, { stagger }: BossCue) {
  if (stagger === undefined) return;
  const twins = arena.raid.twins;
  if (!twins) throw new Error(`boss: ${arena.raid.boss} has no twins to wear`);
  for (const twin of twins) twin.stagger = stagger;
}

/** Leaves it that share of its health, once: a party gets it that low over
 * minutes, a film has seconds. */
function hurt(arena: any, { health }: BossCue) {
  if (health === undefined) return;
  const bosses = arena.players.filter((p: any) => p.raidBoss);
  const shares = [health].flat();
  if (shares.length !== bosses.length)
    throw new Error(
      `boss: ${shares.length} shares of health for ${arena.raid.boss}, who is ${bosses.length}`,
    );
  const each = arena.raid.maxHp / bosses.length;
  bosses.forEach((boss: any, i: number) => {
    boss.hp = each * shares[i];
  });
}

/** What begins at once, and is no blow: Snoozaku's dream, Prismell's light and
 * Lumiwick's flight, each a riddle for the party. */
const RIDDLES = new Set<BossAttack["kind"]>([
  "dream-sequence",
  "light-relay",
  "brazier-lighting",
]);

/** Whether it comes without a warning: a riddle does, and in its last chapter
 * Inkpurr splits at once, each time its core closes. */
export const unwarned = (
  kind: BossAttack["kind"],
  chapter?: { phase: number },
) => RIDDLES.has(kind) || (kind === "split" && chapter?.phase === 3);

/** Starts the attack now, at its target; the seconds until it lands. */
function begin(arena: any, { kind, target = 0 }: BossAttack): number {
  if (kind === "shield") {
    // The light has been held long enough: the raid's own code does the rest.
    arena.relayHold = () => 0;
    return 0;
  }
  if (kind === "split" && unwarned(kind, arena.raid)) {
    arena.splitWhenCovered = true;
    return 0;
  }
  const fighter = arena.players.filter((p: any) => !p.raidBoss)[target];
  if (!fighter) throw new Error(`boss: no fighter ${target} for its "${kind}"`);
  arena.startAttack(kind, fighter);
  if (RIDDLES.has(kind)) return 0;
  const blows = arena.raid.warnings
    .filter((w: any) => w.kind === kind)
    .map((w: any) => w.at - arena.time);
  if (!blows.length) throw new Error(`boss: "${kind}" warns of no blow`);
  return Math.min(...blows);
}

/**
 * When each attack is felt (s): the game's first impact once its warning is
 * over. A charge sets off then, and meets its stone later.
 */
export const blowsOf = (attacks: BossAttack[], impacts: number[]) =>
  attacks.map(
    ({ lands }) => impacts.find((at) => at >= lands - 1 / FPS) ?? lands,
  );

/**
 * Runs a scene's boss (frame 0 is the first filmed one): it waits, then starts
 * each attack in time for its blow. `rehearsal` makes a fresh arena of the
 * same fight, to learn how long each attack winds up.
 */
export function bossOnCue(cue: BossCue, rehearsal: () => any) {
  const starts = cue.attacks.map((attack) => {
    const arena = rehearsal();
    hold(arena, cue);
    chapter(arena, cue);
    return Math.round((attack.lands - begin(arena, attack)) * FPS);
  });
  let begun = false;
  return {
    /** The frame its first attack starts on. */
    starts: Math.min(...starts),
    before(arena: any, frame: number) {
      arena.nextAttack = Infinity;
      chapter(arena, cue);
      if (!begun) hurt(arena, cue);
      begun = true;
      if (frame === 0) wear(arena, cue);
      // One that travels stays put till its warning is over.
      if (!cue.travels || frame < Math.round(cue.attacks[0].lands * FPS))
        hold(arena, cue);
      cue.attacks.forEach((attack, i) => {
        if (frame === starts[i]) begin(arena, attack);
      });
    },
    /** After the tick, which turns it to its target. */
    after(arena: any) {
      if (cue.facesUs) lookAtUs(arena);
    },
  };
}
