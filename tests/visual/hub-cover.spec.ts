import { expect, test, type Page } from "@playwright/test";
import { openLobby, openPlaza, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * The cover between the Lobby and the Plaza (hub-cover.ts; owner, 7 Dec:
 * "lúc chuyển từ lobby qua plaza thì có một màn đen khựng nhẹ"). Every
 * frame painted after tapping PLAZA shows the cover or the Plaza whole (its
 * ground drawn, your fighter in it), never the dark page; the same on the
 * way back to the Lobby. With the CPU slowed 4x the Plaza's first paint
 * froze the page for 3.5 s, then it faded in over the dark page.
 */

/** Record, every painted frame, what is on screen (stopped by `frames`). */
const watch = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    w.__frames = [];
    const sample = () => {
      const cover = document.getElementById("hub-cover"),
        coverUp =
          !!cover &&
          !cover.hidden &&
          Number(getComputedStyle(cover).opacity) > 0.98,
        pl = document.querySelector<HTMLElement>(".plaza-layer"),
        plazaWhole =
          !!pl &&
          pl.style.display !== "none" &&
          Number(getComputedStyle(pl).opacity) > 0.98 &&
          !!w.__plaza?.P?.img?.sprite &&
          w.__plaza?.health?.().frames.drawn[0] > 0,
        lb = document.querySelector<HTMLElement>(".lobby-layer"),
        lobbyWhole =
          !!lb &&
          getComputedStyle(lb).display !== "none" &&
          Number(getComputedStyle(lb).opacity) > 0.98;
      w.__frames.push({ coverUp, plazaWhole, lobbyWhole });
      if (w.__frames.length < 2000) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
const frames = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      f = w.__frames as {
        coverUp: boolean;
        plazaWhole: boolean;
        lobbyWhole: boolean;
      }[];
    w.__frames = [];
    return f;
  });

test("Lobby to Plaza and back: the cover, then the scene whole, never the dark page", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 667, height: 375 });
  await skipTour(page);
  const errors = await openLobby(page);
  await page.evaluate(() => localStorage.setItem("ea-plaza-help", "1"));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  // To the Plaza: the first frames are the cover's, then the Plaza whole.
  await watch(page);
  await page.click('#hub-scenes [data-hub-scene="plaza"]');
  await expect(page.locator("#hub-cover")).toBeHidden({ timeout: 30_000 });
  const toPlaza = await frames(page);
  expect(toPlaza.length).toBeGreaterThan(1);
  expect(toPlaza[0].coverUp || toPlaza[0].lobbyWhole).toBe(true);
  // Once the Lobby went, every frame is the cover or the Plaza whole.
  const gone = toPlaza.findIndex((f) => !f.lobbyWhole);
  const bare = toPlaza
    .slice(gone)
    .findIndex((f) => !f.coverUp && !f.plazaWhole);
  expect(bare, `a frame with neither: ${JSON.stringify(toPlaza)}`).toBe(-1);
  expect(toPlaza.at(-1)!.plazaWhole).toBe(true);

  // Back to the Lobby (built anew): the cover until it has faded in.
  await page.waitForTimeout(1500);
  await watch(page);
  await page.click('#hub-scenes [data-hub-scene="lobby"]');
  await expect(page.locator("#hub-cover")).toBeHidden({ timeout: 30_000 });
  const toLobby = await frames(page);
  const left = toLobby.findIndex((f) => !f.plazaWhole);
  const gap = toLobby.slice(left).findIndex((f) => !f.coverUp && !f.lobbyWhole);
  expect(gap, `a frame with neither: ${JSON.stringify(toLobby)}`).toBe(-1);

  // Again to the Plaza, kept painted behind the Lobby: at once, uncovered.
  await watch(page);
  await page.click('#hub-scenes [data-hub-scene="plaza"]');
  await expect(page.locator(".plaza-layer")).toBeVisible();
  await page.waitForTimeout(800);
  const again = await frames(page);
  expect(again.some((f) => f.coverUp)).toBe(false);
  expect(errors).toEqual([]);
});

/*
 * The cover itself, as the owner sees it: the small phones held sideways
 * (the island's insets too) and a desktop, in Vietnamese and Spanish (the
 * longest), going to the Plaza and back to the Lobby.
 */
const OUT = process.env.HUB_COVER_SHOTS;
for (const lang of ["vi", "es"])
  for (const size of [
    { name: "667x375", width: 667, height: 375 },
    { name: "844x390", width: 844, height: 390 },
    { name: "852x393-island", width: 852, height: 393, island: true },
    { name: "1280x720", width: 1280, height: 720 },
  ])
    test(`the cover in ${lang} at ${size.name}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.addInitScript((id) => {
        localStorage.setItem("ea-locale", id);
      }, lang);
      await skipTour(page);
      await openLobby(page);
      if ("island" in size) await setInsets(page, ISLAND);
      for (const to of ["plaza", "lobby"] as const) {
        // The real cover, put up as the switch does (held for the picture).
        await page.evaluate(
          async ([to, root]) => {
            const m = await import(`/@fs${root}/apps/client/src/hub-cover.ts`);
            m.showHubCover(to);
          },
          [to, process.cwd()] as const,
        );
        const cover = page.locator("#hub-cover");
        await expect(cover).toBeVisible();
        // Its words read whole, centred, inside the safe area.
        const box = await page.evaluate(() => {
          const c = document.getElementById("hub-cover")!,
            p = c.querySelector(".hub-cover-words") as HTMLElement,
            r = p.getBoundingClientRect();
          return {
            l: r.left,
            r: r.right,
            w: innerWidth,
            cut: p.scrollWidth > p.clientWidth + 1,
            text: p.textContent,
          };
        });
        expect(box.text?.length).toBeGreaterThan(3);
        expect(box.cut).toBe(false);
        expect(Math.abs(box.l + box.r - box.w)).toBeLessThan(4);
        if (OUT)
          await page.screenshot({
            path: `${OUT}/cover-${to}-${lang}-${size.name}.png`,
          });
        await page.evaluate(async (root) => {
          const m = await import(`/@fs${root}/apps/client/src/hub-cover.ts`);
          m.hubCoverAbort();
        }, process.cwd());
      }
    });

// openPlaza waits for the Plaza to be whole, not for the cover's hide timer
// (helpers.ts, waitHubCoverGone). The timer runs on the page's clock, which
// a spec that installs Playwright's fakes: on a slow runner its fake time
// crawled, and the cover stood faded out, letting taps through, for the
// whole 30 s wait (main's full runs 48948122242, 49074331921, 49093859188).
// Here that timer alone is held back a minute: the Plaza opens all the
// same, and a tap reaches it.
test("the Plaza opens once its cover has faded, whenever the cover's timer runs", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const later = window.setTimeout.bind(window);
    (window as any).setTimeout = (
      fn: TimerHandler,
      ms?: number,
      ...rest: unknown[]
    ) =>
      later(
        fn,
        ms === 220 && new Error().stack?.includes("hub-cover") ? 60_000 : ms,
        ...rest,
      );
  });
  await skipTour(page);
  const started = Date.now();
  const errors = await openPlaza(page);
  // Under the minute the cover's hide timer was held back.
  expect(Date.now() - started).toBeLessThan(45_000);
  const cover = page.locator("#hub-cover");
  // Still there (its timer has not run), faded out and letting taps by.
  await expect(cover).toHaveClass(/is-leaving/);
  const tapped = await page.evaluate(
    () =>
      document
        .elementFromPoint(innerWidth / 2, innerHeight / 2)
        ?.closest("#hub-cover, .plaza-layer")?.className,
  );
  expect(tapped, "what a tap in the middle lands on").toContain("plaza-layer");
  expect(errors).toEqual([]);
});
