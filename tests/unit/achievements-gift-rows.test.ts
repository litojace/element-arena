import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  itemRows,
  MIGRATION,
  titleRows,
  withGiftRows,
} from "../../scripts/achievements/gift-rows.mts";
import { achievementPlan } from "../../apps/server/src/achievements/plan";
import { ACHIEVEMENT_ITEMS } from "../../packages/shared/src/achievements/items";

// What the achievements give, as their migration adds it.
it("the migration adds the catalogue's titles and drawn items, no others", () => {
  const sql = readFileSync(MIGRATION, "utf8");
  expect(
    withGiftRows(sql) === sql,
    "run npx tsx scripts/achievements/gift-rows.mts",
  ).toBe(true);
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
