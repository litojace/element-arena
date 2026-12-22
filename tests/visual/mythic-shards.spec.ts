import { expect, test } from "@playwright/test";
import { box, openLobby, settle, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { MYTHIC_SHARDS } from "../../packages/shared/src/shop";

/*
 * Mythicals unlock with Void Shards, not coins (MYTHIC_SHARDS; migration
 * 20261202090000, 20261212120000). The harness's economy has Cindrake on the
 * way (120 of MYTHIC_SHARDS.need) and Lumoth ready (all of them).
 */
for (const size of [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "1440x900", width: 1440, height: 900 },
]) {
  test(`the Mythic Hall shows Void Shards and unlocks with them (${size.name})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    await shopServer(page, {});
    const errors = await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.click('[data-ui-section="mythic"]');
    await settle(page);
    const choose = async (fighter: string, skin: string) => {
      // A phone's Mythic Hall picks a fighter first (mythicPick).
      const row = page.locator(`[data-fit-fighter="${fighter}"]`);
      if (await row.count()) await row.first().click();
      await settle(page);
      await page.locator(`[data-ui-item="${skin}"]`).first().click();
      await settle(page);
    };
    // One line and How to earn, not a paragraph (owner, 1 Dec).
    const intro = page.locator(".fit-shards-intro");
    await expect(intro).toBeVisible();
    expect((await box(page, ".fit-shards-intro .ui-note")).height).toBeLessThan(
      60,
    );
    const how = page.locator("[data-fit-shards-help]");
    expect(
      (await box(page, "[data-fit-shards-help]")).height,
    ).toBeGreaterThanOrEqual(44);
    await how.click();
    const guide = page.locator("[data-ui-confirm]");
    await expect(guide).toContainText("How to earn them");
    await expect(guide).toContainText("Raid clear");
    await expect(guide).toContainText("Golden Hour");
    await expect(guide).toContainText(`Raids 18/${MYTHIC_SHARDS.raidPerDay}`);
    await settle(page);
    await snap(page, info, `mythic-shards-guide-${size.name}`);
    await guide.locator("[data-ui-cancel]").click();
    await expect(page.locator("[data-ui-confirm]")).toHaveCount(0);
    // On the way: its shards, and Play as, not Unlock or a coin price.
    await choose("cindrake", "cindrake-sunforged");
    const body = page.locator("[data-fit-region=body]");
    await expect(body).toContainText(`120/${MYTHIC_SHARDS.need}`);
    await expect(page.locator('[data-fit-play-as="cindrake"]')).toBeVisible();
    await expect(
      page.locator('[data-fit-buy="cindrake-sunforged"]'),
    ).toHaveCount(0);
    await snap(page, info, `mythic-shards-cindrake-${size.name}`);
    // Ready: Unlock for its shards.
    await choose("lumoth", "lumoth-starweaver");
    const unlock = page.locator('[data-fit-buy="lumoth-starweaver"]').first();
    await expect(unlock).toContainText("Unlock");
    await expect(unlock.locator(".ui-shard")).toHaveCount(1);
    await expect(unlock.locator(".ui-coin")).toHaveCount(0);
    await unlock.click();
    const ask = page.locator("[data-ui-confirm]");
    await expect(ask).toContainText("Unlock with Void Shards");
    await expect(ask).toContainText("Lumoth shards");
    await settle(page);
    await snap(page, info, `mythic-shards-unlock-${size.name}`);
    expect(errors).toEqual([]);
  });
}
