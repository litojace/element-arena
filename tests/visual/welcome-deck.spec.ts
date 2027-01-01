import { expect, test, type Page } from "@playwright/test";
import { askReducedMotion, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/**
 * The airship behind the title and the sign-in screens (docs/welcome-deck.md):
 * who stands where, what moves, and that it is there before the curtain goes.
 */
test.use({ isMobile: true, hasTouch: true });
const NO_INSETS = { left: 0, right: 0, top: 0, bottom: 0 };
const LANDSCAPE = [
  [1440, 900],
  [844, 390],
  [667, 375],
  [568, 320],
  [852, 393],
] as const;
const PORTRAIT = [
  [390, 844],
  [320, 568],
] as const;

async function resize(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await setInsets(page, width === 852 ? ISLAND : NO_INSETS);
}
/** The front door, on the title or signed out. */
async function open(
  page: Page,
  screen: "title" | "sign-in",
  graphics = "high",
) {
  if (screen === "sign-in")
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
  await page.addInitScript(
    ({ title, level }) => {
      (window as any).__showTitle = title;
      localStorage.setItem("ea-graphics", level);
    },
    { title: screen === "title", level: graphics },
  );
  await page.goto("/");
  await expect(
    page.locator(screen === "title" ? "[data-title-card]" : ".auth-panel"),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 60_000,
  });
}
async function connect(page: Page) {
  await expect
    .poll(async () => {
      await page.evaluate(() => (window as any).__sock.fire("connect"));
      return page.locator("#title-start").isEnabled();
    })
    .toBe(true);
}
/** Each of the crew shown, about its body: the picture has empty room for
 *  the tallest hat and the widest prop. */
const crew = (page: Page) =>
  page.evaluate(() =>
    Array.from(
      document.querySelectorAll<HTMLElement>(".deck-crew"),
      (member) => {
        const feet = member.getBoundingClientRect();
        const unit =
          member.querySelector("img")!.getBoundingClientRect().width / 280;
        return {
          who: member.dataset.crew!,
          shown: member.checkVisibility(),
          left: feet.x - 50 * unit,
          right: feet.x + 50 * unit,
          top: feet.y - 120 * unit,
          chin: feet.y - 55 * unit,
          bottom: feet.y,
        };
      },
    ).filter(({ shown }) => shown),
  );
const names = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .map((a) => (a as CSSAnimation).animationName)
      .filter((name) => name?.startsWith("deck-")),
  );

/** Where a thing on the deck is, about the ship it stands on. */
const aboard = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>(".deck-crew"), (one) => [
      one.offsetLeft,
      one.offsetTop,
      getComputedStyle(one).transform,
    ]),
  );

test("the crew works on the ship beside the name and the prompt", async ({
  page,
}, info) => {
  await open(page, "title");
  await connect(page);
  await askReducedMotion(page, true);
  for (const [width, height] of [...LANDSCAPE, ...PORTRAIT]) {
    await resize(page, width, height);
    const at = `${width}x${height}`;
    const members = await crew(page);
    expect(members.length, at).toBe(10);
    const prompt = (await page.locator(".title-prompt").boundingBox())!;
    const name = (await page.locator("#title-heading > img").boundingBox())!;
    for (const m of members) {
      const what = `${at} ${m.who}`;
      // Held upright, the screen shows the steering side of the ship.
      if (width < height && m.left >= width) continue;
      expect(m.left, what).toBeGreaterThanOrEqual(-1);
      expect(m.right, what).toBeLessThanOrEqual(width + 1);
      // No face is behind the button (18 px: its slant).
      expect(
        m.right <= prompt.x + 18 ||
          m.left >= prompt.x + prompt.width - 18 ||
          m.chin <= prompt.y + 1,
        `${what} (${m.left} to ${m.right}) clear of the prompt (${prompt.x} to ${prompt.x + prompt.width})`,
      ).toBe(true);
      expect(
        m.top >= name.y + name.height ||
          m.right <= name.x ||
          m.left >= name.x + name.width ||
          m.bottom <= name.y,
        `${what} clear of the name`,
      ).toBe(true);
    }
    await snap(page, info, `welcome-deck-title-${at}`);
  }
});

test("the crew and the name stand clear of the form", async ({
  page,
}, info) => {
  await open(page, "sign-in");
  await askReducedMotion(page, true);
  for (const [width, height] of [...LANDSCAPE, ...PORTRAIT]) {
    await resize(page, width, height);
    for (const mode of ["login", "signup"] as const) {
      const at = `${width}x${height}, ${mode}`;
      await page.locator(`[data-auth-tab="${mode}"]`).click();
      const card = (await page.locator(".gate-card").boundingBox())!;
      const name = (await page.locator("#gate-title > img").boundingBox())!;
      const menu = (await page.locator(".quick-menu-trigger").boundingBox())!;
      if (width > height) {
        expect(name.x + name.width, at).toBeLessThanOrEqual(card.x);
        expect(menu.x, at).toBeGreaterThanOrEqual(card.x + card.width);
        expect(Math.abs(card.x + card.width / 2 - width / 2), at).toBeLessThan(
          2,
        );
        const inset = width === 852 ? ISLAND : NO_INSETS;
        for (const m of await crew(page)) {
          expect(m.left, `${at} ${m.who}`).toBeGreaterThanOrEqual(inset.left);
          expect(m.right, `${at} ${m.who}`).toBeLessThanOrEqual(
            width - inset.right,
          );
        }
        // No face half behind the form: whoever would be isn't there.
        for (const m of await crew(page)) {
          const face = (m.right - m.left) * 0.3;
          const middle = (m.left + m.right) / 2;
          expect(
            middle + face < card.x || middle - face > card.x + card.width,
            `${at} ${m.who} beside the form`,
          ).toBe(true);
        }
      } else expect(name.y + name.height, at).toBeLessThanOrEqual(card.y);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        at,
      ).toBe(false);
      // Even when a form scrolls, each field and button is reachable.
      for (const control of await page
        .locator(
          '.auth-panel input:not([type="checkbox"]), .auth-submit, .quick-menu-trigger',
        )
        .all()) {
        await control.scrollIntoViewIfNeeded();
        expect(
          await control.evaluate((el) => {
            const r = el.getBoundingClientRect();
            const hit = document.elementFromPoint(
              r.x + r.width / 2,
              r.y + r.height / 2,
            );
            return !!hit && el.contains(hit);
          }),
          at,
        ).toBe(true);
      }
      await snap(page, info, `welcome-deck-${mode}-${width}x${height}`);
    }
  }
});

test("the ship reaches both sides of a very wide screen", async ({ page }) => {
  await open(page, "sign-in");
  await askReducedMotion(page, true);
  // An open keyboard, and a 32:9 monitor.
  for (const [width, height] of [
    [667, 190],
    [844, 210],
    [2560, 720],
  ] as const) {
    await resize(page, width, height);
    const ship = (await page.locator(".deck-thing").first().boundingBox())!;
    expect(ship.x, `${width}x${height}`).toBeLessThanOrEqual(0);
    expect(ship.x + ship.width, `${width}x${height}`).toBeGreaterThanOrEqual(
      width,
    );
  }
});

test("the sea of cloud shows over the rail and never runs out", async ({
  page,
}) => {
  await open(page, "title");
  await askReducedMotion(page, true);
  for (const [width, height] of [
    [667, 375],
    [844, 390],
    [390, 844],
    [820, 1180],
    [1440, 900],
    [2560, 720],
  ] as const) {
    await resize(page, width, height);
    const at = `${width}x${height}`;
    const [one, next] = await Promise.all(
      [0, 1].map((i) =>
        page.locator(".deck-sea img").nth(i).boundingBox({ timeout: 5_000 }),
      ),
    );
    // It drifts by one picture's width, then starts again: the second has to
    // join on to the first, and cover the screen by itself.
    expect(next!.x, at).toBeCloseTo(one!.x + one!.width, 0);
    expect(one!.width, at).toBeGreaterThanOrEqual(width);
    // Halcyra's feet are on the rail.
    const rail = await page
      .locator('[data-crew="halcyra"]')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    // The horizon's row in the picture (scripts/welcome-blender/aloft/sea.py).
    const horizon = one!.y + (one!.height * (504 - 404)) / (820 - 404);
    expect(rail - horizon, at).toBeGreaterThan(height * 0.04);
  }
});

test("the ship moves, the crew doesn't, and all holds still when asked", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await open(page, "title");
  expect(new Set(await names(page))).toEqual(
    new Set([
      "deck-sky",
      "deck-strip",
      "deck-ship",
      "deck-lantern",
      "deck-pennant",
      "deck-steam",
    ]),
  );
  const before = await aboard(page);
  await page.waitForTimeout(1_500);
  expect(await aboard(page)).toEqual(before);
  // The server answering draws the screen again round the same scene.
  await page.locator(".welcome-deck").evaluate((scene) => {
    (window as any).__scene = scene;
  });
  await connect(page);
  expect(
    await page
      .locator(".welcome-deck")
      .evaluate((scene) => scene === (window as any).__scene),
  ).toBe(true);
  await askReducedMotion(page, true);
  await expect.poll(() => names(page)).toEqual([]);
  expect((await crew(page)).length).toBe(10);
  await askReducedMotion(page, false);
  await expect.poll(async () => (await names(page)).length).toBeGreaterThan(0);
  await page.locator("#title-start").click();
  await expect(page.locator("[data-title-card]")).toHaveCount(0);
  expect(await names(page)).toEqual([]);
});

test("on Low graphics the whole deck is there, still", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await open(page, "title", "low");
  await expect(page.locator("html")).toHaveAttribute(
    "data-ui-effects",
    "light",
  );
  expect((await crew(page)).length).toBe(10);
  expect(await names(page)).toEqual([]);
  // Painted files only: an SVG drawn here brought the Android emulator down.
  const pictures = await page.locator(".welcome-deck img").evaluateAll((all) =>
    (all as HTMLImageElement[]).map(({ src, naturalWidth }) => ({
      file: new URL(src).pathname,
      loaded: naturalWidth > 0,
    })),
  );
  expect(pictures.length).toBeGreaterThan(20);
  for (const { file, loaded } of pictures) {
    expect(file).toMatch(/\.webp$/);
    expect(loaded, file).toBe(true);
  }
});

/** Open the title with one of the deck's pictures held until released. */
async function openHoldingThePicture(page: Page) {
  let release = () => {};
  const held = new Promise<void>((done) => (release = done));
  let asked = () => {};
  const wanted = new Promise<void>((done) => (asked = done));
  await page.route("**/welcome-deck/painted/ship.webp*", async (route) => {
    // The module that names the picture passes; the picture is held.
    if (route.request().resourceType() !== "image") return route.continue();
    asked();
    await held;
    await route.continue();
  });
  await page.addInitScript(() => {
    (window as any).__showTitle = true;
  });
  // The held picture holds the page's load event too.
  await page.goto("/", { waitUntil: "commit" });
  await wanted;
  await expect(page.locator("[data-title-card]")).toHaveCount(1);
  return release;
}

test("the curtain waits for the deck's pictures", async ({ page }) => {
  const release = await openHoldingThePicture(page);
  await page.waitForTimeout(1_200);
  await expect(page.locator("#server-startup")).toHaveCount(1);
  release();
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 30_000,
  });
  expect(
    await page
      .locator(".welcome-deck img")
      .evaluateAll((images) =>
        (images as HTMLImageElement[]).every(
          (image) => image.complete && image.naturalWidth > 0,
        ),
      ),
  ).toBe(true);
});

test("past the curtain's patience the words show, and the scene fades in whole", async ({
  page,
}) => {
  const release = await openHoldingThePicture(page);
  const sky = page.locator(".welcome-deck .deck-sky");
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 30_000,
  });
  await expect(page.locator(".title-prompt")).toBeVisible();
  await expect(sky).toHaveCSS("opacity", "0");
  release();
  await expect(sky).toHaveCSS("opacity", "1");
});

test("MENU supports keyboard, dismissal and actions without starting the game", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as any).__showTitle = true;
  });
  await page.goto("/");
  await expect(page.locator("[data-title-card]")).toBeVisible();
  await expect(page.locator("#server-startup")).toHaveCount(0);
  await expect
    .poll(async () => {
      await page.evaluate(() => (window as any).__sock.fire("connect"));
      return page.locator("#title-start").isEnabled();
    })
    .toBe(true);
  const menu = page.locator(".quick-menu-trigger");
  const actions = page.locator("#welcome-tools-actions");
  await expect(actions).toBeHidden();
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  for (const button of await page.locator("[data-gate-quick]").all()) {
    const r = (await button.boundingBox())!;
    expect(r.width).toBeGreaterThanOrEqual(44);
    expect(r.height).toBeGreaterThanOrEqual(44);
  }
  // The first background click dismisses the disclosure, without starting.
  await page.locator("#title-start").click({ position: { x: 600, y: 350 } });
  await expect(actions).toBeHidden();
  await expect(page.locator("[data-title-card]")).toBeVisible();
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.locator('[data-gate-quick="settings"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#dialog .settings-screen")).toBeVisible();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(page.locator("[data-title-card]")).toBeVisible();
});
