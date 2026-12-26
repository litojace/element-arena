import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  blankInput,
  maxHealth,
  type Fighter,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import { RaidArena } from "../../apps/server/src/raid";
import {
  BALANCE_PROFILES,
  BotBrain,
  ORB_COMMIT,
  type BotLevel,
} from "../../apps/server/src/bot";
type Id = Parameters<Arena["add"]>[2];

/** A duel of a bot ("B") against a person ("P") who does nothing, at the moment the round starts. */
function duel(level: BotLevel, bot: Id, person: Id, seed = 3) {
  const arena = new Arena(`opening${seed}`);
  arena.add("P", "P", person);
  arena.add("B", "B", bot);
  const brain = new BotBrain("B", level, seed);
  arena.bots.set("B", brain);
  arena.start();
  arena.acknowledgeInstructions("P");
  for (let i = 0; i < 30 * 10 && arena.phase !== "playing"; i++) arena.tick();
  expect(arena.phase).toBe("playing");
  const [p, b] = arena.players;
  return { arena, brain, p, b };
}
const gap = (a: Fighter, b: Fighter) => Math.hypot(a.x - b.x, a.y - b.y);
/** What it has attacked with so far (a tick spends the input it sends). */
const attacks = (f: Fighter) => `${f.basicAt}:${f.stats.skills ?? 0}`;

describe("bot opening (PvP)", () => {
  it("each level takes a person's moment to read the round, quicker for the better levels", () => {
    const span = (l: BotLevel) => BALANCE_PROFILES[l].opening!;
    for (const l of ["easy", "normal", "hard", "expert"] as const) {
      expect(span(l)[0]).toBeGreaterThanOrEqual(0.15);
      expect(span(l)[1]).toBeLessThanOrEqual(0.45);
    }
    expect(span("expert")[1]).toBeLessThan(span("hard")[1]);
    expect(span("hard")[1]).toBeLessThan(span("normal")[1]);
    expect(span("normal")[1]).toBeLessThan(span("easy")[1]);
  });

  it("walks while it reads the round, sending no attack, skill or dash", () => {
    for (const [level, bot] of [
      ["hard", "voltkit"],
      ["hard", "cindrake"],
      ["expert", "shadopus"],
      ["easy", "lumoth"],
    ] as const) {
      const { arena, brain, b } = duel(level, bot, "terradon");
      const start = arena.time;
      let still = 0;
      // The shortest read any level takes.
      while (arena.time - start < 0.14) {
        arena.tick();
        const input = b.lastInput;
        expect(input.skill, `${level} ${bot}`).toBe(-1);
        expect(input.basic, `${level} ${bot}`).toBe(false);
        expect(input.dash, `${level} ${bot}`).toBe(false);
        if (!input.dx && !input.dy) still++;
      }
      expect(still, `${level} ${bot}`).toBe(0);
      expect(brain.holding, `${level} ${bot}`).toBe(true);
      // The longest is under half a second.
      while (arena.time - start < 0.5) arena.tick();
      expect(brain.holding, `${level} ${bot}`).toBe(false);
    }
  });

  it("then fights: a person who stands there gets attacked", () => {
    const { arena, b } = duel("hard", "voltkit", "terradon");
    const start = arena.time;
    const before = attacks(b);
    let attacked = -1;
    while (arena.time - start < 8 && attacked < 0) {
      arena.tick();
      if (attacks(b) !== before) attacked = arena.time - start;
    }
    expect(attacked).toBeGreaterThan(0.15);
    expect(attacked).toBeLessThan(5);
  });

  it("answers at once when a person rushes in at the start: no free hits", () => {
    const { arena, brain, p, b } = duel("hard", "cindrake", "voltkit");
    // The person is suddenly next to it (a dash in, a blink).
    p.x = b.x + 90;
    p.y = b.y;
    arena.tick();
    expect(brain.holding).toBe(false);
    const before = attacks(b);
    let answered = false;
    // Within its reaction time and a couple of decisions.
    for (let i = 0; i < 12 && !answered; i++) {
      arena.tick();
      answered = attacks(b) !== before;
    }
    expect(answered).toBe(true);
  });

  it("answers at once when a person shoots first", () => {
    const { arena, brain, p } = duel("hard", "mossloth", "voltkit");
    arena.tick();
    expect(brain.holding).toBe(true);
    // The person fires at it from across the court.
    p.lastInput = { ...p.lastInput, basic: true, aimX: 800, aimY: 450 };
    for (let i = 0; i < 3; i++) arena.tick();
    expect(arena.projectiles.some((pr) => pr.owner === "P")).toBe(true);
    expect(brain.holding).toBe(false);
  });

  it("only a rival's hit ends it: a court hazard's doesn't", () => {
    const { arena, brain, b } = duel("hard", "voltkit", "terradon");
    arena.tick();
    arena.damage(b, 6, "court");
    arena.tick();
    expect(brain.holding).toBe(true);
    arena.damage(b, 6, "P");
    arena.tick();
    expect(brain.holding).toBe(false);
  });

  it("doesn't raise Ember Curtain against shots that can't reach it yet", () => {
    const { arena, brain, p, b } = duel("hard", "pyranda", "mystowl", 4);
    for (let i = 0; i < 30; i++) arena.tick();
    const slot = arena.kit(b).skills.findIndex((k) => k.kind === "screen");
    arena.projectiles = [];
    arena.zones = [];
    // In open sight along the bottom lane, 1,100 px apart: Mystowl's shots
    // (700 px) are far from reaching.
    Object.assign(b, { x: 200, y: 820, vx: 0, vy: 0 });
    Object.assign(p, { x: 1300, y: 820, vx: 0, vy: 0 });
    b.cooldowns = b.cooldowns.map(() => 0);
    brain.reset();
    for (let i = 0; i < 30; i++) {
      arena.time += 1 / RULES.tick;
      const input = brain.think(arena, b);
      expect(input.skill).not.toBe(slot);
    }
  });

  it("has no opening when it takes a seat mid-round", () => {
    const { arena, b } = duel("hard", "voltkit", "terradon");
    for (let i = 0; i < 30 * 2; i++) arena.tick();
    const late = new BotBrain("B", "hard", 11);
    arena.bots.set("B", late);
    arena.tick();
    expect(late.holding).toBe(false);
    void b;
  });

  it("raids and the Spire keep the bots they were tuned with: no opening", () => {
    const a = new RaidArena("OPEN");
    a.add("p0", "P0");
    a.add("b1", "B1");
    const brain = new BotBrain("b1", "hard", 5);
    a.bots.set("b1", brain);
    a.start();
    a.phase = "playing";
    a.deadline = 480;
    const hero = a.players.find((x) => x.id === "b1")!;
    brain.think(a, hero);
    expect(brain.holding).toBe(false);
  });
});

/**
 * A fight already going: the bot at `share` of its health, losing a trade
 * for a while (taking more than it deals), with a healing orb at `orb`.
 */
function losing(
  level: BotLevel,
  o: {
    me: { x: number; y: number };
    foe: { x: number; y: number };
    orb: { x: number; y: number };
    share?: number;
    foeShare?: number;
    bot?: Id;
    foeId?: Id;
  },
) {
  const { arena, brain, p, b } = duel(
    level,
    o.bot ?? "voltkit",
    o.foeId ?? "terradon",
    7,
  );
  // The opening is long over.
  for (let i = 0; i < 30 * 2; i++) arena.tick();
  arena.orbs = [];
  arena.projectiles = [];
  arena.zones = [];
  const full = maxHealth(b.character, arena.mode, 2);
  Object.assign(b, o.me, { hp: full * (o.share ?? 0.45), vx: 0, vy: 0 });
  Object.assign(p, o.foe, {
    hp: maxHealth(p.character, arena.mode, 2) * (o.foeShare ?? 1),
    vx: 0,
    vy: 0,
  });
  // Placed by hand: what it saw before doesn't count.
  brain.reset();
  // 1.5 s of a trade it is losing: taking 14 a second, dealing 4.
  for (let i = 0; i < 45; i++) {
    arena.time += 1 / RULES.tick;
    b.hp -= 14 / RULES.tick;
    p.hp -= 4 / RULES.tick;
    brain.think(arena, b);
  }
  arena.orbs = [{ id: 9001, ...o.orb, kind: "heal" }];
  return { arena, brain, p, b };
}
/** The healing orb it has set off for, if any. */
const runFor = (brain: BotBrain) =>
  (brain as unknown as { orbRun?: { id: number } }).orbRun?.id;
/**
 * Its way of moving after `ticks` more decisions' worth of thinking (it
 * decides every `think` seconds), as a dot with the unit way to `to`.
 */
function toward(
  arena: Arena,
  brain: BotBrain,
  b: Fighter,
  to: { x: number; y: number },
  ticks = 12,
) {
  let input = blankInput();
  for (let i = 0; i < ticks; i++) {
    arena.time += 1 / RULES.tick;
    input = brain.think(arena, b);
  }
  const d = Math.hypot(to.x - b.x, to.y - b.y) || 1;
  const l = Math.hypot(input.dx, input.dy) || 1;
  return {
    dot: (input.dx * (to.x - b.x) + input.dy * (to.y - b.y)) / d / l,
    input,
  };
}

describe("bot healing orbs (PvP)", () => {
  // The orb is farther from the bot (600 px) than from the opponent (420
  // px), past the old rule's slack, off the opponent's way, and along an
  // open lane of Classic's court (below its cover). The opponent, hurt by
  // the trade, could take it too, but gets there only a moment sooner.
  const far = {
    me: { x: 300, y: 800 },
    foe: { x: 900, y: 380 },
    orb: { x: 900, y: 800 },
  };
  it("Hard and Expert leave a losing trade for an orb the opponent can't take", () => {
    for (const level of ["hard", "expert"] as const) {
      const { arena, brain, b } = losing(level, far);
      expect(toward(arena, brain, b, far.orb).dot, level).toBeGreaterThan(0.8);
      expect(runFor(brain), level).toBe(9001);
    }
  });
  it("Normal and Easy keep the old, simpler rule: not that far", () => {
    for (const level of ["normal", "easy"] as const) {
      const { arena, brain, b } = losing(level, far);
      toward(arena, brain, b, far.orb);
      expect(runFor(brain), level).toBeUndefined();
    }
  });
  it("doesn't race a hurt opponent that gets there well first", () => {
    const { arena, brain, b } = losing("hard", {
      ...far,
      foe: { x: 830, y: 760 },
      foeShare: 0.6,
    });
    toward(arena, brain, b, far.orb);
    expect(runFor(brain)).toBeUndefined();
  });
  it("keeps going for ORB_COMMIT once it sets off, then thinks again", () => {
    const { arena, brain, p, b } = losing("hard", far);
    expect(toward(arena, brain, b, far.orb).dot).toBeGreaterThan(0.8);
    // The trade turns: the opponent is nearly out and now losing 20 a
    // second to it, and it takes nothing more. It still finishes the run
    // it chose...
    p.hp = maxHealth(p.character, arena.mode, 2) * 0.15;
    const run = (brain as unknown as { orbRun: { until: number } }).orbRun;
    expect(run.until - arena.time).toBeLessThanOrEqual(ORB_COMMIT);
    const end = run.until - 0.05;
    while (arena.time < end) {
      p.hp -= 20 / RULES.tick;
      expect(toward(arena, brain, b, far.orb, 1).dot).toBeGreaterThan(0.8);
      expect(runFor(brain)).toBe(9001);
    }
    // ...and then goes back to the fight.
    toward(arena, brain, b, far.orb);
    expect(runFor(brain)).toBeUndefined();
  });
  it("a brawler being kited (dealing nothing) keeps chasing until it is low", () => {
    const { arena, brain, p, b } = losing("hard", {
      ...far,
      bot: "cindrake",
      foeId: "mystowl",
      share: 0.6,
    });
    // Taking 14 a second and dealing nothing.
    p.hp = maxHealth(p.character, arena.mode, 2);
    brain.reset();
    for (let i = 0; i < 45; i++) {
      arena.time += 1 / RULES.tick;
      b.hp -= 14 / RULES.tick;
      brain.think(arena, b);
    }
    toward(arena, brain, b, far.orb);
    expect(runFor(brain)).toBeUndefined();
  });
  it("doesn't leave a trade it is winning", () => {
    // (Not low and behind on health either, when the old rule goes too.)
    const { arena, brain, b } = losing("hard", { ...far, share: 0.6 });
    // Dealing far more than it takes from here on.
    const p = arena.players.find((x) => x.id === "P")!;
    (brain as unknown as { orbRun?: unknown }).orbRun = undefined;
    for (let i = 0; i < 90; i++) {
      arena.time += 1 / RULES.tick;
      p.hp -= 40 / RULES.tick;
      brain.think(arena, b);
    }
    (brain as unknown as { orbRun?: unknown }).orbRun = undefined;
    toward(arena, brain, b, far.orb);
    expect(runFor(brain)).toBeUndefined();
  });
  it("Expert dashes for an orb it would only reach in time with a dash", () => {
    // Low: walking there, it would not last; a dash saves it 150 px.
    const low = { ...far, share: 0.3 };
    const expert = losing("expert", low);
    const e = toward(expert.arena, expert.brain, expert.b, far.orb);
    expect(e.dot).toBeGreaterThan(0.8);
    expect(e.input.dash).toBe(true);
    // With room to walk there, and its rival far from the orb, Expert walks.
    const calm = losing("expert", {
      ...far,
      foe: { x: 900, y: 100 },
      share: 0.6,
    });
    const c = toward(calm.arena, calm.brain, calm.b, far.orb);
    expect(c.dot).toBeGreaterThan(0.8);
    expect(c.input.dash).toBe(false);
  });
  it("in 2v2 and free-for-all, avoids the orb past another rival", () => {
    const arena = new Arena("orbs-ffa", "ffa");
    arena.add("B", "B", "voltkit");
    arena.add("P", "P", "terradon");
    arena.add("Q", "Q", "cindrake");
    const brain = new BotBrain("B", "hard", 4);
    arena.bots.set("B", brain);
    arena.start();
    // Mid-round (bot-targeting.test.ts sets a free-for-all up the same way).
    arena.phase = "playing";
    arena.deadline = 999;
    arena.hazardClock = arena.time - 20;
    arena.orbs = [];
    const [b, p, q] = arena.players;
    const full = maxHealth(b.character, arena.mode, 3);
    Object.assign(b, { x: 800, y: 450, hp: full * 0.45, vx: 0, vy: 0 });
    Object.assign(p, { x: 800, y: 250, vx: 0, vy: 0 });
    // Q stands in the way to the nearer orb, on the left.
    Object.assign(q, { x: 600, y: 450, vx: 0, vy: 0 });
    for (const f of [p, q]) f.hp = maxHealth(f.character, arena.mode, 3);
    brain.reset();
    for (let i = 0; i < 45; i++) {
      arena.time += 1 / RULES.tick;
      b.hp -= 14 / RULES.tick;
      p.hp -= 4 / RULES.tick;
      brain.think(arena, b);
    }
    const left = { x: 350, y: 450 },
      right = { x: 1300, y: 450 };
    arena.orbs = [
      { id: 1, ...left, kind: "heal" },
      { id: 2, ...right, kind: "heal" },
    ];
    // The left orb is nearer (450 px against 500), but past Q.
    expect(toward(arena, brain, b, right).dot).toBeGreaterThan(0.8);
    expect(runFor(brain)).toBe(2);
  });
});

describe("bot path round cover (PvP)", () => {
  it("gets round Classic's two right-hand pillars to a person standing still", () => {
    // On main a Hard brawler placed here aimed through the 50 px gap between
    // the pillars (line of sight passes, its body doesn't), turned back and
    // tried again for the rest of the round, from 20 of 20 spots tried.
    for (const [x, y, seed] of [
      [1065, 285, 1],
      [1080, 290, 3],
      [1040, 280, 2],
    ] as const) {
      const { arena, p, b } = duel("hard", "auralynx", "voltkit", seed);
      expect(arena.arenaId).toBe("classic");
      for (let i = 0; i < 60; i++) arena.tick();
      Object.assign(p, { x: 260, y: 450 });
      Object.assign(b, { x, y });
      let closest = Infinity;
      for (let i = 0; i < 30 * 15 && arena.phase === "playing"; i++) {
        p.lastInput = { ...blankInput(), aimX: b.x, aimY: b.y };
        arena.tick();
        closest = Math.min(closest, gap(p, b));
      }
      expect(closest, `from ${x}, ${y}`).toBeLessThan(200);
    }
  });

  /**
   * A free-for-all mid-round: B (the bot) at 60% trading with P, its
   * nearest rival; `from` names who hits it for 1.5 s (P: its own trade,
   * Q: another fighter); B deals 4 a second to P. Then, with healing orb 7
   * at (900, 800), the trade rule's own pick (main's older rule aside).
   */
  function ffaPick(
    from: "P" | "Q",
    spots: Record<string, { x: number; y: number }>,
  ) {
    const arena = new Arena("orbs-ffa2", "ffa");
    for (const [id, c] of [
      ["B", "voltkit"],
      ["P", "terradon"],
      ["Q", "cindrake"],
      ["R", "lumoth"],
    ] as const)
      arena.add(id, id, c);
    const brain = new BotBrain("B", "hard", 6);
    arena.bots.set("B", brain);
    arena.start();
    arena.phase = "playing";
    arena.deadline = 999;
    arena.hazardClock = arena.time - 20;
    arena.orbs = [];
    const [b, p] = arena.players;
    for (const f of arena.players)
      Object.assign(f, spots[f.id], {
        vx: 0,
        vy: 0,
        hp: maxHealth(f.character, arena.mode, 4),
      });
    b.hp *= 0.6;
    brain.reset();
    // A 7-damage hit every half second (14 a second), as blows land.
    for (let i = 0; i < 45; i++) {
      arena.time += 1 / RULES.tick;
      if (i % 15 === 0) arena.damage(b, 7, from);
      p.hp -= 4 / RULES.tick;
      brain.think(arena, b);
    }
    expect(brain.target).toBe("P");
    arena.orbs = [{ id: 7, x: 900, y: 800, kind: "heal" }];
    const hpRatio = b.hp / maxHealth(b.character, arena.mode, 4);
    const pick = (
      brain as unknown as {
        healingOrb: (...a: unknown[]) => { id: number } | undefined;
      }
    ).healingOrb(arena, b, p, { hpRatio, finishing: false });
    return pick?.id;
  }
  // P well off the orb's way and slower to it; Q and R far away.
  const open = {
    B: { x: 300, y: 800 },
    P: { x: 250, y: 480 },
    Q: { x: 1350, y: 150 },
    R: { x: 1450, y: 300 },
  };
  it("free-for-all: losing its own trade, it goes for an open orb", () => {
    expect(ffaPick("P", open)).toBe(7);
  });
  it("free-for-all: another fighter's hits are not its trade", () => {
    expect(ffaPick("Q", open)).toBeUndefined();
  });
  it("free-for-all: no orb with two rivals about it", () => {
    // Q and R (at full health, so no race) stand by the orb.
    expect(
      ffaPick("P", {
        ...open,
        Q: { x: 760, y: 700 },
        R: { x: 1040, y: 700 },
      }),
    ).toBeUndefined();
  });
});
