import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { toTheGuestDoor } from "./new-guest";
import { lesson, newAccount } from "./training-play";

/**
 * The first loading screen's dawn sky (curtain/dawn-sky.ts,
 * docs/loading-screens.md): the boot page, the curtain and the airship of the
 * front door each have a copy of one sky, and only one of them is drawn at a
 * time but for the fade between the last two.
 */

/** Signed out, with the server's answer `healthMs` late. */
async function signedOut(page: Page, healthMs = 0) {
  await page.route(/\/stubs\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    const signedIn = "getSession: async () => ({ data: { session } }),";
    expect(body).toContain(signedIn);
    await route.fulfill({
      response,
      body: body.replace(
        signedIn,
        "getSession: async () => ({ data: { session: null } }),",
      ),
    });
  });
  await page.route(/\/fake-api\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: `${await response.text()}
const promptFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  if (new URL(String(input), location.href).pathname === "/api/health")
    await new Promise((resolve) => setTimeout(resolve, ${healthMs}));
  return promptFetch(input, init);
};`,
    });
  });
}

/** What one frame showed of each sky, and of the curtain. */
interface SkyFrame {
  boot: boolean;
  curtain: boolean;
  ship: boolean;
  leaving: boolean;
  /** How strongly the curtain's name shows, its own fade and the curtain's. */
  name: number;
  /** How many status lines show at once. */
  lines: number;
  opacity: number;
}

/** The curtain's first status line: when it came on the page, and its fade. */
interface StatusLine {
  cameAt: number;
  fade: string;
}

/** How the curtain went: when its fade began, which, and when it was gone. */
interface Lift {
  fade: string;
  leftAt: number;
  goneAt: number;
}

/** Notes every frame from the page's start in `__skies`, the first status
 *  line in `__line`, the lift in `__lift`. */
function watchSkies(page: Page) {
  return page.addInitScript(() => {
    const w = window as any;
    w.__skies = [];
    w.__lift = {};
    new MutationObserver(() => {
      const curtain = document.querySelector("#server-startup");
      const line = curtain?.querySelector(".server-startup-loading p > span");
      if (line && !w.__line) {
        const style = getComputedStyle(line);
        w.__line = {
          cameAt: performance.now(),
          fade: `${style.animationName} ${style.animationDuration} after ${style.animationDelay}`,
        };
      }
      if (curtain?.classList.contains("is-leaving") && !w.__lift.leftAt) {
        const style = getComputedStyle(curtain);
        w.__lift.leftAt = performance.now();
        w.__lift.fade = `${style.transitionDuration} after ${style.transitionDelay}`;
      }
      if (!curtain && w.__lift.leftAt) w.__lift.goneAt ??= performance.now();
    }).observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    const drawn = (selector: string) => {
      const el = document.querySelector(selector);
      return !!el?.checkVisibility({ visibilityProperty: true });
    };
    const sample = () => {
      const curtain = document.querySelector("#server-startup");
      w.__skies.push({
        boot: drawn("#app-boot .dawn-heavens"),
        curtain: drawn("#server-startup .dawn-heavens"),
        ship: drawn(".deck-sky"),
        leaving: !!curtain?.classList.contains("is-leaving"),
        opacity: curtain ? Number(getComputedStyle(curtain).opacity) : 0,
        lines: [
          ...document.querySelectorAll(".server-startup-loading p > span"),
        ].filter((line) => Number(getComputedStyle(line).opacity) > 0.05)
          .length,
        name: curtain
          ? Number(
              getComputedStyle(curtain.querySelector(".server-startup-brand")!)
                .opacity,
            )
          : 0,
      });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
}

async function frontDoorOpen(page: Page) {
  await expect(page.locator(".welcome-gate")).toBeVisible();
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 20_000,
  });
}

for (const healthMs of [0, 2500])
  test(`one sky is drawn at a time, and the curtain's is let go, server ${healthMs} ms late`, async ({
    page,
  }) => {
    await signedOut(page, healthMs);
    await watchSkies(page);
    await page.goto("/");
    await frontDoorOpen(page);
    const frames = (await page.evaluate(
      () => (window as any).__skies,
    )) as SkyFrame[];
    expect(frames.some((f) => f.curtain)).toBe(true);
    const twice = frames.filter(
      (f) => Number(f.boot) + Number(f.curtain) + Number(f.ship) > 1,
    );
    expect(twice.filter((f) => !f.leaving)).toEqual([]);
    // The curtain fades away over the ship, however late the server was, and
    // is on the page until it has (its own times: a busy page may draw no
    // frame of it).
    const lift = (await page.evaluate(() => (window as any).__lift)) as Lift;
    expect(lift.fade).toBe("0.45s after 0.15s");
    expect(lift.goneAt - lift.leftAt).toBeGreaterThanOrEqual(600);
    // Its name is gone before the ship's, in another place, shows through.
    expect(
      frames.filter((f) => f.leaving && f.opacity < 0.99 && f.name > 0.02),
    ).toEqual([]);
    // Never two status lines at once.
    expect(Math.max(...frames.map((f) => f.lines))).toBeLessThanOrEqual(1);
    // A late server's is up, faded in, long before the curtain goes. (By its
    // own times: the browser goes on drawing its fade while the page is too
    // busy for a frame, which on a slow machine was all the time it was up,
    // 2 Jan 2027. Where the server answers at once the front door doesn't
    // wait for a line to be read: releaseStartupCurtain(true).)
    if (healthMs) {
      const line = (await page.evaluate(
        () => (window as any).__line,
      )) as StatusLine;
      expect(line.fade).toBe("server-status-in 0.2s after 0.12s");
      expect(lift.leftAt - line.cameAt).toBeGreaterThanOrEqual(1000);
    }
    // Lifted: the airship's sky alone, and no picture of the curtain's left.
    await expect(page.locator(".deck-sky")).toBeVisible();
    await expect(page.locator(".dawn-sky")).toHaveCount(0);
    expect(
      await page.evaluate(() =>
        document.documentElement.hasAttribute("data-sky-covered"),
      ),
    ).toBe(false);
  });

test("a new player sees the dawn from the sign-in to their training match, however long they stay at the door", async ({
  page,
}) => {
  // (Two starts and the way into a match.)
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 844, height: 390 });
  await newAccount(page);
  await page.addInitScript(() => {
    const w = window as any;
    w.__covers = [];
    const frame = () => {
      const curtain = document.querySelector("#server-startup");
      const name = curtain?.querySelector(".server-startup-brand");
      if (curtain && name)
        w.__covers.push({
          entering:
            curtain.classList.contains("is-entering") &&
            !curtain.classList.contains("is-leaving"),
          // The sky with its pictures, and no painting over it.
          sky: !!curtain.querySelector(".dawn-sky.is-in .dawn-heavens"),
          painting: curtain.classList.contains("has-art"),
          opacity: Number(getComputedStyle(curtain).opacity),
          name: Number(getComputedStyle(name).opacity),
        });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  const { enter } = await toTheGuestDoor(page);
  const curtain = page.locator("#server-startup");
  await expect(curtain).toHaveCount(0);
  // Until the next start's painting is chosen: it is not for this one.
  const nextArt = () =>
    page.evaluate(() => localStorage.getItem("ea-next-art"));
  await expect.poll(nextArt).not.toBeNull();
  const next = await nextArt();
  await page.evaluate(() => ((window as any).__covers = []));
  await enter(async () => !!(await lesson(page)));
  await expect(curtain).toHaveCount(0, { timeout: 30_000 });
  const covers = await page.evaluate(() => (window as any).__covers);
  expect(covers.length).toBeGreaterThan(5);
  // One cover the whole way, the dawn's.
  expect(covers.filter((c: any) => !c.sky || c.painting)).toEqual([]);
  // It comes in over the sign-in, which has the name too: its own waits.
  const coming = covers.filter((c: any) => c.entering && c.opacity < 0.99);
  expect(coming.filter((c: any) => c.name > 0.02)).toEqual([]);
  expect(covers.some((c: any) => c.entering && c.name === 1)).toBe(true);
  // The next start wears it.
  expect(await nextArt()).toBe(next);
  await page.reload();
  await expect(curtain).toHaveClass(/has-art/);
  await expect(curtain.locator(".server-startup-painting")).toHaveAttribute(
    "src",
    new RegExp(`startup-art-${next}`),
  );
});

test("the boot page shows its English line only when loading is slow", async ({
  page,
}) => {
  await holdGame(page);
  const opacityAt = (ms: number) =>
    page.locator("#app-boot p").evaluate((el, at) => {
      const fade = el.getAnimations()[0]!;
      fade.pause();
      fade.currentTime = at;
      return Number(getComputedStyle(el).opacity);
    }, ms);
  expect(await opacityAt(0)).toBe(0);
  expect(await opacityAt(1900)).toBe(0);
  expect(await opacityAt(2500)).toBe(1);
});

/** The page with the game's code held back: the boot screen alone. */
async function holdGame(page: Page) {
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, () => {});
  void page.goto("/").catch(() => {});
  await page.locator("#app-boot .dawn-sky.is-in").waitFor();
}

/** Where a sky's layers are, each picture's box on the screen. */
const layers = (page: Page, parts: readonly string[]) =>
  page.evaluate(
    (selectors) =>
      selectors.map((selector) => {
        const el = document.querySelector(selector)!;
        // The drift aside: where the layer is at the start of its clock.
        for (const animation of el.getAnimations()) {
          animation.pause();
          animation.currentTime = 0;
        }
        const r = (
          el.querySelector("img") ?? (el as HTMLElement)
        ).getBoundingClientRect();
        return [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 2) / 2);
      }),
    parts,
  );

for (const size of [
  { width: 667, height: 375 },
  { width: 852, height: 393 },
  { width: 1180, height: 820 },
  { width: 1440, height: 900 },
])
  test(`the curtain's sky is the airship's, place for place, ${size.width}x${size.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await signedOut(page, 1500);
    await page.goto("/");
    await page.locator("#server-startup .dawn-sky.is-in").waitFor();
    const curtain = await layers(page, [
      "#server-startup .dawn-heavens",
      "#server-startup .dawn-sea",
      "#server-startup .dawn-clouds",
    ]);
    await frontDoorOpen(page);
    expect(
      await layers(page, [".deck-sky", ".deck-sea", ".deck-clouds"]),
    ).toEqual(curtain);
  });

test("the clouds are where they were when one sky takes over from another", async ({
  page,
}) => {
  await signedOut(page);
  await page.goto("/");
  await frontDoorOpen(page);
  // One clock: every layer's drift began with the page, whoever draws it.
  // (The drift alone: a layer may still be fading in, on a start of its own.)
  expect(
    await page.evaluate(() =>
      [".deck-sky", ".deck-sea", ".deck-clouds"].map(
        (layer) =>
          document
            .querySelector(layer)!
            .getAnimations()
            .find((animation) => animation instanceof CSSAnimation)?.startTime,
      ),
    ),
  ).toEqual([0, 0, 0]);
});

test("with Reduce motion the sky is there, and still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await holdGame(page);
  const drifting = () =>
    page.evaluate(
      () =>
        [...document.querySelectorAll(".dawn-air > *")].filter(
          (layer) => layer.getAnimations().length,
        ).length,
    );
  expect(await drifting()).toBe(0);
  await expect(page.locator("#app-boot .dawn-heavens")).toBeVisible();
});

test("without the pictures the sky keeps its own colors", async ({ page }) => {
  await page.route(/painted\/(sky|sea|clouds)\.webp$/, (route) =>
    route.abort("failed"),
  );
  await signedOut(page);
  await page.goto("/");
  const sky = page.locator("#server-startup .dawn-sky");
  await expect(sky).toBeVisible();
  await expect(sky).not.toHaveClass(/is-in/);
  expect(
    await sky.evaluate((el) => getComputedStyle(el).backgroundImage),
  ).toContain("rgb(168, 187, 226)");
  await frontDoorOpen(page);
});

test("the runner wears this device's last costume from the first", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as any;
    w.__runners = [];
    new MutationObserver(() => {
      const key = document.querySelector<HTMLElement>(".server-startup-runner")
        ?.dataset.runner;
      if (key && w.__runners.at(-1) !== key) w.__runners.push(key);
    }).observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-runner"],
    });
    localStorage.setItem("arena-featured-fighter", "voltkit");
  });
  const enter = async () => {
    await page.goto("/");
    await expect
      .poll(
        async () => {
          await page.evaluate(() => (window as any).__sock?.fire("connect"));
          return page.locator("#server-startup, #app-boot").count();
        },
        { timeout: 40_000 },
      )
      .toBe(0);
    return page.evaluate(() => (window as any).__runners as string[]);
  };
  // The first visit learns it once the profile is in; the next one knows.
  const costume = (await enter()).at(-1)!;
  expect(costume).toMatch(/^voltkit:voltkit-stormcrown/);
  await page.waitForFunction(() => !!localStorage.getItem("ea-profile-copy"));
  expect(await enter()).toEqual([costume]);
});

for (const size of [
  { width: 667, height: 375 },
  { width: 568, height: 320 },
  { width: 1440, height: 900 },
])
  test(`a failed load keeps the name, over its words and button, ${size.width}x${size.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.addInitScript(() =>
      sessionStorage.setItem("arena-boot-retry", String(Date.now())),
    );
    let fail!: () => void;
    const failing = new Promise<void>((resolve) => (fail = resolve));
    await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
      await failing;
      await route.abort("failed");
    });
    void page.goto("/").catch(() => {});
    const name = await page.locator("#app-boot .wordmark").boundingBox();
    fail();
    await page.locator("#app-boot.is-failed").waitFor();
    // Drawn by the page's styles now, in the same place.
    const after = await page.locator("#app-boot .boot-card").evaluate((el) => {
      const mark = getComputedStyle(el, "::before");
      return {
        picture: mark.backgroundImage,
        top: parseFloat(mark.top),
        width: parseFloat(mark.width),
        height: parseFloat(mark.height),
      };
    });
    expect(after.picture).toContain("/assets/wordmark-small.svg");
    expect(after.top).toBeCloseTo(name!.y, 0);
    expect(after.width).toBeCloseTo(name!.width, 0);
    const boxOf = async (selector: string) =>
      (await page.locator(selector).boundingBox())!;
    const words = [
      await boxOf("#app-boot h1"),
      await boxOf("#app-boot p"),
      await boxOf("#app-boot button"),
    ];
    let above = after.top + after.height;
    for (const box of words) {
      expect(box.y).toBeGreaterThanOrEqual(above - 0.5);
      expect(Math.abs(box.x + box.width / 2 - size.width / 2)).toBeLessThan(1);
      above = box.y + box.height;
    }
    expect(above).toBeLessThanOrEqual(size.height);
    expect(words[2]!.height).toBeGreaterThanOrEqual(44);
  });

// The apps' launch pictures (scripts/native-splash.mjs) are the page's first
// colors: run that script again when this fails.
for (const path of [
  "apps/client/ios/App/App/Assets.xcassets/Splash.imageset/dawn.png",
  "apps/client/android/app/src/main/res/drawable-nodpi/splash.png",
])
  test(`the launch picture is the sky's colors: ${path.split("/")[2]}`, async ({
    page,
  }) => {
    const dawn = readFileSync("apps/client/index.html", "utf8").match(
      /--dawn: (linear-gradient\([\s\S]*?\));/,
    )![1]!;
    const picture = `data:image/png;base64,${readFileSync(path).toString("base64")}`;
    const stripes = async (background: string) => {
      await page.setViewportSize({ width: 16, height: 400 });
      await page.setContent(
        `<body style="margin:0;height:100vh;--horizon:50%;background:${background}">`,
      );
      const shot = (await page.screenshot()).toString("base64");
      return page.evaluate(async (png) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 400;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(image, 0, 0);
        return Array.from({ length: 20 }, (_, i) => [
          ...ctx.getImageData(8, i * 20 + 5, 1, 1).data,
        ]);
      }, shot);
    };
    const sky = await stripes(dawn.replace(/\s+/g, " "));
    const launch = await stripes(`url(${picture}) 0 0 / 100% 100%`);
    sky.forEach((color, row) =>
      color.forEach((level, i) =>
        expect(Math.abs(level - launch[row]![i]!), `row ${row}`).toBeLessThan(
          4,
        ),
      ),
    );
  });
