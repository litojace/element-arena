import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  hubMenu,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
  startPractice,
} from "./helpers";
import { shopServer, taking } from "./shop-server";

/**
 * A stage's champion is drawn at the screen's own pixels, as sharp as the
 * pet beside it (docs/network-performance.md, section 32). On an iPad Pro
 * 13" the Lobby's was drawn at 1.8 pixels a point on a 2× screen, from parts
 * painted a quarter too small, and on a 3× iPhone at 2.3; both next to a pet
 * drawn at full sharpness (owner, 22 Dec 2026).
 *
 * Read on the canvas the player sees: its pixels against the box it shows
 * in, and each part it draws against the size it is drawn at.
 */
const IPAD =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
  IPHONE =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const DEVICES = [
  { name: 'iPad 13"', width: 1376, height: 1032, dpr: 2, ua: IPAD },
  { name: 'iPad 11"', width: 1210, height: 834, dpr: 2, ua: IPAD },
  { name: "iPhone 17 Pro Max", width: 956, height: 440, dpr: 3, ua: IPHONE },
  { name: "iPhone 16", width: 852, height: 393, dpr: 3, ua: IPHONE },
  { name: "iPhone SE", width: 667, height: 375, dpr: 2, ua: IPHONE },
];
type Device = (typeof DEVICES)[number];

async function open(browser: Browser, d: Device) {
  const context = await browser.newContext({
    viewport: { width: d.width, height: d.height },
    screen: { width: d.width, height: d.height },
    deviceScaleFactor: d.dpr,
    isMobile: true,
    hasTouch: true,
    userAgent: d.ua,
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "maxTouchPoints", {
      get: () => 5,
    });
    // How far each part is stretched where a stage draws it: canvas pixels
    // a texture pixel. (A pet's canvas is its own.)
    const w = window as unknown as { __stretch: number[] };
    w.__stretch = [];
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (
      this: CanvasRenderingContext2D,
      ...args: unknown[]
    ) {
      if (
        args.length === 9 &&
        this.canvas.closest?.(".fighter-rig-stage, .shop-live-stage") &&
        !this.canvas.classList.contains("lobby-pet") &&
        // (Not a part that draws nothing: a two-unit speck at its joint.)
        (args[3] as number) > 24
      ) {
        const m = this.getTransform();
        w.__stretch.push(
          ((args[7] as number) * Math.hypot(m.a, m.b)) / (args[3] as number),
        );
      }
      return (draw as (...a: unknown[]) => void).apply(this, args);
    } as typeof draw;
  });
  await shopServer(page, taking("pet-quillpup-dragonling"));
  const errors = await openLobby(page);
  return { context, page, errors };
}

/** What the stage's canvas holds and how it draws, over a few frames. */
async function drawn(page: Page, stage: string) {
  await expect(page.locator(stage)).toHaveClass(/is-ready/, {
    timeout: 60_000,
  });
  return page.evaluate(async (stage) => {
    const w = window as unknown as { __stretch: number[] };
    w.__stretch = [];
    for (let i = 0; i < 12; i++)
      await new Promise((done) => requestAnimationFrame(done));
    const canvas = document.querySelector<HTMLCanvasElement>(
        `${stage} > canvas:not(.lobby-pet)`,
      )!,
      box = canvas.getBoundingClientRect(),
      by = [...w.__stretch].sort((a, b) => a - b);
    return {
      canvas: [canvas.width, canvas.height],
      screen: [box.width * devicePixelRatio, box.height * devicePixelRatio],
      parts: by.length,
      // The middle part: a few swell for a breath or a pop.
      stretch: by[by.length >> 1] ?? NaN,
    };
  }, stage);
}
/** Canvas pixels are the screen's, and no part is stretched over them. */
async function expectSharp(page: Page, stage: string) {
  await expect
    .poll(async () => (await drawn(page, stage)).stretch, {
      timeout: 20_000,
      message: `${stage}: parts drawn no larger than they are painted`,
    })
    .toBeLessThanOrEqual(1.01);
  const d = await drawn(page, stage);
  expect(d.parts, JSON.stringify(d)).toBeGreaterThan(20);
  // The picture fits its box whole (object-fit), at one canvas pixel a screen
  // pixel: a box of another shape has room above and below it.
  const across = d.screen[0] / d.canvas[0],
    down = d.screen[1] / d.canvas[1];
  expect(
    Math.min(across, down),
    `${stage}: screen pixels a canvas pixel ${JSON.stringify(d)}`,
  ).toBeCloseTo(1, 3);
}

const LOBBY = "#lobby-fighter-art";
for (const d of DEVICES)
  test(`the Lobby's champion is as sharp as its pet on an ${d.name}`, async ({
    browser,
  }) => {
    const { context, page, errors } = await open(browser, d);
    await expectSharp(page, LOBBY);
    // The pet beside it: its canvas at the screen's density too.
    const pet = page.locator("#lobby-fighter > canvas.lobby-pet");
    await expect
      .poll(() =>
        pet.evaluate(
          (c: HTMLCanvasElement) =>
            c.width / (c.clientWidth * devicePixelRatio),
        ),
      )
      .toBeCloseTo(1, 2);
    expect(errors).toEqual([]);
    await context.close();
  });

test("a stage that grows paints its parts finer, in place", async ({
  browser,
}) => {
  // A small window first (Split View, a turned iPad), then the whole screen.
  const { context, page, errors } = await open(browser, DEVICES[0]);
  await expectSharp(page, LOBBY);
  await page.setViewportSize({ width: 700, height: 400 });
  // Another champion, its parts loaded for the small stage.
  const champion = page.locator(LOBBY);
  const before = await champion.getAttribute("data-preview-champion");
  await page.locator("[data-lobby-step='1']").first().click();
  await expect(champion).not.toHaveAttribute("data-preview-champion", before!);
  await expectSharp(page, LOBBY);
  await page.setViewportSize({ width: 1376, height: 1032 });
  await expect(champion).toHaveClass(/is-ready/);
  await expectSharp(page, LOBBY);
  expect(errors).toEqual([]);
  await context.close();
});

for (const d of [DEVICES[0], DEVICES[2]])
  test(`friends come and go, and everyone in the Lobby stays as sharp on an ${d.name}`, async ({
    browser,
  }) => {
    test.setTimeout(150_000);
    const { context, page, errors } = await open(browser, d);
    await expectSharp(page, LOBBY);
    // The row makes room by sliding each stage from its old size to its new
    // one. A canvas measured on the way kept a size it no longer had, 10 to
    // 40% too large, for as long as the party stood (23 Dec 2026).
    for (const friends of [1, 2, 3, 2, 1, 0]) {
      await page.evaluate(
        ([me, friends]) =>
          (window as any).__sock.fire("party", {
            code: "PARTYS",
            leader: me,
            members: [
              { id: me, name: "tester", character: "voltkit" },
              ...["tidefin", "lumoth", "cindrake"]
                .slice(0, friends as number)
                .map((character, i) => ({
                  id: `4444444${i}-4444-4444-8444-444444444444`,
                  name: `Friend ${i}`,
                  character,
                })),
            ],
          }),
        ["11111111-1111-4111-8111-111111111111", friends] as const,
      );
      const seats = page.locator(".lobby-party .lobby-member-art");
      await expect(seats).toHaveCount(friends);
      for (let i = 0; i < friends; i++)
        await expect(seats.nth(i)).toHaveClass(/is-ready/, { timeout: 60_000 });
      // Every slide is over: nothing in the row is on its way any more.
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document
                .querySelector(".lobby-party")!
                .getAnimations({ subtree: true })
                .filter((a) => a.effect?.getTiming().iterations === 1).length,
          ),
        )
        .toBe(0);
      const sizes = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            ".lobby-party :is(.lobby-member-art, .lobby-fighter-art)",
          ),
        ].map((art) => {
          const c = art.querySelector<HTMLCanvasElement>(":scope > canvas")!;
          return {
            who: art.dataset.previewChampion,
            sharp:
              c.width / (c.getBoundingClientRect().width * devicePixelRatio),
          };
        }),
      );
      expect(sizes).toHaveLength(friends + 1);
      for (const { who, sharp } of sizes)
        expect(
          sharp,
          `${who} with ${friends} friends: ${JSON.stringify(sizes)}`,
        ).toBeCloseTo(1, 2);
    }
    expect(errors).toEqual([]);
    await context.close();
  });

for (const d of [DEVICES[0], DEVICES[3]])
  test(`back from a match the Lobby is as sharp as before on an ${d.name}`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const { context, page, errors } = await open(browser, d);
    await expectSharp(page, LOBBY);
    await page.evaluate(() => (window as any).__room("practice"));
    await openPlayPanel(page);
    await startPractice(page);
    await pushUntilBattle(page);
    await page.waitForTimeout(1500);
    // A Solo test's way out on a touch screen: the gear, then its panel.
    await page.click("#battle-menu");
    await page.click("#settings-practice");
    await page.click("#practice-exit");
    await expect(page.locator("#lobby-play")).toBeVisible();
    // The panel the test started from is still over the Lobby.
    await page.keyboard.press("Escape");
    await expect(page.locator(".lobby-layer")).not.toHaveClass(/is-covered/);
    await expectSharp(page, LOBBY);
    if (process.env.VISUAL_SHOTS)
      await page.screenshot({
        path: `${process.env.VISUAL_SHOTS}/after-a-match-${d.width}.png`,
      });
    expect(errors).toEqual([]);
    await context.close();
  });

for (const d of [DEVICES[0], DEVICES[3]])
  test(`the Shop, the Wardrobe and the Fighters page are as sharp on an ${d.name}`, async ({
    browser,
  }) => {
    const { context, page, errors } = await open(browser, d);
    for (const screen of ["shop", "wardrobe"]) {
      await hubMenu(page, screen);
      await expectSharp(page, ".fit-stage .shop-live-stage");
      await page.keyboard.press("Escape");
      await expect(page.locator(".fit-stage")).not.toBeVisible();
    }
    await hubMenu(page, "fighters");
    await page.click('[data-roster-details="voltkit"]');
    await expectSharp(page, ".roster-stage .fighter-rig-stage");
    expect(errors).toEqual([]);
    await context.close();
  });
