import { expect, test } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { shopServer } from "./shop-server";

/*
 * Mythicals unlock with Void Shards, not coins (MYTHIC_SHARDS; migration
 * 20261202090000). The harness's economy has Cindrake on the way (120/300)
 * and Lumoth ready (300/300).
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
    // On the way: its shards, and Play as, not Unlock or a coin price.
    await choose("cindrake", "cindrake-sunforged");
    const body = page.locator("[data-fit-region=body]");
    await expect(body).toContainText("120/300");
    await expect(page.locator('[data-fit-play-as="cindrake"]')).toBeVisible();
    await expect(
      page.locator('[data-fit-buy="cindrake-sunforged"]'),
    ).toHaveCount(0);
    await snap(page, info, `mythic-shards-cindrake-${size.name}`);
    // Ready: Unlock for 300 shards.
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
