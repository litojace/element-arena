import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  type CharacterId,
  type Fighter,
  type Input,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import {
  BALANCE_PROFILES,
  BOT_DIFFICULTIES,
  BOT_LABELS,
  BOT_PROFILES,
  BotBrain,
  EXPERT_FLAGS,
  RAID_BOT_PROFILES,
  chooseRite,
} from "../../apps/server/src/bot";

/**
 * The expert bot measures balance (scripts/balance) and is never offered to
 * players; each of its behaviours is a piece of counterplay a decent player
 * knows (docs/balance-overhaul.md, "An expert bot for measuring").
 */
function duel(me: CharacterId, foe: CharacterId, mx: number, fx: number) {
  const a = new Arena("expert");
  a.add("A", "A", me);
  a.add("B", "B", foe);
  a.start();
  a.phase = "playing";
  a.deadline = 999;
  a.time = 20;
  Object.assign(a.players[0], { x: mx, y: 840, vx: 0, vy: 0 });
  Object.assign(a.players[1], { x: fx, y: 840, vx: 0, vy: 0 });
  return { a, me: a.players[0], foe: a.players[1] };
}
/** Every skill on cooldown, so only what a test readies can be cast. */
const busy = (p: Fighter, t: number) => {
  p.cooldowns = p.cooldowns.map(() => t + 99);
  p.ult = 0;
};
const think = (
  a: Arena,
  level: "easy" | "normal" | "hard" | "expert",
  seed = 5,
) => new BotBrain("A", level, seed).think(a, a.players[0]);
/** How far (radians) the aim is from the opponent. */
const aimOff = (input: Input, me: Fighter, foe: Fighter) => {
  const to = Math.atan2(foe.y - me.y, foe.x - me.x),
    aim = Math.atan2(input.aimY - me.y, input.aimX - me.x);
  return Math.abs(Math.atan2(Math.sin(aim - to), Math.cos(aim - to)));
};

describe("expert bot", () => {
  it("is never offered to players", () => {
    // Rooms take a BotDifficulty, which the server's schema checks with
    // z.enum(BOT_DIFFICULTIES); the client's pickers use the same three.
    expect([...BOT_DIFFICULTIES]).toEqual(["easy", "normal", "hard"]);
    expect(Object.keys(BOT_PROFILES).sort()).toEqual([
      "easy",
      "hard",
      "normal",
    ]);
    expect(Object.keys(BOT_LABELS).sort()).toEqual(["easy", "hard", "normal"]);
    // The player levels carry some of the expert's counterplay (PvP only,
    // docs/smarter-bots.md): Hard and Normal all but the look-ahead, Easy
    // the marks. The expert has everything.
    expect(BOT_PROFILES.hard.expert).toEqual({
      lookAway: true,
      jumpSeeds: true,
      dodgeMarks: true,
      standQuakes: true,
    });
    expect(BOT_PROFILES.normal.expert).toEqual({
      lookAway: true,
      jumpSeeds: true,
      dodgeMarks: true,
    });
    expect(BOT_PROFILES.easy.expert).toEqual({
      lookAway: false,
      jumpSeeds: false,
      dodgeMarks: true,
    });
    for (const flag of EXPERT_FLAGS)
      expect(BALANCE_PROFILES.expert.expert?.[flag], flag).toBe(true);
    // An expert brain reports itself (and picks rites) as Hard.
    const brain = new BotBrain("A", "expert", 1);
    expect(brain.difficulty).toBe("hard");
    expect(brain.profile).toBe(BALANCE_PROFILES.expert);
    const offer = ["kindle-1", "kindle-2"];
    expect(() =>
      chooseRite(
        brain.difficulty,
        offer,
        { character: "lumoth" },
        undefined,
        () => 0.5,
      ),
    ).not.toThrow();
  });

  it("is at least as sharp as Hard in every setting", () => {
    const { expert, ...rest } = BALANCE_PROFILES.expert;
    // Built on the Hard it was tuned against, which raids still play.
    const hard = RAID_BOT_PROFILES.hard;
    expect(rest.reaction).toBeLessThan(hard.reaction);
    expect(rest.aimError).toBeLessThan(hard.aimError);
    expect(rest.dodge).toBeGreaterThan(hard.dodge);
    expect(rest.think).toBeLessThanOrEqual(hard.think);
    expect(rest.rest).toBeLessThanOrEqual(hard.rest);
    for (const k of [
      "lead",
      "skillUse",
      "hesitate",
      "engage",
      "fooledByClone",
      "smartUltimate",
      "seeShots",
    ] as const)
      expect(rest[k]).toBe(hard[k]);
    expect(Object.keys(expert!).sort()).toEqual([...EXPERT_FLAGS].sort());
    // Today's Hard has the expert's reaction, aim, decisions and no rests,
    // but dodges less, reads marks later and has no look-ahead or styles.
    const { expert: flags, ...now } = BOT_PROFILES.hard;
    for (const k of ["reaction", "aimError", "think", "rest"] as const)
      expect(now[k], k).toBe(rest[k]);
    expect(now.dodge).toBeLessThan(rest.dodge);
    expect(now.dodge).toBeGreaterThan(hard.dodge);
    expect(now.markReaction).toBe(hard.markReaction);
    expect(now.style).toBeUndefined();
    expect(flags?.lookAhead).toBeFalsy();
  });
  it("looks away from a ready Eyespot Flash between attacks", () => {
    const { a, me, foe } = duel("cindrake", "lumoth", 600, 760);
    busy(me, a.time);
    me.basicAt = a.time + 1;
    expect(aimOff(think(a, "expert"), me, foe)).toBeGreaterThan(0.6);
    // Hard and Normal look away too; Easy (without lookAway) stares at it.
    expect(aimOff(think(a, "hard"), me, foe)).toBeGreaterThan(0.6);
    expect(aimOff(think(a, "normal"), me, foe)).toBeGreaterThan(0.6);
    expect(aimOff(think(a, "easy"), me, foe)).toBeLessThan(0.3);
    // Raids (stand-ins, Spire Echoes) play as tuned: Hard stares there.
    a.mode = "raid";
    expect(aimOff(think(a, "hard"), me, foe)).toBeLessThan(0.3);
    a.mode = "duel";
    // It turns back to strike.
    me.basicAt = a.time;
    expect(aimOff(think(a, "expert"), me, foe)).toBeLessThan(0.3);
    // A flash on cooldown is nothing to look away from.
    me.basicAt = a.time + 1;
    foe.cooldowns = foe.cooldowns.map(() => a.time + 5);
    expect(aimOff(think(a, "expert"), me, foe)).toBeLessThan(0.3);
  });

  it("dashes out of a mark it cannot walk out of in time", () => {
    const { a, me, foe } = duel("voltkit", "pyranda", 800, 200);
    busy(me, a.time);
    const mortar = CHARACTERS.pyranda.skills[0];
    expect(mortar.id).toBe("chestnut-mortar");
    const mark = (born: number) =>
      a.zones.push({
        id: 900,
        owner: foe.id,
        x: me.x,
        y: me.y,
        radius: mortar.radius,
        until: a.time + 0.35,
        nextTick: a.time + 0.3,
        ability: mortar,
        color: 0,
        born,
      });
    // Just marked: it hasn't seen it yet.
    mark(a.time);
    expect(think(a, "expert").dash).toBe(false);
    a.zones = [];
    mark(a.time - 0.3);
    const input = think(a, "expert");
    expect(input.dash).toBe(true);
    // Hard and Normal walk out (too slowly).
    expect(think(a, "hard").dash).toBe(false);
    expect(think(a, "normal").dash).toBe(false);
  });

  it("does not walk onto an enemy seedling in its way", () => {
    const { a, me, foe } = duel("terradon", "mossloth", 600, 1100);
    busy(me, a.time);
    const seed = CHARACTERS.mossloth.skills[0];
    expect(seed.kind).toBe("seedling");
    a.zones.push({
      id: 901,
      owner: foe.id,
      x: me.x + 100,
      y: me.y,
      radius: seed.radius,
      until: a.time + 10,
      nextTick: a.time + 10,
      ability: seed,
      color: 0,
      born: a.time - 3,
    });
    const reach = (seed.seed?.trigger ?? 30) + RULES.radius;
    // Its plan is to walk straight at the opponent, over the seed.
    const walking = (level: "easy" | "normal" | "expert", jumpAt = 0) => {
      me.jumpAt = jumpAt;
      const brain = new BotBrain("A", level, 5);
      Object.assign(brain, { plan: { dx: 1, dy: 0 }, nextThink: a.time + 9 });
      return brain.think(a, me);
    };
    // Easy (without jumpSeeds) walks on.
    const easy = walking("easy");
    expect(easy.dx).toBeGreaterThan(0.9);
    expect(easy.jump).toBe(false);
    // Normal steps round it as the expert does.
    expect(Math.abs(100 * walking("normal").dy)).toBeGreaterThan(reach * 0.9);
    // The expert steps round it (it is too slow to clear it in one hop from
    // here)...
    const expert = walking("expert");
    expect(expert.jump).toBe(false);
    expect(Math.abs(100 * expert.dy)).toBeGreaterThan(reach * 0.9);
    // ...and from the edge, it hops it.
    me.x += 30;
    expect(walking("expert").jump).toBe(true);
    // With its jump spent, it steps round instead.
    expect(walking("expert", a.time + 1).jump).toBe(false);
  });

  it("stands its ground on an enemy Aftershock instead of walking out", () => {
    // Aftershock hurts and slows whoever moves on it and stuns a dash or a
    // jump; standing still is safe (its own text). Walking out of a zone that
    // follows Terradon meant being hit all the way.
    const { a, me, foe } = duel("shadopus", "terradon", 700, 900);
    busy(me, a.time);
    const quake = CHARACTERS.terradon.skills.find((s) => s.quake)!;
    expect(quake.id).toBe("aftershock");
    a.zones.push({
      id: 902,
      owner: foe.id,
      x: foe.x,
      y: foe.y,
      radius: quake.radius,
      until: a.time + 2,
      nextTick: a.time + 0.3,
      ability: quake,
      color: 0,
      born: a.time - 0.5,
    });
    const speed = CHARACTERS.shadopus.speed;
    // Slower than the quake notices: under `quake.move` px a tick.
    const step = (input: Input) =>
      Math.hypot(input.dx, input.dy) * speed * (quake.tickInterval ?? 0.5);
    for (const seed of [1, 2, 3, 4, 5]) {
      const input = think(a, "expert", seed);
      expect(step(input)).toBeLessThan(quake.quake!.move);
      expect(input.dash).toBe(false);
      expect(input.jump).toBe(false);
    }
    // Hard stands its ground too (owner, 5 Dec 2026); Normal walks out.
    expect(step(think(a, "hard"))).toBeLessThan(quake.quake!.move);
    expect(step(think(a, "normal"))).toBeGreaterThan(quake.quake!.move);
    // Off the shaking ground, the expert moves as it likes.
    a.zones = [];
    expect(step(think(a, "expert"))).toBeGreaterThan(quake.quake!.move);
  });

  it("shells up against shooters, not with a brawler in its face", () => {
    // Rooted in Shell Up, Terradon deals nothing for 1.5 s: up close that
    // costs more than the 45% it saves, while its bounce turns shots
    // (docs/balance-overhaul.md, "Kit review").
    const slot = CHARACTERS.terradon.skills.findIndex(
      (s) => s.id === "shell-up",
    );
    const casts = (foe: CharacterId, gap: number) => {
      let n = 0;
      for (const seed of [1, 2, 3, 4, 5, 6]) {
        for (const level of ["hard", "expert"] as const) {
          const { a, me, foe: f } = duel("terradon", foe, 700, 700 + gap);
          busy(me, a.time);
          me.cooldowns[slot] = 0;
          me.hp = CHARACTERS.terradon.health * 0.4;
          const brain = new BotBrain("A", level, seed);
          for (let i = 0; i < 20; i++) {
            if (brain.think(a, me).skill === slot) n++;
            a.time += 0.05;
            Object.assign(f, { x: 700 + gap, y: 840 });
          }
        }
      }
      return n;
    };
    expect(casts("shadopus", 90)).toBe(0);
    expect(casts("voltkit", 600)).toBeGreaterThan(0);
  });
});
