import { shownBossWords } from "../../packages/shared/src/boss-shown-names";
import { afterEach, describe, expect, it } from "vitest";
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
  riteGrowth,
  riteValue,
  type RaidPingKind,
} from "../../packages/shared/src/raid";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src/index";
import { EMBERWING } from "../../packages/shared/src/raid-emberwing";
import { meters } from "../../packages/shared/src/units";
import { setLocale } from "../../apps/client/src/i18n";
import { raidGuideScene } from "../../apps/client/src/raid-guide-art";
import { bossName, raidPerk } from "../../apps/client/src/raid-words";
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
      expect(en[`raid.attack.${id}`]).toBe(shownBossWords(a.name));
      expect(en[`raid.attack.${id}.summary`]).toBe(shownBossWords(a.summary));
      expect(en[`raid.attack.${id}.tip`]).toBe(shownBossWords(a.tip));
    }
  });

  it("has each boss's epithet, how to win and blurb", () => {
    expect(keys("raid.info.")).toHaveLength(RAID_BOSS_ORDER.length * 3);
    for (const id of RAID_BOSS_ORDER) {
      const b = RAID_BOSSES[id];
      expect(en[`raid.info.${id}.epithet`]).toBe(shownBossWords(b.epithet));
      expect(en[`raid.info.${id}.signature`]).toBe(shownBossWords(b.signature));
      expect(en[`raid.info.${id}.blurb`]).toBe(shownBossWords(b.blurb));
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
          expect(en[k], k).toBe(shownBossWords(c.name));
          expect(en[`${k}.objective`], k).toBe(shownBossWords(c.objective));
          expect(en[`${k}.detail`], k).toBe(shownBossWords(c.detail));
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
        expect(en[`raid.perk.${id}.${fighter}`]).toBe(
          shownBossWords(perk.text),
        );
        skills.add(perk.skill);
      }
    expect(keys("raid.perk.").sort()).toEqual(perks.sort());
    // A skill is called what its button calls it, never by a copy that can
    // drift from it (15 did in Vietnamese). Only what isn't one skill (an
    // element's nature, a pair of skills) has a line here.
    const buttons = new Set(
      Object.values(CHARACTERS).flatMap((c) =>
        [c.basic, ...c.skills].map((a) => a.name),
      ),
    );
    const others = [...skills].filter((s) => !buttons.has(s));
    expect(keys("raid.skill.").sort()).toEqual(
      others.map((s) => `raid.skill.${slug(s)}`).sort(),
    );
    for (const s of others) expect(en[`raid.skill.${slug(s)}`], s).toBe(s);
  });

  it("has every reward's name, description and goal", () => {
    const want: string[] = [];
    for (const r of RAID_REWARDS) {
      want.push(`raid.reward.${r.id}`);
      expect(en[`raid.reward.${r.id}`]).toBe(r.name);
      if (r.slot !== "title") {
        want.push(`raid.reward.${r.id}.description`);
        expect(en[`raid.reward.${r.id}.description`]).toBe(
          shownBossWords(r.description),
        );
      }
      const shared = SHARED_GOALS.find(([shape]) => shape.test(r.goal));
      if (shared) {
        const m = shared[0].exec(r.goal)!;
        expect(fill(en[shared[1]], { ...m.groups }), r.id).toBe(
          shownBossWords(r.goal),
        );
      } else {
        want.push(`raid.reward.${r.id}.goal`);
        expect(en[`raid.reward.${r.id}.goal`]).toBe(shownBossWords(r.goal));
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
      expect(fill(en["raid.brief.ascendant"], { boss: bossName(id) })).toBe(
        shownBossWords(forms[id].name),
      );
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

  // The server offers them before the fight (apps/server/src/raid.ts,
  // offerRaidRites); at 67% and 33% a chapter starts and they grow.
  it("never says rites are chosen as the boss loses health", () => {
    const lines = Object.entries(MESSAGES.en).filter(
      ([id, line]) => id.startsWith("raid.") && line.includes("67%"),
    );
    expect(lines.map(([id]) => id)).toContain("raid.hud.healthText");
    for (const [id, line] of lines) {
      expect(line, id).toMatch(/chapters? start/);
      expect(line, id).not.toMatch(/opens? rites|rites? (choices )?open/i);
    }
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

  it("says Lumiwick's own numbers: the brazier's seconds, three groundings", () => {
    const { lightSeconds, permanentGround } = EMBERWING;
    expect(raidGuideScene("braziers", "voltkit")).toContain(
      `STAND INSIDE · ${lightSeconds}s`,
    );
    expect(permanentGround.after).toBe(3);
    expect(raidChapters("emberwing")[2].objective).toContain("three times");
  });

  it("shows Polished's reach in meters, as its own words do", () => {
    const reach = meters(riteValue("polished", 1));
    expect(RAID_RITES.polished.text).toContain(reach);
    expect(riteGrowth("polished")).toBe("1.2 m → 1.6 m → 2 m");
    for (const lines of Object.values(MESSAGES))
      expect(lines["raid.rites.short.polished"]).not.toMatch(/px/i);
  });

  it("gives each rite's card the same figures as its full words", () => {
    const figures = (line: string) =>
      (line.match(/\d+(?:[.,]\d+)?/g) ?? [])
        .map((n) => Number(n.replace(",", ".")))
        .sort((a, b) => a - b);
    for (const [locale, lines] of Object.entries(MESSAGES))
      for (const id of Object.keys(RAID_RITES)) {
        const short = lines[`raid.rites.short.${id}`];
        expect(short, `${locale} ${id}`).toBeTruthy();
        expect(figures(short), `${locale} ${id}: ${short}`).toEqual(
          figures(lines[`raid.rite.${id}.text`]),
        );
      }
  });

  it("tells players to wait for the words the fight shows", () => {
    for (const [locale, lines] of Object.entries(MESSAGES))
      expect(
        lines["raid.how.prismatail.3.action"].toLocaleLowerCase(),
        locale,
      ).toContain(lines["raid.hud.heartExposed"].toLocaleLowerCase());
  });
});

describe("a raid trick's skill", () => {
  afterEach(() => setLocale("en"));
  for (const [locale, lines] of Object.entries(MESSAGES))
    it(`is called what its button calls it in ${locale}`, async () => {
      await setLocale(locale as keyof typeof MESSAGES);
      const names = lines as Record<string, string>;
      const byName = new Map(
        Object.values(CHARACTERS).flatMap((c) =>
          [c.basic, ...c.skills].map((a) => [a.name, a.id] as const),
        ),
      );
      for (const boss of RAID_BOSS_ORDER)
        for (const [fighter, perk] of Object.entries(raidPerksOf(boss))) {
          const id = perk && byName.get(perk.skill);
          if (id)
            expect(raidPerk(boss, fighter as CharacterId)!.skill).toBe(
              names[`skills.name.${id}`],
            );
        }
    });
});
