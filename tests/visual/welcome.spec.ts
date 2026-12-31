import { expect, test } from "@playwright/test";
import { box, inside, snap } from "./helpers";

for (const size of [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 844, height: 390 },
  { width: 568, height: 320 },
]) {
  test(`welcome fits ${size.width}×${size.height}`, async ({ page }, info) => {
    const errors: string[] = [];
    const requests: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => requests.push(r.url()));
    await page.setViewportSize(size);
    // Real signed-out app and auth forms, without a real account.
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
    // The startup curtain lifts to the front door and fades out
    // (docs/loading-screens.md): measure the page once it has gone.
    await expect(page.locator("#server-startup")).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    await expect(
      page.locator(".welcome-gate canvas, [data-gate-champion], .gate-motes"),
    ).toHaveCount(0);
    // Behind the form the sky and the ship move; nobody aboard does
    // (docs/welcome-deck.md).
    const motions = (selector: string) =>
      page
        .locator(selector)
        .evaluateAll((layers) =>
          layers.map((layer) => getComputedStyle(layer).animationName),
        );
    expect(
      await motions(".deck-sky, .deck-sea, .deck-clouds, .deck-ship"),
    ).toEqual(["deck-sky", "deck-strip", "deck-strip", "deck-ship"]);
    expect(new Set(await motions(".deck-crew, .deck-crew img"))).toEqual(
      new Set(["none"]),
    );
    const card = await box(page, ".gate-card");
    expect(inside(card, { x: 0, y: 0, ...size })).toBe(true);
    expect(
      (await box(page, ".gate-heading")).x +
        (await box(page, ".gate-heading")).width,
    ).toBeLessThanOrEqual(card.x);
    for (const mode of ["signup", "login", "forgot"]) {
      if (mode === "forgot") await page.click("#auth-forgot");
      else await page.click(`[data-auth-tab="${mode}"]`);
      await expect(page.locator(".auth-panel")).toHaveAttribute(
        "data-mode",
        mode,
      );
      expect(
        inside(await box(page, ".gate-card"), { x: 0, y: 0, ...size }),
      ).toBe(true);
      const submit = page.locator(".gate-card .auth-submit").first();
      await submit.scrollIntoViewIfNeeded();
      expect(
        inside(
          await box(page, ".gate-card .auth-submit"),
          await box(page, ".gate-card"),
        ),
      ).toBe(true);
    }
    // Recovery deliberately replaces the tabs with a back action.
    await page.getByRole("button", { name: "Back to log in" }).click();
    // Save the sign-up screen, which has the most controls on small phones.
    await page.click('[data-auth-tab="signup"]');
    await page.locator(".gate-card").evaluate((e) => (e.scrollTop = 0));
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(size.width);
    await snap(page, info, `welcome-${size.width}`);
    expect(
      requests.some((url) =>
        /welcome-animation|campfire-(poster|clearing)/.test(url),
      ),
    ).toBe(false);
    expect(errors).toEqual([]);
  });
}

// The form's two columns leave a field about 89 px of room on an iPhone SE,
// 55 px beside a password's eye. "Your player name", "you@example.com",
// "8+ characters" and "Nickname (optional)" were cut there ("Your player r",
// "you@examp", "8+ char", "Nicknan": UI audit, 27 Nov 2026).
for (const size of [
  { width: 568, height: 320 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
]) {
  test(`every field's hint reads in full at ${size.width}×${size.height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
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
    for (const mode of ["login", "signup"]) {
      await page.locator(`[data-auth-tab="${mode}"]`).click();
      await expect(page.locator(`[data-auth-tab="${mode}"]`)).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await page.evaluate(() => document.fonts.ready);
      const cut = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLInputElement>(
            ".auth-panel input[placeholder]",
          ),
        ]
          .filter((field) => field.placeholder)
          .map((field) => {
            const style = getComputedStyle(field);
            const hint = getComputedStyle(field, "::placeholder");
            const probe = document.createElement("span");
            probe.textContent = field.placeholder;
            probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font:${hint.font};letter-spacing:${hint.letterSpacing}`;
            document.body.append(probe);
            const text = probe.getBoundingClientRect().width;
            probe.remove();
            const room =
              field.getBoundingClientRect().width -
              parseFloat(style.borderLeftWidth) -
              parseFloat(style.borderRightWidth) -
              parseFloat(style.paddingLeft) -
              parseFloat(style.paddingRight);
            return { name: field.name, hint: field.placeholder, text, room };
          })
          .filter((field) => field.text > field.room),
      );
      expect(cut, `${mode}: hints wider than their fields`).toEqual([]);
      await snap(
        page,
        info,
        `welcome-${mode}-hints-${size.width}x${size.height}`,
      );
    }
    // The guest button speaks as the game's other buttons do.
    const guest = page.locator(".auth-guest .auth-secondary");
    expect(
      await guest.evaluate((button) => getComputedStyle(button).fontFamily),
    ).toContain("Anton");
  });
}
