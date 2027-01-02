import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { expectClearance } from "./clearance";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { NEW, OWNED, WORN, titleId, titlesPlayer } from "./titles-player";
import { spills } from "./ui-checks";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The Profile's Titles tab (apps/client/src/screens/titles/,
// docs/titles-page-2-0.md): every kind of title on every screen size, a title
// worn in two taps, the way to win one, and a list that stays light.
const SIZES = [
  { name: "667", width: 667, height: 375, phone: true },
  { name: "844", width: 844, height: 390, phone: true },
  { name: "852-island", width: 852, height: 393, phone: true, island: true },
  { name: "ipad", width: 1180, height: 820, phone: false },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
const row = (name: string) => `.tl-row[data-title-pick="${name}"]`;
const kind = (id: string) => `[data-title-kind="${id}"]`;
const tab = '[data-ui-profile-tab="titles"]';

async function openTitles(
  page: Page,
  o: { lang?: Locale; island?: boolean; newcomer?: boolean } = {},
) {
  await titlesPlayer(page, o.newcomer);
  await skipTour(page);
  await page.addInitScript(
    (l) => localStorage.setItem("ea-locale", l),
    o.lang ?? "en",
  );
  const errors = await openLobby(page);
  if (o.island) await setInsets(page, ISLAND);
  await page.click("#account-profile");
  await page.click(tab);
  await expect(page.locator(".tl-row").first()).toBeVisible();
  await settle(page);
  return errors;
}
/** The shared layout rules, every word whole, and no title past its box. */
async function expectSound(
  page: Page,
  name: string,
  phone: boolean,
  island = false,
) {
  await settle(page);
  expect(
    await layoutProblems(page, { phone, inset: island ? ISLAND : undefined }),
    name,
  ).toEqual([]);
  expect(await spills(page, ".profile-panel"), name).toEqual([]);
  const past = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".tl-title")]
      .filter((e) => e.checkVisibility())
      .flatMap((e) => {
        const box = e.closest(".tl-what, .tl-scene, .tl-about")!,
          a = e.getBoundingClientRect(),
          b = box.getBoundingClientRect();
        return a.left < b.left - 0.5 || a.right > b.right + 0.5
          ? [`${e.textContent}: ${a.width} in ${b.width}`]
          : [];
      }),
  );
  expect(past, name).toEqual([]);
  // The fighter stands whole in its picture, its title over it too.
  const cut = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".tl-figure")]
      .filter((e) => e.checkVisibility())
      .flatMap((e) => {
        const box = e.closest(".tl-scene")!.getBoundingClientRect(),
          a = e.getBoundingClientRect();
        return a.top < box.top || a.bottom + 7 > box.bottom
          ? [`${a.top}-${a.bottom} in ${box.top}-${box.bottom}`]
          : [];
      }),
  );
  expect(cut, name).toEqual([]);
  await expectMarksWhole(page, name);
  await expectClearance(page, name);
}

for (const size of SIZES)
  for (const lang of (size.width === 667
    ? ["en", "vi", "es"]
    : ["vi"]) as Locale[])
    test(`the kinds at ${size.name}, ${lang}`, async ({ browser }, info) => {
      test.setTimeout(240_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
        deviceScaleFactor: process.env.VISUAL_SHOTS ? 2 : 1,
      });
      const page = await context.newPage();
      const errors = await openTitles(page, { lang, island: size.island });
      const show = async (id: string, pick?: string) => {
        await page.click(kind(id));
        if (pick) await page.click(row(pick));
        const name = `titles-${size.name}-${lang}-${id}`;
        await expectSound(page, name, size.phone, size.island);
        await snap(page, info, name);
      };
      await show("mine");
      await show("near");
      await show("all", "Stormbreaker of the Spire");
      await show("raid", "Mountain Guardian");
      await show("champions");
      await show("events");
      await show("secret");
      expect(errors).toEqual([]);
      await context.close();
    });

for (const lang of ["zh-Hans", "ja", "ko"] as const)
  test(`the page reads whole at 667, ${lang}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 667, height: 375 });
    const errors = await openTitles(page, { lang });
    for (const id of ["mine", "near", "collection", "secret"]) {
      await page.click(kind(id));
      await expectSound(page, `titles-667-${lang}-${id}`, true);
      await snap(page, info, `titles-667-${lang}-${id}`);
    }
    expect(errors).toEqual([]);
  });

test("a title goes on in two taps, comes off, and a refusal says why", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  const errors = await openTitles(page);
  await page.evaluate((titles) => {
    const w = window as any,
      real = window.fetch.bind(window);
    w.__worn = [];
    window.fetch = async (input, init) => {
      const url = String(input instanceof Request ? input.url : input);
      if (!url.endsWith("/api/account/title")) return real(input, init);
      const { titleId } = JSON.parse(String(init?.body));
      w.__worn.push(titleId ?? "");
      if (w.__refuse)
        return Response.json(
          { error: "That title is not yours." },
          { status: 400 },
        );
      const t = titles.find((x) => x.id === titleId);
      w.__accountPatch = {
        ...w.__accountPatch,
        title: t?.name ?? null,
        titleColor: t?.color ?? null,
      };
      return Response.json({ ok: true });
    };
  }, OWNED);
  const stage = page.locator(".tl-stage"),
    wear = stage.getByRole("button", { name: "Wear it" });
  // It opens on the one worn.
  await expect(page.locator('.tl-row[aria-pressed="true"]')).toHaveAttribute(
    "data-title-pick",
    WORN,
  );
  await expect(stage.locator(".tl-wearing")).toBeVisible();
  await page.click(row("Cragbreaker"));
  await wear.click();
  await expect(stage.locator(".tl-wearing")).toBeVisible();
  await expect(stage.getByRole("status")).toHaveText(
    "Title on. Everyone sees it now.",
  );
  await expect(page.locator(row("Cragbreaker") + " .tl-worn")).toBeVisible();
  await expect(page.locator(".tl-worn")).toHaveCount(1);
  await expect
    .poll(() => page.evaluate(() => (window as any).__worn))
    .toEqual([titleId("Cragbreaker")]);
  // Off: it stays the one shown, ready to go back on.
  await stage.getByRole("button", { name: "Take off" }).click();
  await expect(wear).toBeVisible();
  await expect(wear).toBeFocused();
  await expect(page.locator(".tl-worn")).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => (window as any).__worn.at(-1)))
    .toBe("");
  await page.evaluate(() => ((window as any).__refuse = true));
  await wear.click();
  await expect(stage.locator(".tl-said")).toHaveText(
    "That title is not yours.",
  );
  await expect(wear).toBeVisible();
  // Another title: the reason goes.
  await page.click(row(WORN));
  await expect(stage.locator(".tl-said")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("new titles lead, and lose their mark when tapped", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openTitles(page);
  const marks = page.locator(".tl-row .item-new:not(.is-gone)");
  await expect(marks).toHaveCount(NEW.length);
  const order = () =>
    page
      .locator(".tl-row")
      .evaluateAll((all) =>
        all.map((e) => (e as HTMLElement).dataset.titlePick),
      );
  const before = await order();
  for (const name of NEW) {
    await expect(page.locator(tab + " .way-new:not(.is-gone)")).toHaveCount(1);
    await page.click(row(name));
  }
  await expect(marks).toHaveCount(0);
  await expect(page.locator(tab + " .way-new:not(.is-gone)")).toHaveCount(0);
  expect(await order()).toEqual(before);
});

test("a title won is claimed and worn on the spot", async ({ page }, info) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await openTitles(page);
  const stage = page.locator(".tl-stage");
  await expect(page.locator(kind("near") + " .tl-dot")).toBeVisible();
  await page.click(kind("near"));
  await expect(page.locator(".tl-head")).toHaveText([
    "Ready to claim",
    "Almost there",
  ]);
  const waiting = page.locator(".tl-row:has(.tl-dot)");
  const before = await waiting.count();
  expect(before).toBeGreaterThan(1);
  await waiting.first().click();
  const name = await stage.getAttribute("data-title");
  const claim = stage.getByRole("button", { name: "Claim", exact: true });
  await expect(claim).toHaveClass(/is-primary/);
  // It can't be paid now: the reason, and the button is still there.
  await page.evaluate(() => ((window as any).__claimOutcome = "unavailable"));
  await claim.click();
  await expect(stage.locator(".tl-said.is-refused")).toContainText(
    "can't be claimed right now",
  );
  await page.evaluate(() => ((window as any).__claimOutcome = undefined));
  await claim.click();
  // Claimed: it stays shown, with its coins told, ready to wear.
  await expect(stage.locator(".tl-said.is-paid")).toContainText("+150 coins");
  await expect(stage).toHaveAttribute("data-title", name!);
  await expect(waiting).toHaveCount(before - 1);
  await expectSound(page, "titles-667-claimed", true);
  await snap(page, info, "titles-667-claimed");
  const wear = stage.getByRole("button", { name: "Wear it" });
  await expect(wear).toBeFocused();
  await wear.click();
  await expect(stage.locator(".tl-wearing")).toBeVisible();
});

test("a title not won yet says how, how far, and goes there", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await openTitles(page);
  const stage = page.locator(".tl-stage");
  await page.click(kind("spire"));
  await page.locator('.tl-row[data-owned="false"]').first().click();
  await expect(stage.locator("p").first()).toContainText("Clear Spire floor");
  await expect(stage.locator(".tl-progress")).toContainText("23/");
  // One that has ended has no button, only a kind word.
  await page.click(kind("events"));
  await page.locator('.tl-row[data-owned="false"]').last().click();
  await expect(stage).toContainText("No longer given out");
  await expect(stage.locator(".tl-acts button")).toHaveCount(0);
  await page.click(kind("raid"));
  await page.click(row("Mountain Guardian"));
  await stage.getByRole("button", { name: "Go to raids" }).click();
  await expect(page.locator(".profile-panel")).toHaveCount(0);
  await expect(page.locator('[data-raid-boss="grumblecrag"]')).toBeVisible();
});

test("a phone's picture turns to the next place; a big screen has all three", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await openTitles(page);
  const shown = () =>
    page
      .locator(".tl-scene:visible")
      .evaluateAll((all) => all.map((e) => (e as HTMLElement).dataset.place));
  expect(await shown()).toEqual(["fight"]);
  await page.click(".tl-switch");
  expect(await shown()).toEqual(["lobby"]);
  await page.click(".tl-switch");
  expect(await shown()).toEqual(["plaza"]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".tl-scene:visible")).toHaveCount(3);
  await expect(page.locator(".tl-switch")).toBeHidden();
});

test("a new player sees the first titles to win", async ({ page }, info) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await openTitles(page, { newcomer: true, lang: "vi" });
  await expect(page.locator(".tl-row")).toHaveCount(3);
  await expect(page.locator(".tl-words")).toBeVisible();
  await expectSound(page, "titles-667-vi-newcomer", true);
  await snap(page, info, "titles-667-vi-newcomer");
});
