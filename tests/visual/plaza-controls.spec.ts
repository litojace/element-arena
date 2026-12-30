import { expect, test, type Browser, type Page } from "@playwright/test";
import { dismissBought, openPlaza, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { shopServer } from "./shop-server";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";

// Players get Poster, on iPads too (CLAUDE.md, "One look").
// On the Plaza, the header's avatar opens your card over the Plaza: you
// stay where you are (it used to send you back to the Lobby, owner 24 Nov).
// The header's coins open the Shop there too (owner, 2 Dec).
// The controls you play with (Dash, Jump, the stick, fishing's buttons)
// grow with a touch screen's short side, on a straight line from a phone's
// to the owner's pick on an iPad Pro 13" (24 Nov; the line, 22 Dec).
type Inset = { left: number; right: number; top: number; bottom: number };
const SIZES: {
  name: string;
  width: number;
  height: number;
  touch: boolean;
  inset?: Inset;
}[] = [
  {
    name: "desktop",
    width: 1440,
    height: 900,
    touch: false,
  },
  {
    name: "ipad",
    width: 1366,
    height: 1024,
    touch: true,
  },
  {
    name: "ipad-mini",
    width: 1133,
    height: 744,
    touch: true,
  },
  { name: "ipad-11", width: 1210, height: 834, touch: true },
  { name: "fold", width: 841, height: 701, touch: true },
  {
    name: "phone-se",
    width: 667,
    height: 375,
    touch: true,
  },
  {
    name: "phone",
    width: 844,
    height: 390,
    touch: true,
  },
  {
    name: "island",
    width: 852,
    height: 393,
    touch: true,
    inset: { left: 59, right: 59, bottom: 21, top: 0 },
  },
];

type Size = (typeof SIZES)[number];
interface OpenOptions {
  shop?: boolean;
  lang?: string;
  at?: Date;
}
/** A touch screen taller than a phone: an iPad or an open fold. */
const isTablet = (size: Size) => size.touch && size.height >= 500;
/** Each control's width on a phone and on an iPad Pro 13" (px). */
const PICKS = {
  dash: [70, 112],
  jump: [88, 148],
  ring: [124, 150],
  cast: [92, 162],
  hold: [112, 186],
} as const;
/** Its width on `size`: a phone's up to a short side of 480, the pick from 900. */
const widthOn = (size: Size, control: keyof typeof PICKS) => {
  const [phone, pick] = PICKS[control],
    share = (Math.min(size.width, size.height) - 480) / (900 - 480);
  return phone + (pick - phone) * Math.max(0, Math.min(1, share));
};
type Box = { x: number; y: number; width: number; height: number };
/** How much two round buttons overlap (px; negative: their gap). */
const overlap = (a: Box, b: Box) =>
  (a.width + b.width) / 2 -
  Math.hypot(
    a.x + a.width / 2 - b.x - b.width / 2,
    a.y + a.height / 2 - b.y - b.height / 2,
  );

/**
 * Ten minutes before an orb shower. One falls every quarter hour (UTC) for a
 * minute (ORB_SHOWER), and the line that counts down to the next is gone
 * meanwhile: on the machine's own clock a test that reads it failed whenever
 * it landed there (CI's run 52793955178, at 17:30 UTC).
 */
const BETWEEN_SHOWERS = new Date("2026-11-04T05:20:00Z");

/** `at`: the page's clock starts there and runs on (else the machine's). */
async function open(
  browser: Browser,
  size: Size,
  { shop = false, lang = "en", at }: OpenOptions = {},
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.touch,
    hasTouch: size.touch,
  });
  const page = await context.newPage();
  if (at) await page.clock.install({ time: at });
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  if (shop) await shopServer(page, { balance: 2340, cost: 1200 });
  const errors = await openPlaza(page);
  if (size.inset)
    await page.evaluate((inset) => {
      for (const [key, value] of Object.entries(inset))
        document.documentElement.style.setProperty(
          `--safe-${key}`,
          `${value}px`,
        );
    }, size.inset);
  return { context, page, errors };
}

for (const size of SIZES)
  test(`your card opens over the Plaza (${size.name})`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await open(browser, size);
    // On tablets the round buttons are small beside them (owner's size C),
    // their words whole. In Poster they are bare icons with the word under
    // them (#656); the gift box's <small> is its count, a red badge on the
    // box's corner, and its word (Gifts) is the box's ::after.
    if (isTablet(size)) {
      const rounds = await page
        .locator(".plaza-layer .pz-left .pz-round")
        .evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect(),
              s = el.querySelector("small")!,
              t = s.getBoundingClientRect(),
              badge = getComputedStyle(s).position === "absolute";
            // The word: the <small>, or the ::after where the <small> is a
            // badge. A pseudo-element has no box, so its width is its text's,
            // measured in its own font and letter spacing.
            let left = t.left,
              right = t.right,
              font = parseFloat(getComputedStyle(s).fontSize);
            if (badge) {
              const a = getComputedStyle(el, "::after"),
                text = a.content.replace(/^"|"$/g, ""),
                ctx = document.createElement("canvas").getContext("2d")!;
              ctx.font = a.font;
              const shown =
                  a.textTransform === "uppercase" ? text.toUpperCase() : text,
                w =
                  ctx.measureText(shown).width +
                  (parseFloat(a.letterSpacing) || 0) * shown.length;
              left = r.left + (r.width - w) / 2;
              right = left + w;
              font = parseFloat(a.fontSize);
            }
            return {
              id: el.id,
              w: r.width,
              // Within the box's inscribed band, 4 px in from each side.
              fits: left >= r.left + 4 && right <= r.right - 4,
              font,
              // A badge stays on the box: inside it, at its top.
              badgeIn:
                !badge ||
                (t.left >= r.left &&
                  t.right <= r.right &&
                  t.top >= r.top &&
                  t.bottom <= r.top + r.height / 2),
            };
          }),
        );
      for (const r of rounds) {
        expect(Math.round(r.w), `${r.id} round button`).toBe(56);
        expect(r.fits, `${r.id}: its word fits`).toBe(true);
        expect(r.font, r.id).toBeGreaterThanOrEqual(11);
        expect(r.badgeIn, `${r.id}: its badge on the box`).toBe(true);
      }
    }
    // Dash and Jump: their size on the line (a computer's are its own), round.
    for (const [id, width] of [
      ["#pz-dash", size.touch ? widthOn(size, "dash") : 67.2],
      ["#pz-jump", size.touch ? widthOn(size, "jump") : 88.2],
    ] as const) {
      const b = (await page.locator(id).boundingBox())!;
      expect(Math.abs(b.width - width), `${id}: ${b.width}`).toBeLessThan(0.5);
      expect(Math.abs(b.width - b.height), `${id} round`).toBeLessThan(1);
      expect(b.x + b.width, `${id} on screen`).toBeLessThanOrEqual(size.width);
      expect(b.y + b.height, `${id} on screen`).toBeLessThanOrEqual(
        size.height,
      );
    }
    // The stick: its ring where the thumb lands, the knob as far as the
    // ring's edge and no further.
    if (size.touch) {
      const x = 140 + (size.inset?.left ?? 0),
        y = size.height - 110;
      await page.evaluate(
        ([x, y]) => {
          const el = document.getElementById("pz-joy")!;
          const at = (type: string, cx: number, cy: number) =>
            el.dispatchEvent(
              new PointerEvent(type, {
                bubbles: true,
                pointerId: 7,
                pointerType: "touch",
                clientX: cx,
                clientY: cy,
              }),
            );
          at("pointerdown", x, y);
          at("pointermove", x + 400, y);
        },
        [x, y],
      );
      const ring = (await page.locator("#pz-ring").boundingBox())!;
      const knob = (await page.locator("#pz-knob").boundingBox())!;
      expect(
        Math.abs(ring.width - widthOn(size, "ring")),
        `the stick's ring: ${ring.width}`,
      ).toBeLessThan(0.5);
      expect(Math.abs(ring.x + ring.width / 2 - x)).toBeLessThan(2);
      // Pushed far right: the knob's middle on the ring's right edge.
      expect(
        Math.abs(knob.x + knob.width / 2 - (ring.x + ring.width)),
      ).toBeLessThan(2);
      await snap(page, info, `plaza-profile-${size.name}-stick`);
      await page.evaluate(() =>
        dispatchEvent(
          new PointerEvent("pointerup", { pointerId: 7, bubbles: true }),
        ),
      );
      await expect(page.locator("#pz-ring")).toBeHidden();
    }
    await snap(page, info, `plaza-profile-${size.name}-hud`);

    await page.click("#account-profile");
    const card = page.locator(
      ".plaza-layer > .ui-panel-host > .ui-panel:not([data-ui-leaving])",
    );
    await expect(card).toBeVisible();
    // Still on the Plaza: the scene, the switch and the playground.
    expect(await page.evaluate(() => document.body.dataset.hubScene)).toBe(
      "plaza",
    );
    await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible();
    await expect(page.locator(".plaza-layer .pz-hud")).toBeHidden();
    // Clear of the header, inside the screen.
    const box = (await card.boundingBox())!;
    const head = (await page.locator("#account-profile").boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(head.y + head.height);
    expect(box.x + box.width).toBeLessThanOrEqual(size.width);
    expect(box.y + box.height).toBeLessThanOrEqual(size.height);
    await page.waitForTimeout(400);
    await snap(page, info, `plaza-profile-${size.name}-open`);

    // Escape closes it; the Plaza's buttons come back.
    await page.keyboard.press("Escape");
    await expect(page.locator(".plaza-layer .ui-panel")).toHaveCount(0);
    await expect(page.locator(".plaza-layer .pz-left")).toBeVisible();
    expect(await page.evaluate(() => document.body.dataset.hubScene)).toBe(
      "plaza",
    );

    // Open again, then go to the Lobby: it closes with the Plaza, and
    // opens in the Lobby from there.
    await page.click("#account-profile");
    await expect(card).toBeVisible();
    await page.click('#hub-scenes [data-hub-scene="lobby"]');
    await expect(page.locator(".plaza-layer .ui-panel")).toHaveCount(0);
    await page.click("#account-profile");
    await expect(
      page.locator(".lobby-layer > .ui-panel-host > .ui-panel"),
    ).toBeVisible();
    expect(errors).toEqual([]);
    await context.close();
  });

// The header's coins open the Shop over the Plaza: you stay where you are,
// can buy there, and it closes back to the Plaza (it used to send you to
// the Lobby).
for (const size of SIZES.filter((s) => !isTablet(s)))
  test(`the Shop opens over the Plaza (${size.name})`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await open(browser, size, { shop: true });
    await page.click("#account-coins");
    const shop = page.locator(
      ".plaza-layer > .ui-panel-host > .fit-room:not([data-ui-leaving])",
    );
    await expect(shop).toBeVisible();
    await expect(shop).toHaveAttribute("aria-label", "Shop");
    // Still on the Plaza: the scene stays, its buttons step aside.
    expect(await page.evaluate(() => document.body.dataset.hubScene)).toBe(
      "plaza",
    );
    await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible();
    await expect(page.locator(".plaza-layer .pz-hud")).toBeHidden();
    await expect(page.locator(".lobby-layer")).toHaveCount(0);
    // Clear of the header, inside the screen and its safe areas.
    await settle(page);
    const box = (await shop.boundingBox())!;
    const head = (await page.locator("#account-coins").boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(head.y + head.height - 1);
    expect(box.x).toBeGreaterThanOrEqual((size.inset?.left ?? 0) - 1);
    expect(box.x + box.width).toBeLessThanOrEqual(
      size.width - (size.inset?.right ?? 0) + 1,
    );
    expect(box.y + box.height).toBeLessThanOrEqual(size.height);
    await page.waitForTimeout(400);
    await snap(page, info, `plaza-shop-${size.name}-open`);

    // Buying works there: today's deal, confirmed, paid for.
    await page.click(".fit-deal");
    await page.click("[data-fit-buy]");
    await page.click("[data-ui-confirm-ok]");
    await expect(page.locator("#account-coins")).toContainText("1,140");
    await snap(page, info, `plaza-shop-${size.name}-bought`);

    // Escape closes the Shop, once the bought popup is gone; the Plaza's
    // buttons come back.
    await dismissBought(page);
    await expect(shop).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".plaza-layer .ui-panel")).toHaveCount(0);
    await expect(page.locator(".plaza-layer .pz-left")).toBeVisible();
    expect(await page.evaluate(() => document.body.dataset.hubScene)).toBe(
      "plaza",
    );

    // Open again, then go to the Lobby: it closes with the Plaza, and
    // opens in the Lobby from there.
    await page.click("#account-coins");
    await expect(shop).toBeVisible();
    await page.click('#hub-scenes [data-hub-scene="lobby"]');
    await expect(page.locator(".plaza-layer .ui-panel")).toHaveCount(0);
    await page.click("#account-coins");
    await expect(
      page.locator(".lobby-layer > .ui-panel-host > .fit-room"),
    ).toBeVisible();
    expect(errors).toEqual([]);
    await context.close();
  });

/** How far a round button's words stay inside its edge (px), at their
 * furthest corner; negative: they stick out. */
const wordsInside = (page: Page, id: string) =>
  page.locator(id).evaluate((el) => {
    const words = document.createRange();
    words.selectNodeContents(el.querySelector("span") ?? el);
    const b = el.getBoundingClientRect(),
      w = words.getBoundingClientRect(),
      x = b.left + b.width / 2,
      y = b.top + b.height / 2;
    return (
      b.width / 2 -
      Math.hypot(
        Math.max(x - w.left, w.right - x),
        Math.max(y - w.top, w.bottom - y),
      )
    );
  });

// The words grow with the buttons: the longest languages' stay inside them,
// their marks whole, at every tablet size (phones: plaza-interact-blue).
for (const size of SIZES.filter(isTablet))
  for (const lang of ["vi", "es"])
    test(`the controls' words fit in ${lang} (${size.name})`, async ({
      browser,
    }, info) => {
      const { context, page, errors } = await open(browser, size, {
        lang,
        at: BETWEEN_SHOWERS,
      });
      const spot = PLAZA_SPOTS.find((s) => s.id === "fish")!;
      await page.evaluate(
        ([x, y]) => (window as any).__plazaPosition(x, y),
        [spot.x, spot.y],
      );
      await expect(page.locator("#pz-interact")).toBeVisible({
        timeout: 15_000,
      });
      await settle(page);
      for (const id of ["#pz-dash", "#pz-jump", "#pz-interact"])
        expect(
          await wordsInside(page, id),
          `${id}: its words inside it`,
        ).toBeGreaterThanOrEqual(4);
      // The next shower's "where" is as low as its letters: a box that cut
      // there took the foot of their ink edge. Read from the style, since the
      // scene moving behind it keeps marksCut from judging it most times.
      await expect(page.locator(".pz-event.soon small")).toHaveCSS(
        "overflow",
        "visible",
      );
      const name = `plaza-words-${size.name}-${lang}`;
      await snap(page, info, name);
      await expectMarksWhole(page, name);
      expect(errors).toEqual([]);
      await context.close();
    });

// Fishing on a tablet: the Fish button as big as Dash, then Cast and Reel
// (and the "!" over your head when it bites) a size up from a phone's.
for (const size of SIZES.filter(isTablet))
  test(`fishing's buttons on a tablet (${size.name})`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await open(browser, size);
    await page.evaluate(() => {
      const w = window as any;
      w.__plazaBiteAfter = 600_000;
      w.__plazaBiteHold = true;
    });
    const spot = PLAZA_SPOTS.find((s) => s.id === "fish")!;
    await page.evaluate(
      ([x, y]) => (window as any).__plazaPosition(x, y),
      [spot.x, spot.y],
    );
    const fish = page.locator("#pz-interact");
    await expect(fish).toBeVisible({ timeout: 15_000 });
    await fish.evaluate((el) =>
      Promise.all(el.getAnimations().map((a) => a.finished)),
    );
    const fb = (await fish.boundingBox())!,
      dash = (await page.locator("#pz-dash").boundingBox())!,
      jump = (await page.locator("#pz-jump").boundingBox())!;
    expect(Math.abs(fb.width - dash.width), "Fish as big as Dash").toBeLessThan(
      1,
    );
    expect(overlap(fb, dash), "Fish clear of Dash").toBeLessThan(0);
    expect(overlap(dash, jump), "Dash clear of Jump").toBeLessThan(0);
    await snap(page, info, `fishing-${size.name}-dock`);
    await fish.click();
    const act = page.locator("#pz-fish-act");
    await expect(act).toBeVisible();
    const ab = (await act.boundingBox())!;
    const cast = widthOn(size, "cast");
    expect(Math.abs(ab.width - cast), `Cast: ${ab.width}`).toBeLessThan(0.5);
    expect(ab.x + ab.width).toBeLessThanOrEqual(size.width);
    expect(ab.y + ab.height).toBeLessThanOrEqual(size.height);
    for (const w of await page
      .locator(".pz-fish-side .pz-round")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width)))
      expect(Math.round(w), "today and Book").toBe(56);
    // Book and today sit above Cast, clear of it.
    const side = (await page.locator(".pz-fish-side").boundingBox())!;
    expect(side.y + side.height).toBeLessThanOrEqual(ab.y);
    // News of the Plaza stands over the Leave button, not under it.
    const news = page.locator("#pz-feed > div").first();
    const goal = () =>
      page.evaluate(() =>
        (window as any).__sock.fire("plaza-news", {
          kind: "goal",
          id: 900_001,
          name: "Striker",
          side: 0,
        }),
      );
    await goal();
    await expect(news).toBeVisible();
    const line = (await news.boundingBox())!,
      leave = (await page.locator("#pz-fish-exit").boundingBox())!;
    expect(line.y + line.height, "news clear of Leave").toBeLessThan(leave.y);
    await snap(page, info, `fishing-${size.name}-news`);
    await act.click();
    await expect
      .poll(() =>
        page.evaluate(() => (window as any).__plaza.fishingMode.phase),
      )
      .toBe("wait");
    // Reel, as big as Cast.
    await expect(act).toHaveAttribute("data-kind", "reel");
    const reel = (await act.boundingBox())!.width;
    expect(Math.abs(reel - cast), `Reel: ${reel}`).toBeLessThan(0.5);
    await page.evaluate(() => (window as any).__plazaBiteNow());
    await expect
      .poll(() =>
        page.evaluate(() => (window as any).__plaza.fishingMode.phase),
      )
      .toBe("bite");
    await snap(page, info, `fishing-${size.name}-bite`);
    // Hooked: Hold, the biggest, on screen. (A slow machine's tap can land
    // after the bite's window: then the fish is gone, and that's fine.)
    // Nobody holds here, so the fish is away in about two seconds of the
    // game's clock, and a slow renderer has not yet drawn the Hold button
    // or the feed's fade by then (the issue #1673, 24 Dec: an iPad on CI
    // read the feed at 0.95, then back at 1). So the fight that is over
    // waits to land until the test has read them.
    await page.evaluate(() => (window as any).__plaza.holdFishLanding(true));
    await act.click({ force: true });
    const hooked = await expect
      .poll(
        () => page.evaluate(() => (window as any).__plaza.fishingMode.phase),
        { intervals: [50], timeout: 5_000 },
      )
      .toBe("fight")
      .then(
        () => true,
        () => false,
      );
    if (hooked) {
      const hb = (await act.boundingBox())!;
      // (Pressed, it is drawn a little smaller: its laid-out width.)
      const hold = await act.evaluate((el) => (el as HTMLElement).offsetWidth);
      expect(
        Math.abs(hold - widthOn(size, "hold")),
        `Hold: ${hold}`,
      ).toBeLessThanOrEqual(0.5);
      expect(hb.x + hb.width).toBeLessThanOrEqual(size.width);
      expect(hb.y + hb.height).toBeLessThanOrEqual(size.height);
      // The gauge stands where the news does: none of it over the gauge.
      await goal();
      await expect(page.locator("#pz-feed")).toHaveCSS("opacity", "0");
      await snap(page, info, `fishing-${size.name}-hold`);
    }
    await page.evaluate(() => (window as any).__plaza.holdFishLanding(false));
    expect(errors).toEqual([]);
    await context.close();
  });
