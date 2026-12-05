import { beforeEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS, COMBOS, PASSIVES, RITES, kitOf } from "@arena/shared";
import { RITE_EFFECTS } from "../../apps/client/src/rite-icons";
import { MESSAGES } from "../../apps/client/src/i18n/all";

// Fighters' skills in six languages (i18n/areas/skills/, and the battle's
// own words in i18n/areas/battle/). The skills' names, descriptions, roles,
// blurbs, combos and passives live in packages/shared and are translated
// by id: each English line must still be the data's own words, or a player
// in another language reads a skill that no longer exists. When this fails,
// update the English line and look at its five translations.
const en = MESSAGES.en as Record<string, string>;
const keys = (prefix: string) =>
  Object.keys(en).filter((k) => k.startsWith(prefix));
// A line has no straight quotes (i18n.test.ts): Pyranda's "fire fox" takes
// curly ones.
const asLine = (text: string) => text.replace(/"([^"]*)"/g, "“$1”");
const fighters = Object.values(CHARACTERS);
const abilities = fighters.flatMap((c) => [c.basic, ...c.skills]);

describe("skill lines follow the shared data", () => {
  it("names each ability by an id no other ability has", () => {
    const ids = abilities.map((a) => a.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("has every fighter's role and blurb, word for word", () => {
    for (const c of fighters) {
      expect(en[`skills.role.${c.id}`], c.id).toBe(c.role);
      expect(en[`skills.bio.${c.id}`], c.id).toBe(asLine(c.description));
    }
    expect(keys("skills.role.").sort()).toEqual(
      fighters.map((c) => `skills.role.${c.id}`).sort(),
    );
    expect(keys("skills.bio.").sort()).toEqual(
      fighters.map((c) => `skills.bio.${c.id}`).sort(),
    );
  });

  it("has every basic attack and skill, name and description", () => {
    for (const a of abilities) {
      expect(en[`skills.name.${a.id}`], a.id).toBe(a.name);
      expect(en[`skills.text.${a.id}`], a.id).toBe(asLine(a.description));
    }
    expect(keys("skills.name.").sort()).toEqual(
      abilities.map((a) => `skills.name.${a.id}`).sort(),
    );
    expect(keys("skills.text.").sort()).toEqual(
      abilities.map((a) => `skills.text.${a.id}`).sort(),
    );
  });

  it("has every PvP rite and rite effect", () => {
    for (const r of RITES) {
      expect(en[`skills.rite.${r.id}`], r.id).toBe(r.name);
      expect(en[`skills.rite.${r.id}.text`], r.id).toBe(asLine(r.text));
    }
    expect(keys("skills.rite.").length).toBe(RITES.length * 2);
    for (const [id, effect] of Object.entries(RITE_EFFECTS))
      expect(en[`battle.rite.effect.${id}`], id).toBe(effect.label);
    expect(keys("battle.rite.effect.").length).toBe(
      Object.keys(RITE_EFFECTS).length,
    );
  });

  it("quotes each cooldown rite's real before and after, in every language", () => {
    // "Magnet Lash cooldown 12s → 9s." kept saying 12 after the skill went
    // to 11 s (balance-overhaul.md), in all six languages. The first number
    // is the ability's own cooldown, the second the rite's; each translation
    // carries the same two (Vietnamese writes 6,5 for 6.5).
    const quoted = RITES.flatMap((r) => {
      const m = r.text.match(/cooldown (\d+(?:\.\d+)?)s → (\d+(?:\.\d+)?)s/);
      return m ? [{ r, before: Number(m[1]), after: Number(m[2]) }] : [];
    });
    expect(quoted.length).toBeGreaterThanOrEqual(10);
    for (const { r, before, after } of quoted) {
      const own = (id: string, kit: typeof CHARACTERS.voltkit) =>
        [kit.basic, ...kit.skills].find((a) => a.id === id)!;
      expect(own(r.skill, CHARACTERS[r.fighter]).cooldown, r.id).toBe(before);
      expect(own(r.skill, kitOf(r.fighter, [r.id])).cooldown, r.id).toBe(after);
      for (const [lang, lines] of Object.entries(MESSAGES)) {
        const text = (lines as Record<string, string>)[
          `skills.rite.${r.id}.text`
        ];
        const numbers = (text.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) =>
          Number(n.replace(",", ".")),
        );
        expect(numbers, `${lang} ${r.id}`).toEqual([before, after]);
      }
    }
  });

  it("has every combo and passive", () => {
    for (const [id, combo] of Object.entries(COMBOS)) {
      expect(en[`skills.combo.${id}`], id).toBe(combo.name);
      expect(en[`skills.combo.${id}.text`], id).toBe(combo.text);
    }
    expect(keys("skills.combo.").length).toBe(Object.keys(COMBOS).length * 2);
    for (const [id, passive] of Object.entries(PASSIVES)) {
      expect(en[`skills.passive.${id}`], id).toBe(passive.name);
      expect(en[`skills.passive.${id}.text`], id).toBe(passive.text);
    }
    expect(keys("skills.passive.").length).toBe(
      Object.keys(PASSIVES).length * 2,
    );
  });

  it("keeps fighter names as they are in every language", () => {
    // A combo or passive that names its fighter keeps the name.
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      const all = lines as Record<string, string>;
      expect(all["skills.combo.voltkit.text"], lang).toContain("Voltkit");
      expect(all["skills.combo.pangrove.text"], lang).toContain("Pangrove");
    }
  });
});

describe("skills shown in another language", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    vi.resetModules();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
  });
  const inLanguage = async (lang: "en" | "vi" | "ja") => {
    store.set("ea-locale", lang);
    const i18n = await import("../../apps/client/src/i18n");
    await i18n.languageReady();
    return import("../../apps/client/src/skill-words");
  };

  it("words a skill, role and combo in the player's language", async () => {
    const words = await inLanguage("vi");
    const lance = CHARACTERS.voltkit.skills[0];
    expect(words.skillName(lance)).toBe(
      MESSAGES.vi["skills.name.static-lance" as keyof typeof MESSAGES.vi],
    );
    expect(words.skillName(lance)).not.toBe(lance.name);
    expect(words.fighterRole(CHARACTERS.voltkit)).not.toBe(
      CHARACTERS.voltkit.role,
    );
    expect(words.comboName("tidefin")).not.toBe(COMBOS.tidefin.name);
  });

  it("finds a shown name from the English the code passes around", async () => {
    const words = await inLanguage("ja");
    const lance = CHARACTERS.voltkit.skills[0];
    expect(words.shownSkillName(lance.name)).toBe(words.skillName(lance));
    expect(words.shownComboName("Soaked")).toBe(words.comboName("tidefin"));
    expect(words.shownSkillName("Dash")).not.toBe("Dash");
    expect(words.shownSkillName("No such skill")).toBe("No such skill");
  });

  it("is the data's own English in English", async () => {
    const words = await inLanguage("en");
    for (const a of abilities) {
      expect(words.skillName(a)).toBe(a.name);
      expect(words.skillText(a)).toBe(asLine(a.description));
    }
  });
});
