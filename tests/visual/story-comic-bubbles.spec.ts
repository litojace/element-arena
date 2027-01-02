import { expect, test, type Page } from "@playwright/test";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type {
  Comic,
  ComicActor,
  ComicBubble,
} from "../../apps/client/src/story/comic/comic-types";
import { DOUBLE_TAP_MS } from "../../apps/client/src/story/press-guard";
import {
  checkEveryPage,
  label,
  openComic,
  openOver,
  showWholePage,
  stepOnce,
  type Size,
} from "./comic-reading";
import { hiddenOnTheWay, shotAt } from "./comic-on-the-way";
import { countCalls } from "./function-calls";
import { askReducedMotion } from "./helpers";

// The comics' speech bubbles (owner, 22 Dec: "chuyên nghiệp và gọn đẹp như
// manga ... đừng thô quá"), every kind of them, in a comic of the test's
// own: no chapter's layout can hide a case. What is held on every page, in
// comic-bubble-problems.ts: words inside their paper, a tail that ends at
// its own speaker, no face covered, read in the order said.
type Said = Omit<ComicBubble, "left" | "right" | "top"> &
  Partial<Pick<ComicBubble, "left" | "right" | "top">>;
const SPOTS = {
  wombolder: { x: 20, bottom: 6, height: 34 },
  cragmuff: { x: 52, bottom: 6, height: 44 },
  plod: { x: 82, bottom: 6, height: 26 },
} as const;
const cast = (...who: (keyof typeof SPOTS)[]) =>
  who.map((one): ComicActor => ({
    who: one,
    pose: "idle",
    facing: one === "wombolder" ? "right" : "left",
    spot: SPOTS[one],
  }));
const page = (id: string, actors: ComicActor[], ...said: Said[]) => ({
  id,
  panels: [
    {
      backdrop: "arena-day" as const,
      width: 1,
      ms: 3000,
      actors,
      bubbles: said.map((b) => ({ left: 2, right: 40, top: 8, ...b })),
    },
  ],
});
const wombolder = (more: Omit<Said, "who">): Said => ({
  who: "wombolder",
  ...more,
});
const FACE = "story.ch1.goodWhile.withYourFace";
const EVERYONE = "story.ch1.goodWhile.everyone";
const BRING_IT = "story.ch1.opening.bringIt";
const NO = "story.ch1.goAway.no";
/** When the second of two comes in, and when a brief one goes. */
const SECOND_AT = 1500;
const UNTIL = 1200;
/** When the last bubble of the page that asks something comes in. */
const LAST_AT = 4000;

const BUBBLES: Comic = {
  id: "test.bubbles",
  place: { before: "t1" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.goodWhile.title",
  pages: [
    page(
      "joined",
      cast("wombolder"),
      wombolder({ line: FACE, at: 300 }),
      wombolder({ line: EVERYONE, at: SECOND_AT }),
    ),
    page(
      "shout-then-speech",
      cast("wombolder", "plod"),
      wombolder({ line: BRING_IT, voice: "shout" }),
      wombolder({ line: "story.ch1.opening.premise" }),
    ),
    page(
      "whisper-and-small",
      cast("wombolder", "plod"),
      wombolder({ line: "story.ch1.sprout.probably", voice: "whisper" }),
      { who: "plod", line: NO, voice: "small", left: 60, right: 3 },
    ),
    // A Keeper's lines are grand by themselves.
    page(
      "three-speak",
      cast("wombolder", "cragmuff", "plod"),
      wombolder({ line: BRING_IT }),
      { who: "cragmuff", line: "story.ch1.goAway.goAway", left: 30 },
      {
        who: "plod",
        line: "story.ch1.opening.rockOkay",
        left: 60,
        right: 3,
      },
    ),
    page("in-one-breath", cast("wombolder", "cragmuff"), {
      who: "wombolder",
      with: "cragmuff",
      line: BRING_IT,
      voice: "shout",
    }),
    page("from-outside", cast("cragmuff"), {
      who: "acorn",
      offstage: "left",
      line: EVERYONE,
    }),
    // An Echo of the speaker is listed first.
    page(
      "beside-an-echo",
      [
        { ...cast("wombolder")[0], echo: true, spot: SPOTS.cragmuff },
        ...cast("wombolder"),
      ],
      wombolder({ line: FACE }),
    ),
    // A turtle, whose head is at the other end once it has turned.
    page(
      "turned-round",
      [
        {
          who: "plod",
          pose: "idle",
          facing: "right",
          turns: [{ at: 200, facing: "left" }],
          spot: { x: 50, bottom: 6, height: 40 },
        },
      ],
      { who: "plod", line: NO },
    ),
    // One who goes before the panel ends.
    page(
      "gone",
      [
        ...cast("cragmuff"),
        { ...cast("wombolder")[0], leaves: { at: 2200, ms: 100 } },
      ],
      wombolder({ line: BRING_IT, until: 1800 }),
    ),
    page(
      "brief",
      cast("wombolder"),
      wombolder({ line: BRING_IT, until: UNTIL }),
    ),
    {
      ...page(
        "asks",
        cast("wombolder"),
        wombolder({ line: FACE }),
        wombolder({ line: EVERYONE, at: LAST_AT }),
      ),
      replies: [
        { id: "yes", line: "story.ch1.opening.rockOkay" },
        { id: "no", line: BRING_IT },
      ],
    },
    page("answered", cast("wombolder"), wombolder({ line: EVERYONE })),
  ],
};
const PHONE: Size = { width: 667, height: 375, phone: true };
const SIZES: Size[] = [PHONE, { width: 1440, height: 900, phone: false }];

for (const size of SIZES)
  for (const lang of ["vi", "es", "ja"] as const)
    test(`every kind of bubble in ${lang} at ${label(size)}`, async ({
      browser,
    }, info) => {
      // (On CI a minute at desktop size on a quick runner, over a minute and
      // a half on a slow one.)
      test.setTimeout(240_000);
      const { context, page } = await openComic(browser, BUBBLES, lang, size);
      try {
        const name = `bubbles-${lang}-${label(size)}`;
        const pages = await checkEveryPage(page, name, size, { info });
        expect(pages).toEqual(BUBBLES.pages.map((p) => p.id));
      } finally {
        await context.close();
      }
    });

/** The comic's current panel with its motion held at `ms`: how solid each
 *  bubble's words are, how solid the first one's tail, and its size. */
const heldAt = (page: Page, ms: number) =>
  page
    .locator(".story-comic .sc-page.is-current .sc-panel")
    .evaluate((panel, ms) => {
      for (const a of panel.getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = ms;
      }
      const solid = (e: Element) => Number(getComputedStyle(e).opacity);
      return {
        words: [...panel.querySelectorAll(".sc-bubble")].map(solid),
        paper: [...panel.querySelectorAll(".sc-part.is-paper")].map(solid),
        tail: solid(panel.querySelector(".sc-part.is-paper .sc-tail")!),
        size: new DOMMatrix(
          getComputedStyle(panel.querySelector(".sc-part")!).transform,
        ).a,
      };
    }, ms);
const turnTo = async (page: Page, id: string) => {
  const comic = page.locator(".story-comic");
  while ((await comic.getAttribute("data-page")) !== id)
    await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
};

test("a tail goes to the real one, not their Echo, to a head that has turned, and where one stood", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, BUBBLES, "en", PHONE);
  /** Where the tail's far end is across an actor's picture: 0 its left. */
  const across = (actor: number) =>
    page
      .locator(".story-comic .sc-page.is-current .sc-panel")
      .evaluate((panel, actor) => {
        const figure = panel
          .querySelector(`canvas.sc-actor[data-actor="${actor}"]`)!
          .getBoundingClientRect();
        const tail = panel.querySelector<SVGPathElement>(".sc-tail")!;
        const points = Array.from({ length: 200 }, (_, i) =>
          tail.getPointAtLength((tail.getTotalLength() * i) / 199),
        );
        const tip = points.reduce((low, p) => (p.y > low.y ? p : low));
        const frame = panel.getBoundingClientRect();
        const x = tip.x + frame.x + panel.clientLeft;
        return (x - figure.x) / figure.width;
      }, actor);
  try {
    await turnTo(page, "beside-an-echo");
    const real = await across(1);
    expect(real).toBeGreaterThan(-0.1);
    expect(real).toBeLessThan(1.1);
    await turnTo(page, "turned-round");
    expect(await across(0)).toBeLessThan(0.45);
    await turnTo(page, "gone");
    const stood = await across(1);
    expect(stood).toBeGreaterThan(-0.1);
    expect(stood).toBeLessThan(1.1);
  } finally {
    await context.close();
  }
});

// 2.0's snail, 29 Dec: its face is low, its eyes are high up on stalks, and
// a tail on its way down to the face ran across them.
test("a tail stops at its speaker's crown, never across it", async ({
  browser,
}) => {
  const gray = COMICS.find((c) => c.id === "ch5.gray")!;
  const comic: Comic = {
    ...gray,
    pages: gray.pages.filter((p) => p.id === "favorite-rock"),
  };
  const { context, page: tab } = await openComic(browser, comic, "en", PHONE);
  try {
    await heldAt(tab, 8000);
    const onCrown = await tab
      .locator(".story-comic .sc-page.is-current .sc-panel")
      .evaluate((panel) => {
        const figure = panel.querySelector<HTMLCanvasElement>(
          '.sc-actor[data-who="prismell"]',
        )!;
        const paint = figure.getContext("2d")!;
        const at = figure.getBoundingClientRect();
        const crown = JSON.parse(figure.dataset.crown!);
        const frame = panel.getBoundingClientRect();
        const tails = [...panel.querySelectorAll<SVGPathElement>(".sc-tail")];
        const { width, height } = figure;
        const { data } = paint.getImageData(0, 0, width, height);
        let covered = 0;
        for (
          let y = Math.ceil(crown.top * height);
          y < crown.bottom * height;
          y++
        )
          for (
            let x = Math.ceil(crown.left * width);
            x < crown.right * width;
            x++
          )
            if (
              data[(y * width + x) * 4 + 3] > 128 &&
              tails.some((tail) =>
                tail.isPointInFill(
                  new DOMPoint(
                    at.x + (x / width) * at.width - frame.x - panel.clientLeft,
                    at.y + (y / height) * at.height - frame.y - panel.clientTop,
                  ),
                ),
              )
            )
              covered++;
        return covered;
      });
    expect(onCrown).toBe(0);
  } finally {
    await context.close();
  }
});

// The finale's ring, 23 Dec: with the camera guessed slower than it is, a
// head that shows was called hidden.
test("the check of who is hidden knows where the camera is", async ({
  browser,
}) => {
  const [first] = page("pulls-back", cast("cragmuff"), {
    who: "cragmuff",
    line: FACE,
  }).panels;
  const panel = {
    ...first,
    camera: {
      from: { x: 4, y: -10, zoom: 1.4 },
      to: { x: 0, y: 0, zoom: 1 },
      ms: 3000,
    },
  };
  const comic: Comic = {
    ...BUBBLES,
    id: "test.camera",
    pages: [{ id: "pulls-back", panels: [panel] }],
  };
  const { context, page: tab } = await openComic(browser, comic, "en", PHONE);
  try {
    for (const ms of [500, 1100, 2000, 3000]) {
      await heldAt(tab, ms);
      const real = await tab
        .locator(".story-comic .is-current .sc-shot")
        .evaluate((shot: HTMLElement) => {
          const { a, e, f } = new DOMMatrix(getComputedStyle(shot).transform);
          return {
            zoom: a,
            x: (e / shot.offsetWidth) * 100,
            y: (f / shot.offsetHeight) * 100,
          };
        });
      const said = shotAt(panel, ms);
      for (const part of ["zoom", "x", "y"] as const)
        expect(said[part], `${part} at ${ms} ms`).toBeCloseTo(real[part], 1);
    }
  } finally {
    await context.close();
  }
});

// The finale's road, 23 Dec: fourteen dark shapes behind the cast sent the
// bubbles over whoever stood in the light, on tails right across them.
test("a dark crowd in the scenery is no reason to stand far off", async ({
  browser,
}) => {
  const crowd = Array.from({ length: 12 }, (_, i): ComicActor => ({
    who: "wombolder",
    pose: "idle",
    facing: "right",
    layer: "mid",
    silhouette: true,
    noShadow: true,
    spot: { x: 4 + i * 8, bottom: 30, height: 60 },
  }));
  const comic: Comic = {
    ...BUBBLES,
    id: "test.crowd",
    pages: [
      page("crowd", [...crowd, ...cast("cragmuff")], {
        who: "cragmuff",
        line: EVERYONE,
        left: 30,
      }),
      page("alone", cast("cragmuff"), {
        who: "cragmuff",
        line: EVERYONE,
        left: 30,
      }),
    ],
  };
  const { context, page: tab } = await openComic(browser, comic, "en", PHONE);
  const middle = async () => {
    await showWholePage(tab);
    const at = await tab
      .locator(".story-comic .sc-page.is-current .sc-bubble")
      .boundingBox();
    return { x: at!.x + at!.width / 2, y: at!.y + at!.height / 2 };
  };
  try {
    const crowded = await middle();
    await turnTo(tab, "alone");
    const alone = await middle();
    expect(Math.hypot(crowded.x - alone.x, crowded.y - alone.y)).toBeLessThan(
      20,
    );
  } finally {
    await context.close();
  }
});

// Chapter 2's pearls, 22 Dec: Coral's bubble hid half of Tidefin's face for
// five seconds, till Tidefin ran past; the page at rest showed nothing.
test("the check of a page finds a face a bubble hides on its way", async ({
  browser,
}) => {
  /** Wombolder waits up on the left, under Cragmuff's bubble, then runs. */
  const waits = (goesAt: number): ComicActor => ({
    who: "wombolder",
    pose: "idle",
    facing: "right",
    begins: { x: -60, up: 40 },
    legs: [{ at: goesAt, ms: 200, to: { x: 0, up: 0 } }],
    spot: { x: 84, bottom: 6, height: 40 },
  });
  const cragmuff = {
    ...cast("cragmuff")[0],
    spot: { ...SPOTS.cragmuff, x: 20 },
  };
  const comic: Comic = {
    ...BUBBLES,
    id: "test.on-the-way",
    pages: [2500, 0].map((goesAt) =>
      page(`runs-at-${goesAt}`, [cragmuff, waits(goesAt)], {
        who: "cragmuff",
        line: FACE,
      }),
    ),
  };
  const { context, page: tab } = await openComic(browser, comic, "en", PHONE);
  try {
    await showWholePage(tab);
    const found = await hiddenOnTheWay(tab, comic.pages[0].panels);
    expect(found).toHaveLength(1);
    expect(found[0]).toContain(`wombolder's head is under "${FACE}"`);
    await turnTo(tab, "runs-at-0");
    await showWholePage(tab);
    expect(await hiddenOnTheWay(tab, comic.pages[1].panels)).toEqual([]);
  } finally {
    await context.close();
  }
});

test("bubbles grow in softly, hand their tail on, and go", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, BUBBLES, "en", PHONE);
  try {
    // Softly: no step of a frame or two changes much.
    let before = await heldAt(page, 299);
    expect(before.words).toEqual([0, 0]);
    expect(before.size).toBeCloseTo(0.86, 2);
    for (let ms = 320; ms <= 680; ms += 20) {
      const now = await heldAt(page, ms);
      expect(now.words[0] - before.words[0], `${ms} ms`).toBeLessThan(0.25);
      expect(now.paper[0] - before.paper[0], `${ms} ms`).toBeLessThan(0.4);
      expect(Math.abs(now.size - before.size), `${ms} ms`).toBeLessThan(0.05);
      before = now;
    }
    expect(before).toMatchObject({ words: [1, 0], tail: 1, size: 1 });
    // The first has the tail until the second comes in.
    expect(await heldAt(page, SECOND_AT - 50)).toMatchObject({
      words: [1, 0],
      tail: 1,
    });
    expect(await heldAt(page, SECOND_AT + 600)).toMatchObject({
      words: [1, 1],
      tail: 0,
    });
    // One said while its panel plays on goes again.
    await turnTo(page, "brief");
    expect((await heldAt(page, UNTIL - 50)).words).toEqual([1]);
    expect(await heldAt(page, UNTIL + 400)).toMatchObject({
      words: [0],
      paper: [0],
    });
  } finally {
    await context.close();
  }
});

// Drawn again, the papers went and came in once more, each at its own time,
// with the words left alone on the picture meanwhile (27 Dec 2026).
test("bubbles drawn again for another size or a late font stay as they were", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, BUBBLES, "en", PHONE);
  /** How much of each paper and tail shows, and whether they are new. */
  const shown = () =>
    page.evaluate(() => {
      const panel = document.querySelector(
        ".story-comic .sc-page.is-current .sc-panel",
      )!;
      const parts = [
        ...panel.querySelectorAll<SVGElement>(".sc-part, .sc-tail.is-handed"),
      ];
      const kept = parts.some((p) => p.dataset.seen);
      for (const p of parts) p.dataset.seen = "yes";
      return {
        kept,
        opacity: parts.map((p) => Number(getComputedStyle(p).opacity)),
      };
    });
  const again = {
    "a late font": () =>
      page.evaluate(
        () => void document.fonts.dispatchEvent(new Event("loadingdone")),
      ),
    "another size": () =>
      page.setViewportSize({ width: PHONE.width + 60, height: PHONE.height }),
  };
  try {
    for (const id of ["joined", "brief"]) {
      if (id !== "joined") await turnTo(page, id);
      await showWholePage(page);
      await page.waitForTimeout(400);
      const before = await shown();
      expect(before.opacity.length, id).toBeGreaterThan(1);
      for (const [why, redraw] of Object.entries(again)) {
        await redraw();
        let now = await shown();
        await expect
          .poll(async () => now.kept && (now = await shown()).kept, {
            message: `${id} is drawn again for ${why}`,
          })
          .toBe(false);
        expect(now.opacity, `${id}, ${why}`).toEqual(before.opacity);
      }
      await page.setViewportSize(PHONE);
      await page.waitForTimeout(400);
    }
  } finally {
    await context.close();
  }
});

test("replies come once the last bubble is up, or at a tap, and their room is kept", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, BUBBLES, "en", PHONE);
  const comic = page.locator(".story-comic");
  /** The replies: whether they can be pressed, and their boxes; and how much
   *  of the last bubble shows. */
  const asked = () =>
    comic.evaluate((layer) => {
      const replies = [...layer.querySelectorAll<HTMLElement>(".sc-reply")];
      const last = [
        ...layer.querySelectorAll(".sc-page.is-current .sc-bubble"),
      ].at(-1)!;
      return {
        up: replies.map((r) => getComputedStyle(r).visibility === "visible"),
        boxes: replies.map((r) => {
          const { x, y, width, height } = r.getBoundingClientRect();
          return [x, y, width, height];
        }),
        said: Number(getComputedStyle(last).opacity),
      };
    });
  try {
    await turnTo(page, "asks");
    const before = await asked();
    expect(before).toMatchObject({ up: [false, false], said: 0 });
    // Left alone, the first comes only once all is said.
    const first = await comic.evaluate(async (layer) => {
      const reply = layer.querySelector(".sc-reply")!;
      const last = [
        ...layer.querySelectorAll(".sc-page.is-current .sc-bubble"),
      ].at(-1)!;
      while (getComputedStyle(reply).visibility !== "visible")
        await new Promise(requestAnimationFrame);
      return Number(getComputedStyle(last).opacity);
    });
    expect(first).toBe(1);
    await expect.poll(async () => (await asked()).up).toEqual([true, true]);
    expect((await asked()).boxes).toEqual(before.boxes);
    // Come again, Next brings all of it at once, and no press picks for the
    // reader: the replies take one only a moment after they are seen.
    await page.locator(".sc-back").click();
    await turnTo(page, "asks");
    expect((await asked()).up).toEqual([false, false]);
    await page.waitForTimeout(DOUBLE_TAP_MS);
    const soon = await page.evaluate(() => {
      document.querySelector<HTMLElement>(".story-comic .sc-next")!.click();
      const all = document.querySelector<HTMLElement>(".sc-replies")!;
      return { inert: all.inert };
    });
    expect(soon).toEqual({ inert: true });
    expect(await asked()).toEqual({ ...before, up: [true, true], said: 1 });
    await expect(page.locator(".sc-replies")).not.toHaveAttribute("inert");
    await page.keyboard.press("ArrowRight");
    await expect(comic).toHaveAttribute("data-page", "asks");
    // Reduce motion: they wait as long.
    await page.keyboard.press("Escape");
    await askReducedMotion(page, true);
    await openOver(page, BUBBLES);
    await turnTo(page, "asks");
    const waits = () =>
      comic.evaluate((layer) =>
        [...layer.querySelectorAll(".sc-reply")].map((r) =>
          parseFloat(getComputedStyle(r).animationDelay),
        ),
      );
    const last = LAST_AT / 1000 + 0.34;
    expect(await waits()).toEqual([
      expect.closeTo(last),
      expect.closeTo(last + 0.26),
    ]);
    // Answered before: at once.
    await page.waitForTimeout(DOUBLE_TAP_MS);
    await page.locator(".story-comic .sc-next").click();
    await page.locator(".sc-reply").first().click();
    await expect(comic).toHaveAttribute("data-page", "answered");
    await page.locator(".sc-back").click();
    await expect(comic).toHaveAttribute("data-page", "asks");
    expect(await waits()).toEqual([0, 0.26]);
  } finally {
    await context.close();
  }
});

test("with Reduce motion a bubble fades in and doesn't grow", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, BUBBLES, "en", PHONE);
  try {
    await page.keyboard.press("Escape");
    await askReducedMotion(page, true);
    await openOver(page, BUBBLES);
    await expect(page.locator(".story-comic")).not.toHaveClass(/is-moving/);
    const grows = await page.locator(".story-comic").evaluate((comic) =>
      comic
        .getAnimations({ subtree: true })
        .map((a) => (a as CSSAnimation).animationName)
        .filter((name) => name === "sc-grow"),
    );
    expect(grows).toEqual([]);
  } finally {
    await context.close();
  }
});

test("a name shows at a speaker's first line, and is read on every one", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, BUBBLES, "en", PHONE);
  try {
    // (The pages after the first are placed while it is read.)
    await expect(
      page.locator(".story-comic .sc-bubble:not([style*=width])"),
    ).toHaveCount(0);
    const bubbles = await page
      .locator(".story-comic .sc-bubble")
      .evaluateAll((all) =>
        all.map((b) => ({
          who: (b as HTMLElement).dataset.who,
          aloud: b.querySelector(".sr-only")!.textContent!.split(": ")[0],
          named: b.classList.contains("is-named"),
        })),
      );
    const firsts = bubbles.filter(
      (b, i) => bubbles.findIndex((other) => other.who === b.who) === i,
    );
    expect(firsts.map((b) => [b.who, b.named])).toEqual([
      ["wombolder", true],
      ["plod", true],
      ["cragmuff", true],
      ["acorn", true],
    ]);
    // The lone speaker of the first page needs no name twice.
    expect(bubbles[1].named).toBe(false);
    expect(bubbles.map((b) => b.aloud)).toEqual([
      "Wombolder",
      "Wombolder",
      "Wombolder",
      "Wombolder",
      "Wombolder",
      "Mayor Plod",
      "Wombolder",
      "Cragmuff",
      "Mayor Plod",
      "Wombolder & Cragmuff",
      "Acorn",
      "Wombolder",
      "Mayor Plod",
      "Wombolder",
      "Wombolder",
      "Wombolder",
      "Wombolder",
      "Wombolder",
    ]);
  } finally {
    await context.close();
  }
});

// Held in calls of the bubbles' own functions, not in ms: a CI runner took
// 300 ms a panel where another took under 250 for the same code (25 Dec).
// Most calls a panel may take, about twice what it took then: to see what is
// in it (panel-map.ts), and to place and draw its bubbles (the rest).
const MOST_CALLS = { seeing: 1_400_000, placing: 600_000 };
/** Fewest steps a panel's placing is cut into: a slice ends between two. */
const FEWEST_STEPS = 300;
test("bubbles are placed once, the pages ahead in slices that leave the page its frames", async ({
  browser,
}) => {
  let work!: Awaited<ReturnType<typeof countCalls>>;
  const { context, page } = await openComic(
    browser,
    "ch1.opening",
    "vi",
    PHONE,
    {
      inLobby: async (page) => {
        work = await countCalls(page, "/story/comic/");
        await page.evaluate(() =>
          document.fonts.addEventListener("loadingdone", () =>
            performance.mark("test: fonts came in"),
          ),
        );
      },
    },
  );
  try {
    const entries = (what: string) =>
      page.evaluate(
        (what) => performance.getEntriesByName(what).map((m) => m.duration),
        what,
      );
    const spoken = await page
      .locator(".story-comic .sc-panel:has(.sc-bubble)")
      .count();
    await expect
      .poll(async () => (await entries("comic bubbles")).length, {
        timeout: 40_000, // (A wait, not a limit: a slow runner takes long.)
      })
      .toBeGreaterThanOrEqual(spoken);
    // Reading on places nothing again.
    for (let i = 0; i < 3; i++) {
      await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
      await page.waitForTimeout(700);
    }
    await work.read();
    const placings = work.calls("panel-map.ts", "mapPanel");
    // (A font that comes in late has every panel placed again, rightly.)
    const fonts = (await entries("test: fonts came in")).length;
    expect(
      placings,
      `placings of ${spoken} panels, late fonts: ${fonts}`,
    ).toBeLessThanOrEqual(spoken * (1 + fonts));

    const seeing = work.calls("panel-map.ts");
    const placing = work.calls("/bubbles/") - seeing;
    expect(seeing / placings, "calls to see a panel").toBeLessThan(
      MOST_CALLS.seeing,
    );
    expect(placing / placings, "calls to place its bubbles").toBeLessThan(
      MOST_CALLS.placing,
    );
    const steps = work.calls("comic-bubbles.ts", "fillPanel");
    expect(steps / placings, "steps a panel").toBeGreaterThan(FEWEST_STEPS);

    // (6 ms and the step it is in; the first page's are placed as it opens.)
    const slices = await entries("comic bubbles slice");
    expect(slices.length, "slices").toBeGreaterThan(2 * spoken);
    const middle = [...slices].sort((a, b) => a - b)[slices.length >> 1];
    expect(middle, `ms a slice: ${slices.map(Math.round)}`).toBeLessThan(40);
  } finally {
    await context.close();
  }
});
