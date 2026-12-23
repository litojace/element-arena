import { describe, expect, it } from "vitest";
import { Arena } from "../../apps/server/src/simulation.js";
import { RaidArena } from "../../apps/server/src/raid.js";
import { BotBrain } from "../../apps/server/src/bot.js";
import {
  CHARACTERS,
  PET_POWERS,
  blankInput,
  PET_RULES,
  PLATES,
  maxHealth,
  botPetLoadout,
  PET_SKIN_BY_ID,
  type PetSpecies,
} from "../../packages/shared/src/index.js";

/**
 * Pet powers in the real simulation (packages/shared/src/pets.ts): a real
 * hit from an enemy that isn't a person can wake them; burn-sized hits,
 * people, allies and a pet without power never do.
 */
const SKILL = CHARACTERS.cindrake.skills[0];
function duel(
  species: PetSpecies | null,
  opts: { bot?: boolean; power?: boolean; until?: number; code?: string } = {},
) {
  const a = new Arena(opts.code ?? "PET123");
  const me = a.add("me", "Me", "voltkit");
  a.add("foe", "Foe", "cindrake");
  if (opts.bot !== false) a.bots.set("foe", new BotBrain("foe", "hard", 7));
  if (species)
    me.pet = {
      species,
      skin: `pet-${species}-classic`,
      power: opts.power ?? true,
      ...(opts.until !== undefined ? { until: opts.until } : {}),
    };
  a.start();
  a.phase = "playing";
  a.deadline = 1e9;
  return a;
}
const health = (a: Arena) => maxHealth("voltkit", a.mode, a.players.length);
/** Hit `me` n times, a second apart, each time from full health. */
function hits(a: Arena, n: number, amount: number, gap = 1) {
  const [me, foe] = a.players;
  const out: {
    hp: number;
    foeHp: number;
    /** The foe's health right after its hit, before the next tick. */
    sentBack: number;
    power?: string;
  }[] = [];
  for (let i = 0; i < n; i++) {
    me.hp = health(a);
    foe.hp = maxHealth("cindrake", a.mode, a.players.length);
    const before = a.events.length ? a.events.at(-1)!.id : 0;
    a.time += gap;
    a.damage(me, amount, "foe", SKILL);
    const sentBack = foe.hp;
    // The next tick's first step: Thorns' hit back lands.
    (a as unknown as { dealPetReflects(): void }).dealPetReflects();
    const pet = a.events.find((e) => e.id > before && e.kind === "pet");
    out.push({ hp: me.hp, foeHp: foe.hp, sentBack, power: pet?.power });
  }
  return out;
}

describe("pet powers", () => {
  it("Mend heals a share of health about as often as its chance, never on its rest", () => {
    const a = duel("sproutling");
    const rows = hits(a, 2000, 20, PET_POWERS.mend.cooldown + 0.01);
    const woke = rows.filter((r) => r.power === "mend");
    // 2000 tries: within 3 points of its chance for a fair stream.
    const p = PET_POWERS.mend.chance;
    expect(woke.length / rows.length).toBeGreaterThan(p - 0.03);
    expect(woke.length / rows.length).toBeLessThan(p + 0.03);
    const heal = health(a) * PET_POWERS.mend.heal;
    for (const r of woke) expect(r.hp).toBeCloseTo(health(a) - 20 + heal, 5);
    for (const r of rows.filter((r) => !r.power))
      expect(r.hp).toBeCloseTo(health(a) - 20, 5);
    // Back to back, a second apart: never twice inside its rest.
    const b = duel("sproutling", { code: "REST01" });
    const quick = hits(b, 400, 20, 1);
    const at = quick.flatMap((r, i) => (r.power ? [i] : []));
    for (let i = 1; i < at.length; i++)
      expect(at[i] - at[i - 1]).toBeGreaterThanOrEqual(
        PET_POWERS.mend.cooldown,
      );
  });

  it("Thorns blocks the hit whole and sends part of it back", () => {
    const a = duel("quillpup");
    const rows = hits(a, 2000, 20, PET_POWERS.thorns.cooldown + 0.01);
    const woke = rows.filter((r) => r.power === "thorns");
    const p = PET_POWERS.thorns.chance;
    expect(woke.length / rows.length).toBeGreaterThan(p - 0.03);
    expect(woke.length / rows.length).toBeLessThan(p + 0.03);
    const foeFull = maxHealth("cindrake", a.mode, a.players.length);
    for (const r of woke) {
      expect(r.hp).toBe(health(a));
      // Sent back on the next tick, never inside the hit itself.
      expect(r.sentBack).toBe(foeFull);
      expect(r.foeHp).toBeCloseTo(foeFull - 20 * PET_POWERS.thorns.reflect, 5);
    }
    for (const r of rows.filter((r) => !r.power)) {
      expect(r.hp).toBeCloseTo(health(a) - 20, 5);
      expect(r.foeHp).toBe(foeFull);
    }
  });

  // The Expert balance run (3 Dec) crashed the server: Cindrake's Crest
  // Flare hits enemies from inside its own channel step, and Thorns hit
  // back on the spot, knocking out the breather (its channel cleared) under
  // the loop still reading it. Thorns now hits back at the start of the
  // next tick.
  it("Thorns never hits back in the middle of a channelled breath", () => {
    // Every breath tick wakes it (a breath tick is a sliver; in an Expert
    // match marks and statuses lift it over the line).
    const chance = PET_POWERS.thorns.chance,
      minHit = PET_RULES.minHit;
    const rules = PET_POWERS.thorns as { chance: number };
    const pets = PET_RULES as { minHit: number };
    rules.chance = 1;
    pets.minHit = 0;
    try {
      for (const [breather, slot] of [
        ["cindrake", 0],
        ["glacelle", 2],
      ] as const) {
        const a = new Arena(`BREATH-${breather}`);
        const me = a.add("me", "Me", "voltkit");
        const foe = a.add("foe", "Foe", breather);
        // Driven by hand here, but no person: the pet's power is awake.
        (a as unknown as { isPerson(): boolean }).isPerson = () => false;
        me.pet = {
          species: "quillpup",
          skin: "pet-quillpup-classic",
          power: true,
        };
        a.start();
        a.phase = "playing";
        a.deadline = 1e9;
        me.x = foe.x + 70;
        me.y = foe.y;
        foe.angle = 0;
        a.submit(foe, {
          ...blankInput(),
          seq: 1,
          aimX: me.x,
          aimY: me.y,
          skill: slot,
        });
        let woke = false;
        for (let t = 0; t < 60 && foe.hp > 0; t++) {
          // A breath on its last legs: the hit sent back knocks it out.
          if (foe.channel) foe.hp = 0.5;
          const before = a.events.length ? a.events.at(-1)!.id : 0;
          expect(() => a.tick(), breather).not.toThrow();
          if (a.events.some((e) => e.id > before && e.kind === "pet"))
            woke = true;
        }
        expect(woke, breather).toBe(true);
        expect(foe.hp, breather).toBeLessThanOrEqual(0);
      }
    } finally {
      rules.chance = chance;
      pets.minHit = minHit;
    }
  });

  it("a hit Thorns blocks breaks none of Pangrove's plates", () => {
    const chance = PET_POWERS.thorns.chance;
    const rules = PET_POWERS.thorns as { chance: number };
    rules.chance = 1;
    try {
      const a = new Arena("PLATES1");
      const me = a.add("me", "Me", "pangrove");
      a.add("foe", "Foe", "cindrake");
      a.bots.set("foe", new BotBrain("foe", "hard", 7));
      me.pet = {
        species: "quillpup",
        skin: "pet-quillpup-classic",
        power: true,
      };
      a.start();
      a.phase = "playing";
      a.deadline = 1e9;
      me.plates = PLATES.max;
      const full = me.hp;
      a.damage(me, 40, "foe", SKILL);
      expect(me.hp).toBe(full);
      expect(me.plates).toBe(PLATES.max);
      // Resting, the next hit breaks a plate as before.
      a.damage(me, 40, "foe", SKILL);
      expect(me.plates).toBe(PLATES.max - 1);
    } finally {
      rules.chance = chance;
    }
  });

  it("Guard halves heavy blows only", () => {
    const a = duel("shellkin");
    const heavy = Math.ceil(health(a) * PET_POWERS.guard.heavy) + 1;
    const rows = hits(a, 600, heavy, PET_POWERS.guard.cooldown + 0.01);
    const woke = rows.filter((r) => r.power === "guard");
    expect(woke.length / rows.length).toBeGreaterThan(0.22);
    expect(woke.length / rows.length).toBeLessThan(0.38);
    for (const r of woke)
      expect(r.hp).toBeCloseTo(health(a) - heavy * PET_POWERS.guard.cut, 5);
    // A light hit never wakes Guard.
    const light = Math.floor(health(a) * PET_POWERS.guard.heavy) - 2;
    expect(
      hits(duel("shellkin", { code: "LIGHT1" }), 300, light, 10).some(
        (r) => r.power,
      ),
    ).toBe(false);
  });

  it("burn ticks and slivers never wake a pet", () => {
    const tiny = Math.floor(health(duel(null)) * PET_RULES.minHit) - 0.5;
    for (const sp of ["sproutling", "quillpup", "shellkin"] as const)
      expect(hits(duel(sp), 300, tiny, 10).some((r) => r.power)).toBe(false);
  });

  it("against a person, a pet is company only", () => {
    for (const sp of ["sproutling", "quillpup", "shellkin"] as const) {
      const a = duel(sp, { bot: false });
      expect(a.petAwake(a.players[0])).toBe(false);
      expect(hits(a, 300, 30, 10).some((r) => r.power)).toBe(false);
    }
  });

  it("sleeps without power, or once its plan has run out", () => {
    expect(
      hits(duel("sproutling", { power: false }), 300, 30, 10).some(
        (r) => r.power,
      ),
    ).toBe(false);
    const ended = duel("sproutling", { until: Date.now() - 1000 });
    expect(ended.petAwake(ended.players[0])).toBe(false);
    const awake = duel("sproutling", { until: Date.now() + 60_000 });
    expect(awake.petAwake(awake.players[0])).toBe(true);
  });

  it("an ally's hit or your own never wakes it", () => {
    const a = duel("quillpup");
    const me = a.players[0];
    for (let i = 0; i < 200; i++) {
      me.hp = health(a);
      a.time += 10;
      a.damage(me, 30, "me", SKILL);
    }
    expect(a.events.some((e) => e.kind === "pet")).toBe(false);
  });

  it("rolls on its own stream: the same room repeats, and the arena's own random is untouched", () => {
    const seq = (code: string) =>
      hits(duel("sproutling", { code }), 200, 20, 6).map((r) => !!r.power);
    expect(seq("SAME01")).toEqual(seq("SAME01"));
    const plain = new Arena("SAME01"),
      withPets = duel("sproutling", { code: "SAME01" });
    hits(withPets, 100, 20, 6);
    const next = (a: Arena) => Array.from({ length: 5 }, () => a.random());
    // `duel` drew nothing from `random` for a duel on Classic, so both are
    // at the start of the same stream.
    expect(next(withPets)).toEqual(next(plain));
  });
});

/**
 * Bots bring pets too (owner, 4 Dec 2026): while a person's pet power is
 * awake, each bot in the match has a pet of the same species.
 */
describe("bots' pets", () => {
  it("a bot you fight brings a pet of your pet's species, in another look", () => {
    for (const sp of ["sproutling", "quillpup", "shellkin"] as const) {
      const a = duel(sp);
      const [me, foe] = a.players;
      a.tick();
      expect(foe.pet?.species).toBe(sp);
      expect(foe.pet?.power).toBe(true);
      expect(foe.pet?.skin).not.toBe(me.pet!.skin);
      expect(PET_SKIN_BY_ID[foe.pet!.skin].species).toBe(sp);
      expect(a.petAwake(foe)).toBe(true);
      // Its power answers your hits on it, as yours answers its.
      const powers = new Set<string>();
      for (let i = 0; i < 400; i++) {
        foe.hp = maxHealth("cindrake", a.mode, a.players.length);
        me.hp = health(a);
        const before = a.serial;
        a.time += 15;
        a.damage(foe, 30, "me", SKILL);
        (a as unknown as { dealPetReflects(): void }).dealPetReflects();
        for (const e of a.events)
          if (e.id > before && e.kind === "pet") powers.add(e.owner ?? "");
      }
      expect([...powers]).toEqual(["foe"]);
    }
  });

  it("no pet for bots while yours sleeps, has run out, or there is none", () => {
    for (const a of [
      duel(null),
      duel("sproutling", { power: false }),
      duel("sproutling", { until: Date.now() - 1000 }),
    ]) {
      a.tick();
      expect(a.players[1].pet).toBeUndefined();
    }
  });

  it("the bots' pets go once yours sleeps, and change with your species", () => {
    const a = duel("quillpup");
    const [me, foe] = a.players;
    a.syncBotPets();
    const first = foe.pet;
    a.syncBotPets();
    expect(foe.pet).toBe(first);
    me.pet = { ...me.pet!, species: "shellkin", skin: "pet-shellkin-classic" };
    a.syncBotPets();
    expect(foe.pet?.species).toBe("shellkin");
    me.pet = { ...me.pet, until: Date.now() - 1 };
    a.syncBotPets();
    expect(foe.pet).toBeUndefined();
  });

  it("every bot in the match brings one, allies too, taking the people's species in turn", () => {
    const a = new Arena("PETS22", "2v2");
    a.add("me", "Me", "voltkit");
    a.add("mate", "Mate", "cindrake");
    a.add("b1", "B1", "voltkit");
    a.add("b2", "B2", "cindrake");
    for (const id of ["mate", "b1", "b2"])
      a.bots.set(id, new BotBrain(id, "hard", 3));
    a.start();
    a.players[0].pet = {
      species: "sproutling",
      skin: "pet-sproutling-classic",
      power: true,
    };
    a.syncBotPets();
    expect(a.players.map((p) => p.pet?.species)).toEqual([
      "sproutling",
      "sproutling",
      "sproutling",
      "sproutling",
    ]);
  });

  it("no pets for bots when a person is an enemy: there yours is company only", () => {
    const a = new Arena("PETPVP", "2v2");
    a.add("me", "Me", "voltkit");
    a.add("you", "You", "voltkit");
    a.add("b1", "B1", "cindrake");
    a.add("b2", "B2", "cindrake");
    a.bots.set("b1", new BotBrain("b1", "hard", 3));
    a.bots.set("b2", new BotBrain("b2", "hard", 4));
    a.start();
    const [me, you] = a.players;
    expect(a.teamOf(me)).not.toBe(a.teamOf(you));
    me.pet = { species: "quillpup", skin: "pet-quillpup-classic", power: true };
    a.syncBotPets();
    expect(a.players.some((p) => a.bots.has(p.id) && p.pet)).toBe(false);
  });

  it("leaves a pet it didn't give (balance runs), and raids never give one", () => {
    const a = duel("sproutling");
    const mine = {
      species: "shellkin" as const,
      skin: "pet-shellkin-classic",
      power: true,
    };
    a.players[1].pet = mine;
    a.syncBotPets();
    expect(a.players[1].pet).toBe(mine);

    const raid = new RaidArena("PETRAID");
    raid.add("p0", "Host");
    raid.add("p1", "Friend");
    raid.start();
    raid.players[0].pet = {
      species: "sproutling",
      skin: "pet-sproutling-classic",
      power: true,
    };
    expect(raid.standIn("p1")).toBe(true);
    raid.tick();
    expect(raid.players.find((p) => p.id === "p1")?.pet).toBeUndefined();
  });

  it("a bot's look is its own: the same bot, the same look; never yours", () => {
    for (const sp of ["sproutling", "quillpup", "shellkin"] as const) {
      const looks = new Set<string>();
      for (let i = 0; i < 200; i++) {
        const pet = botPetLoadout(sp, `bot-ROOM${i}`, `pet-${sp}-classic`);
        expect(pet).toEqual(
          botPetLoadout(sp, `bot-ROOM${i}`, `pet-${sp}-classic`),
        );
        expect(pet.skin).not.toBe(`pet-${sp}-classic`);
        expect(PET_SKIN_BY_ID[pet.skin].species).toBe(sp);
        looks.add(pet.skin);
      }
      // Rooms show many looks, not one.
      expect(looks.size).toBeGreaterThan(12);
    }
  });
});
