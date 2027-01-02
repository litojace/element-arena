import {
  expect,
  test,
  type Browser,
  type BrowserContextOptions,
  type Page,
} from "@playwright/test";
import { LOCALES, type Locale } from "../../apps/client/src/i18n/all";
import { fakeEmailAuth } from "./email-link-fakes";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";

// The front door's language field (language/field.ts, docs/localization.md
// "Rollout"): on the sign-in form and the title screen, filled in from the
// phone, one tap from the six languages; a pick comes back to the same
// screen with what was typed, never a password.
type Screen = "sign-in" | "title";
const SCREENS: Screen[] = ["sign-in", "title"];
const NAMES = Object.fromEntries(LOCALES.map((l) => [l.id, l.name])) as Record<
  Locale,
  string
>;
const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };
const SIZES = [
  { width: 568, height: 320 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 852, height: 393, island: true },
  { width: 1180, height: 820 },
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

/** A phone at the front door, on its first visit unless `kept`. */
async function open(
  browser: Browser,
  screen: Screen,
  o: BrowserContextOptions & { kept?: Locale; address?: string } = {},
) {
  const { kept, address = "/", ...options } = o;
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
    ...options,
  });
  const page = await context.newPage();
  if (screen === "sign-in") await fakeEmailAuth(page);
  await page.addInitScript(
    ({ title, id }) => {
      (window as any).__showTitle = title;
      localStorage.setItem("ea-graphics", "high");
      if (id && !localStorage.getItem("ea-locale"))
        localStorage.setItem("ea-locale", id);
    },
    { title: screen === "title", id: kept },
  );
  await page.goto(address);
  await shown(page, screen);
  return { context, page, field: page.locator("#gate-language") };
}
async function shown(page: Page, screen: Screen) {
  await expect(
    page.locator(screen === "title" ? "[data-title-card]" : ".auth-panel"),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 60_000,
  });
}
/** Pick a language from the list: the game loads again in it. */
async function pick(page: Page, screen: Screen, id: Locale) {
  await page.locator("#gate-language").click();
  await Promise.all([
    page.waitForEvent("load"),
    page.locator(`#dialog [data-locale="${id}"]`).click(),
  ]);
  await shown(page, screen);
  await expect(page.locator("html")).toHaveAttribute("lang", id);
}
const kept = (page: Page) =>
  page.evaluate(() => localStorage.getItem("ea-locale"));

/** What the field touches that it must not, or misses of its own room. */
const fieldProblems = (page: Page, inset: typeof NO_INSETS) =>
  page.evaluate((inset) => {
    const out: string[] = [];
    const field = document.querySelector<HTMLElement>("#gate-language")!;
    const f = field.getBoundingClientRect();
    if (f.height < 44 || f.width < 44) out.push(`small ${f.width}x${f.height}`);
    // Wider, it meets the lookout's antenna at 844 px.
    if (f.width > 132.5) out.push(`wide ${f.width}`);
    // The sign hangs clear of the screen's edge, on a spar that reaches it.
    if (Math.min(f.left, innerWidth - f.right) < 8) out.push("at the edge");
    const spar = getComputedStyle(field, "::after");
    const left = f.left + parseFloat(spar.left);
    const right = f.right - parseFloat(spar.right);
    if (left > 0.5 && right < innerWidth - 0.5) out.push("spar in the air");
    if (
      f.left < inset.left ||
      f.top < inset.top ||
      f.right > innerWidth - inset.right ||
      f.bottom > innerHeight - inset.bottom
    )
      out.push("outside the safe area");
    const name = field.querySelector<HTMLElement>(".gate-language-name")!;
    if (name.scrollWidth > name.clientWidth + 1) out.push("name cut");
    // Globe, name and arrow lie on the wood (the spar past it is no measure).
    for (const part of field.children) {
      const r = part.getBoundingClientRect();
      if (r.left < f.left + 4 || r.right > f.right - 4)
        out.push(`${part.classList[0]} off the wood`);
    }
    const meets = (
      what: string,
      r: { [k in "left" | "right" | "top" | "bottom"]: number },
    ) => {
      if (
        r.right > f.left + 0.5 &&
        r.left < f.right - 0.5 &&
        r.bottom > f.top + 0.5 &&
        r.top < f.bottom - 0.5
      )
        out.push(`over ${what}`);
    };
    for (const s of [
      ".gate-card",
      ".quick-menu-trigger",
      "#gate-title > img",
      "#title-heading > img",
      ".title-who",
      ".title-prompt",
      ".title-hint",
      ".title-status",
      ".title-build",
      ".gate-build",
      ".auth-legal",
    ])
      for (const e of document.querySelectorAll<HTMLElement>(s))
        if (e.checkVisibility()) meets(s, e.getBoundingClientRect());
    // The crew, about each one's body (welcome-deck.spec.ts).
    for (const e of document.querySelectorAll<HTMLElement>(".deck-crew")) {
      if (!e.checkVisibility()) continue;
      const feet = e.getBoundingClientRect();
      const unit = e.querySelector("img")!.getBoundingClientRect().width / 280;
      meets(e.dataset.crew!, {
        left: feet.x - 50 * unit,
        right: feet.x + 50 * unit,
        top: feet.y - 120 * unit,
        bottom: feet.y,
      });
    }
    for (const x of [f.left + 4, f.left + f.width / 2, f.right - 4]) {
      const hit = document.elementFromPoint(x, f.top + f.height / 2);
      if (!hit || !field.contains(hit)) out.push("covered");
    }
    return out;
  }, inset);

for (const screen of SCREENS)
  for (const { id, name } of LOCALES)
    test(`the field has its own room on the ${screen} screen in ${id}`, async ({
      browser,
    }, info) => {
      const { context, page, field } = await open(browser, screen, {
        kept: id,
      });
      try {
        await expect(field.locator(".gate-language-name")).toHaveText(name);
        for (const size of SIZES) {
          const at = `${size.width}x${size.height}`;
          await page.setViewportSize(size);
          const inset = size.island ? ISLAND : NO_INSETS;
          await setInsets(page, { ...NO_INSETS, ...inset });
          await settle(page);
          expect
            .soft(await fieldProblems(page, { ...NO_INSETS, ...inset }), at)
            .toEqual([]);
          await snap(page, info, `language-field-${screen}-${id}-${at}`);
        }
        await page.setViewportSize({ width: 667, height: 375 });
        await setInsets(page, NO_INSETS);
        await expectMarksWhole(page, `language-field-${screen}-${id}`);
      } finally {
        await context.close();
      }
    });

test("the field is filled in from the phone's language, else English", async ({
  browser,
}) => {
  for (const [phone, id] of [
    ["es-MX", "es"],
    ["zh-CN", "zh-Hans"],
    ["fr-FR", "en"],
  ] as const) {
    const { context, page, field } = await open(browser, "sign-in", {
      locale: phone,
    });
    await expect(page.locator("html"), phone).toHaveAttribute("lang", id);
    await expect(field, phone).toContainText(NAMES[id]);
    // Shown, not chosen: the phone still decides next time.
    expect(await kept(page), phone).toBeNull();
    await context.close();
  }
});

for (const screen of SCREENS)
  test(`the list opens and closes from the ${screen} screen by touch, × and keyboard`, async ({
    browser,
  }, info) => {
    const { context, page, field } = await open(browser, screen, {
      kept: "ko",
    });
    try {
      const fonts: string[] = [];
      page.on("request", (r) => {
        if (r.resourceType() === "font") fonts.push(new URL(r.url()).pathname);
      });
      const dialog = page.locator("#dialog");
      await field.click();
      await expect(dialog.locator(".language-screen")).toBeVisible();
      await settle(page);
      // No Settings to go back to from here.
      await expect(dialog.locator("#language-back")).toHaveCount(0);
      const rows = dialog.locator("[data-locale]");
      await expect(rows).toHaveCount(6);
      for (const { id, name } of LOCALES) {
        const row = dialog.locator(`[data-locale="${id}"]`);
        await expect(row).toContainText(name);
        await expect(row).toHaveAttribute("aria-pressed", String(id === "ko"));
        expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        // Cream is what is chosen; the others stay dark.
        const light = await row.evaluate((e) => {
          const pen = document.createElement("canvas").getContext("2d")!;
          pen.fillStyle = getComputedStyle(e).backgroundColor;
          pen.fillRect(0, 0, 1, 1);
          return pen.getImageData(0, 0, 1, 1).data[1];
        });
        if (id === "ko") expect(light, id).toBeGreaterThan(200);
        else expect(light, id).toBeLessThan(80);
      }
      // The × fills the masthead's corner: no strip is left beside it.
      const panel = (await dialog.boundingBox())!;
      const close = (await dialog.locator("#close-dialog").boundingBox())!;
      expect(close.x + close.width).toBeCloseTo(panel.x + panel.width, 0);
      expect(close.y).toBeCloseTo(panel.y, 0);
      await expectMarksWhole(page, `language-list-${screen}`);
      await snap(page, info, `language-list-${screen}`);
      // Chinese, Japanese and Korean are drawn in the phone's own fonts: no
      // file is fetched for the six names but the theme's.
      expect(
        fonts.filter((file) => !/\/(anton|archivo|oswald)-/.test(file)),
      ).toEqual([]);

      await dialog.locator("#close-dialog").click();
      await expect(dialog).not.toBeVisible();
      await field.click();
      await settle(page);
      await page.mouse.click(6, 370);
      await expect(dialog).not.toBeVisible();
      await field.focus();
      await page.keyboard.press("Enter");
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      await expect(field).toBeFocused();
      // The language in use closes the list: nothing to load.
      await field.click();
      await dialog.locator('[data-locale="ko"]').click();
      await expect(dialog).not.toBeVisible();
      await shown(page, screen);
    } finally {
      await context.close();
    }
  });

test("a pick on the title screen comes back to it, and is kept", async ({
  browser,
}) => {
  const { context, page, field } = await open(browser, "title");
  await pick(page, "title", "vi");
  await expect(field).toContainText(NAMES.vi);
  expect(await kept(page)).toBe("vi");
  await page.reload();
  await shown(page, "title");
  await expect(field).toContainText(NAMES.vi);
  await context.close();
});

test("a pick wins over the address's ?lang=, whose other parts stay", async ({
  browser,
}) => {
  const { context, page, field } = await open(browser, "sign-in", {
    address: "/?lang=vi&from=ad",
  });
  await expect(field).toContainText(NAMES.vi);
  await pick(page, "sign-in", "es");
  await expect(field).toContainText(NAMES.es);
  expect(new URL(page.url()).search).toBe("?from=ad");
  await context.close();
});

test("a pick keeps what was typed in the form, never a password", async ({
  browser,
}) => {
  const { context, page } = await open(browser, "sign-in");
  const panel = page.locator(".auth-panel");
  const input = (name: string) => panel.locator(`input[name="${name}"]`);
  await page.click('[data-auth-tab="signup"]');
  await input("displayName").fill("Mochi");
  await input("email").fill("mochi@example.com");
  await input("password").fill("not-to-be-kept-1");
  await input("confirmPassword").fill("not-to-be-kept-1");
  // What the page leaves in storage as it goes.
  await page.evaluate(() =>
    addEventListener("pagehide", () =>
      localStorage.setItem(
        "seen-at-reload",
        JSON.stringify([{ ...sessionStorage }, { ...localStorage }]),
      ),
    ),
  );
  await pick(page, "sign-in", "ja");
  await expect(panel).toHaveAttribute("data-mode", "signup");
  await expect(input("displayName")).toHaveValue("Mochi");
  await expect(input("email")).toHaveValue("mochi@example.com");
  await expect(input("password")).toHaveValue("");
  await expect(input("confirmPassword")).toHaveValue("");
  const seen = await page.evaluate(() =>
    localStorage.getItem("seen-at-reload"),
  );
  expect(seen).toContain("mochi@example.com");
  expect(seen).not.toContain("not-to-be-kept");

  // The log-in form too; and once read, it is gone from storage.
  expect(
    await page.evaluate(() => JSON.stringify({ ...sessionStorage })),
  ).not.toContain("mochi@example.com");
  await page.click('[data-auth-tab="login"]');
  await input("email").fill("mochi2@example.com");
  await panel.locator("#auth-remember").setChecked(false);
  await pick(page, "sign-in", "en");
  await expect(panel).toHaveAttribute("data-mode", "login");
  await expect(input("email")).toHaveValue("mochi2@example.com");
  await expect(panel.locator("#auth-remember")).not.toBeChecked();
  await page.reload();
  await shown(page, "sign-in");
  await expect(input("email")).toHaveValue("");
  await context.close();
});

test("offline, a language that can't load changes nothing and says so", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
  });
  const page = await context.newPage();
  await fakeEmailAuth(page);
  // The harness has every language at hand, so the fetch itself is failed.
  await page.route("**/src/i18n/index.ts*", async (route) => {
    const response = await route.fetch();
    const text = await response.text();
    const at = "value === current ? lines : await loadLines(value)";
    if (!text.includes(at)) throw new Error("i18n/index.ts: setLocale moved");
    await route.fulfill({
      response,
      body: text.replace(at, "value === current ? lines : null"),
    });
  });
  await page.goto("/");
  await shown(page, "sign-in");
  await page.locator('.auth-panel input[name="email"]').fill("a@example.com");
  await page.locator("#gate-language").click();
  const row = page.locator('#dialog [data-locale="es"]');
  await row.click();
  await expect(page.getByText("Server did not respond.")).toBeVisible();
  await expect(row).toBeEnabled();
  expect(await kept(page)).toBeNull();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('.auth-panel input[name="email"]')).toHaveValue(
    "a@example.com",
  );
  await context.close();
});
