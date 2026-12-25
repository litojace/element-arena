import { describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import {
  PLAZA_FISH,
  PLAZA_FISH_RARITY,
  PLAZA_FISH_TITLE,
  PLAZA_PAIR_EMOTES,
  PLAZA_PLACES,
  PLAZA_QUESTS,
  PLAZA_SPOTS,
} from "../../packages/shared/src/plaza";
import {
  playOfDayHeading,
  playOfDayMode,
} from "../../packages/shared/src/play-of-day";
import { TOWNSFOLK } from "../../apps/server/src/plaza";
import { PITCH_BOTS } from "../../apps/server/src/plaza-pitch";
import { FOLK_KEYS } from "../../apps/client/src/plaza/plaza-words";

// The Plaza in six languages (i18n/areas/plaza/). Its quests, spots,
// places, fish and pair emotes live in packages/shared/src/plaza.ts and are
// translated by id as they are shown (plaza/plaza-words.ts): each English
// line must still be the data's own words, and every id must have its key,
// or a player in another language reads a quest or fish that isn't there.
const en = MESSAGES.en as Record<string, string>;
const keys = (prefix: string) =>
  Object.keys(en).filter((k) => k.startsWith(prefix));

describe("plaza lines follow the shared data", () => {
  it("has every Plaza today quest, word for word", () => {
    expect(keys("plaza.quest.").sort()).toEqual(
      PLAZA_QUESTS.map((q) => `plaza.quest.${q.id}`).sort(),
    );
    for (const q of PLAZA_QUESTS)
      expect(en[`plaza.quest.${q.id}`]).toBe(q.text);
  });

  it("has every interaction spot's label", () => {
    expect(keys("plaza.spot.").sort()).toEqual(
      PLAZA_SPOTS.map((s) => `plaza.spot.${s.id}`).sort(),
    );
    for (const s of PLAZA_SPOTS) expect(en[`plaza.spot.${s.id}`]).toBe(s.label);
  });

  it("has every map place's name, blurb and pin", () => {
    const want = PLAZA_PLACES.flatMap((p) => [
      `plaza.place.${p.id}.name`,
      `plaza.place.${p.id}.blurb`,
      ...(p.pin ? [`plaza.place.${p.id}.pin`] : []),
    ]);
    expect(keys("plaza.place.").sort()).toEqual(want.sort());
    for (const p of PLAZA_PLACES) {
      expect(en[`plaza.place.${p.id}.name`]).toBe(p.name);
      expect(en[`plaza.place.${p.id}.blurb`]).toBe(p.blurb);
      if (p.pin) expect(en[`plaza.place.${p.id}.pin`]).toBe(p.pin);
    }
  });

  it("names every fish, rarity and the Fish book's title", () => {
    expect(keys("plaza.fish.name.").sort()).toEqual(
      PLAZA_FISH.map((f) => `plaza.fish.name.${f.id}`).sort(),
    );
    for (const f of PLAZA_FISH)
      expect(en[`plaza.fish.name.${f.id}`]).toBe(f.name);
    for (const [id, r] of Object.entries(PLAZA_FISH_RARITY))
      expect(en[`plaza.fish.rarity.${id}`]).toBe(r.name);
    expect(keys("plaza.fish.rarity.")).toHaveLength(
      Object.keys(PLAZA_FISH_RARITY).length,
    );
    expect(en["plaza.fish.title"]).toBe(PLAZA_FISH_TITLE.name);
    // A fish's element is worded as the fighters' elements are.
    for (const f of PLAZA_FISH)
      expect(en[`fighters.element.${f.element.toLowerCase()}`], f.id).toBe(
        f.element,
      );
  });

  it("has each pair emote's label, ask and answer", () => {
    for (const p of PLAZA_PAIR_EMOTES) {
      expect(en[`plaza.pair.${p.id}`]).toBe(p.label);
      expect(en[`plaza.pair.wants.${p.id}`], p.id).toBeDefined();
      expect(en[`plaza.pair.asked.${p.id}`], p.id).toBeDefined();
    }
  });

  it("names every townsperson and pitch bot by the server's English", () => {
    const names = new Set([
      ...TOWNSFOLK.map((f) => f.name),
      ...PITCH_BOTS.map(({ name }) => name),
    ]);
    expect([...names].sort()).toEqual(Object.keys(FOLK_KEYS).sort());
    for (const name of names)
      expect(en[`plaza.folk.${FOLK_KEYS[name]}`], name).toBe(name);
    expect(keys("plaza.folk.")).toHaveLength(names.size);
  });

  it("words the LED wall's Play of the day as the shared rules do", () => {
    for (const span of ["day", "week"] as const)
      expect(en[`plaza.led.heading.${span}`]).toBe(playOfDayHeading(span));
    for (const mode of ["duel", "teams", "ffa"])
      expect(en[`plaza.led.mode.${mode}`]).toBe(playOfDayMode(mode));
  });
});
