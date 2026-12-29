import { shownBossWords } from "../../packages/shared/src/boss-shown-names";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import {
  SPIRE_BLESSINGS,
  SPIRE_ELITE_MECHANICS,
  SPIRE_FLOORS,
  SPIRE_ROLES,
  SPIRE_ZONES,
  spireBorrowed,
} from "../../packages/shared/src/spire";
import {
  SPIRE_PAIR,
  SPIRE_PAIRS,
  SPIRE_RARE,
} from "../../packages/shared/src/spire-rares";
import {
  spireFinishTip,
  spireGuideEnglish,
} from "../../apps/client/src/spire-words";

// The Spire in six languages (i18n/areas/spire/). Its zones, floors,
// roles, blessings and elite mechanics live in packages/shared/src/spire.ts
// and are translated here by id: each English line must still be the
// data's own words. spire-words.ts shows the data's English for a line
// that no longer matches, so a change there leaves every other language
// on English until this test is made to pass again with new translations.
const en = MESSAGES.en as Record<string, string>;
const keys = (prefix: string) =>
  Object.keys(en).filter((k) => k.startsWith(prefix));

describe("spire lines follow the shared data", () => {
  it("has every zone's name, Ascendant, briefing and guide, word for word", () => {
    for (const z of Object.values(SPIRE_ZONES)) {
      expect(en[`spire.zone.${z.id}.name`], `zone ${z.id}`).toBe(
        shownBossWords(z.name),
      );
      expect(en[`spire.zone.${z.id}.ascendant`]).toBe(
        shownBossWords(z.ascendant),
      );
      expect(en[`spire.zone.${z.id}.bossLead`]).toBe(
        shownBossWords(z.bossLead),
      );
      expect(en[`spire.zone.${z.id}.bossReads`]).toBe(
        shownBossWords(z.bossReads),
      );
      expect(en[`spire.zone.${z.id}.guide`]).toBe(
        shownBossWords(spireGuideEnglish(z)),
      );
    }
    expect(keys("spire.zone.").length).toBe(
      Object.keys(SPIRE_ZONES).length * 5,
    );
  });

  it("names every floor: wave and elite floors their own, boss floors their Ascendant", () => {
    const named = Object.values(SPIRE_FLOORS).filter((f) => f.kind !== "boss");
    expect(
      keys("spire.floor.")
        .filter((k) => k.endsWith(".name"))
        .sort(),
    ).toEqual(named.map((f) => `spire.floor.${f.floor}.name`).sort());
    for (const f of named)
      expect(en[`spire.floor.${f.floor}.name`], `floor ${f.floor}`).toBe(
        f.name,
      );
    for (const f of Object.values(SPIRE_FLOORS).filter(
      (f) => f.kind === "boss",
    ))
      expect(f.name, `floor ${f.floor}`).toBe(SPIRE_ZONES[f.zone].ascendant);
  });

  it("has each encounter description and elite captain", () => {
    const described = Object.values(SPIRE_FLOORS).filter((f) => f.description);
    expect(
      keys("spire.floor.")
        .filter((k) => k.endsWith(".description"))
        .sort(),
    ).toEqual(
      described.map((f) => `spire.floor.${f.floor}.description`).sort(),
    );
    for (const f of described)
      expect(en[`spire.floor.${f.floor}.description`]).toBe(f.description);
    for (const f of Object.values(SPIRE_FLOORS))
      if (f.elite)
        expect(f.elite.name, `floor ${f.floor}`).toBe(
          en["spire.eliteName"].replace(
            "{fighter}",
            CHARACTERS[f.elite.captain.character].name,
          ),
        );
  });

  it("has the roles, blessings and elite mechanics, word for word", () => {
    for (const [id, r] of Object.entries(SPIRE_ROLES))
      expect(en[`spire.role.${id}`]).toBe(r.name);
    expect(keys("spire.role.").length).toBe(Object.keys(SPIRE_ROLES).length);
    for (const [id, b] of Object.entries(SPIRE_BLESSINGS)) {
      expect(en[`spire.blessing.${id}.name`]).toBe(b.name);
      expect(en[`spire.blessing.${id}.text`]).toBe(b.text);
      expect(en[`spire.blessing.${id}.tag`]).toBe(b.tag);
    }
    expect(keys("spire.blessing.").length).toBe(
      Object.keys(SPIRE_BLESSINGS).length * 3,
    );
    for (const pair of SPIRE_PAIRS) {
      expect(en[`spire.pair.${pair.id}.name`]).toBe(pair.name);
      expect(en[`spire.pair.${pair.id}.text`]).toBe(pair.text);
    }
    expect(keys("spire.pair.").length).toBe(SPIRE_PAIRS.length * 2);
    for (const [id, m] of Object.entries(SPIRE_ELITE_MECHANICS)) {
      expect(en[`spire.mechanic.${id}.borrowed`]).toBe(
        shownBossWords(spireBorrowed(m)),
      );
      expect(en[`spire.mechanic.${id}.hint`]).toBe(shownBossWords(m.hint));
      expect(en[`spire.mechanic.${id}.cue`]).toBe(shownBossWords(m.cue));
    }
    expect(keys("spire.mechanic.").length).toBe(
      Object.keys(SPIRE_ELITE_MECHANICS).length * 3,
    );
  });

  it("recognises the server's Spire lines word for word", () => {
    // spire-battle.ts (spireServerLine) translates these by their English.
    const server = readFileSync(
      new URL("../../apps/server/src/spire.ts", import.meta.url),
      "utf8",
    );
    for (const line of [
      '`The Spire · Floor ${s.floor}: ${this.floorDef(s.floor)?.name ?? ""}`',
      "`Floor ${this.spire.state.floor}: ${name} waits at the top.`",
      "`Floor ${next}: ${def.name}`",
      "`${elite.name} calls for help!`",
      // spire-words.ts (spireFinishTip): the results' tip.
      '"stand" : "stands"} unbroken. Climb again from floor ${from}.`',
      "`The Echoes held floor ${s.floor}. Climb again from floor ${from}.`",
      "`Floor ${s.best} cleared — the top of your climb for now.`",
    ])
      expect(server, line).toContain(line);
  });

  it("reads the results' tip back to the same English", () => {
    for (const tip of [
      "The Echoes held floor 4. Climb again from floor 1.",
      "Ascendant Cragmuff stands unbroken. Climb again from floor 6.",
      "Ascendant Storm Twins stand unbroken. Climb again from floor 66.",
      "Floor 9 cleared — the top of your climb for now.",
      "Something else entirely.",
    ])
      expect(spireFinishTip(tip)).toBe(tip);
  });

  it("says how many hits on a boss count, in every language", () => {
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      const said = lines as Record<string, string>;
      expect(said["spire.blessing.domino.text"], lang).toMatch(
        new RegExp(`(?<!\\d)${SPIRE_RARE.domino.bossEvery}(?!\\d)`),
      );
      expect(said["spire.pair.feast.text"], lang).toMatch(
        new RegExp(`(?<!\\d)${SPIRE_PAIR.feast.bossEvery}(?!\\d)`),
      );
    }
  });

  it("keeps each blessing's value in every language", () => {
    for (const [lang, lines] of Object.entries(MESSAGES))
      for (const id of Object.keys(SPIRE_BLESSINGS))
        expect(
          (lines as Record<string, string>)[`spire.blessing.${id}.text`],
          `${lang} ${id}`,
        ).toContain("{v}");
  });
});
