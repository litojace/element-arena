import { expect, test } from "@playwright/test";
import { CRUMBLES } from "../../apps/client/src/story/comic/cast/stone-coat/crumbles";

// Terradon's stone (cast/stone-coat) as its first pieces leave it. Its
// thickness, seen where a piece was, also showed under its foot: the stone
// grew down into the road, and its cracks ran on over it.
test("the sleeping stone never grows past its own outline as it breaks", async ({
  page,
}) => {
  await page.goto("/");
  const { falls, every } = CRUMBLES;
  const times = [0, falls - 1, falls + 1, falls + every * 4 + 1];
  const seen = await page.evaluate(async (times) => {
    const { standingAt } = (await import(
      "/stone-coat.ts" as string
    )) as typeof import("./harness/stone-coat");
    return Promise.all(times.map(standingAt));
  }, times);
  expect(seen.map(({ outside }) => outside)).toEqual([0, 0, 0, 0]);
  // Whole till the first piece goes, then less and less of it.
  expect(seen.slice(0, 2).map(({ gone }) => gone)).toEqual([0, 0]);
  expect(seen[2].gone).toBeGreaterThan(5_000);
  expect(seen[3].gone).toBeGreaterThan(seen[2].gone * 2);
});
