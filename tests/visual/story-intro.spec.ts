import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { PREMIERE_FILM } from "../../apps/client/src/story/premiere/film";
import { filmComes, skipFilm } from "./premiere-skip";
import { openLobby, openPlayModes, settle, snap } from "./helpers";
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
import { layoutProblems, setInsets } from "./ui-measure";

// How the game tells of its story mode (apps/client/src/story/intro/ and
// story/premiere/; owner, 26 and 27 Dec 2026): the story first on PLAY at its
// neighbors' size, the premiere once, and the two small signs once each. The
// Lobby's card itself: story-lobby-card.spec.ts. The harness is a
// development build, where story screens are allowed; with the story off
// nothing of this is drawn (tests/unit/story-intro-off.test.ts).
/** Each chapter's title as PLAY names it: its region's name until it is in. */
const chapterTitles = (lang: Locale) => {
  const words = MESSAGES[lang] as Record<string, string>;
  return [1, 2, 3, 4, 5, 6, 7].map(
    (n) => words[`story.ch${n}.title`] ?? words[`storymap.region.${n}`],
  );
};
const rect = (page: Page, selector: string) =>
  page.locator(selector).evaluate((e) => {
    const { x, y, width, height } = e.getBoundingClientRect();
    return { x, y, width, height };
  });

/** How many pictures the film has. */
const PICTURES = PREMIERE_FILM.pages.flatMap((p) => p.panels).length;
/** For a test that lets the film play in its own time, 43 s, or opens the game
 *  twice: over 90 s in the cloud container beside other runs, 2 Jan 2027. */
const FILM_BUDGET = 240_000;
/** The film's words, picture by picture (all are laid out from the start): how
 *  far the caption is off the middle (px), its lines, and what Skip lies over. */
const filmWords = (page: Page) =>
  page.locator(".is-premiere .sc-page").evaluateAll((panels) =>
    panels.map((panel) => {
      const words = (e: Element) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        return range.getBoundingClientRect();
      };
      const caption = panel.querySelector(".sc-caption")!;
      const box = words(caption),
        skip = words(document.querySelector(".is-premiere .hold-skip")!);
      const meets = (o: DOMRect) =>
        o.left < skip.right &&
        o.right > skip.left &&
        o.top < skip.bottom &&
        o.bottom > skip.top;
      return {
        off: Math.abs(box.left + box.right - innerWidth) / 2,
        lines: Math.round(
          box.height / parseFloat(getComputedStyle(caption).lineHeight),
        ),
        underSkip: [...panel.querySelectorAll(".sc-caption, .sc-sound")]
          .filter((e) => meets(e.getBoundingClientRect()))
          .map((e) => e.textContent),
        skipInPicture:
          skip.bottom <
          panel.querySelector(".sc-panel")!.getBoundingClientRect().bottom,
      };
    }),
  );

for (const size of SIZES)
  for (const lang of size.width === 667 ? ["en", "es", "vi"] : ["en"])
    test.describe(`${size.name} ${lang}`, () => {
      test.use({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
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
        test.setTimeout(FILM_BUDGET);
        const errors = await lobby(page, BEFORE, { told: {}, lang });
        if (size.inset) await setInsets(page, size.inset);
        const film = page.locator(".story-comic.is-premiere");
        await filmComes(page);
        await snap(page, info, `premiere-film-${size.name}-${lang}`);
        // A tap on the picture, or a short one on Skip, leaves the film going.
        await film.click({ position: { x: 40, y: 200 } });
        await page.locator(".is-premiere .hold-skip").click();
        await expect(page.locator(".sp-title")).toHaveCount(0);
        await skipFilm(page);
        await settle(page);
        expect(await layoutProblems(page, size)).toEqual([]);
        await expectMarksWhole(page, `the premiere ${size.name} ${lang}`);
        await snap(page, info, `premiere-title-${size.name}-${lang}`);
        await page.locator('[data-premiere="back"]').click();
        await expect(film).toHaveCount(0);
        // The card is there, still new: they haven't been to see it.
        await expect(
          page.locator(".story-card .stp-poster .item-new"),
        ).toBeVisible();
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

  for (const [name, state, lang] of [
    ["the next chapter waits", NEXT, "en"],
    ["all of it done", DONE, "en"],
    ["all of it done, es", DONE, "es"],
    ["all of it done, vi", DONE, "vi"],
  ] as const) {
    // Chapter 2 opened since the last visit (SEEN: chapter 1); with all of
    // it played nothing is.
    const marks = state === NEXT ? 1 : 0;
    test(`PLAY: ${name}`, async ({ page }, info) => {
      await lobby(page, state, { lang });
      await openPlayModes(page);
      await settle(page);
      await expect(page.locator(".pm-card.is-story .item-new")).toHaveCount(
        marks,
      );
      await expectMarksWhole(page, name);
      await snap(page, info, `story-play-${name.replaceAll(/[ ,]+/g, "-")}`);
    });
  }

  test("PLAY's picture is fetched before PLAY opens", async ({ page }) => {
    await lobby(page, NEXT);
    await expect(page.locator(".story-card")).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .some((file) => file.name.includes("c2-scene.webp")),
        ),
      )
      .toBe(true);
  });

  // Every chapter's title, today's and the next ones', under "Ch. 1 · Stage 4".
  for (const lang of Object.keys(MESSAGES) as Locale[])
    test(`no chapter's title leaves a word alone on PLAY, ${lang}`, async ({
      page,
    }) => {
      await lobby(page, UNDERWAY, { lang });
      await openPlayModes(page);
      await settle(page);
      const alone = await page
        .locator(".is-story .pm-line > span")
        .last()
        .evaluate((line, titles) => {
          const bad: string[] = [];
          for (const title of titles) {
            line.textContent = title;
            const range = document.createRange();
            range.selectNodeContents(line);
            const widths = [...range.getClientRects()].map((r) => r.width);
            if (widths.length > 2 || widths.at(-1)! < Math.max(...widths) * 0.4)
              bad.push(`${title}: ${widths.map(Math.round).join(" / ")} px`);
          }
          return bad;
        }, chapterTitles(lang));
      expect(alone).toEqual([]);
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
    await filmComes(page);
    await skipFilm(page);
    await page.locator('[data-premiere="start"]').click();
    await expect(
      page.locator('.wt-view[data-trail-chapter="c1"]'),
    ).toBeVisible();
    await expect(film).toHaveCount(0);
  });

  test("PLAY's story card has its ground fetched while the Lobby shows", async ({
    page,
  }) => {
    const asked: string[] = [];
    page.on("request", (r) => void asked.push(r.url()));
    await lobby(page, BEFORE);
    await expect
      .poll(() => asked.some((url) => url.includes("painted/c1-scene")))
      .toBe(true);
    await expect(page.locator(".play-modes")).toHaveCount(0);
  });

  test("no premiere for a player who has begun", async ({ page }) => {
    await lobby(page, UNDERWAY, { told: {} });
    await expect(page.locator(".story-card")).toBeVisible();
    await wouldHaveCome(page);
  });

  test("the premiere waits for a party to end", async ({ page }) => {
    // Its code waits, so the party starts while it is being made.
    let asked = 0,
      comes = () => {};
    const held = new Promise<void>((r) => (comes = r));
    await page.route(/story\/premiere\/premiere\.ts/, async (route) => {
      asked++;
      await held;
      await route.continue();
    });
    await lobby(page, BEFORE, { told: {} });
    await expect.poll(() => asked).toBe(1);
    await partyOf(page, FRIENDS.slice(0, 1));
    comes();
    await wouldHaveCome(page);
    await page.evaluate(() => (window as any).__sock.fire("party", null));
    await filmComes(page);
  });

  test("a film ready late never comes over somebody choosing, but as they come back", async ({
    page,
  }) => {
    // Its code waits, as on a slow line.
    let asked = 0,
      comes = () => {};
    const held = new Promise<void>((r) => (comes = r));
    await page.route(/story\/premiere\/premiere\.ts/, async (route) => {
      asked++;
      await held;
      await route.continue();
    });
    await lobby(page, BEFORE, { told: {} });
    await expect.poll(() => asked, { timeout: 30_000 }).toBe(1);
    await page.locator("#lobby-play").click();
    await expect(page.locator(".play-modes")).toBeVisible();
    comes();
    await wouldHaveCome(page);
    await expect(page.locator(".play-modes")).toBeVisible();
    await page.keyboard.press("Escape");
    await filmComes(page);
  });

  test("with Reduce motion the film's panels stand still", async ({
    page,
  }, info) => {
    await page.addInitScript(() =>
      localStorage.setItem("ea-reduce-motion", "on"),
    );
    await lobby(page, BEFORE, { told: {} });
    const film = page.locator(".is-premiere");
    await filmComes(page);
    await expect(film).not.toHaveClass(/is-moving/);
    for (let n = 1; n <= PICTURES; n++) {
      await expect(
        page.locator(`.sc-page:nth-child(${n}).is-current`),
      ).toBeVisible({ timeout: 15_000 });
      await page.waitForTimeout(700);
      // (The film lets go of its pictures behind it: never of these.)
      const figures = page.locator(".sc-page.is-current canvas.sc-actor");
      expect(
        await figures.evaluateAll(
          (all: HTMLCanvasElement[]) => all.filter((c) => !c.width).length,
        ),
        `figures without a picture, in picture ${n}`,
      ).toBe(0);
      await snap(page, info, `premiere-still-${n}`);
    }
    // It ends on its title by itself.
    await expect(page.locator(".sp-title")).toBeVisible({ timeout: 15_000 });
    await page.keyboard.press("Escape");
    await expect(film).toHaveCount(0);
  });

  // A comic on Low graphics shows each panel as it ends. A film that did
  // would have you startled before there is anything to be startled by.
  test("on Low graphics the film's cast still acts in its time", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
    await lobby(page, BEFORE, { told: {} });
    await filmComes(page);
    await expect(
      page.locator(".is-premiere .sc-page.is-current .is-rigged.is-live"),
    ).toBeVisible({ timeout: 15_000 });
  });

  for (const size of SIZES)
    for (const lang of ["es", "vi", "ja"] as const)
      test(`the film's words are centered on one line, clear of Skip (${size.name}, ${lang})`, async ({
        page,
      }, info) => {
        await page.setViewportSize(size);
        await lobby(page, BEFORE, { told: {}, lang });
        if (size.inset) await setInsets(page, size.inset);
        await filmComes(page);
        const pictures = await filmWords(page);
        expect(pictures).toHaveLength(PICTURES);
        pictures.forEach(({ off, lines, underSkip, skipInPicture }, i) => {
          const picture = `picture ${i + 1}`;
          expect(off, picture).toBeLessThan(2);
          expect(lines, picture).toBe(1);
          expect(underSkip, picture).toEqual([]);
          expect(skipInPicture, picture).toBe(true);
        });
        await snap(page, info, `premiere-words-${size.name}-${lang}`);
      });

  test("the film moves through its pictures to its title", async ({
    page,
  }, info) => {
    test.setTimeout(FILM_BUDGET);
    await lobby(page, BEFORE, { told: {} });
    await filmComes(page);
    // Whoever stands in a panel is in it as the film begins: every one is
    // built before it shows.
    expect(
      await page
        .locator(".is-premiere .sc-page")
        .evaluateAll((pages) =>
          pages.map((p) => p.querySelectorAll("canvas.sc-actor").length),
        ),
    ).toEqual(
      PREMIERE_FILM.pages.map(({ panels }) =>
        panels.reduce((n, panel) => n + panel.actors.length, 0),
      ),
    );
    for (let n = 1; n <= PICTURES; n++) {
      await expect(
        page.locator(`.sc-page:nth-child(${n}).is-current`),
      ).toBeVisible({ timeout: 15_000 });
      await page.waitForTimeout(2500);
      await snap(page, info, `premiere-moving-${n}`);
    }
    await expect(page.locator(".sp-title")).toBeVisible({ timeout: 15_000 });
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
