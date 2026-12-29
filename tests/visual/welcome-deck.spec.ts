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
/** Each of the crew shown: its body's box, and its feet, as shares of the
 *  deck's picture (0 at its top, 1 at its foot). */
const crew = (page: Page) =>
  page.evaluate(() => {
    const boards = document
      .querySelector(".deck-boards")!
      .getBoundingClientRect();
    return Array.from(
      document.querySelectorAll<HTMLElement>(".deck-crew"),
      (member) => {
        const body = member.querySelector(".deck-body")!;
        const { left, right, top, bottom } = body.getBoundingClientRect();
        const feet = member.getBoundingClientRect().bottom;
        return {
          who: member.dataset.crew!,
          shown: member.checkVisibility(),
          stands: member.className.match(/is-on-(\w+)/)![1],
          left,
          right,
          top,
          bottom,
          feet: (feet - boards.top) / boards.height,
        };
      },
    ).filter(({ shown }) => shown);
  });
const names = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .map((a) => (a as CSSAnimation).animationName)
      .filter((name) => name?.startsWith("deck-")),
  );

/** The crew's own moves under way (agent.ts), beside the stylesheet's. */
const acting = (page: Page) =>
  page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(
          (a) =>
            !(a instanceof CSSAnimation) &&
            !(a instanceof CSSTransition) &&
            (a.effect as KeyframeEffect).target?.closest(".welcome-deck"),
        ).length,
  );

test("the crew stands on the boards beside the name and the prompt", async ({
  page,
}, info) => {
  await open(page, "title");
  await connect(page);
  await askReducedMotion(page, true);
  for (const [width, height] of [...LANDSCAPE, ...PORTRAIT]) {
    await resize(page, width, height);
    const at = `${width}x${height}`;
    const members = await crew(page);
    expect(members.length, at).toBe(width > height ? 10 : 4);
    const prompt = (await page.locator(".title-prompt").boundingBox())!;
    const name = (await page.locator("#title-heading > img").boundingBox())!;
    for (const m of members) {
      const what = `${at} ${m.who}`;
      expect(m.left, what).toBeGreaterThanOrEqual(-1);
      expect(m.right, what).toBeLessThanOrEqual(width + 1);
      // The planks run from 75% down; the rail's top bar is at 61%.
      if (m.stands === "deck") {
        expect(m.feet, what).toBeGreaterThan(0.76);
        expect(m.feet, what).toBeLessThan(1);
      }
      if (m.stands === "rail") expect(m.feet, what).toBeCloseTo(0.61, 2);
      // A body never hides behind the button (18 px: its slant, and the glow
      // at the tip of a tail).
      expect(
        m.right <= prompt.x + 18 ||
          m.left >= prompt.x + prompt.width - 18 ||
          m.bottom <= prompt.y + 1,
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
        // The two in front are seen whole at every width the form leaves.
        for (const m of (await crew(page)).slice(-2))
          expect(
            m.right <= card.x + 12 || m.left >= card.x + card.width - 12,
            `${at} ${m.who} beside the form`,
          ).toBe(true);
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

test("the title's deck moves, holds still when asked, and leaves with it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await open(page, "title");
  expect(new Set(await names(page))).toEqual(
    new Set([
      "deck-sky",
      "deck-clouds",
      "deck-ship",
      "deck-breath",
      "deck-nod",
      "deck-peek",
      "deck-hover",
      "deck-eyes",
      "deck-lids",
      "deck-wave",
    ]),
  );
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
  // The crew acts by itself: they greet, and trade places for a turn in
  // front.
  await expect(page.locator(".deck-crew[data-greeting]")).not.toHaveCount(2);
  const places = () =>
    page
      .locator(".deck-crew")
      .evaluateAll((all) =>
        all.map((one) => (one as HTMLElement).style.getPropertyValue("--at-x")),
      );
  const opening = await places();
  await expect.poll(places, { timeout: 40_000 }).not.toEqual(opening);
  await askReducedMotion(page, true);
  await expect.poll(() => names(page)).toEqual([]);
  await expect.poll(() => acting(page)).toBe(0);
  await expect(page.locator(".deck-crew[data-greeting]")).toHaveCount(2);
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
});

/** Open the title with one of the deck's pictures held until released. */
async function openHoldingThePicture(page: Page) {
  let release = () => {};
  const held = new Promise<void>((done) => (release = done));
  let asked = () => {};
  const wanted = new Promise<void>((done) => (asked = done));
  await page.route("**/welcome-deck/deck.webp*", async (route) => {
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
