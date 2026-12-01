import { expect, test, type Page } from "@playwright/test";
import { openPlaza, snap } from "./helpers";

/*
 * Fighters in the Plaza turn with how they walk (plaza-view.ts, owner,
 * 1 Dec): the back walking up the screen, the side walking across, the
 * face walking down, and the face again a moment after they stop.
 */
const me = (page: Page) =>
  page.evaluate(() => {
    const P = (window as any).__plaza.P;
    const painted = P.img?.views?.get(P.view)?.sprite;
    return {
      view: P.view as string,
      face: P.face as number,
      // The view's own picture is what is drawn, not the front's.
      painted: P.view === "down" ? !!P.img?.sprite : !!painted,
    };
  });

async function walk(page: Page, key: string, view: string, face?: number) {
  await page.keyboard.down(key);
  await expect
    .poll(async () => {
      const m = await me(page);
      return m.view === view && m.painted && (face == null || m.face === face);
    })
    .toBe(true);
}

for (const size of [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
]) {
  test(`walking turns your fighter: back, side, face (${size.width}x${size.height})`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    const errors = await openPlaza(page);
    const layer = page.locator(".plaza-layer");
    await layer.focus();
    // Standing: the front, as before.
    expect((await me(page)).view).toBe("down");

    await walk(page, "w", "up");
    await snap(page, info, `plaza-turn-up-${size.width}`);
    await page.keyboard.up("w");

    // Across to the right: the side view, mirrored by face (> 0 right).
    await walk(page, "d", "left", 1);
    await snap(page, info, `plaza-turn-right-${size.width}`);
    await page.keyboard.up("d");

    await walk(page, "a", "left", -1);
    await snap(page, info, `plaza-turn-left-${size.width}`);
    await page.keyboard.up("a");

    // Stopped: back to the camera within a moment.
    await expect.poll(async () => (await me(page)).view).toBe("down");
    await snap(page, info, `plaza-turn-still-${size.width}`);
    expect(errors).toEqual([]);
  });
}

test("others turn as they walk too", async ({ page }, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const errors = await openPlaza(page);
  await page.evaluate(() => {
    const w = window as any,
      me = w.__plazaWorld.bodyOf("local");
    w.__plazaWorld.join("other", "acct-other", {
      name: "Rin",
      level: 7,
      character: "tidefin",
      skin: null,
    });
    Object.assign(w.__plazaWorld.bodyOf("other"), {
      x: me.x + 90,
      y: me.y + 60,
    });
    // Rin walks up the screen past you, a step a frame (the server's body).
    const rin = w.__plazaWorld.bodyOf("other");
    w.__walk = setInterval(() => (rin.y -= 3), 16);
  });
  const rin = () =>
    page.evaluate(() => {
      const b = [...(window as any).__plaza.others.values()].find(
        (o: any) => o.name === "Rin",
      );
      return b
        ? { view: b.view, painted: !!b.img?.views?.get("up")?.sprite }
        : null;
    });
  await expect
    .poll(
      async () => {
        const r = await rin();
        return r?.view === "up" && r.painted;
      },
      { timeout: 15_000 },
    )
    .toBe(true);
  await snap(page, info, "plaza-turn-other-up");
  // Stopped: their face again.
  await page.evaluate(() => clearInterval((window as any).__walk));
  await expect.poll(async () => (await rin())?.view).toBe("down");
  expect(errors).toEqual([]);
});
