import { expect, test, type Page } from "@playwright/test";
import type { Place } from "./harness/den-keeper-trips";
import { openAt, party, SIZES } from "./den-keepers-stage";
import { settle } from "./helpers";

// The invite button always invites (LEAD, 22 Dec): with any small Keeper
// behind it, on the floor or passing in its bubble, a tap anywhere on it is
// the button's, never the Keeper's (docs/den-keepers.md, "Between the
// fighters"). At 667, where it stands in the middle of their floor.
type Trips = typeof import("./harness/den-keeper-trips");
const MODULE = "/den-keeper-trips.ts";
const track = (x: number): Place => ({ on: "lane", x, track: true });

const putAt = (page: Page, id: string, place: Place) =>
  page.evaluate(
    async ({ m, id, place }) => {
      const { put, drawn } = (await import(m)) as Trips;
      await put(id as Parameters<Trips["put"]>[0], place);
      return drawn().box;
    },
    { m: MODULE, id, place },
  );

/** Where in the den this px across the page is. */
async function denAt(page: Page, px: number) {
  const middle = async (x: number) => {
    const [l, , r] = await putAt(page, "grumblecrag", track(x));
    return (l + r) / 2;
  };
  const [a, b] = [await middle(600), await middle(1000)];
  return 600 + ((px - a) * 400) / (b - a);
}

for (const seats of [1, 2, 3])
  test(`a tap on the invite button invites, whoever is behind it (${seats} on the stage)`, async ({
    browser,
  }) => {
    test.setTimeout(240_000);
    // Nobody at home: only those this test puts there.
    const { context, page, errors } = await openAt(browser, SIZES[0], {
      friends: [],
      home: [],
    });
    try {
      if (seats > 1) await party(page, seats, [], "club");
      await page.waitForTimeout(1800);
      await settle(page);
      const button = page.locator("#lobby-invite button"),
        dialog = page.locator("#dialog"),
        line = page.locator(".dk-line");
      const { x, y, width, height } = (await button.boundingBox())!;
      const spot = { x: x + width / 2, y: y + height / 2 };
      const invites = async (who: string) => {
        // Its middle, and near each corner.
        for (const [fx, fy] of [
          [0.5, 0.5],
          [0.15, 0.15],
          [0.85, 0.15],
          [0.15, 0.85],
          [0.85, 0.85],
        ]) {
          const at = `${who}, ${fx * 100}% across and ${fy * 100}% down`;
          await page.touchscreen.tap(x + width * fx, y + height * fy);
          await expect(dialog, at).toBeVisible();
          await expect(line, `${at}: it talks`).toBeHidden();
          await page.keyboard.press("Escape");
          await expect(dialog, at).toBeHidden();
        }
      };
      const there = await denAt(page, spot.x);
      for (const id of [
        "grumblecrag",
        "tidewyrm",
        "gloomshade",
        "somnara",
        "prismatail",
      ]) {
        const [l, t, r, b] = await putAt(page, id, track(there));
        expect(
          l < x + width && r > x && t < y + height && b > y,
          `${id} is behind the button`,
        ).toBe(true);
        await invites(id);
      }
      // Past it in its bubble, and held there: in a party it only passes
      // over the button's top.
      await putAt(page, "tidewyrm", track(there - 200));
      await page.evaluate(
        async ({ m, to, spot }) =>
          ((await import(m)) as Trips).sendAndHoldOver([to], spot),
        {
          m: MODULE,
          to: track(there + 40),
          spot: { ...spot, y: y + height * 0.2 },
        },
      );
      await invites("the bubble");
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
