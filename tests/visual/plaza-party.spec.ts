import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { NOTE_IDS } from "../../packages/shared/src/keeper-notes";
import { openPlaza, settle, skipTour, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// Your party at the Plaza (docs/plaza-party.md): the Lobby's bar in the
// Plaza's HUD, and who hears the notes you play on the fountain's keys.
interface Size {
  width: number;
  height: number;
  phone: boolean;
  island?: boolean;
  lang: Locale;
}
const SIZES: Size[] = [
  { width: 667, height: 375, phone: true, lang: "vi" },
  { width: 667, height: 375, phone: true, lang: "es" },
  { width: 667, height: 375, phone: true, lang: "ja" },
  { width: 844, height: 390, phone: true, lang: "zh-Hans" },
  { width: 852, height: 393, phone: true, island: true, lang: "vi" },
  { width: 1210, height: 834, phone: false, lang: "ko" },
  { width: 1440, height: 900, phone: false, lang: "en" },
];
const label = (s: Size) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}-${s.lang}`;
/** In front of the basin, where the keys are offered. */
const BY_FOUNTAIN = { x: 1350, y: 1030 };
/** The test account's id (harness/accounts). */
const ME = "11111111-1111-4111-8111-111111111111";
const member = (
  n: number,
  name: string,
  character: string,
  avatar: string,
  here = true,
) => ({
  id: n ? `22222222-2222-4222-8222-22222222222${n}` : ME,
  name,
  character,
  skin: null,
  look: {},
  avatar: `ea-avatar-${avatar}`,
  ...(here ? { plaza: true } : {}),
});
/** Your party of three: Miko beside you, Bo still in the Lobby. */
const PARTY = {
  code: "ABC234",
  leader: ME,
  members: [
    member(0, "tester", "voltkit", "053"),
    member(1, "Miko", "auralynx", "056"),
    member(2, "Bo", "tidefin", "055", false),
  ],
  room: null,
  invites: [],
};
const party = (page: Page, state: unknown) =>
  page.evaluate((s) => (window as any).__sock.fire("party", s), state);

async function opened(page: Page, size: Size) {
  await page.setViewportSize({ width: size.width, height: size.height });
  await skipTour(page);
  await page.addInitScript(
    ({ held, lang }) => {
      (window as any).__keeperNotes = held;
      localStorage.setItem("ea-locale", lang);
    },
    { held: NOTE_IDS, lang: size.lang },
  );
  const errors = await openPlaza(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate((at) => {
    const w = window as any;
    w.__heard = [];
    Object.assign(w.__plazaWorld.bodyOf("local"), at);
    w.__plaza.place(at);
  }, BY_FOUNTAIN);
  return errors;
}

for (const size of SIZES)
  test.describe(label(size), () => {
    test.use({
      isMobile: size.width < 1300,
      hasTouch: size.width < 1300,
      deviceScaleFactor: process.env.VISUAL_SHOTS ? 2 : 1,
    });
    test("the party's bar and the keys' choice", async ({ page }, info) => {
      const errors = await opened(page, size);
      const invite = page.locator("#plaza-party-invite"),
        bar = page.locator("#plaza-party-bar");
      await expect(invite).toBeVisible();
      await expect(bar).toBeHidden();
      await snap(page, info, `plaza-party-none-${label(size)}`);

      await party(page, PARTY);
      await expect(bar).toBeVisible();
      await expect(invite).toBeHidden();
      await expect(
        page.locator("#plaza-party-chip-faces .is-elsewhere"),
      ).toHaveCount(1);
      await settle(page);
      await snap(page, info, `plaza-party-chip-${label(size)}`);
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);

      await page.locator("#plaza-party-chip").click();
      await settle(page);
      await snap(page, info, `plaza-party-open-${label(size)}`);
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(bar).not.toHaveClass(/is-open/);

      await page.locator("#pz-interact").click();
      await expect(page.locator(".pz-notes")).toBeVisible();
      await page.waitForTimeout(900);
      await settle(page);
      await snap(page, info, `plaza-party-keys-${label(size)}`);
      expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
      const choice = (who: string) =>
        page.locator(`.pz-hearers [data-ui-hearers="${who}"]`);
      await expect(choice("party")).toHaveAttribute("aria-pressed", "true");
      await page.locator('[data-note="mi"]').dispatchEvent("pointerdown");
      await expect
        .poll(() => page.evaluate(() => (window as any).__notesFor))
        .toBe("party");
      await choice("plaza").click();
      await page.waitForTimeout(350);
      await page.locator('[data-note="sol"]').dispatchEvent("pointerdown");
      await expect
        .poll(() => page.evaluate(() => (window as any).__notesFor))
        .toBe("plaza");
      await snap(page, info, `plaza-party-keys-plaza-${label(size)}`);
      expect(errors).toEqual([]);
    });
  });

// On a phone in the longest languages: what opens from the Plaza.
for (const size of SIZES.slice(0, 2))
  test.describe(`${label(size)}, opened from the Plaza`, () => {
    test.use({
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: process.env.VISUAL_SHOTS ? 2 : 1,
    });
    test("the party's sheet says who is at the Plaza", async ({
      page,
    }, info) => {
      const errors = await opened(page, size);
      await party(page, PARTY);
      await page.locator("#plaza-party-chip").click();
      await page.locator("#plaza-party-bar .lobby-party-open").click();
      await expect(page.locator("#dialog")).toBeVisible();
      await settle(page);
      await snap(page, info, `plaza-party-sheet-${label(size)}`);
      const here = { vi: "Đang ở Plaza", es: "En la Plaza" }[
        size.lang as "vi" | "es"
      ];
      await expect(page.locator("#dialog").getByText(here)).toHaveCount(2);
      expect(errors).toEqual([]);
    });

    test("Settings silences other people's notes, kept", async ({
      page,
    }, info) => {
      const errors = await opened(page, size);
      await page.locator("#home-settings").click();
      const row = page.locator("#settings-others-notes");
      await expect(row).toHaveAttribute("aria-checked", "true");
      await settle(page);
      await snap(page, info, `plaza-notes-setting-${label(size)}`);
      await row.click();
      await expect(row).toHaveAttribute("aria-checked", "false");
      expect(
        await page.evaluate(() => localStorage.getItem("ea-others-notes")),
      ).toBe("off");
      expect(
        await page.evaluate(() => {
          const content = document.querySelector("#dialog .dialog-content")!;
          return [
            content.scrollHeight - content.clientHeight,
            content.scrollWidth - content.clientWidth,
          ];
        }),
        "nothing scrolls",
      ).toEqual([0, 0]);
      expect(errors).toEqual([]);
    });
  });
