import { expect, test, type Page } from "@playwright/test";
import type { StoryState } from "../../packages/shared/src/story/progress";
import { openLobby, openPlayModes, settle, skipTour, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { partyOf } from "./party-joins";
import { alreadyTold, mainStages, storyAfter, storyIs } from "./story-told";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";

// How the game tells of its story mode (apps/client/src/story/intro/ and
// story/premiere/; owner, 26 and 27 Dec 2026): the card under the Journey's
// star at the star's own size, the story first on PLAY at its neighbors' size,
// the premiere once, and the two small signs once each. The harness is a
// development build, where story screens are allowed; with the story off
// nothing of this is drawn (tests/unit/story-intro-off.test.ts).
type Size = {
  name: string;
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
};
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    inset: ISLAND,
  },
  { name: "1024x768", width: 1024, height: 768, phone: true },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];
const FRIENDS = [
  ["33333333-3333-4333-8333-333333333333", "Pal", "tidefin"],
  ["66666666-6666-4666-8666-666666666666", "Bo", "lumoth"],
  ["77777777-7777-4777-8777-777777777777", "Rae", "cindrake"],
].map(([id, name, character]) => ({ id, name, character }));

const BEFORE = storyAfter(0),
  UNDERWAY = storyAfter(3),
  NEXT = storyAfter(mainStages("c1")),
  DONE = storyAfter(mainStages("c1"), mainStages("c2"));
const SEEN = { premiere: true, quip: true, visited: 1 };

async function lobby(
  page: Page,
  state: StoryState | undefined,
  { told = SEEN as Record<string, unknown>, lang = "en" } = {},
) {
  await skipTour(page);
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  if (state) await storyIs(page, state);
  await alreadyTold(page, told);
  return openLobby(page);
}
const rect = (page: Page, selector: string) =>
  page.locator(selector).evaluate((e) => {
    const { x, y, width, height } = e.getBoundingClientRect();
    return { x, y, width, height };
  });

/** The sides on which the card's words come within 2 px of its box or its
 *  picture; and a word broken over two lines. */
const wordsTight = (page: Page) =>
  page.locator(".story-card").evaluate((card) => {
    const R = (e: Element) => e.getBoundingClientRect();
    // The words themselves: a wrapped line's box is as wide as its parent.
    const drawn = [
      ...card.querySelectorAll(".story-card-words :is(b, i)"),
    ].flatMap((e) => {
      const range = document.createRange();
      range.selectNodeContents(e);
      return [...range.getClientRects()];
    });
    const words = {
      left: Math.min(...drawn.map((r) => r.left)),
      right: Math.max(...drawn.map((r) => r.right)),
      top: Math.min(...drawn.map((r) => r.top)),
      bottom: Math.max(...drawn.map((r) => r.bottom)),
    };
    const box = R(card),
      border = 3;
    const room = {
      left: words.left - R(card.querySelector(".sw-window")!).right,
      right: box.right - border - words.right,
      top: words.top - box.top - border,
      bottom: box.bottom - border - words.bottom,
    };
    const tight = Object.entries(room)
      .filter(([, px]) => px < 2)
      .map(([side, px]) => `${side}: ${px.toFixed(1)} px`);
    const b = card.querySelector("b")!;
    const lines = Math.round(
      R(b).height / parseFloat(getComputedStyle(b).lineHeight),
    );
    if (lines > b.textContent!.split(" ").length)
      tight.push(`"${b.textContent}" broken over ${lines} lines`);
    return tight;
  });

for (const size of SIZES)
  for (const lang of size.width === 667 ? ["en", "es", "vi"] : ["en"])
    test.describe(`${size.name} ${lang}`, () => {
      test.use({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });

      test("the Lobby's card is the star's size, right under it", async ({
        page,
      }, info) => {
        await lobby(page, UNDERWAY, { lang });
        if (size.inset) await setInsets(page, size.inset);
        const card = page.locator(".story-card");
        await expect(card).toBeVisible();
        for (const friends of [0, 1, 2, 3]) {
          if (friends) await partyOf(page, FRIENDS.slice(0, friends));
          await settle(page);
          const star = await rect(page, ".lobby-star"),
            at = await rect(page, ".story-card");
          expect(at.width).toBeCloseTo(star.width, 1);
          expect(at.height).toBeCloseTo(star.height, 1);
          expect(at.x + at.width).toBeCloseTo(star.x + star.width, 0);
          expect(at.y - (star.y + star.height)).toBeCloseTo(12, 0);
          expect(at.height).toBeGreaterThanOrEqual(44);
          expect(await wordsTight(page), `${friends + 1} here`).toEqual([]);
          await snap(page, info, `story-card-${size.name}-${lang}-${friends}`);
        }
      });

      test("PLAY lists the story first, five cards of one size", async ({
        page,
      }, info) => {
        await lobby(page, UNDERWAY, { lang });
        if (size.inset) await setInsets(page, size.inset);
        await openPlayModes(page);
        await settle(page);
        const cards = await page.locator(".pm-card").evaluateAll((all) =>
          all.map((c) => {
            const box = (part?: string) =>
              (part ? c.querySelector(part)! : c).getBoundingClientRect();
            return {
              id: (c as HTMLElement).dataset.play,
              left: box().left,
              right: box().right,
              // Its size, its picture's, and where its name, tags and line
              // start: the same on all five.
              shared: [
                box().width,
                box().height,
                box(".pm-art").height,
                box(".pm-name").top,
                box(".pm-tags").top,
                box(".pm-line").top,
              ],
            };
          }),
        );
        expect(cards.map((c) => c.id)).toEqual([
          "story",
          "quick",
          "teams",
          "ffa",
          "roulette",
        ]);
        const gap = cards[1].left - cards[0].right;
        for (const [i, card] of cards.entries()) {
          card.shared.forEach((px, n) =>
            expect(px, `${card.id} ${n}`).toBeCloseTo(cards[0].shared[n], 0),
          );
          if (i) expect(card.left - cards[i - 1].right).toBeCloseTo(gap, 0);
        }
        const tiles = await page
          .locator(".pm-more button.pm-tile")
          .evaluateAll((all) =>
            all.map((e) => Math.round(e.getBoundingClientRect().width)),
          );
        expect(tiles).toHaveLength(3);
        expect(Math.max(...tiles) - Math.min(...tiles)).toBeLessThan(2);
        // Every chip keeps off its card's edge.
        const chips = await page
          .locator(".pm-tags i:visible")
          .evaluateAll((all) =>
            all.map((i) => ({
              chip: i.textContent,
              room:
                i.closest(".pm-card")!.getBoundingClientRect().right -
                i.getBoundingClientRect().right,
            })),
          );
        expect(chips.filter((c) => c.room < 6)).toEqual([]);
        expect(await layoutProblems(page, size)).toEqual([]);
        await expectMarksWhole(page, `PLAY ${size.name} ${lang}`);
        await snap(page, info, `story-play-${size.name}-${lang}`);
      });

      test("the premiere plays once, then its title", async ({
        page,
      }, info) => {
        const errors = await lobby(page, BEFORE, { told: {}, lang });
        if (size.inset) await setInsets(page, size.inset);
        const film = page.locator(".story-comic.is-premiere");
        await expect(film).toBeVisible({ timeout: 30_000 });
        await snap(page, info, `premiere-film-${size.name}-${lang}`);
        await film.click({ position: { x: 40, y: 200 } });
        await expect(page.locator(".sp-title")).toBeVisible();
        await settle(page);
        expect(await layoutProblems(page, size)).toEqual([]);
        await expectMarksWhole(page, `the premiere ${size.name} ${lang}`);
        await snap(page, info, `premiere-title-${size.name}-${lang}`);
        await page.locator('[data-premiere="lobby"]').click();
        await expect(film).toHaveCount(0);
        // The card is there, still new: they haven't been to see it.
        await expect(page.locator(".story-card .item-new")).toBeVisible();
        expect(await wordsTight(page)).toEqual([]);
        await page.waitForTimeout(500);
        await snap(page, info, `story-card-new-${size.name}-${lang}`);
        await openLobby(page);
        await expect(page.locator(".story-card")).toBeVisible();
        await page.waitForTimeout(4000);
        await expect(film).toHaveCount(0);
        expect(errors).toEqual([]);
      });
    });

test.describe("a phone", () => {
  test.use({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  /** Long enough for the premiere to be made and shown on a slow runner. */
  const wouldHaveCome = async (page: Page) => {
    await page.waitForTimeout(6000);
    await expect(page.locator(".is-premiere")).toHaveCount(0);
  };

  for (const [name, state, word, stars] of [
    ["the next chapter waits", NEXT, "Ch. 2", "21"],
    ["all of it done", DONE, "Ch. 2", undefined],
  ] as const) {
    // Chapter 2 opened since the last visit (SEEN: chapter 1); with all of
    // it played nothing is.
    const marks = state === NEXT ? 1 : 0;
    test(`the card and PLAY: ${name}`, async ({ page }, info) => {
      await lobby(page, state);
      const card = page.locator(".story-card");
      await expect(card.locator("b")).toHaveText(word);
      if (stars) await expect(card.locator("i")).toHaveText(stars);
      await expect(card.locator(".item-new")).toHaveCount(marks);
      await settle(page);
      await snap(page, info, `story-card-${name.replaceAll(" ", "-")}`);
      await openPlayModes(page);
      await settle(page);
      await expect(page.locator(".pm-card.is-story .item-new")).toHaveCount(
        marks,
      );
      await expectMarksWhole(page, name);
      await snap(page, info, `story-play-${name.replaceAll(" ", "-")}`);
    });
  }

  for (const lang of ["zh-Hans", "ja", "ko"])
    test(`the card's words fit in ${lang}`, async ({ page }, info) => {
      await lobby(page, UNDERWAY, { lang });
      await expect(page.locator(".story-card")).toBeVisible();
      await settle(page);
      expect(await wordsTight(page)).toEqual([]);
      await expectMarksWhole(page, `the Lobby ${lang}`);
      await snap(page, info, `story-card-667x375-${lang}`);
    });

  test("a tap on the card opens its chapter's trail, and the mark goes", async ({
    page,
  }) => {
    await lobby(page, NEXT);
    await page.locator(".story-card").click();
    await expect(
      page.locator('.wt-view[data-trail-chapter="c2"]'),
    ).toBeVisible();
    await page.locator("[data-wm-back]").first().click();
    await page.locator("[data-wm-leave]").first().click();
    await expect(page.locator(".wm-screen")).toHaveCount(0);
    await expect(page.locator(".story-card")).toBeVisible();
    await expect(page.locator(".story-card .item-new")).toHaveCount(0);
  });

  test("Start chapter 1 goes to its trail", async ({ page }) => {
    await lobby(page, BEFORE, { told: {} });
    const film = page.locator(".is-premiere");
    await expect(film).toBeVisible({ timeout: 30_000 });
    await film.click({ position: { x: 40, y: 200 } });
    await page.locator('[data-premiere="start"]').click();
    await expect(
      page.locator('.wt-view[data-trail-chapter="c1"]'),
    ).toBeVisible();
    await expect(film).toHaveCount(0);
  });

  test("no premiere for a player who has begun", async ({ page }) => {
    await lobby(page, UNDERWAY, { told: {} });
    await expect(page.locator(".story-card")).toBeVisible();
    await wouldHaveCome(page);
  });

  test("the premiere waits for a party to end", async ({ page }) => {
    // Its code comes slowly, so the party starts while it is being made.
    let asked = 0;
    await page.route(/story\/premiere\/premiere\.ts/, async (route) => {
      asked++;
      await new Promise((r) => setTimeout(r, 4000));
      await route.continue();
    });
    await lobby(page, BEFORE, { told: {} });
    await expect.poll(() => asked).toBe(1);
    await partyOf(page, FRIENDS.slice(0, 1));
    await wouldHaveCome(page);
    await page.waitForTimeout(3000);
    await expect(page.locator(".is-premiere")).toHaveCount(0);
    await page.evaluate(() => (window as any).__sock.fire("party", null));
    await expect(page.locator(".is-premiere")).toBeVisible({ timeout: 30_000 });
  });

  test("with Reduce motion the film's panels stand still", async ({
    page,
  }, info) => {
    await page.addInitScript(() =>
      localStorage.setItem("ea-reduce-motion", "on"),
    );
    await lobby(page, BEFORE, { told: {} });
    const film = page.locator(".is-premiere");
    await expect(film).toBeVisible({ timeout: 30_000 });
    await expect(film).not.toHaveClass(/is-moving/);
    for (const n of [1, 2, 3]) {
      await expect(
        page.locator(`.sc-page:nth-child(${n}).is-current`),
      ).toBeVisible();
      await page.waitForTimeout(700);
      await snap(page, info, `premiere-still-${n}`);
    }
    // It ends on its title by itself.
    await expect(page.locator(".sp-title")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(film).toHaveCount(0);
  });

  test("the film moves through its three panels to its title", async ({
    page,
  }, info) => {
    await lobby(page, BEFORE, { told: {} });
    await expect(page.locator(".is-premiere")).toBeVisible({ timeout: 30_000 });
    for (const n of [1, 2, 3]) {
      await expect(
        page.locator(`.sc-page:nth-child(${n}).is-current`),
      ).toBeVisible();
      await page.waitForTimeout(n === 2 ? 2500 : 1300);
      await snap(page, info, `premiere-moving-${n}`);
    }
    await expect(page.locator(".sp-title")).toBeVisible();
  });

  test("no premiere on a link to a room", async ({ page }) => {
    await page.addInitScript(() =>
      history.replaceState(null, "", "?room=ABCDEF"),
    );
    await lobby(page, BEFORE, { told: {} });
    await wouldHaveCome(page);
  });

  test("the fighter says its line once", async ({ page }, info) => {
    await lobby(page, BEFORE, { told: { premiere: true } });
    await expect(page.locator(".story-card")).toBeVisible();
    const line = "Did you hear that? One note's so off-key.";
    await page.locator("#lobby-fighter-tap").click();
    await expect(page.getByText(line)).toBeVisible();
    await snap(page, info, "story-quip");
    // The next tap brings a quip of its own.
    await page.locator("#lobby-fighter-tap").click();
    await expect(page.getByText(line)).toHaveCount(0);
  });

  test("with no story for this player the Lobby and PLAY hold nothing of it", async ({
    page,
  }) => {
    await lobby(page, undefined);
    await expect(page.locator(".lobby-star")).toBeVisible();
    await wouldHaveCome(page);
    await expect(page.locator(".story-card")).toHaveCount(0);
  });
});
