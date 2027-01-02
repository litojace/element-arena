import { expect, test, type Page } from "@playwright/test";
import { expectClearance } from "./clearance";
import { openPlaza, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { PARTY_OF_THREE, sayParty } from "./plaza-party-fake";
import { ISLAND, setInsets } from "./ui-measure";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";

// The fishing guide (plaza/fishing-guide/): a popup over the pond before a
// player's first cast, and a tab of the Fish book to look at it again.
const SIZES = {
  small: { width: 667, height: 375, inset: null, phone: true },
  island: { width: 852, height: 393, inset: ISLAND, phone: true },
  tablet: { width: 1180, height: 820, inset: null, phone: true },
  desktop: { width: 1440, height: 900, inset: null, phone: false },
};
type Size = (typeof SIZES)[keyof typeof SIZES];
const CARDS = ["cast", "bite", "fight", "day"];
const SPOT = PLAZA_SPOTS.find((s) => s.id === "fish")!;

const popup = (page: Page) => page.locator("#pz-fishguide");
const inPopup = (page: Page, what: string) =>
  popup(page).locator(`[data-guide="${what}"]`);
const fishing = (page: Page) =>
  page.evaluate(() => {
    const m = (window as any).__plaza.fishingMode;
    return { active: m.active as boolean, phase: m.phase as string };
  });

/** At the pond, with these fish caught so far (undefined: not known). */
async function atPond(page: Page, book?: Record<string, number>, size?: Size) {
  const errors = await openPlaza(page);
  if (size?.inset) await setInsets(page, size.inset);
  await page.evaluate(
    ([book, x, y]) => {
      const w = window as any;
      if (book) {
        Object.assign(w.__plazaProgress, { fishBook: book, fishShards: 1 });
        w.__sock.fire("plaza-progress", structuredClone(w.__plazaProgress));
      }
      w.__plazaBiteAfter = 600_000;
      w.__plazaPosition(x, y);
    },
    [book, SPOT.x, SPOT.y] as const,
  );
  return errors;
}
const goFish = async (page: Page) => {
  await page.locator("#pz-interact").click();
  await expect(page.locator("#pz-fish-exit")).toBeVisible();
};

/** What is cut, covered or too small in the guide shown now. */
const problems = (page: Page, guide: string) =>
  page.evaluate((guide) => {
    const out: string[] = [],
      root = document.querySelector<HTMLElement>(guide)!,
      rect = (el: Element) => el.getBoundingClientRect(),
      over = (a: DOMRect, b: DOMRect) =>
        a.left < b.right - 0.5 &&
        a.right > b.left + 0.5 &&
        a.top < b.bottom - 0.5 &&
        a.bottom > b.top + 0.5;
    const card = root.querySelector(".pz-guide-card.on")!,
      pic = card.querySelector(".pz-guide-pic")!,
      foot = root.querySelector(".pz-guide-foot")!;
    const buttons = [...root.querySelectorAll<HTMLElement>("button")].filter(
      (b) => getComputedStyle(b).visibility === "visible",
    );
    for (const b of buttons) {
      const r = rect(b),
        what = b.textContent || b.getAttribute("aria-label");
      if (r.width < 43.5 || r.height < 43.5)
        out.push(`${what}: ${r.width.toFixed(1)} × ${r.height.toFixed(1)}`);
      if (b.scrollWidth > b.clientWidth + 1) out.push(`${what}: words cut`);
      if (r.right > innerWidth || r.bottom > innerHeight)
        out.push(`${what}: off the screen`);
    }
    const sizes = [...foot.querySelectorAll("button")].map((b) =>
      Math.round(rect(b).width),
    );
    if (new Set(sizes).size > 1) out.push(`the foot's buttons: ${sizes}`);
    // The words end above the buttons, and don't run under the ×.
    for (const el of card.querySelectorAll("h3, p")) {
      const words = document.createRange();
      words.selectNodeContents(el);
      for (const line of words.getClientRects())
        for (const b of buttons)
          if (over(line, rect(b)))
            out.push(`"${el.textContent}" runs into ${b.textContent || "×"}`);
      if (el.scrollWidth > el.clientWidth + 1)
        out.push(`"${el.textContent}": wider than its column`);
    }
    // So does the row of what the day's fish count for, with air under it.
    const row = card.querySelector(".pz-guide-for");
    if (row && rect(foot).top - rect(row).bottom < 5)
      out.push(
        `the day's icons: ${(rect(foot).top - rect(row).bottom).toFixed(1)} px over the buttons`,
      );
    // Each colored word reads on the panel's ink, and on the ink edge the
    // picture's labels wear (AA, 4.5:1), and isn't the plain words' cream.
    const paint = document.createElement("canvas").getContext("2d", {
        willReadFrequently: true,
      })!,
      rgb = (color: string) => {
        paint.fillStyle = color;
        paint.fillRect(0, 0, 1, 1);
        return [...paint.getImageData(0, 0, 1, 1).data].slice(0, 3);
      },
      light = (color: string) => {
        const [r, g, b] = rgb(color).map((v) =>
          v / 255 <= 0.04045
            ? v / 255 / 12.92
            : ((v / 255 + 0.055) / 1.055) ** 2.4,
        );
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      },
      ink = light(getComputedStyle(root).getPropertyValue("--ink").trim()),
      cream = rgb(getComputedStyle(card.querySelector("p")!).color).join();
    const colored = card.querySelectorAll("[data-tone], .pz-guide-over > i");
    if (!colored.length) out.push("no colored word");
    for (const el of colored) {
      const color = getComputedStyle(el).color,
        ratio = (light(color) + 0.05) / (ink + 0.05);
      if (ratio < 4.5)
        out.push(`"${el.textContent}": contrast ${ratio.toFixed(2)}`);
      if (rgb(color).join() === cream)
        out.push(`"${el.textContent}" has no color`);
    }
    // What lies over the picture stays inside it, its words apart.
    const p = rect(pic);
    const live = [
      ...card.querySelectorAll(
        ".pz-guide-over i, .pz-guide-over b, .pz-guide-over small",
      ),
    ].filter((el) => !el.parentElement!.matches("b"));
    const boxes = live.map((el) => {
      const words = document.createRange();
      words.selectNodeContents(el);
      return {
        what: el.textContent,
        r: words.getBoundingClientRect(),
        // One stacked label: its letters are clearance.ts's to measure.
        label: el.closest(".pz-round") ?? el,
      };
    });
    boxes.forEach(({ what, r, label }, i) => {
      if (
        r.left < p.left ||
        r.right > p.right ||
        r.top < p.top ||
        r.bottom > p.bottom
      )
        out.push(`${what}: out of the picture`);
      for (const other of boxes.slice(i + 1))
        if (other.label !== label && over(r, other.r))
          out.push(`${what} on ${other.what}`);
    });
    const img = card.querySelector("img")!;
    if (!img.complete || !img.naturalWidth) out.push(`no picture ${img.src}`);
    return out;
  }, guide);

/** The popup's title is its largest words, whole on one line, level with the
 * ×; the card's own heading comes second, over the text. */
const titleProblems = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [],
      panel = document.querySelector("#pz-fishguide")!,
      title = panel.querySelector<HTMLElement>("header h2 span")!,
      words = document.createRange(),
      px = (sel: string) =>
        parseFloat(getComputedStyle(panel.querySelector(sel)!).fontSize);
    const sizes = [
      px("header h2"),
      px(".pz-guide-card.on h3"),
      px(".pz-guide-card.on p"),
    ];
    if (!(sizes[0] > sizes[1] * 1.2 && sizes[1] > sizes[2] * 1.2))
      out.push(`title, heading, text: ${sizes.join(", ")} px`);
    words.selectNodeContents(title);
    const t = words.getBoundingClientRect(),
      x = panel.querySelector("[data-guide-close]")!.getBoundingClientRect();
    if (words.getClientRects().length !== 1) out.push("the title wraps");
    if (t.right > x.left - 4) out.push("the title runs into the ×");
    if (Math.abs(t.top + t.height / 2 - (x.top + x.height / 2)) > 1.5)
      out.push("the title isn't level with the ×");
    return out;
  });

for (const [name, langs] of [
  ["small", ["en", "vi", "es", "zh-Hans", "ja", "ko"]],
  ["island", ["en", "vi"]],
  ["tablet", ["en"]],
  ["desktop", ["en", "es"]],
] as const)
  for (const lang of langs)
    test(`the first cast's guide and its tab, ${name}, ${lang}`, async ({
      browser,
    }, info) => {
      const size = SIZES[name];
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (l) => localStorage.setItem("ea-locale", l),
          lang,
        );
        const errors = await atPond(page, {}, size);
        await goFish(page);
        await expect(popup(page)).toBeVisible();
        await settle(page);
        for (const [i, card] of CARDS.entries()) {
          const at = `fishing-guide-${name}-${lang}-${i + 1}`;
          await expect(
            popup(page).locator(`[data-guide-card="${card}"]`),
          ).toHaveCSS("opacity", "1");
          expect(await problems(page, "#pz-fishguide")).toEqual([]);
          expect(await titleProblems(page)).toEqual([]);
          // Leave is in plain sight and takes the tap.
          expect(
            await page.evaluate(() => {
              const r = document
                .querySelector("#pz-fish-exit")!
                .getBoundingClientRect();
              return [
                [r.left + 2, r.top + 2],
                [r.right - 2, r.top + 2],
                [(r.left + r.right) / 2, (r.top + r.bottom) / 2],
              ].every(([x, y]) =>
                document.elementFromPoint(x, y)?.closest("#pz-fish-exit"),
              );
            }),
          ).toBe(true);
          await expectMarksWhole(page, at);
          await expectClearance(page, at);
          await snap(page, info, at);
          if (i < CARDS.length - 1) await inPopup(page, "next").click();
        }
        // No line went out under it; its gold button hands over to Cast.
        expect(await fishing(page)).toEqual({ active: true, phase: "idle" });
        await inPopup(page, "start").click();
        await expect(popup(page)).toBeHidden();
        await expect(page.locator("#pz-fish-act")).toBeVisible();
        // The same guide, in the book.
        await page.locator("#pz-fish-book2").click();
        await page.locator('[data-ui-fishbook="guide"]').click();
        await settle(page);
        const book = page.locator("#pz-fishbook-guide");
        await expect(book.locator('[data-guide="start"]')).toHaveCount(0);
        for (const card of CARDS) {
          await expect(book.locator(`[data-guide-card="${card}"]`)).toHaveCSS(
            "opacity",
            "1",
          );
          expect(await problems(page, "#pz-fishbook-guide")).toEqual([]);
          if (card !== "day") await book.locator('[data-guide="next"]').click();
        }
        const tabs = await page
          .locator(".pz-fishbook-tabs button")
          .evaluateAll((all) =>
            all.map((b) => {
              const r = b.getBoundingClientRect();
              return [
                Math.round(r.width),
                Math.round(r.height),
                b.scrollWidth <= b.clientWidth + 1,
              ];
            }),
          );
        expect(tabs).toHaveLength(3);
        for (const t of tabs) expect(t).toEqual(tabs[0]);
        expect(tabs[0][1]).toBeGreaterThanOrEqual(44);
        expect(tabs[0][2]).toBe(true);
        const at = `fishing-guide-book-${name}-${lang}`;
        await expectMarksWhole(page, at);
        await expectClearance(page, at);
        await snap(page, info, at);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

for (const [width, height, inset] of [
  [667, 375, null],
  [844, 390, null],
  [852, 393, ISLAND],
] as const)
  test(`no party button over the guide, nor while fishing, at ${width}x${height}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await atPond(page, {}, { width, height, inset, phone: true });
      const invite = page.locator("#plaza-party-invite"),
        bar = page.locator("#plaza-party-bar");
      await expect(invite).toBeVisible();
      await goFish(page);
      await expect(popup(page)).toBeVisible();
      await expect(invite).toBeHidden();
      await inPopup(page, "next").click();
      await settle(page);
      await snap(page, info, `fishing-guide-no-invite-${width}x${height}`);
      // A friend's party comes while it is open: its bar waits too.
      await sayParty(page, PARTY_OF_THREE);
      await expect(bar).toBeHidden();
      await popup(page).locator("[data-guide-close]").click();
      await expect(popup(page)).toBeHidden();
      await expect(bar).toBeHidden();
      await page.locator("#pz-fish-exit").click();
      await expect(bar).toBeVisible();
    } finally {
      await context.close();
    }
  });

test("it closes at any card, and never opens by itself again", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const errors = await atPond(page, {});
  await goFish(page);
  await expect(popup(page)).toBeVisible();
  await inPopup(page, "next").click();
  await popup(page).locator("[data-guide-close]").click();
  await expect(popup(page)).toBeHidden();
  // Still fishing: the next key casts.
  expect((await fishing(page)).active).toBe(true);
  await page.keyboard.press("e");
  await expect.poll(async () => (await fishing(page)).phase).toBe("wait");
  await page.locator("#pz-fish-exit").click();
  await goFish(page);
  await expect(popup(page)).toBeHidden();
  expect(errors).toEqual([]);
});

test("its keys: arrows and Enter turn one card, Escape closes only it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await atPond(page, {});
  await goFish(page);
  const card = () => popup(page).locator(".pz-guide").getAttribute("data-card");
  await expect(popup(page)).toBeVisible();
  await expect(inPopup(page, "next")).toBeFocused();
  // Held down, Enter turns one card.
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  expect(await card()).toBe("bite");
  await page.keyboard.press("ArrowRight");
  expect(await card()).toBe("fight");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  expect(await card()).toBe("cast");
  // A step would leave the pond, B open the book: not under the guide.
  await page.keyboard.press("w");
  await page.keyboard.press("b");
  await expect(page.locator("#pz-fishbook")).toBeHidden();
  expect(await fishing(page)).toEqual({ active: true, phase: "idle" });
  // Android's Back is an Escape the page must take (native-app/android-back.ts).
  expect(
    await page.evaluate(() => {
      const e = new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      });
      (document.activeElement ?? document.body).dispatchEvent(e);
      return e.defaultPrevented;
    }),
  ).toBe(true);
  await expect(popup(page)).toBeHidden();
  expect((await fishing(page)).active).toBe(true);
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await fishing(page)).active).toBe(false);
});

test("Leave leaves with it open, and it goes too", async ({ page }) => {
  await atPond(page, {});
  await goFish(page);
  await expect(popup(page)).toBeVisible();
  await page.locator("#pz-fish-exit").click();
  await expect.poll(async () => (await fishing(page)).active).toBe(false);
  await expect(popup(page)).toBeHidden();
});

test("nobody who has caught a fish is taught, nor anyone not known yet", async ({
  page,
}) => {
  await atPond(page);
  await goFish(page);
  await expect(popup(page)).toBeHidden();
  await page.locator("#pz-fish-exit").click();
  await page.evaluate(() => {
    const w = window as any;
    w.__plazaProgress.fishBook = { "tide-guppy": 1 };
    w.__sock.fire("plaza-progress", structuredClone(w.__plazaProgress));
  });
  await goFish(page);
  await expect(popup(page)).toBeHidden();
});

test("the gauge plays, and with Reduce motion stands still in the green", async ({
  page,
}) => {
  await atPond(page, {});
  await goFish(page);
  await inPopup(page, "next").click();
  await inPopup(page, "next").click();
  const gauge = () =>
    popup(page)
      .locator("canvas")
      .evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const first = await gauge();
  await expect.poll(gauge).not.toBe(first);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await inPopup(page, "back").click();
  await inPopup(page, "next").click();
  await page.waitForTimeout(300);
  const still = await gauge();
  await page.waitForTimeout(600);
  expect(await gauge()).toBe(still);
  await expect(
    popup(page).locator('[data-guide-card="fight"] .pz-fish-act'),
  ).toHaveClass(/held/);
});
