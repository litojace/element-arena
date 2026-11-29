import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { onPlayersLook } from "./players-look";

// In the look players have (players-look.ts).
onPlayersLook();

// A tap outside the game's dialog closes it, as its × does, on every screen
// that opens in it (owner, 29 Nov: Invite a friend stayed open when tapped
// outside, while the Lobby's panels, the daily gift and the share preview
// already closed). A field being typed into only puts the keyboard away,
// and one holding typed text keeps the dialog open, so a stray tap never
// loses it (dialog.ts closeOnOutsideTap).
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

const isOpen = (page: Page) =>
  page.locator("#dialog").evaluate((d: HTMLDialogElement) => d.open);

/** A point on the backdrop: beside the dialog, at its middle height. */
async function outsidePoint(page: Page) {
  await settle(page);
  const box = (await page.locator("#dialog").boundingBox())!;
  const viewport = page.viewportSize()!;
  const y = Math.round(box.y + box.height / 2);
  // The wider side's middle, so the point is clear of the dialog's edge.
  const left = box.x,
    right = viewport.width - (box.x + box.width);
  const x = Math.round(
    left >= right ? left / 2 : box.x + box.width + right / 2,
  );
  expect(Math.max(left, right), "room beside the dialog").toBeGreaterThan(20);
  return { x, y };
}

async function tapAt(page: Page, phone: boolean, x: number, y: number) {
  if (phone) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

for (const size of SIZES)
  test(`a tap outside the dialog closes it at ${size.name}`, async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      const invite = page.locator('[data-lobby-action="invite"]').first();
      const dialog = page.locator("#dialog");

      // Invite a friend: a tap inside (its heading) keeps it, outside closes.
      await invite.click();
      await expect(dialog).toBeVisible();
      await settle(page);
      const heading = (await dialog.locator("h2").boundingBox())!;
      await tapAt(page, size.phone, heading.x + 4, heading.y + 4);
      expect(await isOpen(page), "a tap inside keeps it").toBe(true);
      const out = await outsidePoint(page);
      await tapAt(page, size.phone, out.x, out.y);
      await expect.poll(() => isOpen(page), "a tap outside").toBe(false);
      // Closed the way its × closes it: the Lobby takes taps again.
      await invite.click();
      await expect(dialog).toBeVisible();

      // A field being typed into: the first tap outside only blurs it; with
      // text in it the dialog stays; emptied again, a tap closes it.
      await page.evaluate(() => {
        const field = document.createElement("input");
        field.id = "outside-tap-field";
        document.querySelector("#dialog .dialog-content")!.prepend(field);
      });
      const field = page.locator("#outside-tap-field");
      await field.click();
      await field.pressSequentially("Half a name");
      const at = await outsidePoint(page);
      await tapAt(page, size.phone, at.x, at.y);
      expect(await isOpen(page), "typing: the tap puts the keyboard away").toBe(
        true,
      );
      await expect(field).not.toBeFocused();
      await tapAt(page, size.phone, at.x, at.y);
      expect(await isOpen(page), "typed text keeps the dialog").toBe(true);
      await field.fill("");
      await field.blur();
      await tapAt(page, size.phone, at.x, at.y);
      await expect
        .poll(() => isOpen(page), "nothing typed: it closes")
        .toBe(false);

      if (!size.phone) {
        // Settings too: every screen in the dialog closes the same way.
        await page.locator("#home-settings").click();
        await expect(dialog).toBeVisible();
        const s = await outsidePoint(page);
        await page.mouse.click(s.x, s.y);
        await expect.poll(() => isOpen(page), "Settings").toBe(false);
        // A press that starts inside (selecting text) and lets go outside
        // is not a tap outside.
        await invite.click();
        await expect(dialog).toBeVisible();
        const h = (await dialog.locator("h2").boundingBox())!;
        const o = await outsidePoint(page);
        await page.mouse.move(h.x + 4, h.y + 4);
        await page.mouse.down();
        await page.mouse.move(o.x, o.y, { steps: 5 });
        await page.mouse.up();
        expect(await isOpen(page), "a drag out of the dialog").toBe(true);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
