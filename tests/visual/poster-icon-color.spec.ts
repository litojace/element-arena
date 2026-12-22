import { expect, test, type Page } from "@playwright/test";
import { rankColor } from "../../packages/shared/src/accounts";
import { colorOf, tokenColors } from "./css-color";
import { hubMenu, openHub, skipTour, snap } from "./helpers";
import { pinShopClock } from "./shop-clock";
import { shopServer } from "./shop-server";

// Color on words and icons, where it tells the player something (owner,
// 22 Dec 2026; docs/ui-themes.md, "Color on words and icons, not on
// fields"). Each wears its meaning's token; the names beside them stay cream.
// The results' marks are in result-rewards.spec.ts.

const NAMES = [
  "--paper",
  "--ink",
  "--tx-coin",
  "--tx-new",
  "--tx-ok",
  "--tx-time",
  "--r-mythic",
] as const;
/** The harness's fighter wears its Mythical. */
const WORN = "voltkit-stormcrown";

test.use({ viewport: { width: 844, height: 390 } });

const railIcon = (page: Page, action: string) =>
  colorOf(
    page,
    `.lobby-rail [data-lobby-action="${action}"] .lobby-rail-icon > svg`,
  );

test("the Lobby's menu icons wear what waits behind them, their names stay cream", async ({
  page,
}, info) => {
  await skipTour(page);
  await openHub(page);
  const t = await tokenColors(page, NAMES);
  expect(await railIcon(page, "fighters")).toEqual(
    await colorOf(page, ".lobby-name h2"),
  );
  expect(await railIcon(page, "shop")).toEqual(t["--tx-coin"]);
  expect(await railIcon(page, "wardrobe")).toEqual(t["--tx-new"]);
  expect(await railIcon(page, "missions")).toEqual(t["--tx-time"]);
  expect(await railIcon(page, "friends")).toEqual(t["--tx-ok"]);
  // No rank yet: plain.
  await expect(page.locator("#lobby-rank-chip")).toBeVisible();
  expect(await railIcon(page, "ranks")).toEqual(t["--paper"]);
  for (const action of ["fighters", "shop", "missions", "ranks", "friends"])
    expect(
      await colorOf(page, `.lobby-rail [data-lobby-action="${action}"] > span`),
      `${action}'s name`,
    ).toEqual(t["--paper"]);
  await snap(page, info, "icon-color-lobby");
  // The open screen's icon is ink on its cream block.
  await hubMenu(page, "shop");
  expect(await railIcon(page, "shop")).toEqual(t["--ink"]);
});

test("a ranked player's Ranks icon wears their rank's color, as the chip under the fighter does", async ({
  page,
}, info) => {
  await skipTour(page);
  await page.addInitScript(() => {
    (window as any).__progress = {
      matches: 62,
      wins: 36,
      fighters: { voltkit: { matches: 31, wins: 20 } },
      achievements: [],
      season: { id: "2026-11", matches: 0, wins: 0 },
      rating: {
        rating: 1218,
        matches: 62,
        peak: 1240,
        rank: "Tempest III",
        placementLeft: 0,
        next: { name: "Tempest II", at: 1250 },
        shield: false,
      },
    };
  });
  await openHub(page);
  await expect(page.locator("#lobby-rank-chip")).toHaveText("Tempest III");
  const [r, g, b] = rankColor("Tempest III")
    .match(/[0-9a-f]{2}/gi)!
    .map((pair) => parseInt(pair, 16));
  expect((await railIcon(page, "ranks")).slice(0, 3)).toEqual([r, g, b]);
  await snap(page, info, "icon-color-lobby-ranked");
});

test("Missions: the clock is the time blue; a finished mission's count and tick are green", async ({
  page,
}, info) => {
  await skipTour(page);
  await page.addInitScript(() => {
    const day = new Date().toISOString().slice(0, 10);
    (window as any).__missions = [
      { id: "play-2", text: "Play 2 matches", progress: 2, target: 2 },
      { id: "skills-30", text: "Use 30 skills", progress: 18, target: 30 },
    ].map((m, slot) => ({
      ...m,
      day,
      slot,
      tier: "easy",
      coins: 40,
      done: m.progress === m.target,
    }));
  });
  await openHub(page);
  await hubMenu(page, "missions");
  await expect(page.locator(".missions-row.is-done")).toHaveCount(1);
  const t = await tokenColors(page, NAMES);
  expect(
    await colorOf(page, ".missions-sheet .ui-panel-head .ui-kicker"),
  ).toEqual(t["--tx-time"]);
  expect(await colorOf(page, ".missions-row.is-done .ui-num")).toEqual(
    t["--tx-ok"],
  );
  expect(
    await colorOf(page, ".missions-row.is-done .missions-paid svg"),
  ).toEqual(t["--tx-ok"]);
  expect(
    await colorOf(page, ".missions-row:not(.is-done) .ui-num"),
  ).not.toEqual(t["--tx-ok"]);
  await snap(page, info, "icon-color-missions");
});

test("Friends: only a friend you can join reads green", async ({ page }) => {
  await skipTour(page);
  await page.addInitScript(() => {
    const friend = (n: number, name: string, rest: object) => ({
      id: `${n}${n}${n}${n}${n}${n}${n}${n}-1111-4111-8111-111111111111`,
      name,
      online: true,
      ...rest,
    });
    (window as any).__friends = {
      code: "A1B2C3D4",
      incoming: [],
      outgoing: [],
      friends: [
        friend(5, "Bo", { activity: "lobby", room: "ROOM12", joinable: true }),
        friend(2, "Kai", { activity: "town" }),
      ],
    };
  });
  await openHub(page);
  await hubMenu(page, "friends");
  const t = await tokenColors(page, NAMES);
  const status = (n: number) =>
    colorOf(
      page,
      `[data-friend-row^="${String(n).repeat(8)}"] .ui-row-main > small`,
    );
  await expect(page.locator(".fr-row.is-joinable")).toHaveCount(1);
  expect(await status(5)).toEqual(t["--tx-ok"]);
  expect(await status(2)).not.toEqual(t["--tx-ok"]);
});

test("Wardrobe and Shop: what you wear is in its rarity's color, Equipped has a green tick", async ({
  page,
}, info) => {
  await skipTour(page);
  await pinShopClock(page);
  await shopServer(page, { owned: [WORN] });
  await openHub(page);
  await hubMenu(page, "wardrobe");
  await expect(
    page.locator('.fit-slot[data-fit-slot="champion"]'),
  ).toBeVisible();
  const t = await tokenColors(page, NAMES);
  expect(await colorOf(page, '[data-fit-slot="champion"] b')).toEqual(
    t["--r-mythic"],
  );
  expect(await colorOf(page, "[data-fit-slot] b.is-none")).not.toEqual(
    t["--r-mythic"],
  );
  await snap(page, info, "icon-color-wardrobe");
  await page.reload();
  await openHub(page);
  await hubMenu(page, "shop");
  await page.click('[data-ui-section="mythic"]');
  const foot = `.fit-room [data-ui-item="${WORN}"] .ui-tile-foot.is-ok`;
  await expect(page.locator(foot)).toBeVisible();
  expect(await colorOf(page, `${foot} svg`)).toEqual(await colorOf(page, foot));
});
