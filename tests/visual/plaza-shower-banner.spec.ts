import { expect, test, type Page } from "@playwright/test";
import { openPlaza, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets, type Insets } from "./ui-measure";
import { PLAZA_FOUNTAIN } from "../../packages/shared/src/plaza";
import { PLAZA_SPRITE_PX } from "../../apps/client/src/plaza/plaza-cosmetics";

// The Orb Shower's headline ("ORB SHOWER!" and "grab orbs around the
// fountain") shows for a moment when a shower starts. It stood in the middle
// of the screen, over the player's name tag and the pet's (owner, 5 Dec:
// "dời banner Orb Shower lên cao đi"). It belongs in the band under the top
// HUD, above the champion's name, clear of every HUD control and the safe
// areas, with its words bare on the scene (no ink box behind the line).

type Box = { name: string; x: number; y: number; w: number; h: number };
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.w - 1 &&
  b.x < a.x + a.w - 1 &&
  a.y < b.y + b.h - 1 &&
  b.y < a.y + a.h - 1;

// A shower starts on the quarter hour (UTC) and lasts a minute.
const BEFORE = new Date("2026-11-04T05:14:57Z").getTime();
const DURING = new Date("2026-11-04T05:15:02Z").getTime();

async function hudBoxes(page: Page) {
  return page.evaluate(() => {
    const out: { name: string; x: number; y: number; w: number; h: number }[] =
      [];
    for (const [name, sel] of [
      ["profile", "#account-profile"],
      ["scenes", "#hub-scenes"],
      ["coins", "#account-coins > *"],
      ["menu", "#home-settings"],
      ["chat", "#chat-button"],
      ["event", "#pz-event"],
      ["clock", "#pz-clock"],
      ["map", "#pz-map-btn"],
      ["quests", "#pz-quests"],
      ["buttons", ".pz-left"],
      ["actions", ".pz-actions"],
    ]) {
      for (const el of document.querySelectorAll(sel)) {
        const r = el.getBoundingClientRect(),
          cs = getComputedStyle(el);
        if (
          r.width &&
          r.height &&
          cs.display !== "none" &&
          cs.visibility !== "hidden"
        )
          out.push({ name, x: r.left, y: r.top, w: r.width, h: r.height });
      }
    }
    return out;
  });
}

/** Start a shower now: a frame sees it off, then on, so the headline plays;
 *  then stop the clock so it stays up to be measured. */
async function startShower(page: Page) {
  await page.clock.setSystemTime(BEFORE);
  await page.clock.runFor(400);
  // Stop the clock at the shower's start, then step its frames by hand: no
  // time read from the page and paused a moment later, which a slow runner
  // had already passed ("Cannot fast-forward to the past" on CI).
  await page.clock.pauseAt(DURING);
  await page.clock.runFor(400);
  await expect(page.locator("#pz-banner")).toHaveClass(/\bon\b/);
  // Its fade and lift are CSS, on the real clock.
  await page.waitForTimeout(700);
}

const SIZES: {
  width: number;
  height: number;
  inset?: Insets;
  langs: string[];
}[] = [
  { width: 1440, height: 900, langs: ["en"] },
  { width: 844, height: 390, langs: ["en"] },
  { width: 852, height: 393, inset: ISLAND, langs: ["en"] },
  // The narrowest phone, and the longest lines (Spanish, Vietnamese).
  { width: 667, height: 375, langs: ["en", "es", "vi"] },
];

for (const size of SIZES)
  for (const lang of size.langs) {
    const label = `${size.width}x${size.height}${size.inset ? "-island" : ""}`;
    test(`the Orb Shower headline sits above the player's name at ${label} in ${lang}`, async ({
      browser,
    }, info) => {
      // A whole Plaza at desktop size on CI's software renderer: 1.2 min
      // in one run, past 90 s in the next.
      test.setTimeout(180_000);
      const phone = size.width < 1000;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        await page.clock.install({ time: BEFORE });
        await page.addInitScript((id) => {
          localStorage.setItem("ea-locale", id);
        }, lang);
        const errors = await openPlaza(page);
        if (size.inset) await setInsets(page, size.inset);
        // The champion by the fountain, south of its wall, where the
        // camera holds them in the middle of the screen.
        const spot = {
          x: PLAZA_FOUNTAIN.x,
          y: PLAZA_FOUNTAIN.y + PLAZA_FOUNTAIN.ry + PLAZA_FOUNTAIN.wall + 30,
        };
        await page.evaluate(
          ([x, y]) => (window as any).__plazaPosition(x, y),
          [spot.x, spot.y],
        );
        // The measurements read where the camera is, so a second of frames
        // is enough (each frame is slow on CI's renderer).
        await page.clock.runFor(1000);
        await startShower(page);

        const banner = await page.locator("#pz-banner").evaluate((el) => {
          const r = el.getBoundingClientRect();
          const span = el.querySelector(".pz-banner-sub")!,
            cs = getComputedStyle(span);
          // Colours through a canvas: Poster's can come back as oklch().
          const paint = document.createElement("canvas").getContext("2d", {
            willReadFrequently: true,
          })!;
          paint.canvas.width = paint.canvas.height = 1;
          const rgb = (c: string) => {
            paint.clearRect(0, 0, 1, 1);
            paint.fillStyle = c;
            paint.fillRect(0, 0, 1, 1);
            return [...paint.getImageData(0, 0, 1, 1).data.slice(0, 3)];
          };
          const lum = (c: number[]) => {
            const [r, g, b] = c.map((v) => {
              const s = v / 255;
              return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const ink = rgb(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--ink",
            ),
          );
          // The line's colours: its gradient's stops where its words are
          // painted with one (clipped to the letters), else its colour.
          const clipped =
            cs.backgroundImage !== "none" &&
            /text/.test(
              cs.backgroundClip ||
                (cs as unknown as Record<string, string>).webkitBackgroundClip,
            );
          const stops = clipped
            ? (cs.backgroundImage.match(/(rgba?|oklch|color)\([^)]*\)/g) ?? [])
            : [cs.color];
          const contrast = Math.min(
            ...stops.map((c) => {
              const [hi, lo] = [lum(rgb(c)), lum(ink)].sort((a, b) => b - a);
              return (hi + 0.05) / (lo + 0.05);
            }),
          );
          return {
            box: {
              name: "banner",
              x: r.left,
              y: r.top,
              w: r.width,
              h: r.height,
            },
            opacity: Number(getComputedStyle(el).opacity),
            subBg: cs.backgroundColor,
            // A background image only as the letters' paint, never a box.
            subBox: cs.backgroundImage !== "none" && !clipped,
            stops: stops.length,
            // Its outline: ink drop-shadows (eight make 2 px, the
            // letters' backdrop), and its colour against that ink.
            // Its ink edge: the bare words' text shadows (1 px each way,
            // the owner's pick over the 2 px outline) or drop-shadows.
            outline:
              (cs.textShadow.match(/(-?1px|0px) (-?1px|0px) 0px/g) ?? [])
                .length + (cs.filter.match(/drop-shadow/g) ?? []).length,
            contrast,
            subCut: span.scrollWidth > span.clientWidth + 1,
            headCut:
              el.querySelector("b")!.scrollWidth >
              el.querySelector("b")!.clientWidth + 1,
          };
        });
        // The player's name tag: drawn on the canvas at
        // y − z − sprite × 0.92 − 6 (its baseline), 13 px type above it.
        const tag = await page.evaluate(
          ([x, y, s]) => {
            const d = (window as any).__plaza;
            const top = d.worldClient(x - 40, y - s * 0.92 - 6 - 14),
              bottom = d.worldClient(x + 40, y - s * 0.92 - 6 + 3),
              feet = d.worldClient(x, y);
            return {
              box: {
                name: "name tag",
                x: top.x,
                y: top.y,
                w: bottom.x - top.x,
                h: bottom.y - top.y,
              },
              feet,
            };
          },
          [spot.x, spot.y, PLAZA_SPRITE_PX],
        );
        await snap(page, info, `plaza-shower-banner-${label}-${lang}`);
        await expectMarksWhole(page, `plaza-shower-banner-${label}-${lang}`);

        expect(banner.opacity).toBeGreaterThan(0.9);
        // Above the champion's name, with a little air.
        expect(
          banner.box.y + banner.box.h,
          "the headline's bottom over the name tag's top",
        ).toBeLessThanOrEqual(tag.box.y - 2);
        // Clear of the HUD and inside the safe area.
        for (const b of await hudBoxes(page))
          expect(overlap(banner.box, b), `the headline on ${b.name}`).toBe(
            false,
          );
        const inset = size.inset ?? { left: 0, right: 0, top: 0, bottom: 0 };
        expect(banner.box.x).toBeGreaterThanOrEqual(inset.left - 1);
        expect(banner.box.x + banner.box.w).toBeLessThanOrEqual(
          size.width - inset.right + 1,
        );
        expect(banner.box.y).toBeGreaterThanOrEqual(inset.top - 1);
        // Its words read in full, and the line under the headline is bare
        // (no ink box behind it).
        expect(banner.headCut, "headline cut").toBe(false);
        expect(banner.subCut, "line cut").toBe(false);
        expect(banner.subBg).toMatch(/^rgba\(0, 0, 0, 0\)$|^transparent$/);
        // Bare on the plaza's pale stones by day: an ink edge round its
        // letters, and every colour of its words AA against that ink.
        expect(banner.subBox, "a box behind the line").toBe(false);
        expect(banner.stops).toBeGreaterThan(0);
        expect(banner.outline).toBeGreaterThanOrEqual(4);
        expect(banner.contrast).toBeGreaterThanOrEqual(4.5);
        // A phone's Plaza Today list runs under that place: open, the
        // headline keeps away.
        if (phone && lang === "en") {
          await page.locator("#pz-quests > .pz-qbtn").click();
          await expect(page.locator(".plaza-layer")).toHaveClass(/quests-open/);
          await expect(page.locator("#pz-banner")).toBeHidden();
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }

// Its moment moves (the name pops in, the orbs bob, the line rises), but
// with Reduce motion on (the player's switch) it just shows.
for (const reduce of [false, true])
  test(`the Orb Shower headline ${reduce ? "holds still with Reduce motion" : "pops in, its orbs bob"}`, async ({
    page,
  }) => {
    if (reduce) await page.emulateMedia({ reducedMotion: "reduce" });
    // A phone's Plaza, not the default desktop one: this steps about a
    // hundred Plaza frames by the clock, and CI's CPU renderer draws a
    // 1440×900 Plaza so slowly that the test took 57 to 78 s of its 90 s
    // on green runs and ran out on a slower runner (8 Dec, #1080's full
    // run). Which animations play doesn't depend on the screen's size.
    await page.setViewportSize({ width: 844, height: 390 });
    await page.clock.install({ time: BEFORE });
    const errors = await openPlaza(page);
    await page.clock.runFor(1000);
    await startShower(page);
    const names = await page.evaluate(() =>
      [
        ".pz-banner-row",
        ".pz-banner-orb",
        ".pz-banner-sub",
        "#pz-banner i",
      ].map((s) => getComputedStyle(document.querySelector(s)!).animationName),
    );
    if (reduce) expect(names).toEqual(["none", "none", "none", "none"]);
    else
      expect(names).toEqual([
        "pz-shower-pop",
        "pz-shower-bob",
        "pz-shower-rise",
        "pz-shower-draw",
      ]);
    // Two orbs, out of the reading (aria-hidden), round the name.
    await expect(
      page.locator("#pz-banner .pz-banner-orb[aria-hidden]"),
    ).toHaveCount(2);
    expect(errors).toEqual([]);
  });

// The time to the next shower ("Orb Shower in 9:22") stands bare on the
// scene, its ink box gone (owner, 5 Dec: "bỏ ô mực đen luôn"): cream words
// with an ink edge, the countdown in the time colour, centred in the HUD's
// second row and clear of the rest of the HUD.
for (const size of SIZES)
  for (const lang of size.langs) {
    const label = `${size.width}x${size.height}${size.inset ? "-island" : ""}`;
    test(`the time to the next Orb Shower is bare words at ${label} in ${lang}`, async ({
      browser,
    }, info) => {
      // A whole Plaza at desktop size on CI's software renderer: 1.2 min
      // in one run, past 90 s in the next.
      test.setTimeout(180_000);
      const phone = size.width < 1000;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        // Nine minutes before a shower.
        await page.clock.install({
          time: new Date("2026-11-04T05:06:00Z").getTime(),
        });
        await page.addInitScript((id) => {
          localStorage.setItem("ea-locale", id);
        }, lang);
        const errors = await openPlaza(page);
        if (size.inset) await setInsets(page, size.inset);
        await page.clock.runFor(1500);
        const chip = page.locator("#pz-event");
        await expect(chip).toHaveClass(/\bsoon\b/);
        await expect(chip).toBeVisible();
        const look = await chip.evaluate((el) => {
          const cs = getComputedStyle(el),
            r = el.getBoundingClientRect(),
            time = el.querySelector("b")!;
          return {
            box: {
              name: "event",
              x: r.left,
              y: r.top,
              w: r.width,
              h: r.height,
            },
            bg: cs.backgroundColor,
            image: cs.backgroundImage,
            shadow: cs.boxShadow,
            edge: (cs.textShadow.match(/(-?1px|0px) (-?1px|0px) 0px/g) ?? [])
              .length,
            cut: [...el.children].some(
              (c) =>
                (c as HTMLElement).scrollWidth >
                (c as HTMLElement).clientWidth + 1,
            ),
            timeColour: getComputedStyle(time).color,
            word: cs.color,
          };
        });
        await snap(page, info, `plaza-event-soon-${label}-${lang}`);
        await expectMarksWhole(page, `plaza-event-soon-${label}-${lang}`);
        // No box: no fill, no gradient, no shadow round it.
        expect(look.bg).toMatch(/^rgba\(0, 0, 0, 0\)$|^transparent$/);
        expect(look.image).toBe("none");
        expect(look.shadow).toBe("none");
        // The bare words' ink edge, so they read on the stones and grass.
        expect(look.edge).toBeGreaterThanOrEqual(4);
        expect(look.timeColour).not.toBe(look.word);
        expect(look.cut, "a word cut").toBe(false);
        // Centred in the screen's middle, clear of the rest of the HUD and
        // inside the safe area.
        const mid = look.box.x + look.box.w / 2;
        const inset = size.inset ?? { left: 0, right: 0, top: 0, bottom: 0 };
        const centre = inset.left + (size.width - inset.left - inset.right) / 2;
        expect(Math.abs(mid - centre)).toBeLessThanOrEqual(2);
        for (const b of await hudBoxes(page))
          if (b.name !== "event")
            expect(overlap(look.box, b), `the time on ${b.name}`).toBe(false);
        expect(look.box.x).toBeGreaterThanOrEqual(inset.left - 1);
        expect(look.box.x + look.box.w).toBeLessThanOrEqual(
          size.width - inset.right + 1,
        );
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
