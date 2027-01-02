import { expect, test, type Locator, type Page } from "@playwright/test";
import { openHub, snap } from "./helpers";
import { decodesRefused, refuseDecodes } from "./refuse-decodes";
import { fontFallbacks, describeFallback } from "./font-fallback";

/**
 * The startup curtain (docs/loading-screens.md): one loading screen covers
 * the game from its first frame until the first screen is complete, so a
 * player never watches the hub fill in (the default fighter swapping for
 * their own, coins and skins appearing a second after the Lobby).
 */

/** Slow answers for the parts of the profile that used to arrive late. */
async function slowProfile(page: Page, paths: string[], ms: number) {
  await page.route(/\/fake-api\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: `${await response.text()}
const curtainFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const path = new URL(String(input), location.href).pathname;
  if (${JSON.stringify(paths)}.includes(path)) {
    if (${ms} < 0) return new Promise(() => {});
    await new Promise((resolve) => setTimeout(resolve, ${ms}));
  }
  return curtainFetch(input, init);
};`,
    });
  });
}

/**
 * Every frame from the start: what an uncovered hub showed (the curtain
 * gone or fading). A covered frame is not recorded.
 */
function sampleUncoveredHub() {
  const w = window as any;
  w.__uncovered = [];
  const sample = () => {
    const curtain = document.getElementById("server-startup");
    const covered =
      !!document.getElementById("app-boot") ||
      (!!curtain && !curtain.classList.contains("is-leaving"));
    const name = document.getElementById("lobby-fighter-name");
    if (!covered && name && !document.body.classList.contains("gate-active"))
      w.__uncovered.push({
        name: name.textContent,
        coins: !!document.querySelector("#account-coins > *"),
        signedIn: !!document.querySelector("#account-profile"),
      });
    requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
}
async function watchUncoveredHub(page: Page, now = false) {
  if (now) await page.evaluate(sampleUncoveredHub);
  else await page.addInitScript(sampleUncoveredHub);
}

/** The curtain's own waits (startup-curtain.ts), set for this page. */
async function curtainWaits(
  page: Page,
  waits: Partial<Record<"CURTAIN_CAP_MS" | "MUSIC_WAIT_MS", number>>,
) {
  await page.route(/\/startup-curtain\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    let body = await response.text();
    for (const [name, ms] of Object.entries(waits)) {
      const set = new RegExp(`${name} = [\\d_e.]+`);
      expect(body).toMatch(set);
      body = body.replace(set, `${name} = ${ms}`);
    }
    await route.fulfill({ response, body });
  });
}

/** What an uncovered hub showed in one frame (sampleUncoveredHub). */
interface HubFrame {
  name: string;
  coins: boolean;
  signedIn: boolean;
}

/**
 * What the page has noted in `list` for each uncovered frame, once there is
 * one. The curtain goes by its own clock: on a busy renderer it can fade, be
 * gone and be read as gone from here before the page draws its next frame
 * (CI, 31 Dec 2026).
 */
async function uncoveredFrames<T>(page: Page, list: string) {
  const frames = await page.waitForFunction(
    (name) => {
      const seen = (window as any)[name] as unknown[];
      return seen.length > 0 && [...seen];
    },
    list,
    { timeout: 10_000 },
  );
  return (await frames.jsonValue()) as T[];
}

/**
 * Whether the curtain's percentage has yet read its bar's own value. Watched
 * in the page, at every change of either: the bar moves on in steps, so on a
 * busy renderer two reads from here can straddle every moment they agree, and
 * the next one waits for a curtain that has lifted (CI, 21 Dec 2026).
 */
async function watchPercentReachValue(curtain: Locator) {
  const reached = await curtain.evaluateHandle((panel) => {
    const bar = panel.querySelector(".server-startup-progress")!;
    const percent = panel.querySelector(".server-startup-percent")!;
    const state = { reached: false };
    const look = () => {
      state.reached ||=
        percent.textContent === `${bar.getAttribute("aria-valuenow")}%`;
    };
    new MutationObserver(look).observe(panel, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: ["aria-valuenow"],
    });
    return state;
  });
  return () => reached.evaluate((state) => state.reached);
}

async function connectUntilUncovered(page: Page) {
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__sock?.fire("connect"));
        return page.locator("#server-startup").count();
      },
      { timeout: 30_000, intervals: [200, 400] },
    )
    .toBe(0);
}

test("the hub is first seen complete: saved fighter, coins and profile", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript(() => {
      localStorage.setItem("ea-graphics", "high");
      localStorage.setItem("ea-hub-scene", "lobby");
      // This device last showed Voltkit; the account's own pick is Cindrake.
      localStorage.setItem("arena-featured-fighter", "voltkit");
      (window as any).__savedFighter = "cindrake";
    });
    // Longer than the scene's own settle cap (2.5 s), shorter than the wait
    // for the saved fighter (4 s): only waiting for the profile covers it.
    await slowProfile(page, ["/api/economy", "/api/account/fighter"], 3500);
    await watchUncoveredHub(page);
    await page.goto("/");
    const curtain = page.locator("#server-startup");
    await expect(curtain).toBeVisible();
    const percentReachedValue = await watchPercentReachValue(curtain);
    // Connected early, as a warm server does: the hub is ready to draw
    // before the profile is.
    await page.evaluate(() => (window as any).__sock?.fire("connect"));
    // Once the server has answered, the percentage beside the status
    // matches the bar as drawn (the fill, at the runner: it counts up as the
    // runner makes its way to the bar's value), and then the value itself.
    const percent = curtain.locator(".server-startup-percent");
    await expect(percent).toHaveText(/^\d{1,3}%$/);
    const bar = curtain.locator(".server-startup-progress");
    const drawn = await bar.evaluate((el) => ({
      percent: el.parentElement!.querySelector(".server-startup-percent")!
        .textContent,
      shown: Number(
        (el as HTMLElement).style.getPropertyValue("--startup-shown"),
      ),
    }));
    expect(drawn.percent).toBe(`${Math.round(drawn.shown * 100)}%`);
    await expect.poll(percentReachedValue).toBe(true);
    await page.evaluate(() => document.fonts.ready);
    await snap(page, info, "startup-curtain-loading-844x390");
    await connectUntilUncovered(page);
    const seen = await uncoveredFrames<HubFrame>(page, "__uncovered");
    for (const frame of seen)
      expect(frame).toEqual({ name: "Cindrake", coins: true, signedIn: true });
    await snap(page, info, "startup-curtain-lifted-844x390");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("the Lobby opens to its song: the curtain waits for its decode", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    // Never lifted by its longest waits here: the song has to lift it.
    await curtainWaits(page, {
      CURTAIN_CAP_MS: 120_000,
      MUSIC_WAIT_MS: 120_000,
    });
    await page.addInitScript(() => {
      localStorage.setItem("ea-hub-scene", "lobby");
      // Every song "decodes" to a short silent buffer, the first (the
      // Lobby's) long after the scene has settled, as on a slow phone. Not
      // the browser's own decoder: CI's Chromium can't decode AAC, and the
      // curtain's wait is what is tested here.
      const w = window as any;
      for (const proto of [
        w.BaseAudioContext?.prototype,
        w.OfflineAudioContext?.prototype,
      ]) {
        if (!proto?.decodeAudioData || proto.__slowed) continue;
        proto.__slowed = true;
        proto.decodeAudioData = function (
          _data: ArrayBuffer,
          ok?: (b: AudioBuffer) => void,
          fail?: (e: unknown) => void,
        ) {
          const first = !w.__decodes;
          w.__decodes = (w.__decodes ?? 0) + 1;
          const decoded = () =>
            new AudioBuffer({
              length: 3200,
              numberOfChannels: 2,
              sampleRate: 32000,
            });
          // The Lobby's song comes in 4 s after the Lobby is drawn, however
          // long that took: only a curtain that waits for it is still up.
          const lobbyDrawn = async () => {
            while (!document.querySelector("#lobby-fighter-art.is-ready"))
              await new Promise((next) => setTimeout(next, 50));
          };
          const result = (first ? lobbyDrawn() : Promise.resolve())
            .then(
              () => new Promise((next) => setTimeout(next, first ? 4000 : 50)),
            )
            .then(decoded);
          result.then(ok, fail);
          return result;
        };
      }
      // Every uncovered frame of the hub: was the Lobby's song decoded?
      w.__uncoveredMusic = [];
      const sample = () => {
        const curtain = document.getElementById("server-startup");
        const covered =
          !!document.getElementById("app-boot") ||
          (!!curtain && !curtain.classList.contains("is-leaving"));
        if (
          !covered &&
          document.getElementById("lobby-fighter-name") &&
          !document.body.classList.contains("gate-active")
        )
          w.__uncoveredMusic.push(
            ((w.__arenaMusic?.() ?? []) as string[]).includes("lobby"),
          );
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await page.goto("/");
    await connectUntilUncovered(page);
    const seen = await uncoveredFrames<boolean>(page, "__uncoveredMusic");
    expect(seen.every(Boolean)).toBe(true);
    // A duel's song and the endings decode after it, in the background;
    // the raid's and the Spire's wait for their rooms.
    await expect
      .poll(
        () =>
          page.evaluate(
            () => ((window as any).__arenaMusic() as string[]).length,
          ),
        { timeout: 30_000 },
      )
      .toBe(5);
    expect(
      (
        (await page.evaluate(() => (window as any).__arenaMusic())) as string[]
      ).sort(),
    ).toEqual(["defeat", "draw", "lobby", "pvp", "victory"]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// The curtain's own words in Vietnamese and Spanish, in Poster's fonts
// (docs/ui-themes.md, "Fonts: no fallback"): server-connection.css loads
// only Anton's and Archivo's Latin halves before the theme is on the page,
// so its Vietnamese marks come from fonts.css's Vietnamese halves.
for (const lang of ["vi", "es"])
  test(`the curtain's words in ${lang} fall back to no other font`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript((id) => {
        localStorage.setItem("ea-locale", id);
        localStorage.setItem("ea-hub-scene", "lobby");
      }, lang);
      await page.goto("/");
      const curtain = page.locator("#server-startup");
      await expect(curtain).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => document.documentElement.lang))
        .toBe(lang);
      await page.evaluate(() => document.fonts.ready);
      const found = await fontFallbacks(page, { root: "#server-startup" });
      expect(found.map(describeFallback)).toEqual([]);
      await snap(page, info, `startup-curtain-${lang}-844x390`);
    } finally {
      await context.close();
    }
  });

test("signed out, the curtain lifts to the front door without connecting", async ({
  page,
}) => {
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
  await page.goto("/");
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 10_000,
  });
  await expect(page.locator(".welcome-gate")).toBeVisible();
  await expect(page.locator("body")).toHaveClass(/gate-active/);
});

test("a profile that never answers cannot trap the player behind the curtain", async ({
  page,
}) => {
  await curtainWaits(page, { CURTAIN_CAP_MS: 1500 });
  await slowProfile(page, ["/api/account"], -1);
  await page.goto("/");
  await expect(page.locator("#server-startup")).toBeVisible();
  // Past the cap the game shows its own status instead.
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 10_000,
  });
  await expect(page.locator("#gate-auth")).toContainText(
    "Checking your account",
  );
});

/**
 * The account route, for `sessionStorage["slow-account"]` "held", answers
 * once the test calls `__answerAccount()`; for "fail" it fails. A reload
 * keeps the setting.
 */
async function controlledAccount(page: Page) {
  await page.route(/\/fake-api\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: `${await response.text()}
const copyFetch = window.fetch.bind(window);
const accountHeld = new Promise((resolve) => (window.__answerAccount = resolve));
window.fetch = async (input, init) => {
  const path = new URL(String(input), location.href).pathname;
  const slow = sessionStorage.getItem("slow-account");
  if (path === "/api/account" && slow) {
    if (slow === "fail") return Response.json({ error: "Down for a moment." }, { status: 503 });
    await accountHeld;
  }
  return copyFetch(input, init);
};`,
    });
  });
  // The account, to sign out with.
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    const marker = 'window.dispatchEvent(new Event("arena:ready"));';
    expect(body).toContain(marker);
    await route.fulfill({
      response,
      body: body.replace(marker, "window.__account=accountsUI;" + marker),
    });
  });
}

async function phonePage(browser: import("@playwright/test").Browser) {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem("ea-graphics", "high");
    localStorage.setItem("ea-hub-scene", "lobby");
    (window as any).__savedFighter = "cindrake";
  });
  return { context, page };
}

const savedCopy = (page: Page) =>
  page.evaluate(() => localStorage.getItem("ea-profile-copy"));

test("a returning player's hub is drawn from this device's copy, not after the profile loads", async ({
  browser,
}) => {
  const { context, page } = await phonePage(browser);
  try {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await controlledAccount(page);
    // Never lifted by its cap here: the saved copy has to lift it.
    await curtainWaits(page, { CURTAIN_CAP_MS: 120_000 });
    // First start: the profile loads, and this device keeps a copy of it.
    await page.goto("/");
    await connectUntilUncovered(page);
    await expect.poll(() => savedCopy(page)).toContain('"cindrake"');
    expect(await savedCopy(page)).toContain("voltkit-stormcrown");
    // Next start, with the profile not answering yet: held until the curtain
    // has lifted, however slow this machine is (a 6 s wait ran out on CI, 29
    // and 31 Dec 2026).
    await page.evaluate(() => sessionStorage.setItem("slow-account", "held"));
    await watchUncoveredHub(page);
    await page.reload();
    await connectUntilUncovered(page);
    // The curtain lifted on the saved copy.
    expect(await page.evaluate(() => (window as any).__account.fromCopy)).toBe(
      true,
    );
    const seen = await uncoveredFrames<HubFrame>(page, "__uncovered");
    for (const frame of seen)
      expect(frame).toEqual({ name: "Cindrake", coins: true, signedIn: true });
    // The fresh profile replaces it, and is kept again.
    await page.evaluate(() => (window as any).__answerAccount());
    await expect
      .poll(() => page.evaluate(() => (window as any).__account.fromCopy))
      .toBe(false);
    // Signing out forgets this device's copy.
    await page.evaluate(() => (window as any).__account.setSession(null));
    await expect.poll(() => savedCopy(page)).toBe(null);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("a saved copy never outlives a profile that fails to load", async ({
  browser,
}) => {
  const { context, page } = await phonePage(browser);
  try {
    await controlledAccount(page);
    await page.goto("/");
    await connectUntilUncovered(page);
    await expect.poll(() => savedCopy(page)).not.toBe(null);
    await page.evaluate(() => sessionStorage.setItem("slow-account", "fail"));
    await page.reload();
    // The front door offers to try again, as without a copy.
    await expect
      .poll(
        async () => {
          await page.evaluate(() => (window as any).__sock?.fire("connect"));
          return page.locator("#gate-auth").textContent();
        },
        { timeout: 20_000 },
      )
      .toContain("couldn't load your profile");
    await expect(page.locator("#account-coins > *")).toHaveCount(0);
  } finally {
    await context.close();
  }
});

for (const size of [
  { width: 844, height: 390 },
  { width: 844, height: 280 },
  { width: 1440, height: 900 },
]) {
  test(`the curtain never waits for a tap, and fits ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: size,
      isMobile: size.width < 1000,
      hasTouch: size.width < 1000,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(() => {
        localStorage.setItem("ea-hub-scene", "lobby");
        // The fighter this device showed last runs on the bar.
        localStorage.setItem("arena-featured-fighter", "pyranda");
      });
      // Every status the curtain shows.
      await page.addInitScript(() => {
        const w = window as any;
        w.__statuses = [];
        new MutationObserver(() => {
          const text = document.querySelector("#server-startup p")?.textContent;
          if (text && w.__statuses.at(-1) !== text) w.__statuses.push(text);
        }).observe(document, {
          subtree: true,
          childList: true,
          characterData: true,
        });
      });
      await page.goto("/");
      const curtain = page.locator("#server-startup");
      await expect(curtain).toBeVisible();
      // No gameplay tips on the curtain (the owner, 27 Nov 2026).
      await expect(curtain.locator(".server-startup-tip")).toHaveCount(0);
      await expect(curtain).not.toContainText("TIP");
      // The runner: this device's fighter, in the game's side view.
      const runner = curtain.locator(".server-startup-runner");
      await expect(runner).toHaveAttribute("data-runner", /^pyranda:/);
      await expect(runner.locator("svg .fighter-character")).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      for (const part of [
        ".server-startup-brand",
        ".server-startup-progress",
        ".server-startup-runner",
        ".server-startup-loading",
      ]) {
        const r = (await page.locator(part).boundingBox())!;
        expect(r.x, part).toBeGreaterThanOrEqual(0);
        expect(r.y, part).toBeGreaterThanOrEqual(0);
        expect(r.x + r.width, part).toBeLessThanOrEqual(size.width);
        expect(r.y + r.height, part).toBeLessThanOrEqual(size.height);
      }
      // The name, "Opening the arena…", the runner, the bar: one under the
      // other, none over another.
      const top = async (s: string) => (await page.locator(s).boundingBox())!;
      const [brand, line, run, bar] = [
        await top("#server-startup .server-startup-brand"),
        await top("#server-startup .server-startup-loading h2"),
        await top("#server-startup .server-startup-runner"),
        await top("#server-startup .server-startup-progress"),
      ];
      expect(brand.y + brand.height).toBeLessThanOrEqual(line.y);
      expect(line.y + line.height).toBeLessThanOrEqual(run.y + 1);
      expect(run.y + run.height * 0.915).toBeLessThanOrEqual(bar.y + 3);
      await snap(page, info, `startup-runner-${size.width}x${size.height}`);
      // The game opens as soon as it is ready, with no "Tap to enter".
      await page.evaluate(() => (window as any).__sock?.fire("connect"));
      const connected = Date.now();
      await connectUntilUncovered(page);
      expect(Date.now() - connected).toBeLessThan(15_000);
      const statuses = (await page.evaluate(
        () => (window as any).__statuses,
      )) as string[];
      expect(statuses.join(" | ")).not.toMatch(/tap/i);
    } finally {
      await context.close();
    }
  });
}

/**
 * The paintings in the game for this test, instead of the repository's:
 * stand-ins from the pictures the game serves, in the given scenes.
 */
async function withPaintings(page: Page, ids: string[]) {
  const stand = [
    "/icons/arena-512.png",
    "/icons/arena-maskable-512.png?next-art",
  ];
  await page.route(/\/loading-art\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    expect(body).toContain("export const LOADING_ART");
    const add = ids
      .map(
        (id, i) =>
          `LOADING_ART.push({ ...LOADING_SCENES.find((s) => s.id === ${JSON.stringify(id)}), src: ${JSON.stringify(stand[i % stand.length])} });`,
      )
      .join("\n");
    // Only these: the repository's own paintings would make choices random.
    await route.fulfill({
      response,
      body: `${body}\nLOADING_ART.length = 0;\n${add}`,
    });
  });
}

// The boot screen comes before the player's language, so its English line
// waits: whoever plays in another never sees it flash by on a usual start.
test("the boot screen's English line shows only on a slow start", async ({
  page,
}) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    await held;
    await route.continue();
  });
  void page.goto("/").catch(() => {});
  await page.waitForSelector("#app-boot h1");
  const line = page.locator("#app-boot p");
  const delay = await line.evaluate((p) => {
    const [fade] = p.getAnimations();
    fade!.pause();
    const at = (ms: number) => {
      fade!.currentTime = ms;
      return Number(getComputedStyle(p).opacity);
    };
    const seen = [at(0), at(1_400), at(1_900)];
    fade!.play();
    return seen;
  });
  expect(delay).toEqual([0, 0, 1]);
  release();
});

// index.html's boot screen is laid out as the curtain that replaces it: the
// name, "Opening the arena…" and the bar stay exactly where they are, with
// or without a painting (where the one line sits under the bar).
for (const art of ["", "duel-storm-vs-forge"] as const)
  for (const size of [
    { width: 844, height: 390 },
    { width: 844, height: 280 },
    { width: 1920, height: 1200 },
  ])
    test(`the boot screen hands over without moving${art ? ", painting" : ""}, ${size.width}x${size.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.addInitScript((a) => {
        if (a) localStorage.setItem("ea-next-art", a);
      }, art);
      if (art) await withPaintings(page, [art]);
      // Hold the game's code back to measure the boot screen alone.
      let release!: () => void;
      const held = new Promise<void>((resolve) => (release = resolve));
      await page.route(
        /\/apps\/client\/src\/main\.ts(?:\?|$)/,
        async (route) => {
          await held;
          await route.continue();
        },
      );
      void page.goto("/").catch(() => {});
      await page.waitForSelector("#app-boot h1");
      await page.evaluate(() => document.fonts.ready);
      const at = (selector: string) =>
        page.evaluate((s) => {
          const r = document.querySelector(s)!.getBoundingClientRect();
          return [r.x, r.y, r.width, r.height].map((v) => Math.round(v));
        }, selector);
      // The cover: the name's block and the name, "Opening the arena…",
      // the bar. A painting: the name's block (the name alone, no star
      // beside it: owner, 10 Dec), the bar and the one line under it.
      const boot = art
        ? [
            await at("#app-boot .boot-brand"),
            await at("#app-boot h1"),
            await at("#app-boot .boot-progress"),
            (await at("#app-boot p")).slice(0, 2),
          ]
        : [
            await at("#app-boot .boot-brand"),
            await at("#app-boot h1"),
            await at("#app-boot p"),
            await at("#app-boot .boot-progress"),
          ];
      // No block behind the name (owner, 27 Nov): the words carry their
      // own ink outline and shadow, the same on both screens.
      const lettering = (brand: string) =>
        page.evaluate((b) => {
          const box = getComputedStyle(document.querySelector(b)!);
          const h1 = getComputedStyle(document.querySelector(`${b} h1`)!);
          return [box.backgroundColor, box.boxShadow, h1.textShadow];
        }, brand);
      const bootLettering = await lettering("#app-boot .boot-brand");
      expect(bootLettering.slice(0, 2)).toEqual(["rgba(0, 0, 0, 0)", "none"]);
      // The name alone: no star beside it on either screen (owner, 10 Dec).
      expect(
        await page.evaluate(() =>
          [...document.querySelectorAll("#app-boot .boot-brand > *")].map(
            (e) => e.tagName,
          ),
        ),
      ).toEqual(["H1"]);
      expect(bootLettering[2]).toMatch(/rgb\(13, 13, 15\)/);
      release();
      await page.waitForSelector(
        `#server-startup${art ? ".has-art" : ""} .server-startup-brand h1`,
      );
      expect(await lettering("#server-startup .server-startup-brand")).toEqual(
        bootLettering,
      );
      await page.evaluate(() => document.fonts.ready);
      expect(
        art
          ? [
              await at("#server-startup .server-startup-brand"),
              await at("#server-startup h1"),
              await at("#server-startup .server-startup-progress"),
              // The line's place (each new status slides in over 300 ms,
              // so the line is measured, not the words in it).
              (await at("#server-startup .server-startup-loading p")).slice(
                0,
                2,
              ),
            ]
          : [
              await at("#server-startup .server-startup-brand"),
              await at("#server-startup h1"),
              await at("#server-startup .server-startup-loading h2"),
              await at("#server-startup .server-startup-progress"),
            ],
      ).toEqual(boot);
    });

for (const size of [
  { width: 844, height: 390 },
  { width: 568, height: 320 },
  { width: 1440, height: 900 },
])
  test(`a painting behind the curtain stays clear, ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: size,
      isMobile: size.width < 1000,
      hasTouch: size.width < 1000,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(() => {
        localStorage.setItem("ea-next-art", "teams-hon-viet");
      });
      await withPaintings(page, ["teams-hon-viet"]);
      await page.goto("/");
      const curtain = page.locator("#server-startup");
      await expect(curtain).toHaveClass(/has-art/);
      await expect(curtain).toHaveClass(/has-painting/);
      await expect(curtain.locator(".server-startup-painting")).toHaveAttribute(
        "src",
        /arena-512/,
      );
      // Nothing over the painting but the name, the bar and its runner:
      // no tip (the owner, 27 Nov 2026).
      await expect(curtain.locator(".server-startup-tip")).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready);
      // One status at a time once the cross-fade is over.
      await expect(
        curtain.locator(".server-startup-loading p > span:not([aria-hidden])"),
      ).toHaveCount(1);
      const box = async (s: string) => (await page.locator(s).boundingBox())!;
      const [brand, title, line, bar, runner] = [
        await box("#server-startup .server-startup-brand"),
        await box("#server-startup h1"),
        await box(
          "#server-startup .server-startup-loading p > span:not([aria-hidden])",
        ),
        await box("#server-startup .server-startup-progress"),
        await box("#server-startup .server-startup-runner"),
      ];
      for (const [name, r] of Object.entries({
        brand,
        title,
        line,
        bar,
        runner,
      })) {
        expect(r.x, name).toBeGreaterThanOrEqual(0);
        expect(r.x + r.width, name).toBeLessThanOrEqual(size.width);
        expect(r.y + r.height, name).toBeLessThanOrEqual(size.height);
      }
      // The title alone top right: no big star beside it (owner, 10 Dec),
      // the name's block holding nothing but the wordmark.
      expect(title.x + title.width).toBeGreaterThan(size.width * 0.85);
      expect(brand.y).toBeLessThan(size.height * 0.1);
      await expect(curtain.locator(".server-startup-brand svg")).toHaveCount(0);
      expect(
        await curtain
          .locator(".server-startup-brand > *")
          .evaluateAll((els) => els.map((e) => e.tagName)),
      ).toEqual(["H1"]);
      // The bar across the whole width near the bottom, the one status
      // line UNDER it at its left end, the runner standing on it; the top
      // three quarters of the painting carry nothing but the name's block.
      expect(bar.width).toBeGreaterThan(size.width * 0.85);
      expect(bar.y).toBeGreaterThan(size.height * 0.8);
      expect(line.x).toBeLessThan(size.width * 0.1);
      expect(line.y).toBeGreaterThanOrEqual(bar.y + bar.height);
      expect(runner.y + runner.height * 0.915).toBeLessThanOrEqual(bar.y + 3);
      expect(runner.y).toBeGreaterThan(size.height * 0.55);
      expect(runner.y).toBeGreaterThan(brand.y + brand.height);
      await snap(page, info, `startup-painting-${size.width}x${size.height}`);
    } finally {
      await context.close();
    }
  });

// The browser may refuse to decode it ahead though it loaded
// (art/picture-ready.ts): it was taken for a missing one and hidden.
test("a painting whose decode was refused still shows behind the curtain", async ({
  page,
}) => {
  await refuseDecodes(page);
  await page.addInitScript(() => {
    localStorage.setItem("ea-next-art", "teams-hon-viet");
  });
  await withPaintings(page, ["teams-hon-viet"]);
  await page.goto("/");
  const curtain = page.locator("#server-startup");
  await expect(curtain).toHaveClass(/has-painting/);
  await expect(curtain.locator(".server-startup-painting")).toBeVisible();
  expect(await decodesRefused(page)).toBeGreaterThan(0);
});

test("the next start's painting is chosen and downloaded once the game is up", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("ea-next-art", "duel-eclipse");
    }
  });
  await withPaintings(page, ["duel-eclipse", "ffa-sky-pirates"]);
  const asked: string[] = [];
  page.on("request", (r) => asked.push(r.url()));
  await page.goto("/");
  await expect(page.locator("#server-startup")).toHaveClass(/has-art/);
  await connectUntilUncovered(page);
  // The other painting (never the same twice in a row), fetched ahead.
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("ea-next-art")), {
      timeout: 10_000,
    })
    .toBe("ffa-sky-pirates");
  await expect
    .poll(() => asked.some((u) => u.includes("?next-art")))
    .toBe(true);
  // The next start shows it, from the first frame of the boot screen.
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/boot-art/);
  await expect(page.locator("#server-startup")).toHaveClass(/has-art/);
  await expect(page.locator(".server-startup-painting")).toHaveAttribute(
    "src",
    /arena-maskable-512\.png\?next-art/,
  );
});

test("a first start (no painting chosen yet) shows the plain cover", async ({
  page,
}) => {
  await withPaintings(page, ["duel-eclipse"]);
  await page.goto("/");
  const curtain = page.locator("#server-startup");
  await expect(curtain).toBeVisible();
  await expect(curtain).not.toHaveClass(/has-art/);
  await expect(page.locator(".server-startup-painting")).toBeHidden();
  await connectUntilUncovered(page);
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("ea-next-art")), {
      timeout: 10_000,
    })
    .toBe("duel-eclipse");
});

/** Every frame: the front door on screen with no curtain over it. */
async function watchUncoveredGate(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__gateSeen = 0;
    const sample = () => {
      const curtain = document.getElementById("server-startup");
      const covered = !!curtain && !curtain.classList.contains("is-leaving");
      if (!covered && document.body.classList.contains("gate-active"))
        w.__gateSeen++;
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
}

test("a dropped hub connection is covered until the Lobby is back", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await openHub(page);
  await watchUncoveredGate(page);
  // The app back from the background with its connection gone, say.
  await page.evaluate(() => {
    const s = (window as any).__sock;
    s.connected = false;
    s.id = undefined;
    s.fire("disconnect", "transport close");
  });
  const curtain = page.locator("#server-startup");
  await expect(curtain).toBeVisible();
  await expect(curtain).toHaveClass(/is-entering/);
  await expect(page.locator("body")).toHaveClass(/gate-active/);
  await snap(page, info, "curtain-reconnecting-844x390");
  await page.evaluate(() => {
    const s = (window as any).__sock;
    s.connected = true;
    s.id = "back";
  });
  await connectUntilUncovered(page);
  await expect(page.locator("#lobby-play")).toBeVisible();
  expect(await page.evaluate(() => (window as any).__gateSeen)).toBe(0);
  expect(errors).toEqual([]);
});

test("logging in from the front door is covered until the Lobby is complete", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    const marker = 'window.dispatchEvent(new Event("arena:ready"));';
    expect(body).toContain(marker);
    await route.fulfill({
      response,
      body: body.replace(marker, "window.__account=accountsUI;" + marker),
    });
  });
  const errors = await openHub(page);
  // Logged out: the front door, with no curtain over it.
  await page.evaluate(async () => {
    const w = window as any;
    w.__session = w.__account.session;
    await w.__account.setSession(null);
  });
  await expect(page.locator(".welcome-gate")).toBeVisible();
  await expect(page.locator("#server-startup")).toHaveCount(0);
  await watchUncoveredHub(page, true);
  // Logged in again (as this account or another): the curtain until the
  // Lobby is drawn with the profile.
  await page.evaluate(() => {
    const w = window as any;
    void w.__account.setSession(w.__session);
  });
  await expect(page.locator("#server-startup")).toBeVisible();
  await snap(page, info, "curtain-login-844x390");
  await connectUntilUncovered(page);
  await expect(page.locator("#lobby-play")).toBeVisible();
  const seen = await uncoveredFrames<HubFrame>(page, "__uncovered");
  for (const frame of seen) expect(frame.signedIn).toBe(true);
  expect(errors).toEqual([]);
});
