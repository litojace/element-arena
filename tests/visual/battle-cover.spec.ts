import { expect, test } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openLobby,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
  snap,
  startPractice,
} from "./helpers";
import { holdRequests } from "./hold-requests";

/**
 * Loading covers on the way into a fight (docs/loading-screens.md): the
 * raid and Spire briefing's I'm ready waits for the arena, as the PvP Reveal
 * does, and Solo test mode has a cover of its own until the arena is in.
 */

test("a raid briefing is ready at once: the court is painted in code, nothing to wait for", async ({
  page,
}, info) => {
  await openHub(page);
  // The arenas used to be pictures the briefing waited for; now they are
  // painted when the arena shows (world-art/), so no request goes out.
  const pictures: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "image" && /raid-arenas/.test(r.url()))
      pictures.push(r.url());
  });
  await page.evaluate(() =>
    (window as any).__room("raid", { boss: "grumblecrag" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "briefing";
    w.__push();
  });
  const ready = page.locator("#raid-instructions");
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__push());
        return ready.getAttribute("data-ready-state");
      },
      { timeout: 20_000, intervals: [300] },
    )
    .toBe("ready");
  await expect(ready).toContainText("I'm ready");
  await snap(page, info, "raid-briefing-ready");
  expect(pictures).toEqual([]);
});

test("a briefing whose court stops painting lets I'm ready go in seconds, with a warning", async ({
  page,
}) => {
  // The loading screen waits for the court (scene.groundReady), so a court
  // that never finishes must not hold "Loading the arena" for good: after
  // GROUND_STALL_MS with nothing painted (court-paint/ground-textures.ts)
  // it lets go and says which ground and boss it gave up on.
  await page.setViewportSize({ width: 844, height: 280 });
  await exposeBattleGame(page, "__bg");
  await openHub(page);
  const warnings: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "warning" && m.text().startsWith("court-paint:"))
      warnings.push(m.text());
  });
  await page.evaluate(() =>
    (window as any).__room("raid", { boss: "prismatail" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  // The ground's painting stops (as if its pictures never finished), then
  // the next boss's briefing comes.
  const sent = await page.evaluate(() => {
    const w = window as any;
    w.__bg.scene.getScene("arena").ground.step = () => {};
    w.__room("raid", { boss: "emberwing" });
    w.__snap.phase = "briefing";
    w.__push();
    return performance.now();
  });
  const ready = page.locator("#raid-instructions");
  await page.waitForTimeout(1500);
  await expect(ready).toHaveAttribute("data-ready-state", "loading");
  await expect(ready).toHaveAttribute("data-ready-state", "ready", {
    timeout: 10_000,
  });
  const waited = (await page.evaluate(() => performance.now())) - sent;
  expect(waited).toBeGreaterThan(3500);
  expect(warnings).toEqual([
    expect.stringMatching(
      /^court-paint: sky-terrace:raid \(raid boss emberwing\) made no progress for \d+ ms, still waiting for .*arena-floor-sky-terrace.*; the loading screen lets go$/,
    ),
  ]);
  // Painting again, the court comes in, and Start stays open.
  await page.evaluate(() => {
    delete (window as any).__bg.scene.getScene("arena").ground.step;
  });
  await expect(page.locator("#game")).toHaveAttribute(
    "data-ground",
    "sky-terrace:raid",
  );
  await expect(ready).toHaveAttribute("data-ready-state", "ready");
  expect(warnings).toHaveLength(1);
});

test("Solo test mode is covered until the arena has loaded", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  // A slow phone: the battle engine (loaded after the first screen) is
  // still on its way when the practice starts.
  const release = await holdRequests(page, /\/deps\/phaser\.js/);
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("practice", { character: "cindrake" }),
  );
  await openPlayPanel(page);
  await startPractice(page);
  // (The battle's screen alone: its renderer is held back, above.)
  await pushUntilBattle(page, { court: false });
  const overlay = page.locator("#arena-overlay");
  await expect(overlay).toHaveClass(/is-practice-loading/);
  await expect(overlay.locator(".practice-loading")).toContainText(
    "Loading the arena",
  );
  // The whole screen: nothing of the court shows around it.
  const cover = (await overlay.boundingBox())!;
  expect(cover.width).toBeGreaterThanOrEqual(844);
  expect(cover.height).toBeGreaterThanOrEqual(390);
  await snap(page, info, "practice-loading-844x390");
  release();
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__push());
        return overlay.evaluate(
          (el) => !el.classList.contains("is-practice-loading"),
        );
      },
      { timeout: 20_000, intervals: [300] },
    )
    .toBe(true);
  await expect(overlay.locator(".practice-loading")).toHaveCount(0);
});

test("leaving a raid draws the Raids screen with the Lobby, not after it", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openHub(page);
  // The Raids screen's code is slow to arrive (it loads the first time the
  // screen opens, not with the game).
  await page.route(/\/screens\/raid-hall/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    await route.continue();
  });
  await page.evaluate(() =>
    (window as any).__room("raid", { boss: "grumblecrag" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  // Every frame from here: a Lobby on screen without the Raids screen over
  // it, or the screen still sliding in, is the flash this guards against.
  await page.evaluate(() => {
    const w = window as any;
    w.__frames = [];
    const look = () => {
      if (document.body.classList.contains("hub-active")) {
        const room = document.querySelector<HTMLElement>(".rh-room");
        w.__frames.push(
          room ? Number(getComputedStyle(room).opacity).toFixed(2) : "lobby",
        );
      }
      if (w.__frames.length < 30) requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await page.click("#battle-menu");
  await page.click("#exit-room");
  await expect(page.locator(".rh-room")).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => (window as any).__frames.length))
    .toBeGreaterThanOrEqual(30);
  const frames: string[] = await page.evaluate(() => (window as any).__frames);
  expect(frames.join(" ")).toBe(Array(frames.length).fill("1.00").join(" "));
  await snap(page, info, "raid-leave-844x390");
});

test("back from a battle, your fighter appears already moving", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await pickRoomMode(page, "duel");
  await createRoom(page);
  await pushUntilBattle(page);
  // Every frame of the Lobby until the live rig is drawn: the still
  // artwork must not be on screen (it would be swapped for the rig, in a
  // slightly different pose, a moment later).
  await page.evaluate(() => {
    const w = window as any;
    w.__looks = [];
    const look = () => {
      const art = document.querySelector<HTMLElement>("#lobby-fighter-art");
      if (document.body.classList.contains("hub-active") && art) {
        const ready = art.classList.contains("is-ready");
        w.__looks.push(
          ready
            ? "live"
            : Number(getComputedStyle(art).opacity) > 0
              ? "still"
              : "hidden",
        );
        if (ready) return;
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await page.click("#battle-menu");
  await page.click("#exit-room");
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/);
  // The watcher records "live" on the next frame after the rig is ready;
  // on a slow runner that frame can come after the class is seen (CI, 21
  // Nov: the last look read was "hidden").
  await expect
    .poll(() => page.evaluate(() => (window as any).__looks.at(-1)), {
      timeout: 10_000,
    })
    .toBe("live");
  const looks: string[] = await page.evaluate(() => (window as any).__looks);
  expect(looks).not.toContain("still");
  await expect(page.locator("#lobby-fighter-art")).not.toHaveClass(
    /is-arriving/,
  );
  await snap(page, info, "lobby-after-battle-844x390");
});

test("back from a battle on a slow phone, your fighter fades in over several frames", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await pickRoomMode(page, "duel");
  await createRoom(page);
  await pushUntilBattle(page);
  // A slow phone: frames 100-250 ms apart while the live rig boots. The
  // 0.22 s CSS fade it had was over in one such frame, and the fighter
  // blinked in (owner, 24 Nov 2026).
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  // What the player sees from the moment the fighter stops waiting hidden
  // (is-arriving comes off): the live rig once ready, or the still artwork
  // when the rig takes past ARRIVE_MS, as it does on a slow runner. Sampled
  // only once the rig was ready, the fade had already run on the artwork
  // there, and the test saw its last frames or none (#1383, 16 Dec).
  await page.evaluate(() => {
    const w = window as any;
    w.__fade = [];
    let waited = false;
    const look = () => {
      const el = document.querySelector<HTMLElement>("#lobby-fighter-art");
      if (el?.classList.contains("is-arriving")) waited = true;
      else if (el && waited) {
        const a = Number(getComputedStyle(el).opacity);
        w.__fade.push(a);
        if (a >= 1) return;
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await page.click("#battle-menu");
  await page.click("#exit-room");
  const art = page.locator("#lobby-fighter-art");
  await expect(art).toHaveClass(/is-ready/, { timeout: 20_000 });
  await expect
    .poll(() => page.evaluate(() => (window as any).__fade.at(-1)), {
      timeout: 15_000,
    })
    .toBe(1);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const fade: number[] = await page.evaluate(() => (window as any).__fade);
  // Drawn part-way on at least four frames, never fading back.
  expect(fade.filter((a) => a > 0 && a < 1).length).toBeGreaterThanOrEqual(4);
  for (let i = 1; i < fade.length; i++)
    expect(fade[i]).toBeGreaterThanOrEqual(fade[i - 1]);
  await expect(art).not.toHaveClass(/is-arriving/);
});

// Past ARRIVE_MS the still artwork shows, and the live rig comes later
// (a slow phone, #1391's record: ready 3 s after the still at 6x). It used
// to pop in over the still in one frame, in a slightly different pose; it
// now fades in over it, the still drawn under it until the fade is over
// (owner, 16 Dec 2026: effects fade, never blink).
test("back from a battle, a live rig that comes after the still artwork fades in over it", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await pickRoomMode(page, "duel");
  await createRoom(page);
  await pushUntilBattle(page);
  // The Lobby's live rig can't have its drawings until released: the still
  // artwork shows once ARRIVE_MS is up, and the rig only after it.
  await page.evaluate(() => {
    const image = HTMLImageElement.prototype,
      src = Object.getOwnPropertyDescriptor(image, "src")!,
      held: (() => void)[] = [];
    Object.defineProperty(image, "src", {
      ...src,
      set(url: string) {
        const load = () => src.set!.call(this, url);
        // (Phaser hands each drawing over as a blob.)
        if (url.startsWith("blob:")) held.push(load);
        else load();
      },
    });
    (window as any).__release = () => {
      Object.defineProperty(image, "src", src);
      for (const load of held.splice(0)) load();
    };
  });
  await page.click("#battle-menu");
  await page.click("#exit-room");
  const art = page.locator("#lobby-fighter-art");
  await expect(art).not.toHaveClass(/is-arriving/, { timeout: 10_000 });
  await expect(art).not.toHaveClass(/is-ready/);
  // Every frame from the rig being ready until it is whole: its canvas's
  // opacity, and whether the still fighter is still drawn under it.
  await page.evaluate(() => {
    const w = window as any;
    w.__swap = [];
    const look = () => {
      const el = document.querySelector<HTMLElement>("#lobby-fighter-art");
      const canvas = el?.querySelector<HTMLCanvasElement>(":scope > canvas");
      const still = el?.querySelector(".fighter-character");
      if (el?.classList.contains("is-ready") && canvas && still) {
        const a = Number(getComputedStyle(canvas).opacity);
        const shown =
          getComputedStyle(still).display !== "none" &&
          getComputedStyle(still).visibility !== "hidden";
        w.__swap.push({ a, still: shown });
        if (a >= 1 && !shown) return;
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await page.evaluate(() => (window as any).__release());
  await expect(art).toHaveClass(/is-ready/, { timeout: 20_000 });
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const last = (window as any).__swap.at(-1);
          return !!last && last.a >= 1 && !last.still;
        }),
      { timeout: 15_000 },
    )
    .toBe(true);
  const swap: { a: number; still: boolean }[] = await page.evaluate(
    () => (window as any).__swap,
  );
  // Part-way on at least four frames, never fading back, and the still
  // fighter under it on every one of them.
  const partWay = swap.filter((f) => f.a > 0 && f.a < 1);
  expect(partWay.length).toBeGreaterThanOrEqual(4);
  for (const f of partWay) expect(f.still).toBe(true);
  for (let i = 1; i < swap.length; i++)
    expect(swap[i].a).toBeGreaterThanOrEqual(swap[i - 1].a);
  await snap(page, info, "lobby-rig-after-still-844x390");
});

test("back from the Plaza, your fighter is there at once, already moving", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openLobby(page);
  const art = page.locator("#lobby-fighter-art");
  await expect(art).toHaveClass(/is-ready/, { timeout: 20_000 });
  // The rig's canvas, to tell whether the Lobby kept it.
  await page.evaluate(() => {
    (window as any).__canvas = document.querySelector(
      "#lobby-fighter-art > canvas",
    );
  });
  await page.click('#hub-scenes [data-hub-scene="plaza"]');
  await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible({
    timeout: 20_000,
  });
  // Rebuilding the rig took about 1 s at a phone's speed, the fighter
  // hidden meanwhile, and then a fade (owner, 24 Nov 2026).
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.evaluate(() => {
    const w = window as any;
    w.__first = undefined;
    const look = () => {
      const layer = document.querySelector<HTMLElement>(".lobby-layer");
      const el = document.querySelector<HTMLElement>("#lobby-fighter-art");
      if (layer && el) {
        w.__first = {
          ready: el.classList.contains("is-ready"),
          opacity: Number(getComputedStyle(el).opacity),
          kept: el.querySelector("canvas") === w.__canvas,
        };
        return;
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await page.click('#hub-scenes [data-hub-scene="lobby"]');
  await expect
    .poll(() => page.evaluate(() => (window as any).__first), {
      timeout: 15_000,
    })
    .toBeTruthy();
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const first = await page.evaluate(() => (window as any).__first);
  // In the Lobby's first frame: the live rig, shown, the same canvas.
  expect(first).toMatchObject({ ready: true, opacity: 1, kept: true });
  // And it carries on moving: the idle's clock goes on from where it was.
  await expect
    .poll(async () => Number(await art.getAttribute("data-animation-time")))
    .toBeGreaterThan(0);
  const then = Number(await art.getAttribute("data-animation-time"));
  await expect
    .poll(async () => Number(await art.getAttribute("data-animation-time")))
    .toBeGreaterThan(then + 300);
  await snap(page, info, "lobby-after-plaza-844x390");
});
