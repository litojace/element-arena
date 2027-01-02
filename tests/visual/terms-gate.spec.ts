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
            guest: false,
            // The server asks once more: the account bought things.
            deleteAccount: async (told: unknown) => {
              w.__asked.push(["delete", told]);
              throw Object.assign(new Error("Owns purchases"), {
                status: 409,
                code: "purchases:founder+coins",
              });
            },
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
          card.getByRole("button", { name: m["players.delete"] }),
        ])
          await expect(control).toBeInViewport({ ratio: 0.98 });
        const check = async (name: string) => {
          await settle(page);
          expect(
            await layoutProblems(page, { phone: size.phone }),
            `${at} ${name}`,
          ).toEqual([]);
          await expectMarksWhole(page, `${at} ${name}`);
          await snap(page, info, `terms-gate-${name}-${at}`);
        };
        // The two ways out share a narrow row: room on each side of the words.
        const rooms = await card
          .locator(".terms-no .ui-btn")
          .evaluateAll((all) =>
            all.map((button) => {
              const words = document.createRange();
              words.selectNodeContents(button.querySelector("span")!);
              const [box, text] = [button, words].map((x) =>
                x.getBoundingClientRect(),
              );
              return Math.min(text.left - box.left, box.right - text.right);
            }),
          );
        for (const room of rooms)
          expect(room, `${at} room beside the words`).toBeGreaterThanOrEqual(7);
        // The two pages: one height, with air above and below a name on two
        // lines (Vietnamese, Spanish, Japanese on a small phone). The label's
        // box is trimmed to its letters: marks and underline use this air too.
        const pages = await card.locator(".terms-page").evaluateAll((all) =>
          all.map((link) => {
            const height = link.getBoundingClientRect().height;
            const words = link.querySelector("span")!.getBoundingClientRect();
            return { height, air: height - words.height };
          }),
        );
        expect(pages[0]!.height, `${at} one height`).toBe(pages[1]!.height);
        for (const { air } of pages)
          expect(air, `${at} air round the name`).toBeGreaterThanOrEqual(20);
        await check("panel");
        // The delete form at its fullest, and back.
        await card.locator("[data-gate-delete]").click();
        await card.locator("form input").fill("DELETE");
        await page.keyboard.press("Enter");
        await expect(card.locator(".pf-delete-purchases")).toHaveCount(2);
        await check("delete");
        const submit = card.locator('button[type="submit"]');
        await submit.scrollIntoViewIfNeeded();
        await expect(submit).toBeInViewport({ ratio: 0.95 });
        await card.getByRole("button", { name: m["players.cancel"] }).click();
        await agree.click();
        await expect(agree).toBeDisabled();
        expect(await page.evaluate(() => (window as any).__asked)).toEqual([
          ["delete", { founder: false, coins: false }],
          "agree",
        ]);
      } finally {
        await context.close();
      }
    }
  });
