import { expect, test, type Browser, type Page } from "@playwright/test";
import type {
  Comic,
  ComicActor,
} from "../../apps/client/src/story/comic/comic-types";
import { comicById } from "../../apps/client/src/story/comic/comics";
import { CHAPTER_5_NIGHT } from "../../apps/client/src/story/comic/chapters/chapter-5-night";
import { CHAPTER_7_ROOF } from "../../apps/client/src/story/comic/chapters/chapter-7-roof";
import { ECHO_ALPHA } from "../../apps/client/src/story/comic/comic-timing";
import { previously } from "../../apps/client/src/story/comic/previously";
import { openComic } from "./comic-reading";
import type { FigureAsk } from "./harness/comic-figures";

// The figures of a panel that plays, on a phone: smooth outlines (LEAD,
// 22 Dec: the champion's were in steps). A canvas skips pixels of a picture
// it draws under half its size, so no figure's art may be drawn that small:
// it is shrunk once to the size it stands at (animation/shrunk-texture.ts,
// a Keeper's in cast/page-art.ts).
/** A frame shrunk to 0.59 of what it fills has a pose's own size on top. */
const LEAST = 0.44;

/** These side by side in one panel, so many hundredths of it tall. */
const row = (
  id: string,
  cast: readonly { who: ComicActor["who"]; height: number }[],
): Comic => ({
  id,
  place: { before: "t1" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.goodWhile.title",
  pages: [
    {
      id: "cast",
      panels: [
        {
          backdrop: "arena-day",
          width: 1,
          ms: 4000,
          actors: cast.map(({ who, height }, i) => ({
            who,
            pose: "idle",
            facing: "right",
            spot: { x: (100 * (i + 0.5)) / cast.length, bottom: 8, height },
          })),
          bubbles: [],
        },
      ],
    },
  ],
});
const SMALL = row("test.small", [
  { who: "you", height: 24 },
  { who: "wombolder", height: 24 },
  { who: "acorn", height: 24 },
  { who: "cragmuff", height: 60 },
  { who: "lumiwick", height: 24 },
]);
// All seven Keepers far off, as the finale's opening has them. Only Lumiwick
// was ever shrunk, and that from the atlas its new drawing no longer used
// (29 Dec): the others' outlines were in steps wherever they stood small.
const KEEPERS = row(
  "test.keepers",
  (
    [
      "cragmuff",
      "tidelotl",
      "inkpurr",
      "snoozaku",
      "prismell",
      "lumiwick",
      "fizz",
      "crackle",
    ] as const
  ).map((who) => ({ who, height: 16 })),
);

/** The biggest each picture, and each frame of an atlas, was drawn on the
 *  playing panel's canvas, canvas px a picture px: along its longer way, for
 *  a pose may squeeze a piece the other way (a clasp gone round with its
 *  hoop, an eye that blinks). */
const drawnSizes = () => {
  const sizes = new Map<string, { name: string; size: number }>();
  const pictures = new Map<unknown, number>();
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (
    this: CanvasRenderingContext2D,
    ...a: any[]
  ) {
    if (a.length === 9 && this.canvas.classList.contains("sc-live")) {
      const m = this.getTransform();
      const size = Math.max(
        (Math.hypot(m.a, m.b) * a[7]) / a[3],
        (Math.hypot(m.c, m.d) * a[8]) / a[4],
      );
      // (A soft glow, a sparkle of 3 px: no outline to see.)
      const hasOutline =
        this.globalAlpha > 0.3 && size * Math.max(a[3], a[4]) > 4;
      if (!pictures.has(a[0])) pictures.set(a[0], pictures.size);
      const frame = [pictures.get(a[0]), a[1], a[2]].join();
      const known = sizes.get(frame);
      if (hasOutline && (!known || size > known.size))
        sizes.set(frame, {
          name: `${a[3]}×${a[4]} of ${a[0].width}×${a[0].height}`,
          size,
        });
    }
    return (draw as (...a: any[]) => void).apply(this, a);
  } as typeof draw;
  Object.assign(window, { __drawnSizes: () => [...sizes.values()] });
};

for (const [cast, comic, width, height] of [
  ["a panel's figures", SMALL, 667, 375],
  ["a panel's figures", SMALL, 844, 390],
  ["the Keepers far off", KEEPERS, 667, 375],
] as const)
  test(`${cast} are drawn from art near their size (${width}×${height})`, async ({
    browser,
  }) => {
    const { context, page } = await openComic(
      browser,
      comic,
      "en",
      { width, height, phone: true },
      { before: drawnSizes },
    );
    await expect(page.locator(".sc-panel.is-live")).toHaveCount(1);
    await page.waitForTimeout(600);
    const drawn = await page.evaluate(() =>
      (
        window as unknown as {
          __drawnSizes(): { name: string; size: number }[];
        }
      ).__drawnSizes(),
    );
    // Many parts a figure, or nothing was read.
    expect(drawn.length).toBeGreaterThan(20);
    expect(drawn.filter((d) => d.size < LEAST)).toEqual([]);
    await context.close();
  });

// Their stills were hidden for live figures that never came: on Low
// graphics no panel had anyone in it, only their shadows (22 Dec).
const MEMORY: Comic = {
  ...SMALL,
  id: "test.memory",
  pages: [
    previously(SMALL, "cast", { caption: "story.ch1.oneNight.hummedBack" }),
  ],
};
for (const [name, comic, before] of [
  ["on Low graphics", SMALL, () => localStorage.setItem("ea-graphics", "low")],
  ["in a still of an earlier panel", MEMORY, undefined],
] as const)
  test(`${name} a panel's figures are its stills`, async ({ browser }) => {
    const { context, page } = await openComic(
      browser,
      comic,
      "en",
      { width: 667, height: 375, phone: true },
      { before },
    );
    await page.waitForTimeout(800);
    await expect(page.locator(".sc-panel.is-playing")).toHaveCount(1);
    await expect(page.locator(".sc-live")).toHaveCount(0);
    const stills = page.locator(".sc-panel.is-playing .sc-actor");
    await expect(stills).toHaveCount(SMALL.pages[0].panels[0].actors.length);
    for (const still of await stills.all()) await expect(still).toBeVisible();
    await context.close();
  });

// Far up in an orange sky its orange arms were lost (22 Dec): there it has a
// dark edge, and phones that show only the stills have it too.
const FAR_OFF: Comic = {
  ...SMALL,
  id: "test.far-off",
  pages: [
    {
      id: "sky",
      panels: [
        {
          ...SMALL.pages[0].panels[0],
          actors: [undefined, true as const].map((edged, i) => ({
            who: "lumiwick",
            pose: "idle",
            edged,
            spot: { x: 30 + 40 * i, bottom: 50, height: 12 },
          })),
        },
      ],
    },
  ],
};
test("a far Lumiwick's still has a dark edge if it asks for one", async ({
  browser,
}) => {
  const { context, page } = await openComic(
    browser,
    FAR_OFF,
    "en",
    { width: 667, height: 375, phone: true },
    { before: () => localStorage.setItem("ea-graphics", "low") },
  );
  const stills = page.locator(".sc-panel.is-playing .sc-actor");
  await expect(stills).toHaveCount(2);
  const [plain, edged] = await stills.evaluateAll((all) =>
    (all as HTMLCanvasElement[]).map((still) => {
      const { data } = still
        .getContext("2d")!
        .getImageData(0, 0, still.width, still.height);
      let dark = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i + 3] > 200 && data[i] < 110 && data[i + 1] < 60) dark++;
      return dark;
    }),
  );
  // (It has an ink outline of its own, too thin to see from there.)
  expect(edged).toBeGreaterThan(plain * 1.5);
  await context.close();
});

/** A comic on Low graphics, whose cast are stills, its open panel's fades held
 *  at a moment of the panel, whatever the machine's pace. */
async function openStills(browser: Browser, comic: string | Comic) {
  const { context, page } = await openComic(
    browser,
    comic,
    "en",
    { width: 667, height: 375, phone: true },
    { before: () => localStorage.setItem("ea-graphics", "low") },
  );
  const fading = (what: string) =>
    page.locator(`.sc-panel.is-playing ${what}.is-fading`);
  await expect(page.locator(".sc-panel.is-playing")).toHaveCount(1);
  return {
    context,
    holdAt: (ms: number) =>
      fading("").evaluateAll((all, ms) => {
        for (const a of all.flatMap((e) => e.getAnimations())) {
          a.pause();
          a.currentTime = ms;
        }
      }, ms),
    /** How much is there of each that fades, in the cast's order. */
    seen: (what: string) =>
      fading(what).evaluateAll((all) =>
        all.map((e) => Number(getComputedStyle(e).opacity)),
      ),
  };
}

// "Any words for the old one?" was asked of nobody there: on Low graphics the
// cast are stills of how the panel ends, and by then the old champion has left.
test("on Low graphics a figure a line speaks of is there until it leaves", async ({
  browser,
}) => {
  const { context, holdAt, seen } = await openStills(browser, "ch1.rumpWon");
  await holdAt(3000);
  expect((await seen(".sc-actor"))[0]).toBeCloseTo(ECHO_ALPHA, 2);
  expect((await seen(".sc-shade"))[0]).toBeGreaterThan(0.5);
  await holdAt(3800);
  expect((await seen(".sc-actor"))[0]).toBeCloseTo(ECHO_ALPHA / 2, 2);
  await holdAt(4300);
  expect(await seen(".sc-actor")).toEqual([0]);
  expect(await seen(".sc-shade")).toEqual([0]);
  await context.close();
});

// The surge wakes three Echoes, one after another (2300, 2600 and 2900 ms, half
// a second each), and on Low graphics they stood there before it came.
test("on Low graphics nobody is there before they come", async ({
  browser,
}) => {
  const pages = CHAPTER_7_ROOF.pages.filter((p) => p.id === "surge-coming");
  const { context, holdAt, seen } = await openStills(browser, {
    ...CHAPTER_7_ROOF,
    pages,
  });
  await holdAt(2200);
  expect(await seen(".sc-actor")).toEqual([0, 0, 0]);
  expect(await seen(".sc-shade")).toEqual([0, 0, 0]);
  await holdAt(2850);
  const [first, second, third] = await seen(".sc-actor");
  expect(first).toBeCloseTo(ECHO_ALPHA, 2);
  expect(second).toBeCloseTo(ECHO_ALPHA / 2, 2);
  expect(third).toBe(0);
  await holdAt(3500);
  for (const there of await seen(".sc-actor"))
    expect(there).toBeCloseTo(ECHO_ALPHA, 2);
  for (const dark of await seen(".sc-shade")) expect(dark).toBeGreaterThan(0.5);
  await context.close();
});

// You walk into the square from outside the picture, 3.1 s in all, and on Low
// graphics you stood by the fountain before you came home.
test("on Low graphics nobody is at their spot before they walk in", async ({
  browser,
}) => {
  const pages = CHAPTER_5_NIGHT.pages.filter((p) => p.id === "home");
  const { context, holdAt, seen } = await openStills(browser, {
    ...CHAPTER_5_NIGHT,
    pages,
  });
  const you = '.sc-actor[data-who="you"]';
  await holdAt(2700);
  expect(await seen(you)).toEqual([0]);
  await holdAt(3200);
  expect(await seen(you)).toEqual([1]);
  await context.close();
});

// A canvas past 4096 × 4096 px draws nothing on an iPhone with an older iOS:
// a figure painted on one would not be there.
const MAX_CANVAS_PIXELS = 4096 * 4096;
const biggestCanvas = () => {
  let biggest = 0;
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (
    this: CanvasRenderingContext2D,
    ...a: any[]
  ) {
    biggest = Math.max(biggest, this.canvas.width * this.canvas.height);
    return (draw as (...a: any[]) => void).apply(this, a);
  } as typeof draw;
  Object.assign(window, { __biggestCanvas: () => biggest });
};
test("no canvas a comic paints is bigger than an iPhone's may be", async ({
  browser,
}) => {
  const { context, page } = await openComic(
    browser,
    "ch1.goodWhile",
    "en",
    { width: 667, height: 375, phone: true },
    { before: biggestCanvas },
  );
  const biggest = await page.evaluate(() =>
    (window as unknown as { __biggestCanvas(): number }).__biggestCanvas(),
  );
  // Something was measured: each pose is painted by itself, a pixel for each
  // of the canvas it is moved about on.
  expect(biggest).toBeGreaterThan(1_000_000);
  expect(biggest).toBeLessThanOrEqual(MAX_CANVAS_PIXELS);
  await context.close();
});

// Cragmuff stood in a soft dark glow, like a cut-out sticker (LEAD, 22 Dec):
// the raid's own soft edge. In a comic its edge is a pen line: from clear to
// solid in a pixel or two, all the way round.
test("Cragmuff has no glow round it in a comic", async ({ browser }) => {
  const { context, page } = await openComic(browser, SMALL, "en", {
    width: 667,
    height: 375,
    phone: true,
  });
  const soft = await page
    .locator('.sc-actor[data-who="cragmuff"]')
    .evaluate((figure) => {
      const { width, height } = figure as HTMLCanvasElement;
      const px = (figure as HTMLCanvasElement)
        .getContext("2d")!
        .getImageData(0, 0, width, height).data;
      const alpha = (x: number, y: number) => px[(y * width + x) * 4 + 3];
      // How far in from each side its body turns solid, of its width, down
      // the middle of its fleece.
      const edges: number[] = [];
      for (let share = 0.45; share <= 0.7; share += 0.05) {
        const y = Math.round(height * share);
        for (const step of [1, -1]) {
          let x = step > 0 ? 0 : width - 1;
          while (alpha(x, y) < 8) x += step;
          const from = x;
          while (alpha(x, y) < 245) x += step;
          edges.push(Math.abs(x - from) / width);
        }
      }
      return Math.max(...edges);
    });
  expect(soft).toBeLessThan(0.012);
  await context.close();
});

/** Each ask as a comic paints it, on a page of their own. */
async function figuresOf(page: Page, asks: readonly FigureAsk[]) {
  await page.route("**/comic-figures-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/comic-figures-page");
  return page.evaluate(async (asks) => {
    const path = "/comic-figures.ts";
    const { comicFigures } = (await import(
      /* @vite-ignore */ path
    )) as typeof import("./harness/comic-figures");
    return comicFigures(asks);
  }, asks);
}

// A villager's wave and dance are little hops. Its still stood in the air,
// and the panel, which stands a figure by its still, had it land that much
// under its spot: Coral waved with her feet off the boardwalk (23 Dec).
test("a villager that waves or dances stands where it stands idle", async ({
  page,
}) => {
  const POSES = ["idle", "wave", "victory"] as const;
  const WHO = ["coral", "puddle", "flurry", "snowball"] as const;
  const asks = WHO.flatMap((who) =>
    // (0.3 s in: when a comic takes its stills, high in the wave's hop.)
    POSES.map((pose): FigureAsk => ({ who, pose, skin: null, at: 0.3 })),
  );
  const seen = await figuresOf(page, asks);
  asks.forEach(({ who, pose }, i) => {
    const idle = seen[i - (i % POSES.length)].figure;
    // (A rig unit is about a hundredth of the villager.)
    expect
      .soft(
        Math.abs(seen[i].figure.bottom - idle.bottom),
        `${who}'s feet in its ${pose}, rig units from where it stands idle`,
      )
      .toBeLessThan(2);
  });
});

// Tidelotl's shadow lies on the ground its rig stands on. Arms up it was held
// over that ground, so the panel, which puts its lowest part on its spot, had
// the shadow far below, down the front of the wall (LEAD, 23 Dec).
test("Tidelotl with its arms up is as near its shadow as standing", async ({
  page,
}) => {
  const [standing, armsUp] = await figuresOf(
    page,
    (["idle", "victory"] as const).map((pose): FigureAsk => ({
      who: "tidelotl",
      pose,
      skin: null,
    })),
  );
  expect(
    Math.abs(armsUp.figure.bottom - standing.figure.bottom),
    "rig units between its lowest part arms up and standing",
  ).toBeLessThan(2);
});

// Inkpurr's shadow in the lantern's light is chapter 3's clue, and as dark as
// a body. Measured with the cat it made the cat smaller and lifted it off its
// line; kept too pale to be measured, it sank into the paving (LEAD, 23 Dec).
test("Inkpurr is as big in any light, its shadow dark on the ground", async ({
  page,
}) => {
  const LIGHTS = [undefined, 0.75, 1];
  const [unlit, ...lit] = await figuresOf(
    page,
    LIGHTS.map((light): FigureAsk => ({
      who: "inkpurr",
      pose: "sit",
      skin: null,
      light,
    })),
  );
  const { top, bottom } = unlit.figure;
  for (const { figure, solid } of lit) {
    // (It breathes a little, each out of step with the others.)
    expect(Math.abs(figure.bottom - bottom), "its feet").toBeLessThan(2);
    expect(Math.abs(figure.top - top), "its head").toBeLessThan(3);
    expect(
      solid.bottom - figure.bottom,
      "how far in front of it the ground is dark, rig units",
    ).toBeGreaterThan(10);
  }
});

// Its shape on the ground (cast-shadow.ts) lay at the wrong door before
// Shadopus came through it, and was gone in the yard before it leapt away.
for (const { comic, page: id, before, after, there } of [
  {
    comic: "ch3.row",
    page: "wrong-door",
    before: 3900,
    after: 4100,
    there: [false, true],
  },
  {
    comic: "ch3.yard",
    page: "boo",
    before: 2500,
    after: 3400,
    there: [true, false],
  },
] as const)
  test(`on Low graphics a thrown shadow comes and goes with its figure: ${comic} ${id}`, async ({
    browser,
  }) => {
    const whole = comicById(comic)!;
    const pages = whole.pages.filter((p) => p.id === id);
    const { context, holdAt, seen } = await openStills(browser, {
      ...whole,
      pages,
    });
    for (const [i, ms] of [before, after].entries()) {
      await holdAt(ms);
      const [shape, ...others] = await seen(".sc-cast");
      expect(others).toEqual([]);
      if (there[i]) expect(shape).toBeGreaterThan(0.5);
      else expect(shape).toBe(0);
    }
    await context.close();
  });
