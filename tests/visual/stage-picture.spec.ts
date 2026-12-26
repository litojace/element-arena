import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { showAskedCast } from "./cast";
import { openLobby } from "./helpers";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

/**
 * At Low, a stage's still fighter is one picture in its box once drawn
 * (art/stage-picture.ts), not ~440 inline SVG elements that every screen's
 * open and close styled again (a Moto G Stylus 2025 on Low, 21 Dec 2026):
 * the Lobby's 18 taps of six rail screens, Settings, the profile and PLAY
 * restyled 14,440 elements, now 9,206.
 */
test.use({
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  isMobile: true,
});

test("the Lobby's still fighter is one picture in the same box", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("ea-graphics", "low");
    localStorage.setItem(
      "arena-tour:11111111-1111-4111-8111-111111111111",
      "done",
    );
  });
  await openLobby(page);
  const art = page.locator("#lobby-fighter-art > svg");
  // Swapped in once its picture is decoded.
  await expect(art.locator("image.stage-picture")).toHaveCount(1, {
    timeout: 20_000,
  });
  // Nothing inline is left: only what it wears, a picture behind it and one
  // in front at most (still-cosmetics.spec.ts).
  await expect(art.locator("*:not(image)")).toHaveCount(0);
  expect(await art.locator("image").count()).toBeLessThanOrEqual(3);
  // The box as the inline drawing had it: the stage's frame, unclipped.
  await expect(art).toHaveAttribute("viewBox", /^-20 /);
  await expect(art).toHaveAttribute("overflow", "visible");
  // The next fighter shows a drawing in the same frame as the tap: the
  // inline one until its picture is decoded, never an empty box.
  const drawn = await page.evaluate(
    () =>
      new Promise<number>((done) => {
        document.querySelector<HTMLElement>('[data-lobby-step="1"]')!.click();
        requestAnimationFrame(() =>
          done(document.querySelectorAll("#lobby-fighter-art > svg *").length),
        );
      }),
  );
  expect(drawn).toBeGreaterThan(0);
});

test("every fighter's stage art fits inside its picture", async ({ page }) => {
  test.setTimeout(240_000);
  await page.route("**/stage-picture-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/stage-picture-page");
  await showAskedCast(page);
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  // Every fighter bare, and in every skin at each stage: how far its
  // painted drawing reaches past the stage's frame (art units), against
  // the room the picture has there.
  const found = await page.evaluate(async (root) => {
    const sel = await import(
      `/@fs${root}/apps/client/src/fighter-selection.ts`
    );
    const pic = await import(
      `/@fs${root}/apps/client/src/art/stage-picture.ts`
    );
    const shop = await import(`/@fs${root}/packages/shared/src/shop.ts`);
    const shared = await import(`/@fs${root}/packages/shared/src/index.ts`);
    const looks: [string, { skin: string; stage: number } | null][] = [
      ...Object.keys(shared.CHARACTERS).map((id): [string, null] => [id, null]),
      ...shop.CHAMPION_SKINS.flatMap((s: { id: string; champion: string }) =>
        [1, 2, 3].map((stage): [string, { skin: string; stage: number }] => [
          s.champion,
          { skin: s.id, stage },
        ]),
      ),
    ];
    // Looked at with twice the room around the frame.
    const M = 2 * pic.STAGE_PICTURE_ROOM;
    let reach = 0,
      drawn = 0,
      worst = "";
    for (const [id, skin] of looks) {
      // The drawing as inline (each look asked for once: a picture, where
      // one is made, comes only from a later call).
      let svg: string = sel.fighterStageArt(id, "check", skin, {});
      if (!svg.startsWith("<svg")) continue;
      const [x, y, w, h] = svg
        .match(/viewBox="([^"]+)"/)![1]
        .split(/\s+/)
        .map(Number);
      svg = svg.replace(
        /viewBox="[^"]+"/,
        `viewBox="${x - M} ${y - M} ${w + 2 * M} ${h + 2 * M}" width="${w + 2 * M}" height="${h + 2 * M}"`,
      );
      const url = URL.createObjectURL(
        new Blob([svg], { type: "image/svg+xml" }),
      );
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = w + 2 * M;
      c.height = h + 2 * M;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let l = c.width,
        t = c.height,
        r = -1,
        b = -1;
      for (let yy = 0; yy < c.height; yy++)
        for (let xx = 0; xx < c.width; xx++)
          if (d[(yy * c.width + xx) * 4 + 3] > 8) {
            if (xx < l) l = xx;
            if (xx > r) r = xx;
            if (yy < t) t = yy;
            if (yy > b) b = yy;
          }
      if (r < 0) continue;
      drawn++;
      const past = Math.max(M - l, M - t, r + 1 - (M + w), b + 1 - (M + h));
      if (past > reach) {
        reach = past;
        worst = `${id} ${skin ? `${skin.skin} stage ${skin.stage}` : ""}`;
      }
    }
    return {
      looks: looks.length,
      drawn,
      reach,
      worst,
      room: pic.STAGE_PICTURE_ROOM,
    };
  }, ROOT);
  console.log(JSON.stringify(found));
  // Something was looked at: every fighter and skin drew.
  expect(found.drawn).toBe(found.looks);
  expect(found.reach, found.worst).toBeLessThanOrEqual(found.room);
});

test("the Shop, the Wardrobe and the Fighters hold their fighter as pictures", async ({
  page,
}) => {
  // Their still fighter (two copies at Low) and the fighter's portrait at
  // the foot were ~270 and ~430 inline SVG elements each, styled with
  // every open and close: the Wardrobe held 1,190 elements, now ~215.
  await page.addInitScript(() => {
    localStorage.setItem("ea-graphics", "low");
    localStorage.setItem(
      "arena-tour:11111111-1111-4111-8111-111111111111",
      "done",
    );
  });
  await openLobby(page);
  const panel = page.locator(".ui-panel:not([data-ui-leaving])");
  const inline = () =>
    panel.evaluate((p) =>
      Array.from(
        p.querySelectorAll("svg[data-fighter], .shop-preview-fallback > svg"),
      )
        .map((s) => s.getElementsByTagName("*").length)
        .reduce((a, b) => a + b, 0),
    );
  for (const screen of ["shop", "wardrobe", "fighters"]) {
    await page.click(`.lobby-rail [data-lobby-action="${screen}"]`);
    await expect(panel).toBeVisible();
    // Each still swapped in for its picture once decoded.
    await expect
      .poll(inline, {
        timeout: 20_000,
        message: `${screen}: inline fighter art`,
      })
      .toBeLessThanOrEqual(2 * 2);
    // The fighter at the foot (the Shop\'s foot shows the chosen item).
    if (screen === "wardrobe")
      await expect(
        panel.locator(".fit-foot-art > img.fighter-portrait"),
      ).toHaveCount(1);
    if (screen === "fighters")
      await expect(
        panel.locator(".ui-avatar > img.fighter-portrait"),
      ).toHaveCount(1);
    await panel.locator("[data-ui-close]").first().click();
    await expect(panel).toHaveCount(0);
  }
});
