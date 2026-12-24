import { expect, test } from "@playwright/test";
import { settle } from "./helpers";
import { openMasteryTab } from "./mastery-players";

test.use({ viewport: { width: 844, height: 390 } });

test("a tap opens a fighter's road, and its button the fighter's page", async ({
  page,
}) => {
  const { errors, panel } = await openMasteryTab(page, "middling");
  await panel.locator('[data-mastery-fighter="cindrake"]').last().click();
  await settle(page);
  const road = panel.locator(".ms-road");
  await expect(road.locator(".ms-step")).toHaveCount(4);
  await expect(road.locator(".is-reached")).toHaveCount(2);
  await panel.locator('[data-mastery-page="cindrake"]').click();
  await expect(panel).toHaveCount(0);
  await expect(page.locator(".roster-room.is-split")).toContainText("Cindrake");
  await expect(page.locator("[data-roster-back]")).toBeVisible();
  expect(errors).toEqual([]);
});
