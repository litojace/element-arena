import { describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { raidData } from "../../apps/client/src/i18n/areas/raid/data-en";
import {
  DREAM_RUNES,
  RAID_ATTACKS,
  RAID_BOSSES,
  RAID_BOSS_ORDER,
  RAID_REWARDS,
  RAID_RITES,
  RAID_TRAITS,
  raidChapters,
  raidPerksOf,
  raidPingLabel,
  type RaidPingKind,
} from "../../packages/shared/src/raid";
import {
  DREAM_RUNE_NAMES,
  SOMNARA,
} from "../../packages/shared/src/raid-somnara";
import {
  ASCENDANT_CRAGMUFF,
  ASCENDANT_INKPURR,
  ASCENDANT_LUMIWICK,
  ASCENDANT_PRISMELL,
  ASCENDANT_SNOOZAKU,
  ASCENDANT_STORM_TWINS,
  ASCENDANT_TIDELOTL,
} from "../../packages/shared/src/raid-ascendant";

// Raids in six languages (i18n/areas/raid/). The raid data (attacks, a
// boss's lines, chapters, fighters' tricks, rewards, traits, rites) lives in
// packages/shared and is translated by id through raid-words.ts: each English
// line must still be the data's own words, and every id must have its line,
// or a player in another language reads an attack that changed or none.
const en = MESSAGES.en as Record<string, string>;
/** The data's lines (data-en.ts) under a prefix; the screens' own are ui-en.ts. */
const keys = (prefix: string) =>
  Object.keys(raidData).filter((k) => k.startsWith(prefix));
const fill = (line: string, params: Record<string, string>) =>
  line.replace(/\{(\w+)\}/g, (_, k: string) => params[k] ?? `{${k}}`);
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The goals most bosses share, as raid-words.ts reads them. */
const SHARED_GOALS: [RegExp, string][] = [
  [/^First clear$/, "raid.goal.first"],
  [/^(?<n>\d+) clears$/, "raid.goal.clears"],
  [/^Clear once$/, "raid.goal.once"],
  [/^Clear (?<n>\d+) times$/, "raid.goal.times"],
  [/^Clear with no downs$/, "raid.goal.noDowns"],
  [/^Clear solo in under (?<time>\d+:\d\d)$/, "raid.goal.soloUnder"],
  [/^Clear solo without going down$/, "raid.goal.soloNoDown"],
];

describe("raid lines follow the shared data", () => {
  it("has every boss attack's name, summary and tip, word for word", () => {
    const want = Object.keys(RAID_ATTACKS).flatMap((a) => [
      `raid.attack.${a}`,
      `raid.attack.${a}.summary`,
      `raid.attack.${a}.tip`,
    ]);
    expect(keys("raid.attack.").sort()).toEqual(want.sort());
    for (const [id, a] of Object.entries(RAID_ATTACKS)) {
      expect(en[`raid.attack.${id}`]).toBe(a.name);
      expect(en[`raid.attack.${id}.summary`]).toBe(a.summary);
      expect(en[`raid.attack.${id}.tip`]).toBe(a.tip);
    }
  });

  it("has each boss's epithet, how to win and blurb", () => {
    expect(keys("raid.info.")).toHaveLength(RAID_BOSS_ORDER.length * 3);
    for (const id of RAID_BOSS_ORDER) {
      const b = RAID_BOSSES[id];
      expect(en[`raid.info.${id}.epithet`]).toBe(b.epithet);
      expect(en[`raid.info.${id}.signature`]).toBe(b.signature);
      expect(en[`raid.info.${id}.blurb`]).toBe(b.blurb);
    }
  });

  it("has every chapter, the Ascendant forms' too", () => {
    const want: string[] = [];
    for (const variant of [undefined, "ascendant"] as const)
      for (const id of RAID_BOSS_ORDER) {
        const base = variant
          ? `raid.chapter.ascendant.${id}`
          : `raid.chapter.${id}`;
        raidChapters(id, variant).forEach((c, i) => {
          const k = `${base}.${i + 1}`;
          want.push(k, `${k}.objective`, `${k}.detail`);
          expect(en[k], k).toBe(c.name);
          expect(en[`${k}.objective`], k).toBe(c.objective);
          expect(en[`${k}.detail`], k).toBe(c.detail);
        });
      }
    expect(keys("raid.chapter.").sort()).toEqual(want.sort());
  });

  it("has each fighter's trick against each boss, and its skill's name", () => {
    const perks: string[] = [];
    const skills = new Set<string>();
    for (const id of RAID_BOSS_ORDER)
      for (const [fighter, perk] of Object.entries(raidPerksOf(id))) {
        if (!perk) continue;
        perks.push(`raid.perk.${id}.${fighter}`);
        expect(en[`raid.perk.${id}.${fighter}`]).toBe(perk.text);
        skills.add(perk.skill);
      }
    expect(keys("raid.perk.").sort()).toEqual(perks.sort());
    for (const s of skills) expect(en[`raid.skill.${slug(s)}`], s).toBe(s);
    expect(keys("raid.skill.")).toHaveLength(skills.size);
  });

  it("has every reward's name, description and goal", () => {
    const want: string[] = [];
    for (const r of RAID_REWARDS) {
      want.push(`raid.reward.${r.id}`);
      expect(en[`raid.reward.${r.id}`]).toBe(r.name);
      if (r.slot !== "title") {
        want.push(`raid.reward.${r.id}.description`);
        expect(en[`raid.reward.${r.id}.description`]).toBe(r.description);
      }
      const shared = SHARED_GOALS.find(([shape]) => shape.test(r.goal));
      if (shared) {
        const m = shared[0].exec(r.goal)!;
        expect(fill(en[shared[1]], { ...m.groups }), r.id).toBe(r.goal);
      } else {
        want.push(`raid.reward.${r.id}.goal`);
        expect(en[`raid.reward.${r.id}.goal`]).toBe(r.goal);
      }
    }
    expect(keys("raid.reward.").sort()).toEqual(want.sort());
  });

  it("has every trait and rite", () => {
    for (const [id, t] of Object.entries(RAID_TRAITS)) {
      expect(en[`raid.trait.${id}`]).toBe(t.name);
      expect(en[`raid.trait.${id}.text`]).toBe(t.text);
    }
    expect(keys("raid.trait.")).toHaveLength(
      Object.keys(RAID_TRAITS).length * 2,
    );
    for (const [id, r] of Object.entries(RAID_RITES)) {
      expect(en[`raid.rite.${id}`]).toBe(r.name);
      expect(en[`raid.rite.${id}.text`]).toBe(r.text);
    }
    expect(keys("raid.rite.")).toHaveLength(Object.keys(RAID_RITES).length * 2);
  });

  it("has the team signals and the dream runes", () => {
    for (const kind of ["stack", "revive", "bait"] as RaidPingKind[])
      expect(en[`raid.ping.${kind}`]).toBe(raidPingLabel(kind));
    for (const id of RAID_BOSS_ORDER) {
      const own = raidPingLabel("bait", id);
      if (own !== raidPingLabel("bait"))
        expect(en[`raid.ping.bait.${id}`], id).toBe(own);
    }
    for (const rune of DREAM_RUNES)
      expect(en[`raid.rune.${rune}`]).toBe(DREAM_RUNE_NAMES[rune]);
  });

  it("opens a Spanish exclamation at the words said, not at who says them", () => {
    const es = MESSAGES.es as Record<string, string>;
    expect(
      fill(es["raid.cue.ping"], {
        name: "Kai",
        signal: es["raid.ping.bait.prismatail"],
      }),
    ).toBe("Kai: ¡Relevo aquí!");
    const early = Object.entries(es).filter(([, line]) =>
      /[¡¿]\{\w+\}:/.test(line),
    );
    expect(early).toEqual([]);
  });
  it("names the Ascendant forms as the data does", () => {
    const forms = {
      grumblecrag: ASCENDANT_CRAGMUFF,
      tidewyrm: ASCENDANT_TIDELOTL,
      gloomshade: ASCENDANT_INKPURR,
      somnara: ASCENDANT_SNOOZAKU,
      prismatail: ASCENDANT_PRISMELL,
      emberwing: ASCENDANT_LUMIWICK,
      "storm-twins": ASCENDANT_STORM_TWINS,
    } as const;
    for (const id of RAID_BOSS_ORDER)
      expect(
        fill(en["raid.brief.ascendant"], { boss: RAID_BOSSES[id].name }),
      ).toBe(forms[id].name);
  });

  it("tells a lone raider the dream's real seconds", () => {
    // The words said 14 for weeks after the code went to 13.
    const solo = `${SOMNARA.sequence.soloSeconds} seconds`;
    expect(RAID_ATTACKS["dream-sequence"].summary).toContain(solo);
    expect(raidChapters("somnara")[1].detail).toContain(solo);
  });

  it("keeps the data's numbers in every language", () => {
    // One way: a language may write "6" where English spells "Six".
    const numbers = (line: string) =>
      (line.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(",", "."));
    const lost: string[] = [];
    for (const [locale, lines] of Object.entries(MESSAGES)) {
      const all = lines as Record<string, string>;
      for (const [k, english] of Object.entries(raidData)) {
        const said = numbers(all[k]);
        for (const n of numbers(english))
          if (!said.includes(n)) lost.push(`${locale} ${k}: no ${n}`);
      }
    }
    expect(lost).toEqual([]);
  });

  it("keeps every boss's name in each language's boss lines", () => {
    // A boss is a name: each language's lines that name a boss in English
    // keep that name as it is (never translated or misspelt).
    for (const [locale, lines] of Object.entries(MESSAGES)) {
      const all = lines as Record<string, string>;
      for (const id of RAID_BOSS_ORDER) {
        const name = RAID_BOSSES[id].name;
        for (const k of keys(`raid.info.${id}.`))
          if (en[k].includes(name))
            expect(all[k], `${locale} ${k}`).toContain(name);
      }
    }
  });
});
