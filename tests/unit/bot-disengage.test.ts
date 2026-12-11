import { describe, expect, it } from "vitest";
import {
  RULES,
  ULT_SLOT,
  blankInput,
  maxHealth,
  type Fighter,
  type MatchMode,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import { RaidArena } from "../../apps/server/src/raid";
import {
  BALANCE_PROFILES,
  BotBrain,
  type BotLevel,
} from "../../apps/server/src/bot";
type Id = Parameters<Arena["add"]>[2];
type Spot = { x: number; y: number };
type BackOff = { why: string; goal?: Spot; until: number };

/**
 * A round under way on Classic: bot B at `share` of its health, the others
 * where they are put, at `shares` of theirs (full by default), nothing on
 * the court, no orb due for a while, and every cooldown ready.
 */
function scene(
  o: {
    level?: BotLevel;
    mode?: MatchMode;
    share: number;
    fighters: [string, Id, Spot, number?][];
  },
  seed = 4,
) {
  const arena = new Arena(`low${seed}`, o.mode ?? "duel");
  for (const [id, c] of o.fighters) arena.add(id, id, c);
  const brain = new BotBrain("B", o.level ?? "hard", seed);
  arena.bots.set("B", brain);
  arena.start();
  arena.phase = "playing";
  arena.deadline = 999;
  arena.hazardClock = arena.time - 20;
  arena.time += 20;
  arena.orbs = [];
  arena.projectiles = [];
  arena.zones = [];
  arena.nextOrb = arena.time + 15;
  const n = arena.players.length;
  for (const [id, , spot, share] of o.fighters) {
    const f = arena.players.find((p) => p.id === id)!;
    Object.assign(f, spot, {
      vx: 0,
      vy: 0,
      hp:
        maxHealth(f.character, arena.mode, n) *
        (id === "B" ? o.share : (share ?? 1)),
      cooldowns: [0, 0, 0, 0],
      dashAt: 0,
      ult: 0,
    });
  }
  brain.reset();
  const b = arena.players.find((p) => p.id === "B")!;
  const p = arena.players.find((q) => q.id === "P")!;
  return { arena, brain, b, p };
}
/** Its decision about backing off, with its target `enemy` (P by default). */
function decide(arena: Arena, brain: BotBrain, b: Fighter, enemy?: Fighter) {
  const foe = enemy ?? arena.players.find((p) => p.id === "P")!;
  const share = (f: Fighter) =>
    f.hp / maxHealth(f.character, arena.mode, arena.players.length);
  const melee = ["melee", "cone"].includes(arena.kit(b).basic.kind);
  return (
    brain as unknown as {
      lowPlay: (...a: unknown[]) => BackOff | undefined;
    }
  ).lowPlay(arena, b, foe, {
    hpRatio: share(b),
    enemyRatio: share(foe),
    dist: Math.hypot(foe.x - b.x, foe.y - b.y),
    melee,
  });
}
/** Seconds of its own play (the person stands still). */
function play(arena: Arena, brain: BotBrain, b: Fighter, seconds: number) {
  let input = blankInput();
  for (let i = 0; i < seconds * RULES.tick; i++) {
    arena.time += 1 / RULES.tick;
    input = brain.think(arena, b);
  }
  return input;
}
/** Spend every damaging skill but the ultimate for `s` seconds. */
const spend = (f: Fighter, arena: Arena, s = 6) =>
  (f.cooldowns = [0, 1, 2].map(() => arena.time + s).concat([0]));

describe("bot backs off when low (PvP)", () => {
  it("Hard and Expert do it; Normal and Easy keep the old play", () => {
    expect(BALANCE_PROFILES.hard.disengage).toBe(true);
    expect(BALANCE_PROFILES.expert.disengage).toBe(true);
    expect(BALANCE_PROFILES.normal.disengage).toBeFalsy();
    expect(BALANCE_PROFILES.easy.disengage).toBeFalsy();
  });

  // Two brawlers in the open below Classic's middle, a few steps apart:
  // B at 20%, P at full.
  const brawl = {
    share: 0.2,
    fighters: [
      ["P", "cindrake", { x: 680, y: 780 }],
      ["B", "wombolder", { x: 1000, y: 780 }],
    ] as [string, Id, Spot][],
  };

  it("a brawler too backs off while its skills come back and the rival's are ready", () => {
    for (const level of ["hard", "expert"] as const) {
      const { arena, brain, b } = scene({ ...brawl, level });
      spend(b, arena);
      expect(decide(arena, brain, b)?.why, level).toBe("wait");
      // And walks away from the rival, not at it.
      const input = play(arena, brain, b, 0.3);
      expect(input.dx, level).toBeGreaterThan(0.3);
    }
  });

  it("goes to where a healing orb is about to appear, before the rival", () => {
    const { arena, brain, b } = scene(brawl);
    // Classic's orbs: (800, 190) and (800, 710); a duel's first is the top one.
    Object.assign(b, { x: 900, y: 300 });
    arena.nextOrb = arena.time + 2;
    const off = decide(arena, brain, b);
    expect(off?.why).toBe("orb");
    expect(off?.goal).toEqual({ x: 800, y: 190 });
    // Only for a healing one.
    (arena as unknown as { orbWave: number }).orbWave = 1;
    brain.reset();
    expect(decide(arena, brain, b)?.why).not.toBe("orb");
  });

  it("stays in to finish a rival within a hit or two", () => {
    const { arena, brain, b, p } = scene(brawl);
    spend(b, arena);
    Object.assign(b, { x: 900 });
    p.hp = arena.kit(b).basic.damage * 1.5;
    expect(decide(arena, brain, b)).toBeUndefined();
  });

  it("stays in with a damaging ultimate ready", () => {
    const { arena, brain, b } = scene(brawl);
    spend(b, arena);
    b.ult = RULES.ultMax;
    expect(arena.kit(b).skills[ULT_SLOT].damage).toBeGreaterThan(0);
    expect(decide(arena, brain, b)).toBeUndefined();
  });

  it("stays in when not behind: the rival is as low", () => {
    const { arena, brain, b, p } = scene(brawl);
    spend(b, arena);
    p.hp = maxHealth(p.character, "duel", 2) * 0.2;
    expect(decide(arena, brain, b)).toBeUndefined();
  });

  it("fights a brawler on it that it can't outrun", () => {
    const { arena, brain, b, p } = scene(brawl);
    spend(b, arena);
    Object.assign(b, { x: 870 });
    // Cindrake is a little quicker than Wombolder, and its dash is ready.
    expect(decide(arena, brain, b)).toBeUndefined();
    // With its own dash ready and the rival's spent, it can get clear.
    p.dashAt = arena.time + 2;
    expect(decide(arena, brain, b)?.why).toBe("wait");
    // Not with its own spent too.
    b.dashAt = arena.time + 2;
    expect(decide(arena, brain, b)).toBeUndefined();
  });

  it("a brawler doesn't run from a shooter across open ground (only to cover)", () => {
    const at = (spot: Spot) => {
      const s = scene({
        share: 0.2,
        fighters: [
          ["P", "voltkit", { x: 300, y: 700 }],
          ["B", "wombolder", spot],
        ],
      });
      spend(s.b, s.arena);
      return decide(s.arena, s.brain, s.b)?.why;
    };
    // In the open on Classic's left, no cover a few steps off.
    expect(at({ x: 300, y: 400 })).toBeUndefined();
    // Beside Classic's lower wall (600-650, 580-720): it ducks behind it.
    expect(at({ x: 550, y: 780 })).toBe("wait");
  });

  it("never runs all round: a back-off ends, and the next waits", () => {
    const { arena, brain, b } = scene(brawl);
    spend(b, arena, 30);
    const first = decide(arena, brain, b)!;
    expect(first.why).toBe("wait");
    expect(first.until - arena.time).toBeLessThanOrEqual(3);
    arena.time = first.until + 0.01;
    expect(decide(arena, brain, b)).toBeUndefined();
    arena.time += 1;
    expect(decide(arena, brain, b)).toBeUndefined();
    arena.time += 3.1;
    expect(decide(arena, brain, b)?.why).toBe("wait");
  });

  it("2v2: out of a fight with two healthy rivals, not one nearly out", () => {
    // Join order alternates teams: B and M blue, P and Q red.
    const fighters = (r: number): [string, Id, Spot, number?][] => [
      ["B", "voltkit", { x: 800, y: 680 }],
      ["P", "cindrake", { x: 650, y: 700 }],
      ["M", "terradon", { x: 1450, y: 150 }],
      ["Q", "wombolder", { x: 950, y: 700 }, r],
    ];
    const two = scene({ mode: "teams", share: 0.25, fighters: fighters(1) });
    expect(decide(two.arena, two.brain, two.b)?.why).toBe("crowd");
    const one = scene({ mode: "teams", share: 0.25, fighters: fighters(0.1) });
    expect(decide(one.arena, one.brain, one.b)?.why).not.toBe("crowd");
  });

  it("free-for-all: away from one rival clearly healthier, not from rivals as low", () => {
    const fighters = (r: number): [string, Id, Spot, number?][] => [
      ["B", "voltkit", { x: 800, y: 680 }],
      ["P", "cindrake", { x: 650, y: 700 }, r],
      ["M", "terradon", { x: 1450, y: 150 }, r],
      ["Q", "wombolder", { x: 950, y: 700 }, r],
    ];
    // Every fighter is a rival: one healthier one about is a crowd.
    const healthy = scene({ mode: "ffa", share: 0.25, fighters: fighters(1) });
    expect(decide(healthy.arena, healthy.brain, healthy.b)?.why).toBe("crowd");
    // Rivals about as low as it (and not hitting it): it stays in.
    const low = scene({ mode: "ffa", share: 0.25, fighters: fighters(0.3) });
    expect(decide(low.arena, low.brain, low.b)?.why).not.toBe("crowd");
  });

  it("2v2: falls back to its teammate", () => {
    // Join order alternates teams: B and M blue, P and Q red.
    const { arena, brain, b } = scene({
      mode: "teams",
      share: 0.25,
      fighters: [
        ["B", "voltkit", { x: 800, y: 680 }],
        ["P", "cindrake", { x: 650, y: 700 }],
        ["M", "terradon", { x: 1300, y: 700 }],
        ["Q", "wombolder", { x: 950, y: 700 }],
      ],
    });
    const off = decide(arena, brain, b);
    expect(off?.why).toBe("crowd");
    expect(off?.goal).toMatchObject({ x: 1300, y: 700 });
  });

  it("2v2: falls back to its teammate again without the rest", () => {
    const { arena, brain, b } = scene({
      mode: "teams",
      share: 0.25,
      fighters: [
        ["B", "voltkit", { x: 800, y: 680 }],
        ["P", "cindrake", { x: 650, y: 700 }],
        ["M", "terradon", { x: 1300, y: 700 }],
        ["Q", "wombolder", { x: 950, y: 700 }],
      ],
    });
    const first = decide(arena, brain, b)!;
    expect(first.why).toBe("crowd");
    // Its time is up; still in a crowd, it goes again at once.
    arena.time = first.until + 0.01;
    decide(arena, brain, b);
    expect(decide(arena, brain, b)?.why).toBe("crowd");
  });

  it("with the dash spent, a skill that carries it (Astrabun's blink) goes the way it backs off", () => {
    const { arena, brain, b, p } = scene({
      share: 0.2,
      fighters: [
        ["P", "cindrake", { x: 800, y: 680 }],
        ["B", "astrabun", { x: 1000, y: 680 }],
      ],
    });
    // Its blink (slot 0) ready, its other damaging skills spent, no dash.
    b.cooldowns = [0, arena.time + 6, arena.time + 6, 0];
    // The rival comes at it, its own dash spent too.
    Object.assign(p, { vx: 200, dashAt: arena.time + 2 });
    let cast = blankInput();
    for (let i = 0; i < 15 && cast.skill < 0; i++) {
      arena.time += 1 / RULES.tick;
      b.dashAt = arena.time + 2;
      p.x = Math.min(p.x + 200 / RULES.tick, b.x - 120);
      cast = brain.think(arena, b);
    }
    expect(cast.skill).toBe(0);
    expect(arena.kit(b).skills[0].kind).toBe("blink");
    // Aimed away from the rival.
    expect(cast.aimX).toBeGreaterThan(b.x + 50);
  });

  it("raids and the Spire play as tuned: no backing off", () => {
    const a = new RaidArena("LOW");
    a.add("p0", "P0");
    a.add("b1", "B1");
    for (const level of ["hard", "expert"] as const) {
      const brain = new BotBrain("b1", level, 5);
      a.bots.set("b1", brain);
      a.start();
      a.phase = "playing";
      a.deadline = 480;
      const hero = a.players.find((x) => x.id === "b1")!;
      hero.hp = 5;
      for (let i = 0; i < 30; i++) {
        a.time += 1 / RULES.tick;
        brain.think(a, hero);
      }
      expect(
        (brain as unknown as { backOff?: unknown }).backOff,
        level,
      ).toBeUndefined();
    }
  });
});
