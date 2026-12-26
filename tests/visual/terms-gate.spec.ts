import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The panel that asks a player to agree to the Terms (screens/terms-gate.ts),
// on the welcome screen's own card.
const PANEL = `/@fs${fileURLToPath(new URL("../../apps/client/src/screens/terms-gate.ts", import.meta.url))}`;
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"] as Locale[])
  test(`the Terms panel in ${lang} fits, everything in reach`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const m = MESSAGES[lang];
    for (const size of SIZES) {
      const at = `${lang}-${size.width}x${size.height}`;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (id) => localStorage.setItem("ea-locale", id),
          lang,
        );
        await page.route("**/stubs.ts*", async (route) => {
          const response = await route.fetch();
          await route.fulfill({
            response,
            body: (await response.text()).replace(
              "getSession: async () => ({ data: { session } })",
              "getSession: async () => ({ data: { session: null } })",
            ),
          });
        });
        await page.goto("/");
        await expect(page.locator(".auth-panel")).toBeVisible();
        await expect(page.locator("#server-startup")).toHaveCount(0);
        if (size.island) await setInsets(page, ISLAND);
        await page.evaluate(async (path) => {
          const { showTermsGate } = await import(path);
          const w = window as any;
          w.__asked = [];
          showTermsGate(document.getElementById("gate-auth"), {
            termsUrl: "/terms.html",
            agree: async () => w.__asked.push("agree"),
            logOut: () => w.__asked.push("leave"),
          });
        }, PANEL);
        const card = page.locator("#gate-auth");
        const agree = card.getByRole("button", {
          name: m["front.terms.agree"],
        });
        await settle(page);
        // No scrolling to find Agree, or the way out.
        for (const control of [
          card.getByRole("link", { name: m["front.terms.name"] }),
          card.getByRole("link", { name: m["settings.privacy"] }),
          agree,
          card.getByRole("button", { name: m["settings.logout"] }),
        ])
          await expect(control).toBeInViewport({ ratio: 0.98 });
        expect(await layoutProblems(page, { phone: size.phone }), at).toEqual(
          [],
        );
        await expectMarksWhole(page, at);
        await snap(page, info, `terms-gate-${at}`);
        await agree.click();
        await expect(agree).toBeDisabled();
        expect(await page.evaluate(() => (window as any).__asked)).toEqual([
          "agree",
        ]);
      } finally {
        await context.close();
      }
    }
  });
