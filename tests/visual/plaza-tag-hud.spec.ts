import {
  expect,
  test,
  type Browser,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { sellCoins } from "./coin-fakes";
import { openPlaza, settle, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { ISLAND, setInsets } from "./ui-measure";
import { PLAZA_SPRITE_PX } from "../../apps/client/src/plaza/plaza-cosmetics";
import { PLAZA_FOUNTAIN } from "../../packages/shared/src/plaza";
import { COVER_MEASURE_GAP_MS } from "../../apps/client/src/plaza/plaza-hud-cover";

/*
 * A name tag the HUD covers fades out (owner, 20 Dec: at 667×375 in
 * Vietnamese "Người chạy bộ" read "N…ạy bộ" behind the Today button). The
 * Plaza draws its tags on the canvas and the HUD is DOM over it, so a tag
 * under a HUD piece fades out, and back in once it is clear
 * (plaza-hud-cover.ts), with an alpha ramp, never a blink. Only what
 * players see covers: on a touch phone the joystick's see-through area
 * (the lower left) hides no tag.
 */

type Pt = { x: number; y: number };
type Size = {
  width: number;
  height: number;
  touch?: boolean;
  island?: boolean;
};

/** Two who wander and a café regular (TOWNSFOLK's order; their names
 *  follow the language). */
const STROLLER = 0,
  REGULAR = 4,
  SIGHTSEER = 5;

/** Where you stand, so every run (and main's, for the before shots) shows
 *  the same part of the square: south of the fountain, on its stones. */
const STAND = { x: PLAZA_FOUNTAIN.x, y: PLAZA_FOUNTAIN.y + 230 };

async function open(
  browser: Browser,
  size: Size,
  lang?: string,
  coins?: number,
): Promise<{ page: Page; errors: string[]; close: () => Promise<void> }> {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: !!size.touch,
    hasTouch: !!size.touch,
  });
  const page = await context.newPage();
  if (lang)
    await page.addInitScript(
      (id) => localStorage.setItem("ea-locale", id),
      lang,
    );
  if (coins !== undefined) {
    // Coin packs are sold: the "+" stands beside the balance.
    await sellCoins(page);
    await shopServer(page, { balance: coins });
  }
  const errors = await openPlaza(page);
  if (size.island) await setInsets(page, ISLAND);
  expect(
    await page
      .locator(".plaza-layer")
      .evaluate((l) => l.classList.contains("coarse")),
  ).toBe(!!size.touch);
  // The townsfolk come in a moment after the Plaza opens; they keep still.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          ((window as any).__plazaWorld.copies.get(1)?.folk ?? []).length > 6,
      ),
    )
    .toBe(true);
  await page.evaluate((at) => {
    const w = window as any;
    w.__plazaWorld.random = () => 0.99;
    w.__plazaPosition(at.x, at.y);
  }, STAND);
  // The camera eases to you: wait until it stands still.
  let last = "";
  await expect
    .poll(
      async () => {
        const v = JSON.stringify(
          await page.evaluate(() => {
            const v = (window as any).__plaza.view();
            return [Math.round(v.x0), Math.round(v.y0)];
          }),
        );
        const still = v === last;
        last = v;
        return still;
      },
      { timeout: 20_000, intervals: [300] },
    )
    .toBe(true);
  await settle(page);
  return { page, errors, close: () => context.close() };
}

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

/** Holds a townsperson still at a world point (the server's copy). */
async function pin(page: Page, who: number, at: Pt) {
  await page.evaluate(
    ({ who, at }) => {
      const f = (window as any).__plazaWorld.copies.get(1).folk[who];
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

/** The townsperson drawn nearest a world point, once they are there. */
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
 * time (their walk may have moved them), and reads their tag once they are
 * drawn there.
 */
async function pinnedTag(page: Page, who: number, spot: Pt) {
  const at = await feetUnder(page, spot);
  await pin(page, who, at);
  return tagAt(page, at);
}

/** On the Today button's right edge: half the tag under it, as players
 *  saw it ("N…ạy bộ"), so main's picture shows the cut. */
async function onTodayEdge(page: Page): Promise<Pt> {
  const box = (await page.locator("#pz-quests .pz-qbtn").boundingBox())!;
  return { x: box.x + box.width - 2, y: box.y + box.height * 0.45 };
}

/** A spot in the open: left of you, in the band under the top bar. */
async function openSpot(page: Page): Promise<Pt> {
  const r = (await page.locator("#pz-cv").boundingBox())!;
  return { x: r.x + r.width * 0.32, y: r.y + r.height * 0.55 };
}

/** The lower left, where a phone's joystick waits, see-through. */
async function stickSpot(page: Page): Promise<Pt> {
  const r = (await page.locator("#pz-cv").boundingBox())!;
  return { x: r.x + r.width * 0.22, y: r.y + r.height * 0.8 };
}

/** Holds each townsperson's tag on its spot until all read as asked. */
async function holdTags(
  page: Page,
  want: { who: number; spot: Pt; alpha: number }[],
) {
  await expect
    .poll(
      async () => {
        const got: (number | undefined)[] = [];
        for (const w of want)
          got.push((await pinnedTag(page, w.who, w.spot))?.alpha);
        return got;
      },
      { timeout: 20_000 },
    )
    .toEqual(want.map((w) => w.alpha));
}

test("a tag under the Today button fades out and back in, never blinks (667x375)", async ({
  browser,
}, info) => {
  const { page, errors, close } = await open(browser, {
    width: 667,
    height: 375,
  });
  const inOpen = await openSpot(page),
    near = { x: inOpen.x + 80, y: inOpen.y + 40 };
  // Start in the open: the tag reads in full.
  await holdTags(page, [{ who: SIGHTSEER, spot: inOpen, alpha: 1 }]);
  expect((await pinnedTag(page, SIGHTSEER, inOpen))!.covered).toBe(false);

  // Record its alpha every frame while it goes under the Today button.
  const from = await feetUnder(page, inOpen);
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
  const today = await onTodayEdge(page);
  await expect
    .poll(async () => (await pinnedTag(page, SIGHTSEER, today))?.covered, {
      timeout: 20_000,
    })
    .toBe(true);
  await holdTags(page, [{ who: SIGHTSEER, spot: today, alpha: 0 }]);
  // Faded out over frames, not switched off (CLAUDE.md, "Effects fade in
  // and out"): values between, no frame jumping by half or more.
  const seen: number[] = await page.evaluate(() => (window as any).__tagSeen);
  expect(seen.filter((a) => a > 0 && a < 1).length).toBeGreaterThan(0);
  const jumps = seen.slice(1).map((a, i) => Math.abs(a - seen[i]));
  expect(Math.max(...jumps)).toBeLessThan(0.5);
  // A tag in the open nearby still reads in full.
  await holdTags(page, [{ who: STROLLER, spot: near, alpha: 1 }]);
  await snap(page, info, "plaza-tag-hud-under-today");

  // Back in the open, it fades back in.
  await holdTags(page, [{ who: SIGHTSEER, spot: inOpen, alpha: 1 }]);

  // The HUD's boxes are measured when it changes, not every frame.
  const before = await page.evaluate(
    () => (window as any).__plaza.hudCovers().measures,
  );
  await page.waitForTimeout(1500);
  const after = await page.evaluate(
    () => (window as any).__plaza.hudCovers().measures,
  );
  // At most once every COVER_MEASURE_GAP_MS, however slow the frames
  // (CI draws a few a second), and nothing changes here: no more than that.
  expect(after - before).toBeLessThanOrEqual(
    Math.floor(1500 / COVER_MEASURE_GAP_MS) + 1,
  );
  expect(errors).toEqual([]);
  await close();
});

test("on a touch phone the joystick's see-through area hides no tag; its ring does while held (667x375)", async ({
  browser,
}, info) => {
  const { page, errors, close } = await open(browser, {
    width: 667,
    height: 375,
    touch: true,
  });
  const stick = await stickSpot(page);
  // The stick's area is there, and the spot is inside it.
  const joy = (await page.locator("#pz-joy").boundingBox())!;
  expect(stick.x).toBeLessThan(joy.x + joy.width);
  expect(stick.y).toBeGreaterThan(joy.y);
  await holdTags(page, [
    { who: STROLLER, spot: stick, alpha: 1 },
    { who: SIGHTSEER, spot: await onTodayEdge(page), alpha: 0 },
  ]);
  await snap(page, info, "plaza-tag-hud-touch-stick-open");

  // A thumb on the stick shows its ring: a tag under the ring fades, and
  // comes back when the thumb lifts.
  const covers = () =>
    page.evaluate(() => (window as any).__plaza.hudCovers().rects.length);
  const idle = await covers();
  const thumb = {
    pointerId: 7,
    pointerType: "touch",
    isPrimary: true,
    clientX: stick.x,
    clientY: stick.y + 30,
    bubbles: true,
  };
  await page.locator("#pz-joy").dispatchEvent("pointerdown", thumb);
  await expect(page.locator("#pz-ring")).toBeVisible();
  await expect.poll(covers).toBe(idle + 1);
  await holdTags(page, [{ who: STROLLER, spot: stick, alpha: 0 }]);
  await page.locator("#pz-joy").dispatchEvent("pointerup", thumb);
  await expect(page.locator("#pz-ring")).toBeHidden();
  await expect.poll(covers).toBe(idle);
  await holdTags(page, [{ who: STROLLER, spot: stick, alpha: 1 }]);
  expect(errors).toEqual([]);
  await close();
});

// The "+" beside the balance is a piece of its own (iap/balance-button.ts).
test("the longest tag fades under the coins' plus, beside a long balance (667x375)", async ({
  browser,
}, info) => {
  const { page, errors, close } = await open(
    browser,
    { width: 667, height: 375, touch: true },
    "es",
    1_234_567,
  );
  const plus = (await page.locator("#account-coins-add").boundingBox())!;
  const middle = {
    x: plus.x + plus.width / 2,
    y: plus.y + plus.height / 2,
  };
  const inOpen = await openSpot(page);
  await holdTags(page, [{ who: REGULAR, spot: inOpen, alpha: 1 }]);
  await holdTags(page, [{ who: REGULAR, spot: middle, alpha: 0 }]);
  await snap(page, info, "plaza-tag-hud-under-plus");
  // By the plus itself, not only by what stands either side of it.
  expect(
    await page.evaluate(
      (width) =>
        (window as any).__plaza
          .hudCovers()
          .rects.some((r: any) => Math.abs(r.x1 - r.x0 - width) < 1),
      plus.width,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
  await close();
});

// The look, for the review: a tag faded on the Today button and tags in
// the open (one where a phone's stick waits), touch on the phones, in the
// longest languages. BEFORE_SHOTS=1 takes main's (no fade) at the same
// spots: it waits for the townsfolk, not for their tags.
const SHOTS: Size[] = [
  { width: 667, height: 375, touch: true },
  { width: 844, height: 390, touch: true },
  { width: 852, height: 393, touch: true, island: true },
  { width: 1440, height: 900 },
];
const BEFORE = !!process.env.BEFORE_SHOTS;

async function look(
  browser: Browser,
  info: TestInfo,
  lang: string,
  size: Size,
) {
  const { page, errors, close } = await open(browser, size, lang);
  const want = [
    { who: REGULAR, spot: await onTodayEdge(page), alpha: 0 },
    { who: STROLLER, spot: await openSpot(page), alpha: 1 },
    ...(size.touch
      ? [{ who: SIGHTSEER, spot: await stickSpot(page), alpha: 1 }]
      : []),
  ];
  if (BEFORE)
    await expect
      .poll(
        async () => {
          let all = true;
          for (const w of want)
            all = !!(await pinnedTag(page, w.who, w.spot)) && all;
          return all;
        },
        { timeout: 20_000 },
      )
      .toBe(true);
  else await holdTags(page, want);
  await page.waitForTimeout(400);
  const touch = size.touch ? "-touch" : "";
  await snap(
    page,
    info,
    `${BEFORE ? "before" : "after"}-tag-hud-${lang}-${size.width}${touch}`,
  );
  expect(errors).toEqual([]);
  await close();
}

for (const lang of ["vi", "es"])
  for (const size of SHOTS)
    test(`tags under the HUD fade, in ${lang} (${size.width}x${size.height}${size.touch ? ", touch" : ""})`, async ({
      browser,
    }, info) => look(browser, info, lang, size));
