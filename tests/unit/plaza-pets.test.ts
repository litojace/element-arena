import { describe, expect, it, vi } from "vitest";

// The Plaza's pets paint their art in a browser; here only where they stand.
vi.mock("../../apps/client/src/pets/pet-paint", () => ({
  PET_TEXTURE: 160,
  paintPet: () => Promise.resolve(undefined),
  paintPetParts: () => Promise.resolve(undefined),
}));

import { PlazaWorld } from "../../apps/server/src/plaza";
import { TOWNSFOLK } from "../../packages/shared/src/plaza-cast";
import { PLAZA, PLAZA_DOCK, PLAZA_POND } from "../../packages/shared/src/plaza";
import {
  PET_SKIN_BY_ID,
  PETS,
  isPetSpecies,
} from "../../packages/shared/src/pets";
import {
  PET_MEET,
  PET_ROAM,
  PLAZA_PET_BEHIND,
  PLAZA_PET_PX,
  PlazaPet,
  petFor,
} from "../../apps/client/src/plaza/plaza-pets";
import { PLAZA_SPRITE_PX } from "../../apps/client/src/plaza/plaza-cosmetics";
import { petBadge, petLine } from "../../apps/client/src/pets/pet-badge";

// Pets beyond the match (docs/pets.md, owner 4 Dec): in the Plaza and on
// player cards.

describe("the townsfolk", () => {
  // Owner, 4 Dec 2026: "đừng cho NPC plaza có pet để đỡ bị rối".
  it("walk no pets: the Plaza's pets are players'", () => {
    const world = new PlazaWorld(() => 0.5);
    world.join(
      "me",
      "acc-me",
      {
        name: "Ann",
        title: null,
        titleColor: null,
        level: null,
        character: "voltkit",
        skin: null,
      },
      Date.parse("2026-11-02T21:16:00.000Z"),
    );
    const folk: any[] = (world as any).copies.get(1).folk;
    expect(folk.length).toBeGreaterThan(0);
    for (const f of folk) expect(f.profile.pet, f.profile.name).toBeUndefined();
    for (const def of TOWNSFOLK) expect(def).not.toHaveProperty("pet");
  });
});

describe("a pet in the Plaza", () => {
  it("is a little smaller than its person, as in a match", () => {
    expect(PLAZA_PET_PX / PLAZA_SPRITE_PX).toBeGreaterThan(0.5);
    expect(PLAZA_PET_PX / PLAZA_SPRITE_PX).toBeLessThan(0.7);
  });

  it("is kept for its skin, and none for a skin the game doesn't know", () => {
    expect(petFor(null, null)).toBeNull();
    // A profile that doesn't say yet (the server reading the database
    // again) keeps the pet it has: none, or the one it walks.
    expect(petFor(null, undefined)).toBeNull();
    expect(petFor(null, { species: "quillpup", skin: "nope" })).toBeNull();
    // A skin of another species is no pet.
    expect(
      petFor(null, { species: "quillpup", skin: "pet-sproutling-sakura" }),
    ).toBeNull();
    const a = petFor(null, {
      species: "sproutling",
      skin: "pet-sproutling-sakura",
    })!;
    expect(a).toBeInstanceOf(PlazaPet);
    expect(
      petFor(a, { species: "sproutling", skin: "pet-sproutling-sakura" }),
    ).toBe(a);
    expect(
      petFor(a, { species: "sproutling", skin: "pet-sproutling-classic" }),
    ).not.toBe(a);
    expect(petFor(a, undefined)).toBe(a);
  });

  it("a Sproutling hovers by its person and flies higher as they walk; a Shellkin walks", () => {
    const fly = new PlazaPet(PET_SKIN_BY_ID["pet-sproutling-sakura"]);
    const walk = new PlazaPet(PET_SKIN_BY_ID["pet-shellkin-classic"]);
    const me = { x: 1260, y: 1000, face: 1 };
    let t = 0;
    const frame = () => {
      t += 1 / 60;
      fly.step(me, 1 / 60, t, false);
      walk.step(me, 1 / 60, t, false);
    };
    for (let i = 0; i < 30; i++) frame();
    // Standing: aloft all the same (owner, 6 Dec).
    expect(fly.gait.airborne).toBe(true);
    const hovering = fly.gait.lift(0);
    expect(hovering).toBeGreaterThan(3);
    // Walking right at 160 px/s: higher.
    for (let i = 0; i < 60; i++) {
      me.x += 160 / 60;
      frame();
    }
    expect(fly.gait.flight).toBeGreaterThan(0.9);
    expect(fly.gait.lift(0)).toBeGreaterThan(hovering + 1);
    expect(walk.gait.air).toBe(0);
    expect(walk.lift).toBeLessThan(2);
    // Stopped: back to its hover, still up.
    for (let i = 0; i < 150; i++) frame();
    expect(fly.gait.airborne).toBe(true);
    expect(fly.gait.lift(0)).toBeCloseTo(hovering, 0);
  });

  it("follows a little behind the way its person faces", () => {
    const pet = new PlazaPet(PET_SKIN_BY_ID["pet-sproutling-sakura"]);
    const me = { x: 1260, y: 1000, face: 1 };
    for (let i = 0; i < 120; i++) pet.step(me, 1 / 60, i / 60, false);
    expect(pet.x).toBeCloseTo(me.x - PLAZA_PET_BEHIND, 0);
    expect(pet.moving).toBe(false);
    // Facing the way its person does, once it stands.
    expect(pet.flip).toBe(true);
    me.face = -1;
    for (let i = 0; i < 120; i++) pet.step(me, 1 / 60, i / 60, false);
    expect(pet.x).toBeCloseTo(me.x + PLAZA_PET_BEHIND, 0);
    expect(pet.flip).toBe(false);
  });

  it("never stands in the pond: at the dock's end it stays on the planks", () => {
    const pet = new PlazaPet(PET_SKIN_BY_ID["pet-shellkin-classic"]);
    // At the end of the dock, facing the shore: behind is the water.
    const me = { x: PLAZA_DOCK.walk.x1, y: 1426, face: -1 };
    const onPlanks = () => {
      const inPond =
        ((pet.x - PLAZA_POND.x) / PLAZA_POND.rx) ** 2 +
          ((pet.y - PLAZA_POND.y) / PLAZA_POND.ry) ** 2 <
        1;
      if (inPond) {
        expect(pet.x).toBeLessThanOrEqual(PLAZA_DOCK.walk.x1);
        expect(pet.y).toBeGreaterThanOrEqual(PLAZA_DOCK.walk.y0);
        expect(pet.y).toBeLessThanOrEqual(PLAZA_DOCK.walk.y1);
      }
    };
    // (Before it may wander off on its own: PET_ROAM.after.)
    const still = Math.floor((PET_ROAM.after - 0.2) * 60);
    for (let i = 0; i < still; i++) {
      pet.step(me, 1 / 60, i / 60, false);
      onPlanks();
    }
    // Pressed against the edge it stands still: no trot on the spot.
    expect(pet.moving).toBe(false);
    // On its errands about you on the dock, it keeps to the planks too.
    let wandered = false;
    for (let i = still; i < still + 2400; i++) {
      pet.step(me, 1 / 60, i / 60, false);
      onPlanks();
      wandered ||= pet.roam.active;
    }
    expect(wandered).toBe(true);
  });

  it("drops a trick of its own when its person sets off; one asked of it plays on", () => {
    const pet = new PlazaPet(PET_SKIN_BY_ID["pet-quillpup-classic"]);
    const me = { x: 1350, y: 1560, face: -1 };
    for (let i = 0; i < 30; i++) pet.step(me, 1 / 60, i / 60, false);
    // A dance on an errand of its own: its person walks off, it follows.
    pet.play("dance");
    pet.ownTrick = true;
    pet.step(me, 1 / 60, 0.5, false);
    expect(pet.trick).toBe("dance");
    me.y -= 5;
    pet.step(me, 1 / 60, 0.52, false);
    expect(pet.trick).toBeNull();
    // A hello to a pet it met is its own too.
    pet.play("love", undefined, me.x + 40);
    me.y -= 5;
    pet.step(me, 1 / 60, 0.54, false);
    expect(pet.trick).toBeNull();
    // A tap's trick (or its person's emote) plays on as they walk.
    pet.play("hop");
    me.y -= 5;
    pet.step(me, 1 / 60, 0.56, false);
    expect(pet.trick).toBe("hop");
  });

  /** Two pets side by side, and a frame for each as their people stand. */
  function twoPets() {
    const mine = new PlazaPet(PET_SKIN_BY_ID["pet-sproutling-honeybee"]!),
      theirs = new PlazaPet(PET_SKIN_BY_ID["pet-shellkin-captain"]!);
    for (const pet of [mine, theirs])
      vi.spyOn(pet, "ready", "get").mockReturnValue(true);
    const me = { x: 1260, y: 1000, face: -1 },
      friend = { x: 1390, y: 1000, face: 1 };
    let time = 0;
    /** `slide`: px a frame that the server's correction still moves me. */
    const frames = (n: number, slide = 0, reduced = false) => {
      let met = false;
      for (let i = 0; i < n; i++) {
        me.x -= slide;
        time += 1 / 60;
        mine.step(me, 1 / 60, time, reduced);
        theirs.step(friend, 1 / 60, time, reduced);
        met = mine.greet(theirs) || met;
      }
      return met;
    };
    return { mine, theirs, me, frames };
  }

  it("says hello to a pet it meets, and both play their heart out", () => {
    const { mine, theirs, frames } = twoPets();
    expect(frames(40)).toBe(true);
    expect([mine.trick, theirs.trick]).toEqual(["love", "love"]);
    // Still at it a second later, turned to each other (right is true).
    frames(50);
    expect([mine.trick, theirs.trick]).toEqual(["love", "love"]);
    expect([mine.flip, theirs.flip]).toEqual([true, false]);
  });

  it("keeps its hello for when its person has stopped, not spending it on the way", () => {
    const { mine, theirs, me, frames } = twoPets();
    // Sliding into place beside them (a walk, or the server's correction).
    me.x = 1290;
    expect(frames(30, 1)).toBe(false);
    expect([mine.greetCd, theirs.greetCd]).toEqual([0, 0]);
    expect(frames(Math.ceil(PET_MEET.stood * 60) + 2)).toBe(true);
    // The last, slow end of the slide doesn't end the hello.
    frames(10, 0.1);
    expect([mine.trick, theirs.trick]).toEqual(["love", "love"]);
  });

  it("says hello with Reduce motion too, where pets never roam", () => {
    expect(twoPets().frames(5, 0, true)).toBe(true);
  });

  it("jumps to its person after a teleport, and stands still with Reduce motion", () => {
    const pet = new PlazaPet(PET_SKIN_BY_ID["pet-quillpup-classic"]);
    const me = { x: 600, y: 800, face: 1 };
    pet.step(me, 1 / 60, 0, false);
    me.x = 1800;
    pet.step(me, 1 / 60, 0.1, true);
    expect(Math.abs(pet.x - (me.x - PLAZA_PET_BEHIND))).toBeLessThan(1);
    expect(pet.lift).toBe(0);
    expect(pet.x).toBeLessThan(PLAZA.width);
  });
});

describe("the pet on a player card", () => {
  it("is nothing without a pet", () => {
    expect(petBadge(null, "t")).toBe("");
    expect(petBadge(undefined, "t")).toBe("");
    expect(petBadge({ species: "dragon", skin: "x" }, "t")).toBe("");
  });

  it("names the skin, its rarity and its kind", () => {
    const html = petBadge(
      { species: "quillpup", skin: "pet-quillpup-cometking" },
      "t",
    );
    expect(html).toContain('data-rarity="mythical"');
    expect(html).toContain(
      'aria-label="Their pet: Comet King, a mythical Quillpup"',
    );
    expect(html).toContain(">Comet King</b>");
    expect(html).toContain("<small>Quillpup</small>");
    expect(html).toMatch(/class="[^"]*\bpet-badge-art\b/);
  });

  it("calls the Classic look by the pet's own name", () => {
    for (const species of Object.keys(PETS)) {
      if (!isPetSpecies(species)) continue;
      const html = petBadge({ species, skin: "" }, "t");
      expect(html).toContain(`aria-label="Their pet: ${PETS[species].name}"`);
      expect(html).toContain("<small>Pet</small>");
    }
  });

  it("keeps a skin's gradients apart from other copies of it on the page", () => {
    const a = petBadge(
        { species: "shellkin", skin: "pet-shellkin-captain" },
        "a",
      ),
      b = petBadge({ species: "shellkin", skin: "pet-shellkin-captain" }, "b");
    const ids = (h: string) =>
      [...h.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    for (const id of ids(a)) expect(ids(b)).not.toContain(id);
  });
});

describe("the pet in a line (the Plaza's card on a phone)", () => {
  it("says what the badge says, in the skin's rarity", () => {
    expect(petLine(null, "t")).toBe("");
    const html = petLine(
      { species: "sproutling", skin: "pet-sproutling-sunflower" },
      "t",
    );
    expect(html).toContain('data-rarity="legendary"');
    expect(html).toContain(
      'aria-label="Their pet: Sunflower Sovereign, a legendary Sproutling"',
    );
    expect(html).toContain(">Sunflower Sovereign</span>");
    expect(html).toMatch(/class="[^"]*\bpet-line-art\b/);
  });
});
