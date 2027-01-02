import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  giftMigration,
  itemRows,
  laterMigrations,
  MIGRATION,
  missingFrom,
  titleRows,
  withGiftRows,
} from "../../scripts/achievements/gift-rows.mts";
import { achievementPlan } from "../../apps/server/src/achievements/plan";
import { ACHIEVEMENT_ITEMS } from "../../packages/shared/src/achievements/items";

// What the achievements give, as the migrations add it.
it("the migrations add the catalogue's titles and drawn items, no others", () => {
  const sql = readFileSync(MIGRATION, "utf8");
  expect(
    withGiftRows(sql, laterMigrations()) === sql,
    "run scripts/achievements/gift-rows.mts (docs/achievements-server.md, The gifts' rows)",
  ).toBe(true);
});
it("an item in a later migration is given to whoever is owed it", () => {
  for (const item of ACHIEVEMENT_ITEMS)
    for (const sql of laterMigrations())
      if (sql.includes(`\n  ('${item.id}', `))
        expect(sql).toContain(
          `select public.arena_achievement_open_item('${item.id}');`,
        );
});
it("a new migration adds only what no other has, then opens its items", () => {
  const title = { name: "Can't Wait", tier: "rare", goal: "Wait" } as const;
  const frame = { slot: "frame", tier: "epic", name: "X" } as const;
  const gifts = {
    titles: [title],
    items: [
      { ...frame, id: "had-frame", drawn: true },
      { ...frame, id: "new-frame", drawn: true },
      { ...frame, id: "later-frame", drawn: false },
    ],
  };
  const had = giftMigration({ titles: [], items: [gifts.items[0]] });
  const added = missingFrom([had], gifts);
  const sql = giftMigration(added);
  expect(sql).toContain("('Can''t Wait', ");
  expect(sql).toContain("('new-frame', 'look', 'frame', ");
  expect(sql).toMatch(
    /\nselect public\.arena_achievement_open_item\('new-frame'\);\n$/,
  );
  expect(sql).not.toMatch(/had-frame|later-frame/);
  expect(missingFrom([had, sql], gifts)).toEqual({ titles: [], items: [] });
});
it("every item a claim gives is on the list: a typo would be owed for good", () => {
  const plan = achievementPlan();
  const known = new Set(ACHIEVEMENT_ITEMS.map((i) => i.id));
  const given = [...plan.medals, ...plan.gifts].flatMap((g) => g.items);
  expect(given.filter((id) => !known.has(id))).toEqual([]);
});
it("writes an apostrophe as SQL takes it", () => {
  expect(
    titleRows([
      { name: "Can't Sit Still", tier: "rare", goal: "Dash 300 times" },
    ]),
  ).toContain("('Can''t Sit Still', 'Dash 300 times.', ");
});
it("adds only what is drawn, each in its table, never for sale", () => {
  const item = { name: "X", drawn: true } as const;
  const sql = itemRows([
    { ...item, id: "a-frame", slot: "frame", tier: "mythic" },
    { ...item, id: "a-pack", slot: "stickers", tier: "rare" },
    {
      ...item,
      id: "a-look",
      slot: "pet-look",
      tier: "epic",
      species: "quillpup",
    },
    { ...item, id: "later", slot: "aura", tier: "epic", drawn: false },
  ]);
  expect(sql).toContain(
    "('a-frame', 'look', 'frame', 'X', 'mythical', null, 0, false)",
  );
  expect(sql).toContain(
    "('a-pack', 'look', null, 'X', 'rare', null, 0, false)",
  );
  expect(sql).toContain("('a-look', 'quillpup', 'epic', 0, false)");
  expect(sql).not.toContain("later");
});
