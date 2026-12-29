/**
 * What the Spire's rare blessings and their pairs do in a real climb's room
 * (apps/server/src/spire-rares.ts), each against the same moment without it.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  maxHealth,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index";
import { PET_RULES } from "../../packages/shared/src/pets";
import {
  spireBlessingValue,
  type SpireBlessings,
} from "../../packages/shared/src/spire";
import { SPIRE_PAIR, SPIRE_RARE } from "../../packages/shared/src/spire-rares";
import { SpireArena } from "../../apps/server/src/spire";

const DT = 1 / RULES.tick;
const HERO: CharacterId = "voltkit";
const SKILL = CHARACTERS[HERO].skills[0];
const ULT = CHARACTERS[HERO].skills[ULT_SLOT];
afterEach(() => vi.restoreAllMocks());

/** A fight on floor 2 with two still Echoes, its blessings set by hand. */
function fight(blessings: SpireBlessings = {}, floor = 2) {
  const a = new SpireArena("RARES");
  a.add("p0", "P0", HERO);
  a.configureSpire({ startFloor: floor, ceiling: 10 });
  a.start();
  a.acknowledgeInstructions("p0");
  for (let i = 0; i < 400 && a.phase !== "playing"; i++) a.tick(DT);
  for (let i = 0; i < 40; i++) a.tick(DT);
  a.bots.clear();
  const me = a.heroes()[0];
  a.raid.spire!.blessings[me.id] = { ...blessings };
  const [echo, other] = a.players.filter((p) => p.echo);
  Object.assign(me, { x: 420, y: 250, hp: 60 });
  for (const [i, e] of [echo, other].entries())
    if (e) Object.assign(e, { x: 900 + i * 60, y: 250, hp: 500 });
  const full = maxHealth(me.character, "raid");
  return { a, me, echo, other, full };
}
const wait = (a: SpireArena, seconds: number) => {
  for (let t = 0; t < seconds; t += DT) a.tick(DT);
};
/** What one hit of `amount` takes off this foe. */
function hit(f: ReturnType<typeof fight>, amount = 10, ability = SKILL) {
  const before = f.echo.hp;
  // (No combo of the champion's own on top, no armor plates.)
  Object.assign(f.echo, { statuses: [], plates: 0, plateAt: Infinity });
  f.a.damage(f.echo, amount, f.me.id, ability);
  return before - f.echo.hp;
}
const shown = (a: SpireArena, p: Fighter) => {
  a.tick(DT);
  return a.raid.spire!.rares?.[p.id];
};

/** One hit on a boss. (A boss only for the hit: between hits the room would
 *  walk it about.) */
function hitBoss(f: ReturnType<typeof fight>) {
  f.echo.raidBoss = true;
  hit(f, 1);
  f.echo.raidBoss = undefined;
}

describe("Domino", () => {
  const explode = (blessings: SpireBlessings) => {
    const f = fight(blessings);
    f.echo.hp = 1;
    hit(f);
    expect(f.echo.hp).toBe(0);
    wait(f.a, SPIRE_RARE.domino.delay + 0.1);
    return 500 - f.other.hp;
  };
  it("a beaten foe hurts those beside it", () => {
    expect(explode({})).toBe(0);
    expect(explode({ domino: 1 })).toBeGreaterThan(5);
  });
  it("a foe beaten by the blast falls like the next domino", () => {
    const f = fight({ domino: 1 });
    f.echo.hp = f.other.hp = 1;
    hit(f);
    wait(f.a, SPIRE_RARE.domino.delay + 0.1);
    expect(f.other.hp).toBe(0);
  });
  it("on a boss, every eighth hit does it", () => {
    const f = fight({ domino: 1 });
    for (let i = 1; i < SPIRE_RARE.domino.bossEvery; i++) hitBoss(f);
    wait(f.a, 0.5);
    expect(f.other.hp).toBe(500);
    // (A leap begun before the fight was set up may have carried it off.)
    Object.assign(f.other, { x: f.echo.x + 60, y: f.echo.y, hp: 500 });
    hitBoss(f);
    wait(f.a, 0.5);
    expect(f.other.hp).toBeLessThan(500);
  });
});

describe("Hot Streak", () => {
  it("grows with each hit in a row, up to its most", () => {
    const f = fight({ streak: 1 });
    const hits: number[] = [];
    for (let i = 0; i < SPIRE_RARE.streak.most + 3; i++) {
      hits.push(hit(f));
      wait(f.a, SPIRE_RARE.streak.beat + 0.05);
    }
    expect(hits[1] / hits[0]).toBeCloseTo(1 + SPIRE_RARE.streak.step, 5);
    expect(hits.at(-1)! / hits[0]).toBeCloseTo(
      1 + SPIRE_RARE.streak.step * SPIRE_RARE.streak.most,
      5,
    );
    expect(shown(f.a, f.me)?.streak).toBe(SPIRE_RARE.streak.most);
  });
  it("counts a skill of many small hits once a beat", () => {
    const f = fight({ streak: 1 });
    for (let i = 0; i < 6; i++) hit(f, 1);
    expect(shown(f.a, f.me)?.streak).toBe(1);
  });
  it("ends when a real hit gets through, not at a sliver", () => {
    const f = fight({ streak: 1 });
    const first = hit(f);
    f.a.damage(f.me, f.full * PET_RULES.minHit * 0.1, f.echo.id);
    expect(hit(f)).toBeGreaterThan(first);
    f.a.damage(f.me, f.full * 0.1, f.echo.id);
    expect(hit(f)).toBeCloseTo(first, 5);
  });
});

describe("Dash Dancer", () => {
  const dashThen = (blessings: SpireBlessings, pause = 0) => {
    const f = fight(blessings);
    f.me.dashUntil = f.a.time + RULES.dashDuration;
    // (The room notices a dash that began in a tick.)
    f.a.submit(f.me, {
      seq: f.me.ack + 1,
      dx: 1,
      dy: 0,
      aimX: 0,
      aimY: 0,
      basic: false,
      dash: true,
      jump: false,
      skill: -1,
    } as never);
    f.me.dashUntil = 0;
    wait(f.a, 0.1 + pause);
    f.a.cast(f.me, SKILL);
    f.echo.hp = 500;
    return { f, dealt: hit(f) };
  };
  it("makes the first skill after a dash hit harder, and only that one", () => {
    const plain = dashThen({}).dealt;
    const { f, dealt } = dashThen({ dancer: 1 });
    expect(dealt / plain).toBeCloseTo(1 + SPIRE_RARE.dancer.bonus, 5);
    f.a.cast(f.me, CHARACTERS[HERO].skills[1]);
    expect(hit(f, 10, CHARACTERS[HERO].skills[1])).toBeCloseTo(plain, 5);
  });
  it("is gone when the skill comes too late", () => {
    const plain = dashThen({}).dealt;
    expect(
      dashThen({ dancer: 1 }, SPIRE_RARE.dancer.window + 0.2).dealt,
    ).toBeCloseTo(plain, 5);
  });
});

describe("Big Finish", () => {
  it("the ultimate raises a shield that takes hits first, then goes", () => {
    const f = fight({ finish: 1 });
    f.a.cast(f.me, SKILL);
    expect(shown(f.a, f.me)?.ward).toBeUndefined();
    f.a.cast(f.me, ULT);
    expect(shown(f.a, f.me)?.ward).toBeCloseTo(SPIRE_RARE.finish.share, 2);
    const hp = f.me.hp;
    f.a.damage(f.me, 5, f.echo.id);
    expect(f.me.hp).toBe(hp);
    expect(shown(f.a, f.me)!.ward!).toBeLessThan(SPIRE_RARE.finish.share);
    wait(f.a, SPIRE_RARE.finish.seconds);
    expect(shown(f.a, f.me)?.ward).toBeUndefined();
  });
  it("lets the rest of a bigger hit through", () => {
    const plain = fight(),
      f = fight({ finish: 1 });
    f.a.cast(f.me, ULT);
    f.me.hp = plain.me.hp = f.full;
    const hits = [plain, f].map((x) => {
      x.a.damage(x.me, x.full * 1.5, x.echo.id);
      return x.full - x.me.hp;
    });
    expect(hits[0] - hits[1]).toBeCloseTo(f.full * SPIRE_RARE.finish.share, 3);
  });
});

describe("Overflow", () => {
  it("turns healing past full health into a shield, up to its most", () => {
    const f = fight({ overflow: 1 });
    f.me.hp = f.full - 5;
    f.a.heal(f.me, 15);
    expect(f.me.hp).toBe(f.full);
    expect(shown(f.a, f.me)?.ward).toBeCloseTo(10 / f.full, 2);
    f.a.heal(f.me, 1000);
    expect(shown(f.a, f.me)?.ward).toBeCloseTo(SPIRE_RARE.overflow.share, 2);
  });
  it("does nothing while health is missing", () => {
    const f = fight({ overflow: 1 });
    f.a.heal(f.me, 10);
    expect(shown(f.a, f.me)?.ward).toBeUndefined();
  });
});

describe("Buddy System", () => {
  const powers = (blessings: SpireBlessings) => {
    const f = fight(blessings);
    f.me.pet = {
      species: "sproutling",
      skin: "pet-sproutling-classic",
      power: true,
    } as Fighter["pet"];
    f.a.petSeed = 7;
    let n = 0;
    for (let i = 0; i < 400; i++) {
      f.me.hp = f.full * 0.5;
      if (f.a.petPower(f.me, f.echo, f.full * 0.05)) n++;
      f.a.time += 1;
    }
    return n;
  };
  it("the pet's power goes off more often", () => {
    expect(powers({ buddy: 1 })).toBeGreaterThan(powers({}) * 1.3);
  });
});

describe("the pairs", () => {
  it("Electric Slide: a trail that stays twice as long and slows", () => {
    const trail = (blessings: SpireBlessings) => {
      const f = fight(blessings);
      (f.a as unknown as { layWake(p: Fighter, n: number): void }).layWake(
        f.me,
        6,
      );
      return f.a.zones.at(-1)!.ability;
    };
    expect(trail({ wake: 1 }).status).toBeUndefined();
    const both = trail({ wake: 1, dancer: 1 });
    expect(both.status).toBe("slow");
    expect(both.trail!.fade).toBe(trail({ wake: 1 }).trail!.fade * 2);
  });
  it("All You Can Eat: Harvest fills the shield, and it holds more", () => {
    const f = fight({ harvest: 1, overflow: 1 });
    f.me.hp = 20;
    f.echo.hp = 1;
    hit(f);
    expect(f.echo.hp).toBe(0);
    expect(shown(f.a, f.me)?.ward).toBeCloseTo(
      spireBlessingValue("harvest", 1),
      2,
    );
    f.me.hp = f.full;
    f.a.heal(f.me, 1000);
    expect(shown(f.a, f.me)?.ward).toBeCloseTo(SPIRE_PAIR.feast.share, 2);
  });
  it("All You Can Eat: on a boss, every so many hits fill it", () => {
    const f = fight({ harvest: 2, overflow: 1 });
    f.me.hp = 20;
    for (let i = 1; i < SPIRE_PAIR.feast.bossEvery; i++) hitBoss(f);
    expect(shown(f.a, f.me)?.ward).toBeUndefined();
    hitBoss(f);
    expect(shown(f.a, f.me)?.ward).toBeCloseTo(
      spireBlessingValue("harvest", 2),
      2,
    );
  });
  it("Encore: a broken shield gives a quarter of the ultimate back", () => {
    const back = (blessings: SpireBlessings) => {
      const f = fight(blessings);
      f.a.cast(f.me, ULT);
      f.me.hp = f.full;
      f.me.ult = 0;
      f.a.damage(f.me, f.full * 0.6, f.echo.id);
      return f.me.ult;
    };
    // (Surge charges a quarter faster too.)
    expect(back({ surge: 1, finish: 1 }) - back({ surge: 1 })).toBeGreaterThan(
      RULES.ultMax * SPIRE_PAIR.encore.refund * 0.7,
    );
    expect(back({ finish: 1 })).toBeLessThan(
      RULES.ultMax * SPIRE_PAIR.encore.refund,
    );
  });
});

describe("a rare blessing", () => {
  it("lasts a second try, and what it had going doesn't", () => {
    const f = fight({ finish: 1, streak: 1 });
    f.a.cast(f.me, ULT);
    hit(f);
    expect(shown(f.a, f.me)).toBeDefined();
    // (Alone, a climber gets up once by themself: down for good.)
    for (let i = 0; i < 60 && !f.a.raid.spire!.secondTry?.used; i++) {
      f.a.damage(f.me, 99999, f.echo.id);
      wait(f.a, 1);
    }
    expect(f.a.raid.spire!.secondTry?.used).toBeTruthy();
    expect(f.a.raid.spire!.blessings[f.me.id]).toEqual({
      finish: 1,
      streak: 1,
    });
    expect(f.a.raid.spire!.rares).toBeUndefined();
  });
});
