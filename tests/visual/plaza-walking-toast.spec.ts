import { expect, test, type Page } from "@playwright/test";
import { openPlaza, snap, waitHubCoverGone } from "./helpers";
import { PLAZA_PLACES } from "../../packages/shared/src/plaza";

/*
 * "Walking to {place}", the toast of a walk the Plaza map started: gone at
 * once when you stop that walk yourself (owner, 19 Dec 2026: "nếu người
 * chơi bấm gì đó cho ngưng tự tìm đường lại thì bảng thông báo này phải tự
 * biến mất ngay"). It used to stay its whole 4.5 s, saying you were
 * walking somewhere while you stood, or walked somewhere else.
 */
const WORDS = { en: "Walking to", es: "Caminando a", vi: "Đang đi tới" };
type Lang = keyof typeof WORDS;

/** How long the toast stays by itself (app/toast.ts). */
const TOAST_MS = 4500;

async function open(page: Page, lang: Lang = "en") {
  // When the toast showed and when it went, by the page's own clock.
  await page.addInitScript((lang) => {
    localStorage.setItem("ea-locale", lang);
    const w = window as any;
    w.__toastLog = [];
    // What the player did, and when (the events as the game gets them).
    w.__inputLog = [];
    for (const type of ["keydown", "pointerdown", "click"])
      window.addEventListener(
        type,
        () => w.__inputLog.push({ at: performance.now(), type }),
        true,
      );
    new MutationObserver(() => {
      const toast = document.getElementById("toast");
      if (!toast || toast.dataset.watched) return;
      toast.dataset.watched = "1";
      let shown = false;
      new MutationObserver(() => {
        const now = toast.classList.contains("show");
        if (now !== shown || now)
          w.__toastLog.push({
            at: performance.now(),
            shown: now,
            text: toast.textContent,
          });
        shown = now;
      }).observe(toast, {
        attributes: true,
        attributeFilter: ["class"],
        childList: true,
      });
    }).observe(document, { subtree: true, childList: true });
  }, lang);
  return openPlaza(page);
}
const me = (page: Page) =>
  page.evaluate(() => {
    const b = (window as any).__plazaWorld.bodyOf("local");
    return { x: b.x, y: b.y };
  });
/** Go, from the map, to the place farthest from you: a long walk. */
async function walkFar(page: Page, lang: Lang = "en", not?: string) {
  const at = await me(page);
  const far = [...PLAZA_PLACES]
    .filter((p) => p.id !== not)
    .sort(
      (a, b) =>
        Math.hypot(b.x - at.x, b.y - at.y) - Math.hypot(a.x - at.x, a.y - at.y),
    )[0]!;
  await page.click("#pz-map-btn");
  await page.locator(`.pz-map-list [data-place="${far.id}"]`).click();
  await expect(page.locator("#toast.show")).toContainText(WORDS[lang]);
  return far;
}
/** The walking toast's last showing: when it showed and when it went. */
async function walkingToast(page: Page, lang: Lang = "en") {
  await expect(page.locator("#toast")).not.toHaveClass(/show/, {
    timeout: TOAST_MS + 2000,
  });
  return page.evaluate((words) => {
    const log = (window as any).__toastLog as {
      at: number;
      shown: boolean;
      text: string;
    }[];
    const last = log.findLast((e) => e.shown && e.text.includes(words))!;
    const gone = log.find((e) => e.at > last.at && !e.shown)!;
    return { shownAt: last.at, goneAt: gone.at };
  }, WORDS[lang]);
}
/** The walking toast's time on screen, once it has gone. */
async function walkingToastLasted(page: Page, lang: Lang = "en") {
  const { shownAt, goneAt } = await walkingToast(page, lang);
  return goneAt - shownAt;
}
/** A stop must come this soon after the toast shows to prove anything:
 * later, the toast's own time could be what took it down. */
const IN_TIME_MS = 2500;
/** Once stopped, the toast has started to go within this (leaving the
 * Plaza takes two frames, long ones on a slow runner). */
const GONE_MS = 1800;
/**
 * Walk far from the map, then `stop` the walk: the toast went within
 * GONE_MS of what the player did, by the page's own clock, well before its
 * own time (IN_TIME_MS + GONE_MS is under TOAST_MS). A slow runner can take
 * longer than IN_TIME_MS to get from the toast to the stop (CI took 4.1 s
 * once); that try proves nothing, so `again` puts the page back and the
 * walk is tried once more.
 */
async function stopTakesToastDown(
  page: Page,
  stop: () => Promise<unknown>,
  { lang = "en" as Lang, again = async () => {} } = {},
) {
  for (let attempt = 1; ; attempt++) {
    await walkFar(page, lang);
    const from = await page.evaluate(() => performance.now());
    await stop();
    const { shownAt, goneAt } = await walkingToast(page, lang);
    const stoppedAt = await page.evaluate(
      (from) =>
        ((window as any).__inputLog as { at: number }[]).find(
          (e) => e.at >= from,
        )?.at,
      from,
    );
    expect(stoppedAt, "the stop reached the page").toBeDefined();
    if (stoppedAt! - shownAt > IN_TIME_MS && attempt < 3) {
      await again();
      continue;
    }
    expect(
      stoppedAt! - shownAt,
      "the stop came too late to prove anything, three times",
    ).toBeLessThanOrEqual(IN_TIME_MS);
    expect(goneAt - stoppedAt!).toBeLessThan(GONE_MS);
    return;
  }
}
/** How far you are from `from` now. */
const awayFrom = async (page: Page, from: { x: number; y: number }) => {
  const at = await me(page);
  return Math.hypot(at.x - from.x, at.y - from.y);
};
const phoneContext = { isMobile: true, hasTouch: true };

for (const lang of ["en", "es", "vi"] as const)
  test(`the stick stops the walk and its toast goes at once at 667x375 (${lang})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      ...phoneContext,
    });
    try {
      const page = await context.newPage();
      const errors = await open(page, lang);
      const joy = (await page.locator("#pz-joy").boundingBox())!;
      const ox = joy.x + joy.width * 0.3,
        oy = joy.y + joy.height * 0.6;
      const ev = (type: string, x: number, y: number) =>
        page.locator("#pz-joy").dispatchEvent(type, {
          pointerId: 7,
          pointerType: "touch",
          clientX: x,
          clientY: y,
          bubbles: true,
          isPrimary: true,
        });
      let shot = false;
      await stopTakesToastDown(
        page,
        async () => {
          if (!shot) await snap(page, info, `plaza-walking-toast-${lang}`);
          shot = true;
          await ev("pointerdown", ox, oy);
          await ev("pointermove", ox - 40, oy);
          await ev("pointerup", ox - 40, oy);
        },
        { lang },
      );
      await snap(page, info, `plaza-walking-toast-gone-${lang}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("a movement key, a click elsewhere and the map each take the walking toast down", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const errors = await open(page);
  // A key.
  await stopTakesToastDown(page, async () => {
    await page.locator(".plaza-layer").dispatchEvent("keydown", { key: "d" });
    await page.locator(".plaza-layer").dispatchEvent("keyup", { key: "d" });
  });
  // A click on the ground: another walk, not the map's.
  const cv = (await page.locator("#pz-cv").boundingBox())!;
  await stopTakesToastDown(page, () =>
    page.mouse.click(cv.x + cv.width * 0.5, cv.y + cv.height * 0.72),
  );
  // The map opened again: you stand.
  await stopTakesToastDown(page, () => page.click("#pz-map-btn"), {
    again: () => page.keyboard.press("Escape"),
  });
  await page.keyboard.press("Escape");
  expect(errors).toEqual([]);
});

test("leaving for the Lobby takes the walking toast down", async ({ page }) => {
  test.setTimeout(120_000);
  const errors = await open(page);
  await stopTakesToastDown(
    page,
    () => page.click('#hub-scenes [data-hub-scene="lobby"]'),
    {
      again: async () => {
        await waitHubCoverGone(page);
        await page.click('#hub-scenes [data-hub-scene="plaza"]');
        await waitHubCoverGone(page);
      },
    },
  );
  await waitHubCoverGone(page);
  expect(errors).toEqual([]);
});

test("a jump doesn't stop the walk, so its toast stays; a new Go's toast stays too", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const errors = await open(page);
  const first = await walkFar(page);
  await page.locator(".plaza-layer").dispatchEvent("keydown", { key: " " });
  await page.locator(".plaza-layer").dispatchEvent("keyup", { key: " " });
  // Still walking (a slow runner's frames can be a second long: wait for
  // the way to show), and the toast its whole time.
  const jumpedAt = await me(page);
  await expect
    .poll(() => awayFrom(page, jumpedAt), { timeout: 20_000 })
    .toBeGreaterThan(40);
  expect(await walkingToastLasted(page)).toBeGreaterThan(TOAST_MS - 300);
  // Go somewhere else while a walking toast shows: the first walk ends,
  // and the new place's toast, which took its place, has its whole time.
  await walkFar(page, "en", first.id);
  const second = await walkFar(page);
  await expect(page.locator("#toast.show")).toContainText(
    `Walking to ${second.name}`,
  );
  expect(await walkingToastLasted(page)).toBeGreaterThan(TOAST_MS - 300);
  expect(errors).toEqual([]);
});
