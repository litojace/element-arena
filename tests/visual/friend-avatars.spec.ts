import { expect, test, type Locator } from "@playwright/test";
import { FIGHTER_IDS } from "@arena/shared";
import { AVATARS } from "../../packages/shared/src/avatars";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { closeContext } from "./close-context";
import { openLobby, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { befriend } from "./story-friends";
import { layoutProblems } from "./ui-measure";

// The player card's Comic avatars (docs/hidden-picks.md, "Avatars"): a
// champion's portrait for its friends, locked until its second heart in the
// story. A tap on a locked one says what is missing and saves nothing.
const portraitOf = (champion: string) =>
  AVATARS.find((a) => a.friendOf === champion)!.id;
const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 852, height: 393, phone: true },
  { width: 1440, height: 900, phone: false },
];

/** The heading stays in sight over the avatars that scroll under it: nothing
 * of theirs shows through or on top of it. */
const expectHeadingClear = (shelf: Locator) =>
  expect
    .poll(() =>
      shelf.locator(".pf-shelf-head").evaluate((head) => {
        const { left, top, width, height } = head.getBoundingClientRect();
        const covered = [0.1, 0.5, 0.9].every((x) =>
          head.contains(
            document.elementFromPoint(left + width * x, top + height / 2),
          ),
        );
        const [, , , alpha = "1"] =
          getComputedStyle(head).backgroundColor.match(/[\d.]+/g) ?? [];
        return covered && Number(alpha) === 1;
      }),
    )
    .toBe(true);

for (const lang of Object.keys(MESSAGES) as Locale[])
  for (const size of SIZES)
    test(`Comic avatars in ${lang} at ${size.width}x${size.height}: locked and yours`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        // Every champion met: two hearts from some, one or none from others.
        await befriend(
          page,
          Object.fromEntries(
            FIGHTER_IDS.map((id, i) => [id, [0b011, 0b001, 0][i % 3]]),
          ),
        );
        await page.addInitScript(
          (lang) => localStorage.setItem("ea-locale", lang),
          lang,
        );
        const errors = await openLobby(page);
        await page.click("#account-profile");
        const panel = page.locator(".profile-panel");
        await panel.locator('[data-ui-profile-tab="avatar"]').click();
        const shelf = panel.locator('[data-avatar-shelf="comic"]');
        await expect(shelf.locator("[data-profile-avatar]")).toHaveCount(6);
        const locked = shelf.locator("[data-profile-avatar-locked]");
        await expect(locked).toHaveCount(12);
        const rule = shelf.locator('[role="status"]');
        const at = `friend-avatars-${lang}-${size.width}x${size.height}`;
        await settle(page);
        await locked.last().scrollIntoViewIfNeeded();
        await expectHeadingClear(shelf);
        await expectMarksWhole(page, at);
        expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
        await snap(page, info, `${at}-rule`);

        // The shelf's name on one line, and its words too: the tiles don't
        // move when a tap changes what is said.
        const lines = () =>
          panel.locator(".pf-shelf-head > *").evaluateAll((els) =>
            els.map((el) => {
              const range = document.createRange();
              range.selectNodeContents(el);
              return new Set(
                Array.from(range.getClientRects(), (r) => Math.round(r.top)),
              ).size;
            }),
          );
        expect(await lines()).toEqual([1, 1, 1, 1]);

        // Locked: it says how far you are, in view, and nothing is saved.
        const said = await rule.textContent();
        await panel
          .locator(`[data-profile-avatar-locked="${portraitOf("cindrake")}"]`)
          .click();
        await expect(rule).toContainText("Cindrake");
        await expect(rule).toContainText(/1\D+2/);
        await expect(rule).not.toHaveText(said!);
        await expect(rule).toBeInViewport();
        expect(await lines()).toEqual([1, 1, 1, 1]);
        expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
        await snap(page, info, `${at}-locked`);
        const saves = () => page.evaluate(() => (window as any).__avatarSaves);
        expect(await saves()).toBeUndefined();

        // Yours: worn at once.
        const mine = portraitOf("voltkit");
        await panel.locator(`[data-profile-avatar="${mine}"]`).click();
        await expect(
          panel.locator(".pf-card img.portrait-avatar"),
        ).toHaveAttribute("src", new RegExp(`${mine}\\.webp$`));
        await expect.poll(saves).toEqual([mine]);
        await snap(page, info, `${at}-worn`);
        expect(errors).toEqual([]);
      } finally {
        await closeContext(context);
      }
    });
