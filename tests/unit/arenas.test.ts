import { describe, expect, it } from "vitest";
import { Arena } from "../../apps/server/src/simulation";
import { BotBrain } from "../../apps/server/src/bot";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import {
  ARENAS,
  ARENA_ROTATION,
  COURTS_VERSION,
  courtPool,
  LEGACY_ARENAS,
  maxHealth,
  OBSTACLES,
  ORB_SPOTS,
  RULES,
  blocked,
  drawCourt,
  blankInput,
  hazardIn,
  obstaclesAt,
  shiftingUp,
  useObstacles,
  type ArenaId,
} from "@arena/shared";

const live = (id: ArenaId) => {
  const arena = new Arena("ARENAS");
  arena.arenaId = id;
  arena.add("one", "One", "terradon");
  arena.add("two", "Two", "terradon");
  arena.start();
  arena.phase = "playing";
  arena.deadline = 999;
  arena.hazardClock = arena.time;
  return { arena, p: arena.players[0], q: arena.players[1] };
};
const run = (arena: Arena, seconds: number) => {
  for (let i = 0; i < Math.round(seconds * RULES.tick); i++) arena.tick();
};

describe("arenas", () => {
  it("drawCourt never repeats the last court and reaches every other", () => {
    let seed = 99;
    const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
    const seen = new Set<ArenaId>();
    for (let i = 0; i < 2000; i++) {
      const got = drawCourt(ARENA_ROTATION, "ember-forge", random);
      expect(got).not.toBe("ember-forge");
      seen.add(got);
    }
    expect(seen.size).toBe(ARENA_ROTATION.length - 1);
    expect(drawCourt(["classic"], "classic", random)).toBe("classic");
  });
  it("a room never plays the same court twice in a row, and sees them all", () => {
    const a = new Arena("ROTATE");
    a.rotateArenas = true;
    a.add("one", "One", "voltkit");
    a.add("two", "Two", "tidefin");
    const seen = new Set<ArenaId>();
    let last: ArenaId | undefined;
    for (let i = 0; i < 40; i++) {
      a.start();
      expect(a.arenaId).not.toBe(last);
      last = a.arenaId;
      seen.add(a.arenaId);
    }
    expect(seen.size).toBe(ARENA_ROTATION.length);
    // Rooms that don't rotate (tests, practice) stay on the original court.
    expect(new Arena("PLAIN").arenaId).toBe("classic");
  });
  it("a room draws only the courts its oldest build knows", () => {
    const a = new Arena("POOL");
    a.rotateArenas = true;
    a.add("one", "One", "voltkit");
    a.add("two", "Two", "tidefin");
    // A build from before Crystal Hollow: the redesigned four, never the new
    // court (it has no art or name for it), and not the legacy layouts.
    a.courtsVersion = (id) => (id === "two" ? 2 : COURTS_VERSION);
    const seen = new Set<ArenaId>();
    for (let i = 0; i < 60; i++) {
      a.start();
      expect(a.legacyCourts).toBe(false);
      seen.add(a.arenaId);
    }
    expect([...seen].sort()).toEqual(courtPool(2).sort());
    expect(seen.has("crystal-hollow")).toBe(false);
    // An old build: the first four, as they were.
    a.courtsVersion = (id) => (id === "two" ? 0 : COURTS_VERSION);
    for (let i = 0; i < 30; i++) {
      a.start();
      expect(a.legacyCourts).toBe(true);
      expect(a.arenaId).not.toBe("crystal-hollow");
    }
    // Everyone up to date: Crystal Hollow comes up too.
    a.courtsVersion = () => COURTS_VERSION;
    seen.clear();
    for (let i = 0; i < 60; i++) {
      a.start();
      seen.add(a.arenaId);
    }
    expect(seen.has("crystal-hollow")).toBe(true);
  });
  it("each new court waits for the builds that can draw it", () => {
    // Crystal Hollow came with court data 3, Neon Rooftop (rails) with 4.
    expect(courtPool(2)).not.toContain("crystal-hollow");
    expect(courtPool(3)).toContain("crystal-hollow");
    expect(courtPool(3)).not.toContain("neon-rooftop");
    expect(courtPool(4)).toContain("neon-rooftop");
    // Frostbite Lake (its ice) came with 5.
    expect(courtPool(4)).not.toContain("frostbite-lake");
    expect(courtPool(5)).toContain("frostbite-lake");
    // Sandstorm Canyon (its wind) came with 6.
    expect(courtPool(5)).not.toContain("sandstorm-canyon");
    expect(courtPool(6)).toContain("sandstorm-canyon");
    expect(courtPool(COURTS_VERSION)).toEqual(ARENA_ROTATION);
  });
  it("calm and practice rooms still play Classic", () => {
    const calm = new Arena("CALM");
    calm.rotateArenas = true;
    calm.mutators = new Set(["calm"]) as never;
    calm.add("one", "One", "voltkit");
    calm.add("two", "Two", "tidefin");
    const practice = new Arena("PRACTICE");
    practice.rotateArenas = true;
    practice.practice = { unlimitedCooldowns: false, targetAttacks: false };
    practice.add("one", "One", "voltkit");
    practice.add("two", "Two", "tidefin");
    for (let i = 0; i < 10; i++) {
      calm.start();
      practice.start();
      expect(calm.arenaId).toBe("classic");
      expect(practice.arenaId).toBe("classic");
    }
  });
  it("sends the court it plays: the old one when a seat can't read courts", () => {
    const a = new Arena("CAPS");
    a.rotateArenas = true;
    a.add("one", "One", "voltkit");
    a.add("two", "Two", "tidefin");
    a.courtsVersion = (id) => (id === "two" ? 0 : COURTS_VERSION);
    a.start();
    expect(a.legacyCourts).toBe(true);
    // New builds in the room draw what the server plays, even once the
    // courts are redesigned; old builds ignore the key (review, 4 Dec).
    const legacy = LEGACY_ARENAS[a.arenaId as keyof typeof LEGACY_ARENAS];
    expect(a.snapshot().court?.obstacles).toBe(legacy.obstacles);
    expect(a.snapshot().court?.hazards).toBe(legacy.hazards);
    expect(a.snapshot().rushGoals).toBeUndefined();
    a.courtsVersion = () => COURTS_VERSION;
    a.start();
    expect(a.legacyCourts).toBe(false);
    const def = ARENAS[a.arenaId];
    expect(a.snapshot().court).toEqual({
      obstacles: def.obstacles,
      hazards: def.hazards,
      ...(def.shifting ? { shifting: def.shifting } : {}),
    });
  });
  it("sends no court back in the lobby", () => {
    // A PvP lobby sends each side its own whole copy every tick (hidden
    // picks): a court there is bytes for nothing (review, 4 Dec).
    const a = new Arena("LOBBY");
    a.rotateArenas = true;
    a.add("one", "One", "voltkit");
    a.add("two", "Two", "tidefin");
    a.start();
    expect(a.snapshot().court).toBeDefined();
    a.phase = "lobby";
    expect(a.snapshot().court).toBeUndefined();
    expect(a.snapshot().rushGoals).toBeUndefined();
  });
  it("a raid room never sends a PvP court", () => {
    const a = createRaidArena("CAPRAID", "tidewyrm");
    a.rotateArenas = true;
    a.add("one", "One", "voltkit");
    a.courtsVersion = () => 0;
    a.start();
    expect(a.snapshot().court).toBeUndefined();
    expect(a.legacyCourts).toBe(false);
  });
  it("a bot never makes a room legacy", () => {
    const a = new Arena("CAPBOT");
    a.rotateArenas = true;
    a.add("one", "One", "voltkit");
    a.add("b", "Bot", "tidefin");
    a.bots.set("b", new BotBrain("b", "normal", 1));
    a.courtsVersion = (id) => (id === "one" ? COURTS_VERSION : 0);
    a.start();
    expect(a.legacyCourts).toBe(false);
  });
  it("without rotateArenas spawns stay where they always were", () => {
    const a = new Arena("FIXED");
    a.add("one", "One", "voltkit");
    a.add("two", "Two", "tidefin");
    a.start();
    expect(a.players.map((p) => [p.x, p.y])).toEqual([
      [260, 450],
      [1340, 450],
    ]);
  });
  it("a court room re-draws spawns each round", () => {
    let moved = false;
    for (let i = 0; i < 20 && !moved; i++) {
      const a = new Arena(`REDRAW${i}`);
      a.rotateArenas = true;
      a.add("one", "One", "voltkit");
      a.add("two", "Two", "tidefin");
      a.start();
      const first = a.players.map((p) => `${p.x},${p.y}`).join();
      a.resetRound();
      moved = a.players.map((p) => `${p.x},${p.y}`).join() !== first;
      expect(a.players[0].x).toBeLessThan(800);
    }
    expect(moved).toBe(true);
  });
  it("a legacy room keeps fixed spawns and sends no rushGoals", () => {
    const a = new Arena("LEGACYSPAWN", "duel");
    a.rotateArenas = true;
    a.mutators = new Set(["rush"]) as never;
    a.add("one", "One", "voltkit");
    a.add("two", "Two", "tidefin");
    a.courtsVersion = (id) => (id === "one" ? COURTS_VERSION : 0);
    a.start();
    expect(a.players.map((p) => [p.x, p.y])).toEqual([
      [260, 450],
      [1340, 450],
    ]);
    expect(a.snapshot().rushGoals).toBeUndefined();
  });
  it("an Orb Rush ffa court room sends goals at its spawn corners", () => {
    const a = new Arena("RUSHFFA", "ffa");
    a.rotateArenas = true;
    a.mutators = new Set(["rush"]) as never;
    for (const id of ["a", "b", "c", "d"]) a.add(id, id, "voltkit");
    a.start();
    const goals = a.snapshot().rushGoals!;
    expect(goals).toHaveLength(4);
    a.players.forEach((p, side) => {
      // Each fighter starts in the corner of its own goal.
      expect(Math.sign(p.x - 800)).toBe(Math.sign(goals[side].x - 800));
      expect(Math.sign(p.y - 450)).toBe(Math.sign(goals[side].y - 450));
    });
  });
  it("keeps spawns, orbs and hazards clear of walls", () => {
    for (const id of ARENA_ROTATION) {
      const def = ARENAS[id];
      useObstacles(obstaclesAt(id, 0));
      for (const spot of [
        { x: 260, y: 450 },
        { x: 1340, y: 450 },
        { x: 260, y: 330 },
        { x: 1340, y: 570 },
      ])
        expect(blocked(spot.x, spot.y)).toBe(false);
      for (const h of def.hazards) expect(blocked(h.x, h.y)).toBe(false);
    }
    useObstacles(OBSTACLES);
  });
  it("Ember Forge vents burn whoever stands on them, but not a jumper", () => {
    const { arena, p, q } = live("ember-forge");
    const vent = ARENAS["ember-forge"].hazards[0];
    Object.assign(p, { x: vent.x, y: vent.y });
    Object.assign(q, { x: vent.x + 300, y: vent.y + 300 });
    run(arena, vent.offset - 0.5);
    expect(p.hp).toBe(maxHealth("terradon", "duel"));
    run(arena, 0.6);
    expect(p.hp).toBeLessThan(maxHealth("terradon", "duel"));
    expect(p.statuses.some((s) => s.kind === "burn")).toBe(true);
    expect(q.hp).toBe(maxHealth("terradon", "duel"));
    expect(arena.events.some((e) => e.kind === "hazard")).toBe(true);
    // Jump through the next eruption.
    run(arena, vent.period - 0.7);
    const hp = p.hp;
    p.jumpUntil = arena.time + 1;
    run(arena, 0.6);
    expect(p.hp).toBe(hp);
  });
  it("Neon Rooftop rails zap whoever stands on one as it fires, but not a jumper or a neighbour", () => {
    const { arena, p, q } = live("neon-rooftop");
    const rail = ARENAS["neon-rooftop"].hazards.find((h) => h.kind === "rail")!;
    const r = rail.rect!;
    // On the rail near its end (well off its middle), and beside it: a long
    // thin strip, not a circle.
    Object.assign(p, { x: r.x + 12, y: r.y + r.h / 2 });
    Object.assign(q, { x: r.x + r.w / 2, y: r.y + r.h + 40 });
    run(arena, rail.offset - 0.5);
    expect(p.hp).toBe(maxHealth("terradon", "duel"));
    run(arena, 0.6);
    expect(p.hp).toBeLessThan(maxHealth("terradon", "duel"));
    expect(p.statuses.some((s) => s.kind === "paralysis")).toBe(true);
    expect(q.hp).toBe(maxHealth("terradon", "duel"));
    expect(
      arena.events.some(
        (e) => e.kind === "hazard" && e.abilityId === "hazard-rail",
      ),
    ).toBe(true);
    // Jump over the next zap (past the paralysis's immunity).
    run(arena, rail.period - 0.7);
    const hp = p.hp;
    p.jumpUntil = arena.time + 1;
    run(arena, 0.6);
    expect(p.hp).toBe(hp);
  });
  it("Neon Rooftop's rails take turns", () => {
    const [a, b] = ARENAS["neon-rooftop"].hazards;
    expect(a.period).toBe(b.period);
    expect(Math.abs(a.offset - b.offset)).toBeCloseTo(a.period / 2);
  });
  it("Frostbite Lake's ice slides whoever stands on it, and never goes off", () => {
    const { arena, p, q } = live("frostbite-lake");
    const ice = ARENAS["frostbite-lake"].hazards.find((h) => h.kind === "ice")!;
    Object.assign(p, { x: ice.x + ice.radius - 20, y: ice.y });
    Object.assign(q, { x: ice.x - ice.radius - 80, y: ice.y });
    arena.tick();
    expect(p.statuses.some((s) => s.kind === "float")).toBe(true);
    expect(q.statuses.some((s) => s.kind === "float")).toBe(false);
    // It never fires: no burst, no damage, however long they stand there.
    for (let i = 0; i < 40; i++) {
      run(arena, 1);
      Object.assign(p, { x: ice.x, y: ice.y });
    }
    expect(p.hp).toBe(maxHealth("terradon", "duel"));
    expect(arena.events.some((e) => e.kind === "hazard")).toBe(false);
    expect(hazardIn(ice, 12)).toBe(Infinity);
  });
  it("the ice keeps a fighter sliding after it lets go of the stick", () => {
    const { arena, p, q } = live("frostbite-lake");
    const ice = ARENAS["frostbite-lake"].hazards.find((h) => h.kind === "ice")!;
    // Both run right, then let go: the one on the ice slides on.
    Object.assign(p, { x: ice.x - 60, y: ice.y });
    Object.assign(q, { x: 300, y: 450 });
    for (const f of [p, q]) f.lastInput = { ...blankInput(), dx: 1 };
    run(arena, 0.6);
    const [px, qx] = [p.x, q.x];
    for (const f of [p, q]) f.lastInput = blankInput();
    run(arena, 0.3);
    expect(p.x - px).toBeGreaterThan(3 * Math.max(1, q.x - qx));
  });
  it("Sandstorm Canyon's wind carries whoever is in its band while it blows, but not a jumper", () => {
    const { arena, p, q } = live("sandstorm-canyon");
    const wind = ARENAS["sandstorm-canyon"].hazards.find(
      (h) => h.kind === "wind",
    )!;
    const r = wind.rect!;
    const at = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    // Calm before it blows: no drift.
    Object.assign(p, at);
    Object.assign(q, { x: 300, y: 450 });
    run(arena, wind.offset - 0.3);
    expect(Math.hypot(p.x - at.x, p.y - at.y)).toBeLessThan(1);
    // It blows: carried along its push, hurt by nothing.
    Object.assign(p, at);
    run(arena, 1.3);
    const moved = { x: p.x - at.x, y: p.y - at.y };
    expect(moved.x * wind.push!.x + moved.y * wind.push!.y).toBeGreaterThan(80);
    expect(p.hp).toBe(maxHealth("terradon", "duel"));
    expect(q.x).toBeCloseTo(300, 0);
    // A jumper rides over it.
    Object.assign(p, at);
    p.jumpUntil = arena.time + 1;
    run(arena, 0.4);
    expect(Math.hypot(p.x - at.x, p.y - at.y)).toBeLessThan(1);
    // Once the gust is over, it's calm again.
    run(arena, wind.blow!);
    Object.assign(p, at);
    run(arena, 0.5);
    expect(Math.hypot(p.x - at.x, p.y - at.y)).toBeLessThan(1);
  });
  it("Sandstorm Canyon's two bands blow opposite ways, taking turns", () => {
    const [a, b] = ARENAS["sandstorm-canyon"].hazards;
    expect(a.period).toBe(b.period);
    expect(Math.abs(a.offset - b.offset)).toBeCloseTo(a.period / 2);
    expect(a.push!.x + b.push!.x).toBe(0);
    expect(a.push!.y + b.push!.y).toBe(0);
    expect(a.blow!).toBeLessThan(a.period / 2);
  });
  it("orbs appear at the court's own spots, and where they always did on an old court", () => {
    const { arena } = live("tide-pools");
    // Both spots in turn (a duel fills one at a time).
    arena.nextOrb = arena.time;
    arena.tick();
    arena.nextOrb = arena.time;
    arena.tick();
    const spots = ARENAS["tide-pools"].orbs!;
    expect(arena.orbs).toHaveLength(2);
    for (const o of arena.orbs)
      expect(spots.some((s) => s.x === o.x && s.y === o.y)).toBe(true);
    // A room with an old build plays the legacy court: the usual spots.
    arena.legacyCourts = true;
    expect(arena.orbSpots()).toBe(ORB_SPOTS);
  });
  it("the tide pool slows, then surges and throws fighters out", () => {
    const { arena, p } = live("tide-pools");
    const pool = ARENAS["tide-pools"].hazards[0];
    Object.assign(p, { x: pool.x + 20, y: pool.y });
    arena.tick();
    expect(p.statuses.some((s) => s.kind === "slow")).toBe(true);
    run(arena, pool.offset);
    expect(p.hp).toBeLessThan(maxHealth("terradon", "duel"));
    expect(Math.hypot(p.x - pool.x, p.y - pool.y)).toBeGreaterThan(pool.radius);
  });
  it("the Shifting Ruins block sinks and rises, pushing anyone out", () => {
    const def = ARENAS["shifting-ruins"];
    const s = def.shifting!;
    expect(shiftingUp(def, 1)).toBe(true);
    expect(shiftingUp(def, s.up + 1)).toBe(false);
    expect(obstaclesAt("shifting-ruins", 1)).toHaveLength(
      def.obstacles.length + 1,
    );
    expect(obstaclesAt("shifting-ruins", s.up + 1)).toHaveLength(
      def.obstacles.length,
    );
    const { arena, p } = live("shifting-ruins");
    run(arena, s.up + 0.5);
    const centre = { x: s.rect.x + s.rect.w / 2, y: s.rect.y + s.rect.h / 2 };
    Object.assign(p, centre);
    expect(blocked(p.x, p.y)).toBe(false);
    run(arena, s.down);
    expect(shiftingUp(def, arena.arenaTime())).toBe(true);
    expect(blocked(p.x, p.y)).toBe(false);
    expect(Math.hypot(p.x - centre.x, p.y - centre.y)).toBeGreaterThan(40);
  });
  it("hazard timing helper counts down to the next trigger", () => {
    const vent = ARENAS["ember-forge"].hazards[0];
    expect(hazardIn(vent, 0)).toBeCloseTo(vent.offset);
    expect(hazardIn(vent, vent.offset + 1)).toBeCloseTo(vent.period - 1);
  });
});
