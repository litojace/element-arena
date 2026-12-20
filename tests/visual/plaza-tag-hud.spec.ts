import { expect, test, type Page } from "@playwright/test";
import { openPlaza, settle, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { PLAZA_SPRITE_PX } from "../../apps/client/src/plaza/plaza-cosmetics";

/*
 * A name tag the HUD covers fades out (owner, 20 Dec: at 667×375 in
 * Vietnamese "Người chạy bộ" read "N…ạy bộ" behind the Today button). The
 * Plaza draws its tags on the canvas and the HUD is DOM over it, so a tag
 * under a HUD piece fades out, and back in once it is clear
 * (plaza-hud-cover.ts), with an alpha ramp, never a blink.
 */

type Pt = { x: number; y: number };

/** The world point whose name tag's middle is at a spot on the page. */
async function feetUnder(page: Page, client: Pt): Promise<Pt> {
  return page.evaluate(
    ({ client, s }) => {
      const p = (window as any).__plaza,
        v = p.view(),
        r = document.querySelector("#pz-cv")!.getBoundingClientRect();
      const wx = v.x0 + (client.x - r.left) / v.z,
        wy = v.y0 + (client.y - r.top) / v.z;
      // The name's baseline is s·0.92 + 6 over the feet; its letters sit
      // about 4 px over that (drawBody).
      return { x: wx, y: wy + 4 + s * 0.92 + 6 };
    },
    { client, s: PLAZA_SPRITE_PX },
  );
}

/** Two who wander (TOWNSFOLK's order; their names follow the language). */
const STROLLER = 0,
  SIGHTSEER = 6;

/** Holds a townsperson still at a world point (the server's copy). */
async function pin(page: Page, who: number, at: Pt) {
  await page.evaluate(
    ({ who, at }) => {
      const w = window as any,
        f = w.__plazaWorld.copies.get(1).folk[who];
      f.body.x = at.x;
      f.body.y = at.y;
      f.tx = at.x;
      f.ty = at.y;
      f.wait = 60;
      f.emote = 0;
    },
    { who, at },
  );
}

/** The drawn body nearest a world point once it has arrived there. */
async function tagAt(page: Page, at: Pt) {
  return page.evaluate((at) => {
    const p = (window as any).__plaza,
      d = (o: any) => Math.hypot(o.x - at.x, o.y - at.y),
      b = [...p.others.values()]
        .filter((o: any) => o.bot && d(o) < 24)
        .sort((a: any, c: any) => d(a) - d(c))[0] as any;
    return b
      ? {
          name: b.name as string,
          alpha: b.tagAlpha as number | undefined,
          covered: b.tagCovered as boolean | undefined,
        }
      : null;
  }, at);
}

/**
 * Pins a townsperson so their tag sits on a spot of the page, again each
 * time (their walk, or the camera settling, may have moved it), and reads
 * their tag once they are drawn there.
 */
async function pinnedTag(page: Page, who: number, spot: Pt) {
  const at = await feetUnder(page, spot);
  await pin(page, who, at);
  return tagAt(page, at);
}

async function centreOf(page: Page, sel: string): Promise<Pt> {
  const box = (await page.locator(sel).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** A spot in the open: left of the player, under the top bar's band. */
async function openSpot(page: Page): Promise<Pt> {
  const r = (await page.locator("#pz-cv").boundingBox())!;
  return { x: r.x + r.width * 0.32, y: r.y + r.height * 0.55 };
}

async function holdStill(page: Page) {
  // The townsfolk come in a moment after the Plaza opens.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const folk = (window as any).__plazaWorld.copies.get(1)?.folk ?? [];
        return folk.length > 6;
      }),
    )
    .toBe(true);
  await page.evaluate(() => {
    const w = window as any;
    w.__plazaWorld.random = () => 0.99;
  });
}

test("a tag under the Today button fades out and back in, never blinks (667x375)", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 667, height: 375 });
  const errors = await openPlaza(page);
  await holdStill(page);
  await settle(page);
  // Start in the open: the tag reads in full.
  const open = await openSpot(page),
    near = { x: open.x + 80, y: open.y + 40 };
  await expect
    .poll(async () => (await pinnedTag(page, SIGHTSEER, open))?.alpha, {
      timeout: 20_000,
    })
    .toBe(1);
  expect((await pinnedTag(page, SIGHTSEER, open))!.covered).toBe(false);

  // Record its alpha every frame while it goes under the Today button.
  const from = await feetUnder(page, open);
  await page.evaluate((at) => {
    const w = window as any,
      seen: number[] = [],
      b = [...w.__plaza.others.values()].find(
        (o: any) => Math.hypot(o.x - at.x, o.y - at.y) < 24,
      ) as any;
    w.__tagSeen = seen;
    const tick = () => {
      seen.push(b.tagAlpha);
      if (seen.length < 600) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, from);
  const today = await centreOf(page, "#pz-quests");
  await expect
    .poll(async () => (await pinnedTag(page, SIGHTSEER, today))?.covered, {
      timeout: 20_000,
    })
    .toBe(true);
  await expect
    .poll(async () => (await pinnedTag(page, SIGHTSEER, today))?.alpha, {
      timeout: 5_000,
    })
    .toBe(0);
  // Faded out over frames, not switched off (CLAUDE.md, "Effects fade in
  // and out"): values between, no frame jumping by half or more.
  const seen: number[] = await page.evaluate(() => (window as any).__tagSeen);
  const between = seen.filter((a) => a > 0 && a < 1);
  expect(between.length).toBeGreaterThan(0);
  const jumps = seen.slice(1).map((a, i) => Math.abs(a - seen[i]));
  expect(Math.max(...jumps)).toBeLessThan(0.5);
  // A tag in the open nearby still reads in full.
  await expect
    .poll(async () => (await pinnedTag(page, STROLLER, near))?.alpha, {
      timeout: 20_000,
    })
    .toBe(1);
  await snap(page, info, "plaza-tag-hud-under-today");

  // Back in the open, it fades back in.
  await expect
    .poll(async () => (await pinnedTag(page, SIGHTSEER, open))?.alpha, {
      timeout: 20_000,
    })
    .toBe(1);

  // The HUD's boxes are measured when it changes, not every frame.
  const before = await page.evaluate(
    () => (window as any).__plaza.hudCovers().measures,
  );
  await page.waitForTimeout(1500);
  const after = await page.evaluate(
    () => (window as any).__plaza.hudCovers().measures,
  );
  expect(after - before).toBeLessThanOrEqual(3);
  expect(errors).toEqual([]);
});

// The look, for the review: a tag faded under the Today button and one in
// the open, at the phone sizes and on a desktop, in the longest languages.
for (const lang of ["vi", "es"])
  for (const size of [
    { width: 667, height: 375 },
    { width: 844, height: 390 },
    { width: 852, height: 393, island: true },
    { width: 1440, height: 900 },
  ])
    test(`tags under the HUD fade, in ${lang} (${size.width}x${size.height})`, async ({
      page,
    }, info) => {
      await page.addInitScript(
        (id) => localStorage.setItem("ea-locale", id),
        lang,
      );
      await page.setViewportSize(size);
      const errors = await openPlaza(page);
      if (size.island) await setInsets(page, ISLAND);
      await holdStill(page);
      await settle(page);
      const open = await openSpot(page),
        today = await centreOf(page, "#pz-quests");
      // Both held at once, then each read until it has settled.
      await expect
        .poll(
          async () => {
            const u = await pinnedTag(page, SIGHTSEER, today),
              o = await pinnedTag(page, STROLLER, open);
            return [u?.alpha, o?.alpha];
          },
          { timeout: 20_000 },
        )
        .toEqual([0, 1]);
      await snap(page, info, `plaza-tag-hud-${lang}-${size.width}`);
      expect(errors).toEqual([]);
    });
