import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { MOODS, creatureSvg } from "../../apps/client/src/creature-design";
import { moodFor } from "../../apps/client/src/animation/expression";
import {
  beatenAssets,
  rigAssets,
} from "../../apps/client/src/animation/assets";

/** A beak has no smile to turn. */
const BEAKED = ["mystowl", "halcyra"];
const head = (id: (typeof FIGHTER_IDS)[number], mood?: "beaten" | "happy") =>
  creatureSvg(id, "down", "head", undefined, mood);

// Owner's lead, 25 Dec 2026: Voltkit lost with a wide open smile.
describe("a beaten champion's face", () => {
  it.each(FIGHTER_IDS)("%s loses its smile, and only then", (id) => {
    expect(head(id, "happy")).toBe(head(id));
    if (BEAKED.includes(id)) expect(head(id, "beaten")).toBe(head(id));
    else expect(head(id, "beaten")).not.toBe(head(id));
  });
  it.each(FIGHTER_IDS)("%s has eyes of its own for it", (id) => {
    const eyes = (mood?: "beaten" | "hurt") =>
      creatureSvg(id, "down", "eyes", undefined, mood);
    expect(eyes("beaten")).not.toBe(eyes());
    expect(eyes("beaten")).not.toBe(eyes("hurt"));
  });
  it("leaves no mark of a mouth in any drawing", () => {
    for (const id of FIGHTER_IDS)
      for (const dir of ["down", "left", "up"] as const)
        for (const mood of ["normal", "beaten"] as const)
          expect(creatureSvg(id, dir, undefined, undefined, mood)).not.toMatch(
            /<!--\/?mouth/,
          );
  });
  it("is made for the results' stage alone, never for a fight", () => {
    expect(moodFor("beaten", {})).toBe("beaten");
    expect(moodFor("hurt", {})).toBe("hurt");
    expect(MOODS).not.toContain("beaten");
    const fight = new Set(rigAssets("voltkit").map((a) => a.key)),
      own = beatenAssets("voltkit", null, "down").map((a) => a.key);
    expect(own).toHaveLength(2);
    expect(own.filter((key) => fight.has(key))).toEqual([]);
  });
});
