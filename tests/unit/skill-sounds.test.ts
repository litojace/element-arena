import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { SKILL_SHEETS, SKILL_SOUNDS } from "../../apps/client/src/skill-sounds";
import { castRecipeOf } from "../../apps/client/src/sfx-recipes";
import { playable } from "./sfx-playable";

/**
 * Each champion's own cast sounds (apps/client/src/skill-sounds/). Their
 * loudness and peaks, which need them played, are checked in
 * tests/visual/skill-sounds.spec.ts.
 */
const kitOf = (id: string) => {
  const c = CHARACTERS[id as keyof typeof CHARACTERS];
  return [c.basic, ...c.skills].map((a) => a.id);
};

describe("champions' own skill sounds", () => {
  it("gives every champion a sound for each of its five skills, and no other", () => {
    for (const id of Object.keys(CHARACTERS)) {
      const sheet = SKILL_SHEETS[id as keyof typeof SKILL_SHEETS];
      expect(sheet, `${id} has no skill-sounds sheet`).toBeDefined();
      expect(Object.keys(sheet!).sort(), id).toEqual(kitOf(id).sort());
    }
  });
  it("never gives two skills of one champion the same sound", () => {
    for (const [id, sheet] of Object.entries(SKILL_SHEETS)) {
      const recipes = Object.values(sheet!).map((r) => JSON.stringify(r));
      expect(new Set(recipes).size, id).toBe(recipes.length);
    }
  });
  it("plays each one: short, few layers, audible pitches", () => {
    for (const [abilityId, recipe] of Object.entries(SKILL_SOUNDS))
      playable(recipe, abilityId);
  });
  it("is what a cast of that skill plays", () => {
    for (const [abilityId, recipe] of Object.entries(SKILL_SOUNDS))
      expect(castRecipeOf(abilityId), abilityId).toBe(recipe);
  });
});
