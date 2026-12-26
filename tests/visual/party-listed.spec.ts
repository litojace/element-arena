import { expect, test } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// A party open to everyone (docs/rooms.md, 6 Dec 2026): listed with you
// alone in it, the Lobby keeps its party bar ("Party · 1/4 · In Rooms"),
// clear of the rail, the cards and PLAY, and the Party sheet says what it
// is listed with and has the leader's Hide from Rooms.
const SIZES = [
  { width: 667, height: 375, island: false },
  { width: 852, height: 393, island: true },
  { width: 1440, height: 900, island: false },
];
const ME = "11111111-1111-4111-8111-111111111111";

type Rect = { l: number; t: number; r: number; b: number };
const apart = (a: Rect, b: Rect) =>
  a.r <= b.l + 0.5 || b.r <= a.l + 0.5 || a.b <= b.t + 0.5 || b.b <= a.t + 0.5;

for (const size of SIZES)
  test(`a listed party of one: the bar, then the sheet (${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
    browser,
  }, info) => {
    const phone = size.width < 1000;
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      await page.evaluate((me) => {
        const w = window as any;
        w.__emitted = [];
        w.__emit = (ev: string, data: unknown) =>
          w.__emitted.push({ ev, data });
        w.__reply = (ev: string) =>
          ev === "party-unlist" ? { ok: true } : { ok: false };
        w.__sock.fire("party", {
          code: "PARTY9",
          leader: me,
          privacy: "open",
          listing: { plan: "teams" },
          members: [{ id: me, name: "tester", character: "voltkit" }],
        });
      }, ME);
      const bar = page.locator("#lobby-party-bar");
      await expect(bar).toBeVisible();
      await page.locator("#lobby-party-chip").click();
      await expect(page.locator("#lobby-party-size")).toHaveText(
        "Party · 1/4 · In Rooms",
      );
      await page.evaluate(() =>
        document.getElementById("toast")?.classList.remove("show"),
      );
      await settle(page);
      await snap(
        page,
        info,
        `party-listed-bar-${size.width}x${size.height}${size.island ? "-island" : ""}`,
      );
      // Clear of the rail, the cards and PLAY.
      const m = await page.evaluate(() => {
        const r = (s: string) =>
          [...document.querySelectorAll(s)]
            .filter((e) => (e as HTMLElement).offsetParent)
            .map((e) => {
              const b = e.getBoundingClientRect();
              return { l: b.left, t: b.top, r: b.right, b: b.bottom };
            });
        return {
          bar: r("#lobby-party-bar")[0],
          others: [
            ...r(".lobby-rail button"),
            ...r(".lobby-cards > *"),
            ...r(".lobby-play"),
          ],
        };
      });
      for (const o of m.others) expect(apart(m.bar, o)).toBe(true);
      expect(
        await layoutProblems(page, {
          inset: size.island ? ISLAND : undefined,
          phone,
        }),
      ).toEqual([]);
      // The sheet: what it is listed with, and Hide from Rooms.
      await page.locator(".lobby-party-open").click();
      const sheet = page.locator("#party-sheet");
      await expect(sheet).toBeVisible();
      await expect(sheet.locator(".party-listed")).toContainText(
        "Open to everyone in Rooms: 2v2 Teams.",
      );
      // A party of one has nobody to ready-check.
      await expect(
        sheet.locator('[data-party-sheet="ready-check"]'),
      ).toHaveCount(0);
      await settle(page);
      await snap(
        page,
        info,
        `party-listed-sheet-${size.width}x${size.height}${size.island ? "-island" : ""}`,
      );
      const hide = sheet.locator('[data-party-sheet="unlist"]');
      // A finger's reach (phones draw a 36 px button with a 44 px hit area,
      // ui/components.css), and one size with Invite beside it.
      const reach = await hide.evaluate((b) =>
        Math.max(
          b.getBoundingClientRect().height,
          parseFloat(getComputedStyle(b, "::after").height) || 0,
        ),
      );
      expect(reach).toBeGreaterThanOrEqual(43.5);
      const invite = sheet.locator('[data-party-sheet="invite"]');
      const [a, b] = [await invite.boundingBox(), await hide.boundingBox()];
      expect(Math.round(a!.width)).toBe(Math.round(b!.width));
      expect(Math.round(a!.height)).toBe(Math.round(b!.height));
      await hide.click();
      await expect
        .poll(() =>
          page.evaluate(() =>
            (window as any).__emitted
              .filter((e: any) => e.ev === "party-unlist")
              .map((e: any) => e.ev),
          ),
        )
        .toEqual(["party-unlist"]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
