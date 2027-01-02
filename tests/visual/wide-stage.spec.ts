import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { cutEdges, readInk, watchInk } from "./stage-ink";

// An entrance or a victory wider than a phone's Shop stage plays on the whole
// panel, over the list (screens/wide-stage.ts): shown in the narrow stage, its
// fighter was a quarter of its size (25 Dec 2026).
test.use({ isMobile: true, hasTouch: true });
test.setTimeout(150_000);

/** What a scene's stage and list look like now. */
const look = (page: Page) =>
  page.evaluate(() => {
    const at = (s: string) => document.querySelector<HTMLElement>(s)!,
      host = at(".shop-live-stage"),
      stage = at(".fit-stage").getBoundingClientRect(),
      seen = host.querySelector(".stage-light")!.getAttribute("viewBox")!,
      list = at("[data-fit-region=body]");
    return {
      wide: at(".fit-room").dataset.wideStage ?? "",
      stage: Math.round(stage.width),
      /** A unit of the fighter's art, px: the light shares its camera. */
      unit: +(host.offsetWidth / Number(seen.split(" ")[2])).toFixed(3),
      scroll: list.scrollTop,
      listAt: Math.round(list.getBoundingClientRect().left),
      picked: at(".fit-room").querySelectorAll('[aria-pressed="true"]').length,
      focus: document.activeElement?.getAttribute("data-fit-play") ?? "",
    };
  });
/** `before`, but for what a scene leaves changed. The fighter's size may be
 *  half a percent off: a stage measured while its panel still opens (it grows
 *  from 98.5%, hub-panel.ts) reads the room for its buttons as that much too
 *  large, so the fighter is up to 0.2% too small until it is measured again,
 *  as after a scene. */
const asBefore = (
  before: Awaited<ReturnType<typeof look>>,
  changed: { focus: string },
) => ({ ...before, ...changed, unit: expect.closeTo(before.unit, 2) });
/** The Wardrobe with `skin` on your fighter, its rig ready and its list
 *  scrolled. */
async function wardrobeIn(page: Page, skin: string, victory?: string) {
  const extra = ["garden-entrance", "rainbow-entrance", "winter-victory"],
    worn = victory ? [victory] : [];
  await page.addInitScript(() => ((window as any).__savedFighter = "voltkit"));
  await shopServer(page, {
    looks: { voltkit: { skin, stage: 3 } },
    owned: [skin, ...extra, ...worn],
    raids: { cosmetics: [...extra, ...worn] },
    loadout: victory ? { victory } : {},
  } as never);
  await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
  await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(
    /is-ready/,
    { timeout: 40_000 },
  );
  await settle(page);
  await page
    .locator("[data-fit-region=body]")
    .evaluate((list) => list.scrollBy(0, 60));
}
const press = (page: Page, slot: string) =>
  page.locator(`[data-fit-play="${slot}"]`).tap();
const phase = (page: Page) => async () => (await look(page)).wide;
for (const [width, height] of [
  [667, 375],
  [844, 390],
  [852, 393],
] as const)
  for (const [name, skin, slot, victory] of [
    ["gate", "voltkit-stormcrown", "entrance"],
    ["greatsword", "voltkit-stormcrown", "victory"],
    ["moon jar", "voltkit-goldmend", "entrance"],
    ["mended plate", "voltkit-goldmend", "victory"],
    ["Rainbow Fan", "voltkit-stormcrown", "victory", "rainbow-fan"],
  ] as const)
    test(`the ${name} plays whole over the list at ${width}×${height}`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width, height });
      await wardrobeIn(page, skin, victory);
      const before = await look(page);
      await watchInk(page);
      await press(page, slot);
      await expect.poll(phase(page)).toBe("open");
      await page.waitForTimeout(900);
      const wide = await look(page);
      expect(wide.stage).toBeGreaterThan(before.stage * 2);
      expect(wide.unit / before.unit).toBeGreaterThanOrEqual(0.8);
      // The list is only covered: it stands where it stood.
      expect([wide.scroll, wide.listAt]).toEqual([
        before.scroll,
        before.listAt,
      ]);
      await snap(page, info, `wide-stage-${name}-${width}`);
      await expect.poll(phase(page), { timeout: 20_000 }).toBe("");
      await expect
        .poll(() => look(page))
        .toEqual(asBefore(before, { focus: slot }));
      expect(cutEdges(await readInk(page))).toEqual([]);
    });

test.describe("at 667×375", () => {
  test.use({ viewport: { width: 667, height: 375 } });

  test("a tap ends the scene, and lands on nothing under it", async ({
    page,
  }) => {
    await wardrobeIn(page, "voltkit-stormcrown");
    const slot = page.locator('[data-fit-slot="victory"]'),
      spot = (await slot.boundingBox())!,
      before = await look(page);
    await press(page, "entrance");
    await expect.poll(phase(page)).toBe("open");
    await page.touchscreen.tap(
      spot.x + spot.width / 2,
      spot.y + spot.height / 2,
    );
    await expect.poll(phase(page)).toBe("");
    await expect
      .poll(() => look(page))
      .toEqual(asBefore(before, { focus: "entrance" }));
    // The next tap there is the list's again.
    await slot.tap();
    await expect(slot).toHaveAttribute("aria-selected", "true");
  });

  // The corners' light moved by its `right`: while the scene's first frame
  // kept the page busy it stayed behind the stage's edge, and a seam showed.
  test("the stage grows by what moves while the page is busy", async ({
    page,
  }) => {
    await wardrobeIn(page, "voltkit-stormcrown");
    await page.evaluate(() => {
      const room = document.querySelector<HTMLElement>(".fit-room")!;
      new MutationObserver((_, seen) => {
        seen.disconnect();
        // (The script starts its moves in the same task as it opens.)
        (window as any).__moved = room
          .getAnimations({ subtree: true })
          .filter((move) => !(move instanceof CSSTransition))
          .filter((move) => !(move instanceof CSSAnimation))
          .flatMap((move) => {
            const effect = move.effect as KeyframeEffect,
              frame = effect.getKeyframes()[0]!,
              timing = ["offset", "computedOffset", "easing", "composite"];
            return Object.keys(frame)
              .filter((key) => !timing.includes(key))
              .map((key) => `${effect.pseudoElement ?? ""} ${key}`.trim());
          });
      }).observe(room, { attributeFilter: ["data-wide-stage"] });
    });
    await press(page, "entrance");
    await expect.poll(phase(page)).toBe("open");
    const moved = await page.evaluate(() => (window as any).__moved);
    expect([...new Set(moved)].sort()).toEqual([
      "::before scale",
      "clipPath",
      "opacity",
      "scale",
      "translate",
    ]);
  });

  test("Escape ends the scene, not the Wardrobe", async ({ page }) => {
    await wardrobeIn(page, "voltkit-stormcrown");
    await press(page, "victory");
    await expect.poll(phase(page)).toBe("open");
    await page.keyboard.press("Escape");
    await expect.poll(phase(page)).toBe("");
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".fit-room")).toBeHidden();
  });

  // The closing picture is laid where the live one is. On a slow phone the
  // timer came before the move's last frames, and a second, faded fighter
  // stood beside the first.
  test("the closing picture lies on the fighter, however slow the move", async ({
    page,
  }) => {
    await wardrobeIn(page, "voltkit-stormcrown");
    /** Where the closing picture lay, its moves run at `rate`. */
    const leftAt = async (rate: number) => {
      await press(page, "victory");
      await expect.poll(phase(page)).toBe("open");
      await page.waitForTimeout(400);
      await page.evaluate((rate) => {
        const w = window as any;
        w.__left = null;
        const room = document.querySelector<HTMLElement>(".fit-room")!;
        new MutationObserver((_, seen) => {
          if (room.dataset.wideStage !== "closing") return;
          seen.disconnect();
          for (const move of room.getAnimations({ subtree: true }))
            move.playbackRate *= rate;
        }).observe(room, { attributeFilter: ["data-wide-stage"] });
        new MutationObserver((_, seen) => {
          const copy = document.querySelector(".wide-stage-left canvas");
          if (!copy) return;
          seen.disconnect();
          const { left, top, width } = copy.getBoundingClientRect();
          w.__left = [left, top, width].map(Math.round);
        }).observe(document.body, { childList: true });
      }, rate);
      await page.keyboard.press("Escape");
      await expect.poll(phase(page)).toBe("");
      return page.evaluate(() => (window as any).__left as number[] | null);
    };
    const done = await leftAt(20);
    expect(done).not.toBeNull();
    const slow = (await leftAt(0.3))!;
    for (const [i, at] of done!.entries())
      expect(Math.abs(slow[i] - at)).toBeLessThanOrEqual(1);
  });

  test("a chosen tile plays its scene again at one press", async ({ page }) => {
    await wardrobeIn(page, "voltkit-stormcrown");
    await page.locator('[data-fit-slot="victory"]').tap();
    const tile = page.locator('[data-ui-item="none"]');
    for (let time = 0; time < 2; time++) {
      await tile.tap();
      await expect.poll(phase(page)).toBe("open");
      await page.touchscreen.tap(400, 200);
      await expect.poll(phase(page)).toBe("");
      await expect(tile).toBeFocused();
    }
  });

  test("with Reduce motion the wide stage fades, and nothing grows", async ({
    page,
  }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await wardrobeIn(page, "voltkit-goldmend");
    const before = await look(page);
    const moved = await page.evaluate(() => {
      document
        .querySelector<HTMLElement>('[data-fit-play="entrance"]')!
        .click();
      return document.getAnimations().flatMap((a) => {
        const { target } = a.effect as KeyframeEffect;
        return target?.closest(".fit-room")
          ? (a.effect as KeyframeEffect)
              .getKeyframes()
              .flatMap((k) => Object.keys(k))
          : [];
      });
    });
    expect(moved).toContain("opacity");
    for (const grows of ["scale", "translate", "clipPath"])
      expect(moved).not.toContain(grows);
    await page.waitForTimeout(500);
    const wide = await look(page);
    expect(wide.unit / before.unit).toBeGreaterThanOrEqual(0.8);
    await snap(page, info, "wide-stage-calm");
    await expect.poll(phase(page), { timeout: 20_000 }).toBe("");
  });
});

test("a desktop's stage has the room, and stays as it is", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await wardrobeIn(page, "voltkit-stormcrown");
  const { stage } = await look(page);
  await press(page, "entrance");
  await page.waitForTimeout(600);
  expect(await look(page)).toMatchObject({ wide: "", stage });
});
