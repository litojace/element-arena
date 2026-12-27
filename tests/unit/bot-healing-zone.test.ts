import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  blankInput,
  maxHealth,
  type Ability,
  type CharacterId,
  type Fighter,
  type MatchMode,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import {
  BOT_PROFILES,
  BotBrain,
  type BotLevel,
} from "../../apps/server/src/bot";
import {
  healingSpot,
  heals,
  rushed,
} from "../../apps/server/src/bot-healing-zone";

// A hurt bot fights from inside its side's healing zone (owner, 27 Dec
// 2026: a bot Sunbara opened its bath and walked out of it).

type Spot = { x: number; y: number };
const SPRING = CHARACTERS.sunbara.skills.find(heals)!;
/** Open ground on Classic's top row. */
const HERE = { x: 700, y: 150 };

/**
 * A round under way on Classic, nothing else on the court: bot B at `share`
 * of its health with its skills spent, the others passive, where they are put.
 */
function scene(o: {
  level?: BotLevel;
  mode?: MatchMode;
  share?: number;
  seed?: number;
  fighters: [string, CharacterId, Spot][];
}) {
  const seed = o.seed ?? 4;
  const arena = new Arena(`bath${seed}`, o.mode ?? "duel");
  for (const [id, c] of o.fighters) arena.add(id, id, c);
  arena.start();
  arena.phase = "playing";
  arena.deadline = 999;
  arena.hazardClock = arena.time - 20;
  arena.time += 20;
  arena.orbs = [];
  arena.nextOrb = arena.time + 60;
  for (const [id, , spot] of o.fighters) {
    const f = arena.players.find((p) => p.id === id)!;
    Object.assign(f, spot, { vx: 0, vy: 0, dashAt: 0, ult: 0 });
    f.lastInput = { ...blankInput(), aimX: HERE.x, aimY: HERE.y };
  }
  const b = arena.players.find((p) => p.id === "B")!;
  b.hp =
    maxHealth(b.character, arena.mode, arena.players.length) * (o.share ?? 0.5);
  b.cooldowns = b.cooldowns.map(() => arena.time + 60);
  const brain = new BotBrain("B", o.level ?? "hard", seed);
  arena.bots.set("B", brain);
  return { arena, brain, b };
}
/** Opens a healing zone of `owner`'s at `at`. */
function open(arena: Arena, owner: Fighter, at: Spot, ability = SPRING) {
  owner.lastInput = { ...blankInput(), aimX: at.x, aimY: at.y };
  arena.cast(owner, ability);
  const zone = arena.zones.at(-1)!;
  Object.assign(zone, at);
  return zone;
}
const inside = (p: Spot, z: Spot & { radius: number }) =>
  Math.hypot(p.x - z.x, p.y - z.y) < z.radius + RULES.radius;
/** Plays the zone's life: how much of it B spent inside, and how it moved. */
function live(arena: Arena, b: Fighter, zone: Arena["zones"][number]) {
  let ticks = 0,
    within = 0,
    walked = 0,
    crossings = 0,
    was = inside(b, zone);
  while (arena.time < zone.until - 0.05) {
    const from = { x: b.x, y: b.y };
    arena.tick();
    ticks++;
    const now = inside(b, zone);
    if (now) within++;
    if (now !== was) crossings++;
    was = now;
    walked += Math.hypot(b.x - from.x, b.y - from.y);
  }
  return { share: within / ticks, walked, crossings };
}

describe("a hurt bot in its side's healing zone", () => {
  it("fights from inside: stays, keeps moving and shoots back", () => {
    for (const character of ["sunbara", "voltkit"] as const)
      for (let seed = 1; seed <= 6; seed++) {
        const { arena, b } = scene({
          seed,
          fighters: [
            ["P", "voltkit", { x: 1250, y: 150 }],
            // Any champion: the zone's data counts, not who cast it.
            ["B", character, HERE],
          ],
        });
        const p = arena.players[0],
          foeHp = p.hp;
        const r = live(arena, b, open(arena, b, HERE));
        const label = `${character}, seed ${seed}`;
        expect(r.share, label).toBeGreaterThan(0.85);
        expect(r.crossings, label).toBeLessThanOrEqual(2);
        // Not a standing target: well over a circle's width of footwork.
        expect(r.walked, label).toBeGreaterThan(250);
        expect(foeHp - p.hp, label).toBeGreaterThan(0);
      }
  });

  it("walks into a teammate's zone near by, not one too far off", () => {
    const at = (x: number) => {
      const { arena, b } = scene({
        mode: "teams",
        fighters: [
          ["M", "sunbara", { x: 300, y: 150 }],
          ["P", "voltkit", { x: 1300, y: 150 }],
          ["B", "voltkit", HERE],
          ["Q", "voltkit", { x: 1400, y: 150 }],
        ],
      });
      const zone = open(arena, arena.players[0], { x, y: 150 });
      expect(arena.rivals(zone.owner, b.id)).toBe(false);
      const spot = healingSpot(arena, b, 1, []);
      return { spot, share: live(arena, b, zone).share };
    };
    const near = at(430);
    expect(near.spot).toBeDefined();
    // It starts outside: most of the life is still spent inside.
    expect(near.share).toBeGreaterThan(0.5);
    expect(at(100).spot).toBeUndefined();
  });
});

describe("how much a healing zone pulls", () => {
  const spot = (o: { share?: number; care?: number; wait?: number }) => {
    const { arena, b } = scene({
      share: o.share,
      fighters: [
        ["P", "voltkit", { x: 1250, y: 150 }],
        ["B", "sunbara", HERE],
      ],
    });
    open(arena, b, HERE);
    const start = arena.time;
    while (arena.time < start + (o.wait ?? 0)) {
      // Held in place at the same health: only the healing left changes.
      const hp = b.hp;
      arena.tick();
      Object.assign(b, HERE, { hp });
    }
    return healingSpot(arena, b, o.care ?? 1, [])?.pull ?? 0;
  };

  it("grows with how hurt it is, and is none at full health", () => {
    expect(spot({ share: 1 })).toBe(0);
    expect(spot({ share: 0.9 })).toBeGreaterThan(0);
    expect(spot({ share: 0.7 })).toBeGreaterThan(spot({ share: 0.9 }));
  });
  it("fades as the healing runs out", () => {
    expect(spot({ wait: 2.5 })).toBeLessThan(spot({}));
    expect(spot({ wait: 3.4 })).toBe(0);
  });
  it("grows with the level: a beginner hardly knows it", () => {
    const care = (l: "easy" | "normal" | "hard") =>
      BOT_PROFILES[l].healingZones!;
    expect(care("easy")).toBeLessThan(care("normal"));
    expect(care("normal")).toBeLessThan(care("hard"));
    expect(spot({ care: care("easy") })).toBeLessThan(
      spot({ care: care("hard") }) / 3,
    );
  });
});

describe("it leaves when staying is worse", () => {
  it("a brawler is on it", () => {
    const at = (x: number) => {
      const { arena, b } = scene({
        fighters: [
          ["P", "cindrake", { x, y: 150 }],
          ["B", "sunbara", HERE],
        ],
      });
      open(arena, b, HERE);
      return { on: rushed(arena, b), spot: healingSpot(arena, b, 1, []) };
    };
    expect(at(1200).spot).toBeDefined();
    expect(at(800).on).toBe(true);
    expect(at(800).spot).toBeUndefined();
  });

  it("an enemy zone covers the place", () => {
    const { arena, b } = scene({
      fighters: [
        ["P", "voltkit", { x: 1250, y: 150 }],
        ["B", "sunbara", HERE],
      ],
    });
    const bath = open(arena, b, HERE);
    const burning: Ability = { ...SPRING, id: "fire", heal: 0, damage: 5 };
    const fire = open(arena, arena.players[0], HERE, burning);
    expect(healingSpot(arena, b, 1, [fire])).toBeUndefined();
    // One that only touches its rim leaves room to stand.
    Object.assign(fire, { x: HERE.x + 250 });
    expect(healingSpot(arena, b, 1, [fire])?.zone).toBe(bath);
  });

  it("a sure knockout is just out of its reach", () => {
    const stays = (hp: number) => {
      const { arena, b } = scene({
        fighters: [
          ["P", "voltkit", { x: 1450, y: 150 }],
          ["B", "sunbara", HERE],
        ],
      });
      arena.players[0].hp = hp;
      return live(arena, b, open(arena, b, HERE)).share;
    };
    expect(stays(150)).toBeGreaterThan(0.85);
    expect(stays(10)).toBeLessThan(0.5);
  });
});

describe("where it opens its own", () => {
  /** Does a hurt bot open its spring within two seconds of this fight? */
  const opens = (foe: CharacterId, x: number, level: BotLevel = "hard") => {
    const { arena, b } = scene({
      level,
      fighters: [
        ["P", foe, { x, y: 150 }],
        ["B", "sunbara", HERE],
      ],
    });
    b.cooldowns[CHARACTERS.sunbara.skills.indexOf(SPRING)] = 0;
    for (let i = 0; i < 2 * RULES.tick; i++) {
      // The rival keeps its place, whatever the bot does.
      Object.assign(arena.players[0], { x: b.x + (x - HERE.x), y: b.y });
      arena.tick();
      if (arena.zones.some((z) => heals(z.ability))) return true;
    }
    return false;
  };
  it("where it can stay in it: facing a shooter, not with a brawler on it", () => {
    expect(opens("voltkit", 1100)).toBe(true);
    expect(opens("cindrake", 790)).toBe(false);
  });
});
