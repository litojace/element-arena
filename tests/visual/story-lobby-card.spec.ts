import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { setGoldenClock } from "./golden-clock";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { partyOf } from "./party-joins";
import {
  BEFORE,
  DONE,
  FRIENDS,
  lobby,
  NEXT,
  SIZES,
  UNDERWAY,
} from "./story-lobby";
import { ME } from "./story-told";
import { layoutProblems, setInsets } from "./ui-measure";
import { measure } from "./word-contrast";

// The story's card in the Lobby's corner (story/intro/lobby-poster.ts; owner,
// 31 Dec 2026: "chọn B", over the Journey's star): the chapter's poster, and
// the small one where the poster has no room (a party, a new player's guide).
const LANGS = Object.keys(MESSAGES) as Locale[];
const STATES = { BEFORE, UNDERWAY, NEXT, DONE };
type State = keyof typeof STATES;
const phone = {
  viewport: { width: 667, height: 375 },
  isMobile: true,
  hasTouch: true,
};

/** What is wrong with the card where it stands: near another control, under
 *  44 px, words small, broken, out of the card or over the leads' faces. */
const problems = (page: Page) =>
  page.evaluate(() => {
    const box = (s: string) => {
      const e = document.querySelector<HTMLElement>(s);
      return e?.checkVisibility() ? e.getBoundingClientRect() : undefined;
    };
    const card = box(".story-card")!;
    const out: string[] = [];
    if (Math.min(card.width, card.height) < 44) out.push("under 44 px");
    for (const other of [
      "#lobby-invite .lobby-slot > span",
      "#lobby-play",
      ".lobby-star",
      "#lobby-guide",
      "#lobby-golden",
      "#account-coins",
    ]) {
      const r = box(other);
      if (!r?.width) continue;
      const gap = Math.max(
        card.left - r.right,
        r.left - card.right,
        card.top - r.bottom,
        r.top - card.bottom,
      );
      if (gap < 5) out.push(`${other}: ${gap.toFixed(1)} px`);
    }
    for (const e of document.querySelectorAll<HTMLElement>(
      ".story-card :is(b, em, i, .item-new)",
    )) {
      if (!e.checkVisibility()) continue;
      const words = document.createRange();
      words.selectNodeContents(e);
      const lines = [...words.getClientRects()];
      const what = `"${e.textContent}"`;
      const size = parseFloat(getComputedStyle(e).fontSize);
      if (size < 10) out.push(`${what} ${size} px letters`);
      if (lines.length > (e.matches(".stp-title") ? 2 : 1))
        out.push(`${what} on ${lines.length} lines`);
      // The tags hang off the card on purpose.
      if (e.closest(".item-new, .stp-small .stp-stars")) continue;
      for (const r of lines)
        if (r.left < card.left + 4 || r.right > card.right - 4)
          out.push(`${what} out of the card`);
    }
    return out;
  });
const place = (page: Page) =>
  page.evaluate(() => {
    const r = (s: string) =>
      document.querySelector(s)!.getBoundingClientRect().toJSON() as DOMRect;
    return { card: r(".story-card"), star: r(".lobby-star") };
  });

for (const size of SIZES)
  for (const lang of size.width === 667 ? LANGS : (["en"] as const))
    test.describe(`${size.name} ${lang}`, () => {
      test.use({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      for (const state of Object.keys(STATES) as State[])
        test(`the poster over the star, ${state.toLowerCase()}`, async ({
          page,
        }, info) => {
          await lobby(page, STATES[state], { lang });
          if (size.inset) await setInsets(page, size.inset);
          await expect(page.locator(".stp-poster")).toBeVisible();
          await expect(page.locator(".stp-small")).toBeHidden();
          await settle(page);
          const { card, star } = await place(page);
          expect(star.y - card.bottom).toBeCloseTo(12, 0);
          expect(card.right).toBeCloseTo(star.right, 0);
          expect(await problems(page)).toEqual([]);
          expect(await layoutProblems(page, size)).toEqual([]);
          await expectMarksWhole(page, `the poster ${size.name} ${lang}`);
          // The title is read against its ink edge (below), the rest against
          // what is behind it.
          const faint = await measure(page, state);
          expect(faint.filter((w) => /\.(stp|item-new)/.test(w))).toEqual(
            faint.filter((w) => w.includes(".stp-title")),
          );
          await snap(page, info, `story-poster-${size.name}-${lang}-${state}`);
        });

      test("in a party, the star's size", async ({ page }, info) => {
        await lobby(page, UNDERWAY, { lang });
        if (size.inset) await setInsets(page, size.inset);
        for (const friends of [1, 3]) {
          await partyOf(page, FRIENDS.slice(0, friends));
          await expect(page.locator(".stp-poster")).toBeHidden();
          await settle(page);
          const { card, star } = await place(page);
          expect(card.width).toBeCloseTo(star.width, 1);
          expect(card.height).toBeCloseTo(star.height, 1);
          expect(star.y - card.bottom).toBeCloseTo(12, 0);
          expect(await problems(page), `${friends + 1} here`).toEqual([]);
          await expectMarksWhole(page, `a party ${size.name} ${lang}`);
          await snap(
            page,
            info,
            `story-small-${size.name}-${lang}-${friends + 1}`,
          );
        }
      });
    });

// Golden Hour's tag stood over PLAY, on the star under the poster (31 Dec
// 2026): it hangs by the coins now, and the corner is the cards'.
for (const size of SIZES)
  test(`the corner in Golden Hour (${size.name})`, async ({ page }, info) => {
    await page.setViewportSize(size);
    await setGoldenClock(page, "on");
    await lobby(page, UNDERWAY);
    if (size.inset) await setInsets(page, size.inset);
    await expect(page.locator("#lobby-golden")).toBeVisible();
    await settle(page);
    expect(await problems(page)).toEqual([]);
    const golden = (await page.locator("#lobby-golden").boundingBox())!;
    const { card, star } = await place(page);
    for (const other of [card, star])
      expect(golden.y + golden.height).toBeLessThan(other.y);
    await snap(page, info, `story-golden-${size.name}`);
  });

for (const size of SIZES.filter((s) => [667, 1440].includes(s.width)))
  test(`under a new player's guide, the small one (${size.name})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    await page.addInitScript(
      (key) =>
        localStorage.setItem(key, JSON.stringify({ started: true, done: {} })),
      `arena-guide:${ME}`,
    );
    await lobby(page, NEXT, { lang: "vi" });
    await expect(page.locator("#lobby-guide")).toBeVisible();
    await expect(page.locator(".stp-small")).toBeVisible();
    await expect(page.locator(".stp-poster")).toBeHidden();
    await settle(page);
    expect(await problems(page)).toEqual([]);
    // The larger card first; the small one's tags stand in the gap.
    const { card } = await place(page);
    const guide = (await page.locator("#lobby-guide").boundingBox())!;
    expect(card.y - (guide.y + guide.height)).toBeCloseTo(22, 0);
    await snap(page, info, `story-guide-${size.name}`);
  });

test.describe("a phone", () => {
  test.use(phone);

  // Every chapter's title, today's and the next ones': two lines at most, no
  // word alone on the second, off the tag over it and the leads' faces.
  for (const lang of LANGS)
    test(`every chapter's title fits the poster, ${lang}`, async ({
      page,
    }, info) => {
      await lobby(page, UNDERWAY, { lang });
      await settle(page);
      const words = MESSAGES[lang] as Record<string, string>;
      const titles = [1, 2, 3, 4, 5, 6, 7].map(
        (n) => words[`story.ch${n}.title`] ?? words[`storymap.region.${n}`],
      );
      const { bad, longest } = await page
        .locator(".stp-title")
        .evaluate((title, titles) => {
          const card = title.closest(".story-card")!;
          const R = (s: string) =>
            card.querySelector(s)!.getBoundingClientRect();
          const bad: string[] = [];
          let longest = "",
            most = 0;
          for (const text of titles) {
            title.textContent = text;
            const range = document.createRange();
            range.selectNodeContents(title);
            const lines = [...range.getClientRects()];
            const widths = lines.map((r) => r.width);
            const wide = widths.reduce((a, b) => a + b);
            if (wide > most) [most, longest] = [wide, text];
            const { left, right } = R(".stp-window");
            if (lines.length > 2) bad.push(`${text}: ${lines.length} lines`);
            if (widths.at(-1)! < Math.max(...widths) * 0.3)
              bad.push(`${text}: ${widths.map(Math.round).join(" / ")} px`);
            if (lines.some((r) => r.left < left + 3 || r.right > right - 3))
              bad.push(`${text}: at the edge`);
            // A lead's face starts a third down its figure, under its ears.
            const leads = R(".stp-leads");
            if (lines.at(-1)!.bottom > leads.top + leads.height * 0.34)
              bad.push(`${text}: over a face`);
          }
          title.textContent = longest;
          return { bad, longest };
        }, titles);
      await snap(page, info, `story-title-${lang}`);
      expect(bad, longest).toEqual([]);
    });

  test("the title has its ink edge", async ({ page }) => {
    await lobby(page, UNDERWAY);
    const edge = await page.locator(".stp-title").evaluate((e) => {
      const s = getComputedStyle(e);
      return {
        shown: parseFloat(s.webkitTextStrokeWidth) / 2,
        order: s.paintOrder,
        ink: s.webkitTextStrokeColor,
      };
    });
    expect(edge.shown).toBeGreaterThanOrEqual(1.5);
    expect(edge.order).toBe("stroke");
    expect(edge.ink).toBe("rgb(13, 13, 15)");
  });

  test("the largest first for a keyboard too: guide, story, star", async ({
    page,
  }) => {
    await lobby(page, UNDERWAY);
    expect(
      await page
        .locator(".lobby-cards > *")
        .evaluateAll((all) =>
          all.map((e) => (e as HTMLElement).dataset.lobbyAction),
        ),
    ).toEqual(["guide", "story", "journey"]);
  });

  test("nothing on it moves by itself", async ({ page }) => {
    await lobby(page, NEXT);
    await settle(page);
    expect(
      await page
        .locator(".story-card")
        .evaluate((card) => card.getAnimations({ subtree: true }).length),
    ).toBe(0);
  });

  // A dark den and a bright one: the poster keeps its own ink edge.
  for (const den of ["space", "beach"])
    test(`in the ${den} den`, async ({ page }, info) => {
      await page.addInitScript((den) => {
        (window as any).__dens = { den, owned: [den] };
      }, den);
      await lobby(page, NEXT);
      await expect(
        page.locator(`#lobby-den[data-den="${den}"] > svg`),
      ).toHaveCount(1);
      await settle(page);
      await snap(page, info, `story-den-${den}`);
      expect(await problems(page)).toEqual([]);
    });
});
