import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  COMBOS,
  OBSTACLES,
  ULT_SLOT,
  currentObstacles,
  useObstacles,
  type CharacterId,
} from "@arena/shared";
import {
  SKILL_ORDER,
  reachDiagram,
  skillPreview,
  skillTricks,
} from "../../apps/client/src/skills-window";
import { RAID_BOSS_PERKS } from "../../packages/shared/src/raid";

// A fighter's skill shown large (skills-window.ts): every skill of every
// fighter has its window, built from the shared data alone.
const KEYS = { skills: ["Q", "E", "R", "F"], basic: "LMB" };
const FIGHTERS = Object.keys(CHARACTERS) as CharacterId[];

describe("skill window", () => {
  it("has every skill's name, key and whole description, and steps through all five", () => {
    for (const c of FIGHTERS) {
      const f = CHARACTERS[c];
      for (const [n, i] of SKILL_ORDER.entries()) {
        const s = i === "basic" ? f.basic : f.skills[i];
        const p = skillPreview(c, i, KEYS);
        expect(p.name).toBe(s.name);
        expect(p.kicker).toContain(i === "basic" ? "LMB" : KEYS.skills[i]);
        expect(p.facts[0]).toEqual({
          label: "What it does",
          text: s.description,
        });
        expect(p.nav).toMatchObject({ index: n, count: 5 });
        if (i === ULT_SLOT) expect(p.kicker).toContain("Ultimate");
        else if (i !== "basic") expect(p.kind).toBe(`${s.cooldown}s cooldown`);
      }
      // ‹ › wrap round the five, in the list's order.
      let p = skillPreview(c, 0, KEYS);
      const seen = [p.name];
      for (let k = 0; k < 5; k++) seen.push((p = p.nav!.step(1)).name);
      expect(seen[5]).toBe(seen[0]);
      expect(skillPreview(c, 0, KEYS).nav!.step(-1).name).toBe(f.basic.name);
    }
  });

  it("notes the combo on the two skills it joins, and raid tricks by skill", () => {
    for (const c of FIGHTERS) {
      const combo = COMBOS[c];
      const f = CHARACTERS[c];
      for (const i of SKILL_ORDER) {
        const s = i === "basic" ? f.basic : f.skills[i];
        const facts = skillPreview(c, i, KEYS).facts.map((x) => x.label);
        const joins = s.id === combo.setup || s.id === combo.payoff;
        expect(facts.includes(`Combo · ${combo.name}`), `${c} ${s.name}`).toBe(
          joins,
        );
        const tricks = skillTricks(c, s.name);
        expect(facts.some((l) => l.startsWith("Raid"))).toBe(tricks.length > 0);
      }
    }
    // Glacelle's Frost Bloom works against three bosses.
    expect(skillTricks("glacelle", "Frost Bloom").length).toBeGreaterThan(1);
    // A trick naming two skills shows on both ("Warm Spring and Sunlink").
    const pairs = Object.values(RAID_BOSS_PERKS).flatMap((perks) =>
      Object.entries(perks ?? {}).filter(([, p]) => p!.skill.includes(" and ")),
    );
    expect(pairs.length).toBeGreaterThanOrEqual(3);
    for (const [c, p] of pairs)
      for (const name of p!.skill.split(" and ")) {
        expect(
          skillTricks(c as CharacterId, name).map((t) => t.text),
          `${c} ${name}`,
        ).toContain(p!.text);
        // …each a skill of that fighter.
        expect(
          [
            CHARACTERS[c as CharacterId].basic,
            ...CHARACTERS[c as CharacterId].skills,
          ].map((s) => s.name),
        ).toContain(name);
      }
  });

  it("keeps every skill's text short: what it does, not how to play it", () => {
    // Owner, 3 Dec 2026: the skill view was mostly reading and scrolling.
    // Tactics ("Steer it onto them", "Stand still and it can't touch you")
    // are for players to find, or for the game's posts.
    for (const c of FIGHTERS)
      for (const s of [CHARACTERS[c].basic, ...CHARACTERS[c].skills]) {
        expect(s.description.length, `${c} ${s.name}`).toBeLessThanOrEqual(140);
        expect(s.description, `${c} ${s.name}`).not.toMatch(
          /\b(steer it|stand still|run away|so you can|can't clear|dash in, then)\b/i,
        );
      }
  });

  it("draws the reach of what can be aimed, on an open court, leaving the walls as they were", () => {
    const walls = [{ x: 200, y: 200, w: 400, h: 400 }];
    useObstacles(walls);
    try {
      const lance = reachDiagram(CHARACTERS.voltkit.skills[0]);
      expect(lance).toContain('class="ip-reach-hit"');
      expect(lance).toContain("<polygon");
      expect(currentObstacles()).toBe(walls);
      // A storm over the whole court: nothing to aim, the picture alone.
      expect(reachDiagram(CHARACTERS.voltkit.skills[ULT_SLOT])).toBe("");
      // A zone with a reach: where it lands, and how far it can.
      expect(reachDiagram(CHARACTERS.glacelle.skills[1])).toContain(
        'class="ip-reach-limit"',
      );
    } finally {
      useObstacles(OBSTACLES);
    }
  });
});
