import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { missionsSql, shopItemsSql } from "../../scripts/shop-seed.ts";
import { CHARACTERS } from "@arena/shared";
import {
  ALL_BUNDLES,
  AWAKENING,
  CHAMPION_SKINS,
  LOOK_ITEMS,
  MISSIONS,
  SHOP_BUNDLES,
  SKIN_BUNDLES,
  lookPrice,
  shopPrice,
  awakeningStage,
} from "../../packages/shared/src/shop";
import { SHOP_PRICES } from "../../packages/shared/src/shop-prices";

/**
 * 010 seeds the first catalog; 053 and 054 add the second eight champions'
 * skins; 069 the Cyber Mecha Epics; 070 and 071 the two Nature champions'.
 */
const migration =
  readFileSync("supabase/migrations/010_shop.sql", "utf8") +
  readFileSync("supabase/migrations/053_new_champion_skins.sql", "utf8") +
  readFileSync("supabase/migrations/054_new_champion_mythicals.sql", "utf8") +
  readFileSync("supabase/migrations/069_cyber_mecha_epics.sql", "utf8") +
  readFileSync("supabase/migrations/070_eighteen_champions.sql", "utf8") +
  readFileSync(
    "supabase/migrations/071_nature_void_knights_and_cyber.sql",
    "utf8",
  ) +
  readFileSync(
    "supabase/migrations/20261117170000_fashion_collections.sql",
    "utf8",
  ) +
  readFileSync(
    "supabase/migrations/20261117170001_distinct_epic_collections.sql",
    "utf8",
  ) +
  readFileSync("supabase/migrations/20261117170002_nova_vanguard.sql", "utf8") +
  // Nova Vanguard becomes Legendary, and the full-roster skin sets.
  readFileSync(
    "supabase/migrations/20261118100000_legendary_skins_and_skin_sets.sql",
    "utf8",
  ) +
  readFileSync("supabase/migrations/20261118120000_sky_pirates.sql", "utf8") +
  readFileSync("supabase/migrations/20261118140000_hon_viet.sql", "utf8") +
  readFileSync("supabase/migrations/20261118160000_hero_squad.sql", "utf8") +
  readFileSync("supabase/migrations/20261118180000_neon_campus.sql", "utf8") +
  readFileSync("supabase/migrations/20261118190000_stars_stripes.sql", "utf8") +
  readFileSync(
    "supabase/migrations/20261125130000_starlight_idol.sql",
    "utf8",
  ) +
  readFileSync(
    "supabase/migrations/20261125140000_seaside_steamworks_borealis.sql",
    "utf8",
  ) +
  readFileSync("supabase/migrations/20261125150000_birthstone.sql", "utf8") +
  readFileSync("supabase/migrations/20261125160000_rainy_day.sql", "utf8") +
  readFileSync("supabase/migrations/20261125170000_grand_prix.sql", "utf8") +
  readFileSync("supabase/migrations/20261125180000_sun_dynasty.sql", "utf8") +
  readFileSync("supabase/migrations/20261204120000_wa_no_kokoro.sql", "utf8") +
  readFileSync("supabase/migrations/20261205090000_arirang.sql", "utf8") +
  readFileSync("supabase/migrations/20261205100000_hua_yun.sql", "utf8") +
  readFileSync("supabase/migrations/20261205110000_alma_mexicana.sql", "utf8") +
  readFileSync(
    "supabase/migrations/20261214170000_goldmend_mythicals.sql",
    "utf8",
  ) +
  readFileSync("supabase/migrations/20261125200000_look_singles.sql", "utf8") +
  readFileSync("supabase/migrations/20261126023000_more_singles.sql", "utf8");
/** Missions are re-seeded (with the solo flag) by 014. */
const missionMigration = readFileSync(
  "supabase/migrations/014_missions.sql",
  "utf8",
);

describe("shop catalog", () => {
  it("is seeded into the database exactly as defined", () => {
    // 031 (collection tiers) re-prices the premium and showcase sets in
    // place: compare against the 010 seed with those rows as 031 sets them.
    const tiers = readFileSync(
      "supabase/migrations/031_collection_tiers.sql",
      "utf8",
    );
    const updated = new Map(
      [
        ...tiers.matchAll(
          /set rarity = '([a-z]+)', price = (\d+) where id = '([a-z-]+)';/g,
        ),
      ].map(([, rarity, price, id]) => [id, { rarity, price: Number(price) }]),
    );
    const names = new Map(
      ["032_colors_spelling.sql", "20261227000500_american_spelling.sql"]
        .flatMap((file) => [
          ...readFileSync(`supabase/migrations/${file}`, "utf8").matchAll(
            /set name = '([^']+)' where id = '([a-z-]+)';/g,
          ),
        ])
        .map(([, name, id]) => [id, name]),
    );
    // 067 turns every Mythical into a Void Knight in place (same id, new
    // name and collection).
    // 071 does the same for the two Nature champions (070 sold them as
    // Celestial Mythicals).
    const voidKnights = new Map(
      [
        ...(
          readFileSync(
            "supabase/migrations/067_void_knight_mythicals.sql",
            "utf8",
          ) +
          readFileSync(
            "supabase/migrations/071_nature_void_knights_and_cyber.sql",
            "utf8",
          )
        ).matchAll(
          /set name = '([^']+)', collection = 'void' where id = '([a-z-]+)';/g,
        ),
      ].map(([, name, id]) => [id, name]),
    );
    expect(voidKnights.size).toBe(18);
    // 20261217120000 takes Colors out of the nine Look sets in place.
    const colorsOff = readFileSync(
      "supabase/migrations/20261217120000_colors_off_sale.sql",
      "utf8",
    );
    const setItems = new Map(
      [
        ...colorsOff.matchAll(
          /set items = (array\[[^\]]+\]) where id = '([a-z-]+)';/g,
        ),
      ].map(([, items, id]) => [id, items]),
    );
    expect(setItems.size).toBe(SHOP_BUNDLES.length);
    for (const line of shopItemsSql.split("\n")) {
      const set = line.match(/^ {2}\('([a-z-]+)', 'bundle'/)?.[1];
      if (set && setItems.has(set)) {
        expect(line).toContain(setItems.get(set)!);
        expect(migration).toContain(`('${set}', 'bundle'`);
        continue;
      }
      const knight = line.match(/^ {2}\('([a-z-]+)', 'champion'/)?.[1];
      if (knight && voidKnights.has(knight)) {
        expect(line).toContain(
          `'${voidKnights.get(knight)}', 'mythical', 'void'`,
        );
        expect(migration).toContain(`('${knight}', 'champion'`);
        continue;
      }
      const id = line.match(/^ {2}\('([a-z-]+)', '(?:look|champion)'/)?.[1];
      const change = id ? updated.get(id) : undefined;
      // 032 and 20261227000500 give American spellings in place.
      const renamed = id ? names.get(id) : undefined;
      const seedLine = renamed
        ? line.replace(
            `'${renamed}'`,
            `'${renamed
              .replace(" colors", " colours")
              .replace("Gray ", "Grey ")
              .replace("Snowplow", "Snowplough")}'`,
          )
        : line;
      if (renamed) expect(line).toContain(`'${renamed}'`);
      if (!change) {
        // The last row of a migration's insert has no trailing comma.
        expect(migration).toContain(seedLine.replace(/,$/, ""));
        continue;
      }
      expect(line).toContain(`'${change.rarity}'`);
      expect(line).toContain(`, ${change.price}, null)`);
    }
    // The retirement migration changes one existing mission without rewriting history.
    for (const line of missionsSql
      .split("\n")
      .filter(
        (l) =>
          !["'daily-1'", "'raid-p3'", "'raid-solo-p2'"].some((id) =>
            l.includes(id),
          ),
      ))
      expect(missionMigration).toContain(line);
    // 030 (one-difficulty raids) gives the two Peril missions new goals.
    const oneDifficulty = readFileSync(
      "supabase/migrations/030_one_difficulty_raids.sql",
      "utf8",
    );
    expect(oneDifficulty).toContain(
      "set text = 'Clear 2 raids on your own', metric = 'raid-solo', target = 2",
    );
    expect(oneDifficulty).toContain(
      "set text = 'Clear 2 raids with no downs', metric = 'raid-flawless', target = 2",
    );
    const retired = readFileSync(
      "supabase/migrations/028_retire_raid_modes.sql",
      "utf8",
    );
    expect(retired).toContain("Clear a raid as Voltkit or Auralynx");
  });

  it("gives solo players plenty of missions in every tier, and counts every metric", () => {
    for (const tier of ["easy", "medium", "hard"] as const)
      expect(
        MISSIONS.filter((m) => m.tier === tier && m.solo).length,
        tier,
      ).toBeGreaterThanOrEqual(7);
    expect(new Set(MISSIONS.map((m) => m.id)).size).toBe(MISSIONS.length);
    // Missions that need other people are flagged.
    for (const id of [
      "pvp-wins-2",
      "pvp-wins-5",
      "revives-3",
      "teams-unharmed",
      "raid-party",
      "ffa-win",
    ])
      expect(MISSIONS.find((m) => m.id === id)?.solo, id).toBe(false);
    // Every metric is bumped by the database's activity report.
    for (const m of MISSIONS)
      expect(missionMigration, m.metric).toContain(`'${m.metric}'`);
  });

  // Two Mythicals: the Void Knight and the Goldmend (owner, 12 Dec).
  it("has 28 skins for every champion: 4 Common, 6 Rare, 7 Epic, 9 Legendary, 2 Mythical", () => {
    for (const id of Object.keys(CHARACTERS)) {
      const mine = CHAMPION_SKINS.filter((s) => s.champion === id);
      const count = (r: string) => mine.filter((s) => s.rarity === r).length;
      expect(
        [
          mine.length,
          count("common"),
          count("rare"),
          count("epic"),
          count("legendary"),
          count("mythical"),
        ],
        id,
      ).toEqual([28, 4, 6, 7, 9, 2]);
    }
    expect(CHAMPION_SKINS).toHaveLength(28 * Object.keys(CHARACTERS).length);
    // Each champion has one Cyber Mecha Epic.
    for (const id of Object.keys(CHARACTERS))
      expect(
        CHAMPION_SKINS.filter(
          (s) => s.champion === id && s.collection === "cyber",
        ),
        id,
      ).toHaveLength(1);
    // Each champion's two Mythicals: a Void Knight and a Goldmend.
    for (const id of Object.keys(CHARACTERS))
      expect(
        CHAMPION_SKINS.filter(
          (s) => s.champion === id && s.rarity === "mythical",
        )
          .map((s) => s.collection)
          .sort(),
        id,
      ).toEqual(["goldmend", "void"]);
  });

  it("uses unique ids across skins, collection pieces and bundles", () => {
    const ids = [
      ...CHAMPION_SKINS,
      ...LOOK_ITEMS,
      ...SHOP_BUNDLES,
      ...SKIN_BUNDLES,
    ].map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has nine collections of four pieces, one per worn slot, and fourteen singles", () => {
    expect(LOOK_ITEMS).toHaveLength(36 + 14);
    // Colors (the "skin" slot) are no longer sold (owner, 16 Dec 2026).
    expect(LOOK_ITEMS.filter((i) => i.slot === "skin")).toEqual([]);
    expect(SHOP_BUNDLES).toHaveLength(9);
    // The singles: two of each kind, never in a set, priced like
    // a set's piece of their slot and tier (shop-prices.ts).
    const singles = LOOK_ITEMS.filter((i) => i.collection === "singles");
    expect(
      singles.map((i) => [i.id, i.slot, i.rarity, lookPrice(i, SHOP_PRICES)]),
    ).toEqual([
      ["firefly-aura", "aura", "rare", 1000],
      ["crystal-aura", "aura", "epic", 1700],
      ["bubble-entrance", "entrance", "rare", 1200],
      ["portal-entrance", "entrance", "epic", 1900],
      ["laurel-frame", "frame", "rare", 900],
      ["crown-frame", "frame", "epic", 1400],
      ["trophy-victory", "victory", "epic", 2100],
      ["meteor-victory", "victory", "mythical", 5400],
      ["music-aura", "aura", "rare", 1000],
      ["rune-aura", "aura", "epic", 1700],
      ["smoke-entrance", "entrance", "rare", 1200],
      ["rainbow-entrance", "entrance", "epic", 1900],
      ["balloon-victory", "victory", "epic", 2100],
      ["disco-victory", "victory", "epic", 3400],
    ]);
    for (const b of ALL_BUNDLES)
      for (const id of singles.map((i) => i.id))
        expect(b.items, b.id).not.toContain(id);
    for (const b of SHOP_BUNDLES) {
      const slots = b.items
        .map((id) => LOOK_ITEMS.find((i) => i.id === id)!.slot)
        .sort();
      expect(slots).toEqual(["aura", "entrance", "frame", "victory"]);
    }
  });

  it("prices rarities so harder skins take longer", () => {
    expect(SHOP_PRICES.skin.common).toBeLessThan(SHOP_PRICES.skin.rare);
    expect(SHOP_PRICES.skin.rare).toBeLessThan(SHOP_PRICES.skin.epic);
    expect(SHOP_PRICES.skin.epic).toBeLessThan(SHOP_PRICES.skin.legendary);
    expect(SHOP_PRICES.skin.legendary).toBeLessThan(SHOP_PRICES.skin.mythical);
  });

  it("sells full-roster skin sets: one design, one rarity, every champion, never a Mythical", () => {
    const champions = Object.keys(CHARACTERS).sort();
    expect(SKIN_BUNDLES).toHaveLength(20);
    for (const b of SKIN_BUNDLES) {
      const skins = b.items.map((id) =>
        CHAMPION_SKINS.find((s) => s.id === id)!,
      );
      expect(skins.every(Boolean), b.id).toBe(true);
      expect(skins.map((s) => s.champion).sort(), b.id).toEqual(champions);
      expect(new Set(skins.map((s) => s.collection)), b.id).toEqual(
        new Set([b.collection]),
      );
      expect(new Set(skins.map((s) => s.rarity)).size, b.id).toBe(1);
      // A set would skip each champion's Mythic Trial.
      expect(
        skins.some((s) => s.rarity === "mythical"),
        b.id,
      ).toBe(false);
    }
    // Nova Vanguard, Sky Pirates, Hồn Việt, Stars & Stripes, Sun Dynasty, Wa no Kokoro, Arirang, Hua Yun and Alma Mexicana are the Legendary sets.
    for (const c of [
      "nova-vanguard",
      "sky-pirates",
      "hon-viet",
      "stars-stripes",
      "sun-dynasty",
      "wa-no-kokoro",
      "arirang",
      "hua-yun",
      "alma-mexicana",
    ])
      expect(
        SKIN_BUNDLES.find((b) => b.collection === c)!.items.every(
          (id) =>
            CHAMPION_SKINS.find((s) => s.id === id)!.rarity === "legendary",
        ),
        c,
      ).toBe(true);
  });

  it("prices a skin set at 80% of the skins you don't own, as the database does", () => {
    const wayfarer = SKIN_BUNDLES.find((b) => b.id === "wayfarer-skins")!;
    const nova = SKIN_BUNDLES.find((b) => b.id === "nova-vanguard-skins")!;
    expect(shopPrice(wayfarer.id, [], null, SHOP_PRICES)).toBe(18 * 1700 * 0.8);
    expect(shopPrice(nova.id, [], null, SHOP_PRICES)).toBe(18 * 6000 * 0.8);
    // Pieces you own come off; a complete set has no price.
    expect(
      shopPrice(wayfarer.id, wayfarer.items.slice(0, 5), null, SHOP_PRICES),
    ).toBe(13 * 1700 * 0.8);
    expect(
      shopPrice(wayfarer.id, wayfarer.items, null, SHOP_PRICES),
    ).toBeNull();
    // Today's deal never stacks on a set.
    expect(shopPrice(wayfarer.id, [], wayfarer.id, SHOP_PRICES)).toBe(
      18 * 1700 * 0.8,
    );
  });

  it("offers missions in every tier, with valid champion filters", () => {
    for (const tier of ["easy", "medium", "hard"])
      expect(
        MISSIONS.filter((m) => m.tier === tier).length,
      ).toBeGreaterThanOrEqual(2);
    for (const m of MISSIONS)
      for (const c of m.champions ?? [])
        expect(Object.keys(CHARACTERS)).toContain(c);
  });

  it("awakens Mythicals at 25 wins, and fully at 75 wins plus a raid clear", () => {
    expect(awakeningStage(0, false)).toBe(1);
    expect(awakeningStage(AWAKENING.stage2Wins, false)).toBe(2);
    expect(awakeningStage(200, false)).toBe(2);
    expect(awakeningStage(AWAKENING.stage3Wins, true)).toBe(3);
  });
});
