import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { shopServer } from "./shop-server";

// My Pets (owner, 6 Dec: "tab pets riêng cạnh Tủ đồ", screens/pets-view.ts):
// beside the Wardrobe, the pets you have. Renew a power, dress a pet in a
// skin you own (live on the stage), take it along or put it away; what you
// don't have is one tap away in the Shop's Pets tab, which keeps buying and
// points back here for the rest (one place to buy, one place to manage).
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1280x720", width: 1280, height: 720, phone: false },
];
const DAY = 86_400_000;
/** The last request about pets: looks at NEW items go out on their own time
 * (new-items.ts, LOOKS_WAIT_MS), before or after it. */
const lastPetCall = (page: Page) =>
  page.evaluate(() =>
    ((window as any).__shop.calls as unknown[][]).findLast(
      ([about]) => about === "pets",
    ),
  );
/** Quillpup adopted and awake, out in its DJ skin; Shellkin asleep. */
const PETS = () => ({
  pets: {
    quillpup: {
      adopted: true,
      trialUsed: true,
      powerUntil: new Date(Date.now() + 6 * DAY).toISOString(),
    },
    shellkin: { adopted: true, trialUsed: true, powerUntil: null },
  },
  skins: ["pet-quillpup-dj", "pet-quillpup-cometking"],
  active: "quillpup" as const,
  wearing: { quillpup: "pet-quillpup-dj" },
});

async function openMyPets(page: Page, island = false) {
  const errors = await openLobby(page);
  if (island) await setInsets(page, ISLAND);
  await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
  await expect(page.locator(".fit-room")).toBeVisible();
  await page.click('.fit-room [data-ui-mode="pets"]');
  await expect(page.locator(".fit-room")).toHaveAttribute(
    "data-fit-mode",
    "pets",
  );
  await settle(page);
  return errors;
}

for (const size of SIZES)
  test(`My Pets at ${size.name}`, async ({ browser }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, { balance: 5000, pets: PETS() });
      const errors = await openMyPets(page, size.island);
      const inset = size.island ? ISLAND : undefined;
      const fit = page.locator(".fit-room");
      // The Wardrobe's second tab, beside Outfit, chosen.
      await expect(fit.locator(".fit-head .ui-seg > button")).toHaveText([
        "Outfit",
        "My Pets",
      ]);
      await expect(fit.locator('[data-ui-mode="pets"]')).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      // Your two pets and a card to adopt the third in the Shop; the one
      // following you is shown, live, in what it wears.
      await expect(fit.locator(".pet-card[data-pet-species]")).toHaveCount(2);
      await expect(fit.locator(".pet-card-more")).toHaveCount(1);
      await expect(
        fit.locator('.pet-card[aria-pressed="true"]'),
      ).toHaveAttribute("data-pet-species", "quillpup");
      await expect(fit.locator(".pet-stage-show .pet-art")).toHaveAttribute(
        "data-pet-skin",
        "pet-quillpup-dj",
      );
      // Only skins you own (Classic, DJ, Comet King), then the Shop's tile.
      await expect(fit.locator(".pet-grid .ui-tile[data-ui-item]")).toHaveCount(
        3,
      );
      await expect(fit.locator(".pet-grid .fit-more")).toHaveCount(1);
      // Renewing is this panel's main action: gold, no free day left.
      await expect(fit.locator(".pet-plans > .ui-btn")).toHaveCount(3);
      await expect(fit.locator(".pet-plans > .ui-btn.is-primary")).toHaveCount(
        3,
      );
      // Nothing to buy here.
      await expect(fit.locator("[data-pet-buy]")).toHaveCount(0);
      await expect(fit.locator("[data-pet-hide]")).toBeVisible();
      await snap(page, info, `my-pets-${size.name}-open`);
      expect(
        await layoutProblems(page, { inset, phone: size.phone }),
        "My Pets, opened",
      ).toEqual([]);
      // Every button takes a finger and reads in full; plans one size.
      const sizes = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            ".fit-room .fit-head .ui-seg > button > span, .pet-card, .pet-plans > .ui-btn, .fit-room .ui-panel-foot .ui-btn",
          ),
        ].map((b) => {
          // (A switch's word, measured itself: a phone gives each small
          // control an invisible 44 px touch area that scrollWidth counts.)
          const r = b.getBoundingClientRect();
          return {
            name: b.textContent!.trim().replace(/\s+/g, " "),
            w: r.width,
            h: r.height,
            seg: b.matches(".ui-seg > * > span"),
            plan: b.matches(".pet-plans > *"),
            foot: b.matches(".ui-panel-foot *"),
            clipped: b.scrollWidth > b.clientWidth + 1,
          };
        }),
      );
      // (The action bar's buttons, 36 px on a phone, reach 44 with their
      // touch area: layoutProblems counts it.)
      for (const s of sizes) {
        if (!s.seg && !s.foot)
          expect(s.h, `${s.name} tall enough`).toBeGreaterThanOrEqual(44);
        expect(s.clipped, `${s.name} reads in full (${s.w})`).toBe(false);
      }
      const plans = sizes.filter((s) => s.plan);
      expect(new Set(plans.map((p) => Math.round(p.w))).size).toBe(1);

      // Comet King tried on: the stage shows it live (its effects on), and
      // Wear (gold) dresses the pet following you.
      await fit
        .locator('.pet-grid .ui-tile[data-pet-skin="pet-quillpup-cometking"]')
        .click();
      await expect(fit.locator(".pet-stage-show .pet-art")).toHaveAttribute(
        "data-pet-skin",
        "pet-quillpup-cometking",
      );
      await expect(fit.locator(".pet-stage-show .pet-art")).toHaveClass(
        /is-live/,
      );
      const wear = fit.locator(
        '.ui-panel-foot [data-pet-wear="pet-quillpup-cometking"]',
      );
      await expect(wear).toHaveText(/Wear/);
      await expect(wear).toHaveClass(/is-primary/);
      await settle(page);
      await snap(page, info, `my-pets-${size.name}-try-on`);
      await wear.click();
      await expect(fit.locator("[data-pet-hide]")).toBeVisible();
      await expect
        .poll(() => lastPetCall(page))
        .toEqual([
          "pets",
          "choose",
          { species: "quillpup", skin: "pet-quillpup-cometking" },
        ]);
      // Put away; then Take along brings it back.
      await fit.locator("[data-pet-hide]").click();
      await expect(
        fit.locator('.ui-panel-foot [data-pet-wear="pet-quillpup-cometking"]'),
      ).toHaveText(/Take along/);
      await expect
        .poll(() => lastPetCall(page))
        .toEqual(["pets", "choose", { species: null, skin: null }]);

      // Shellkin, asleep: renew it (asks first, the same plan and price).
      await fit.locator('.pet-card[data-pet-species="shellkin"]').click();
      await expect(fit.locator(".pet-power-left")).toContainText("Asleep");
      await settle(page);
      await snap(page, info, `my-pets-${size.name}-asleep`);
      expect(
        await layoutProblems(page, { inset, phone: size.phone }),
        "Shellkin, asleep",
      ).toEqual([]);
      await fit.locator('[data-pet-rent="week"]').click();
      await expect(page.locator("[data-ui-confirm] .ui-modal")).toContainText(
        "7 days",
      );
      await page.locator("[data-ui-confirm-ok]").click();
      await expect(fit.locator(".pet-power-left")).toContainText("Awake");
      await expect
        .poll(() => lastPetCall(page))
        .toEqual(["pets", "rent", { species: "shellkin", plan: "week" }]);
      expect(await page.evaluate(() => (window as any).__shop.balance)).toBe(
        4400,
      );

      // More skins: the Shop's Pets tab, on Shellkin's skins.
      await fit.locator(".pet-grid .fit-more").click();
      await expect(fit).toHaveAttribute("data-fit-mode", "shop");
      await expect(fit.locator('[data-ui-section="pets"]')).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(
        fit.locator('.pet-card[aria-pressed="true"]'),
      ).toHaveAttribute("data-pet-species", "shellkin");
      // There, a pet you have points back to My Pets: no second set of
      // plans, no second Wear or Put away.
      await expect(fit.locator("[data-pet-rent]")).toHaveCount(0);
      await expect(fit.locator(".pet-power-mine")).toContainText("My Pets");
      await expect(fit.locator("[data-fit-pets]")).toHaveCount(1);
      await expect(fit.locator("[data-pet-wear], [data-pet-hide]")).toHaveCount(
        0,
      );
      await settle(page);
      await snap(page, info, `my-pets-${size.name}-shop-yours`);
      expect(
        await layoutProblems(page, { inset, phone: size.phone }),
        "the Shop, on a pet you have",
      ).toEqual([]);
      // A skin you own there: its button opens My Pets on it.
      await fit
        .locator('.pet-card[data-pet-species="quillpup"]')
        .click({ force: true });
      await fit
        .locator('.pet-grid .ui-tile[data-pet-skin="pet-quillpup-dj"]')
        .click();
      await fit.locator(".ui-panel-foot [data-fit-pets]").click();
      await expect(fit).toHaveAttribute("data-fit-mode", "pets");
      await expect(fit.locator(".pet-stage-show .pet-art")).toHaveAttribute(
        "data-pet-skin",
        "pet-quillpup-dj",
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("My Pets with no pet yet points to the Shop", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await shopServer(page, { pets: { skins: [], active: null } });
    const errors = await openMyPets(page);
    const fit = page.locator(".fit-room");
    await expect(fit.locator(".ui-empty")).toContainText("No pets yet");
    await snap(page, info, "my-pets-667x375-none");
    expect(await layoutProblems(page, { phone: true }), "none").toEqual([]);
    await fit.locator('.ui-empty [data-fit-more="pets"]').click();
    await expect(fit).toHaveAttribute("data-fit-mode", "shop");
    // The first pet, with its free day.
    await expect(fit.locator('.pet-card[aria-pressed="true"]')).toHaveAttribute(
      "data-pet-species",
      "sproutling",
    );
    await expect(fit.locator('[data-pet-try="sproutling"]')).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// The longest languages at the smallest phone (and the other three too):
// the switch with My Pets beside the Shop's five tabs, and My Pets itself.
for (const lang of ["es", "vi", "zh-Hans", "ja", "ko"] as Locale[])
  test(`My Pets in ${lang} at 667x375`, async ({ browser }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, { balance: 5000, pets: PETS() });
      await skipTour(page);
      await page.addInitScript((id) => {
        localStorage.setItem("ea-locale", id);
      }, lang);
      const m = MESSAGES[lang];
      const errors = await openLobby(page);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      const fit = page.locator(".fit-room");
      await page.click('[data-ui-section="pets"]');
      await settle(page);
      await snap(page, info, `my-pets-${lang}-667x375-shop`);
      expect(
        await layoutProblems(page, { phone: true }),
        "the Shop's Pets",
      ).toEqual([]);
      // My Pets: the Wardrobe's second tab (16 Dec).
      await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
      await page.click('.fit-room [data-ui-mode="pets"]');
      await expect(fit.locator('[data-ui-mode="pets"]')).toHaveText(
        m["fighters.myPets"],
      );
      await settle(page);
      await snap(page, info, `my-pets-${lang}-667x375-open`);
      expect(await layoutProblems(page, { phone: true }), "My Pets").toEqual(
        [],
      );
      const cut = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            ".fit-room .ui-seg > button > span, .fit-room .ui-tabs > button, .fit-room .ui-btn > span, .pet-card-name, .pet-card-status, .pet-skins-head > span",
          ),
        ]
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map(
            (e) =>
              `${e.className}: ${e.textContent} ${e.scrollWidth}>${e.clientWidth}`,
          ),
      );
      expect(cut, "words cut").toEqual([]);
      // A pet's power reads on one line (no word broken in a narrow card).
      const lines = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".pet-card-power")].map(
          (e) => [
            e.textContent,
            Math.round(
              e.getBoundingClientRect().height /
                parseFloat(getComputedStyle(e).lineHeight || "14"),
            ),
          ],
        ),
      );
      for (const [name, n] of lines)
        expect(n, `${name} on one line`).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
