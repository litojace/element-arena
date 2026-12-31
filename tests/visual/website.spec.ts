import { expect, test, type Page } from "@playwright/test";
import { createRequire } from "node:module";
import { APP_QR_LINK } from "../../apps/site/tools/app-qr";
import { PLAZA_PLACES } from "../../packages/shared/src/plaza";
import { HOME, openSite, siteErrors } from "./site-open";
import { pauseClock } from "./paused-clock";

const JSQR = createRequire(import.meta.url).resolve("jsqr/dist/jsQR.js");

type Word = {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fg: [number, number, number, number];
  need: number;
};

/**
 * The words in view, with their colour and the contrast they need (WCAG
 * AA: 4.5:1, 3:1 for large text). As tests/visual/poster-contrast.spec.ts
 * does for the game: any colour syntax is painted to a pixel and read back.
 */
const wordsInView = (page: Page) =>
  page.evaluate(() => {
    const out: Word[] = [];
    const paint = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    })!;
    paint.canvas.width = paint.canvas.height = 1;
    const toRgba = (c: string) => {
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = c;
      paint.fillRect(0, 0, 1, 1);
      const d = paint.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    };
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    const seen = new Set<Element>();
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      const el = t.parentElement;
      const text = t.textContent?.trim();
      if (!el || seen.has(el) || !text) continue;
      seen.add(el);
      if (el.closest("svg, [aria-hidden='true'], .vh, .skin-n")) continue;
      const range = document.createRange();
      range.selectNodeContents(t);
      const r = range.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (
        r.left < 0 ||
        r.top < 0 ||
        r.right > innerWidth ||
        r.bottom > innerHeight
      )
        continue;
      const cs = getComputedStyle(el);
      if (cs.visibility !== "visible") continue;
      let op = 1;
      for (let n: Element | null = el; n; n = n.parentElement)
        op *= Number(getComputedStyle(n).opacity);
      if (op < 0.05) continue;
      // Seen whole: the middle and all four corners land on this text, not
      // on something over it or past the edge of a box it scrolls in.
      const box = el.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) continue;
      const points = [
        [r.x + r.width / 2, r.y + r.height / 2],
        [r.left + 2, r.top + 2],
        [r.right - 2, r.top + 2],
        [r.left + 2, r.bottom - 2],
        [r.right - 2, r.bottom - 2],
      ];
      const whole = points.every(([x, y]) => {
        const hit = document.elementFromPoint(x, y);
        // The text's own element (a point on a dialog's backdrop hits the
        // dialog, which contains every word in it).
        return !!hit && el.contains(hit);
      });
      if (!whole) continue;
      const p = toRgba(cs.color);
      const size = parseFloat(cs.fontSize);
      const bold =
        Number(cs.fontWeight) >= 700 || cs.fontFamily.includes("Anton");
      out.push({
        name: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${typeof el.className === "string" && el.className ? `.${el.className.split(" ")[0]}` : ""} "${text.slice(0, 28)}"`,
        x: r.x,
        y: r.y,
        w: r.width,
        h: r.height,
        fg: [p[0], p[1], p[2], (p[3] ?? 1) * op],
        need: size >= 24 || (bold && size >= 18.66) ? 3 : 4.5,
      });
    }
    return out;
  });

/**
 * Wait for every animation and transition that ends to have ended (a
 * colour caught half-way measures as neither).
 */
const settle = (page: Page) =>
  page.waitForFunction(
    () =>
      document
        .getAnimations()
        .every(
          (a) =>
            a.playState !== "running" ||
            a.effect?.getComputedTiming().endTime === Infinity,
        ),
    null,
    { timeout: 20_000, polling: 100 },
  );

/**
 * A word and where it is, as one line. Not its colour: taking the picture
 * turns the words transparent for a moment, and a link's own colour
 * transition is still bringing it back just after.
 */
const wordPlace = (w: Word) =>
  `${w.name}@${[w.x, w.y, w.w, w.h].map(Math.round)}`;

/**
 * The words in view and a picture of what is drawn under them, taken while
 * the page stood still: the words are listed before the picture and again
 * after it, and both lists must agree. The page answers a scroll or a tab
 * a little later (site.js's observers, to-top.js): the back-to-top button
 * hides while the select screen is in view and comes back after, and at
 * 390x844 it sits over the Shop's "Dens" tab. Listed while the button was
 * hidden and pictured once it was back, "Dens" measured cream on cream
 * (CI, 20 Dec 2026). A page whose words moved, appeared or were covered in
 * between is measured again.
 */
async function stillWordsAndPicture(page: Page, where: string) {
  for (let attempt = 0; attempt < 5; attempt++) {
    await settle(page);
    const list = await wordsInView(page);
    const hide = await page.addStyleTag({
      content:
        "*, *::before, *::after { color: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important; caret-color: transparent !important; transition: none !important; }",
    });
    const png = (await page.screenshot({ animations: "disabled" })).toString(
      "base64",
    );
    await hide.evaluate((s) => (s as Element).remove());
    const after = new Set((await wordsInView(page)).map(wordPlace));
    if (
      list.length === after.size &&
      list.every((w) => after.has(wordPlace(w)))
    )
      return { list, png };
  }
  throw new Error(
    `${where}: the words in view kept changing while they were measured (5 tries)`,
  );
}

/** Words in view under the contrast they need, measured on the pixels drawn under them. */
async function lowContrast(page: Page, where: string) {
  // No pointer resting on a control: a hover colour is not what a reader
  // sees by default.
  await page.mouse.move(1, 1);
  const { list, png } = await stillWordsAndPicture(page, where);
  return page.evaluate(
    async ({ png, list, where }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0);
      const scale = img.width / innerWidth;
      const lum = (c: number[]) => {
        const f = (v: number) => {
          v /= 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
      };
      const out: string[] = [];
      for (const w of list) {
        const data = ctx.getImageData(
          Math.floor(w.x * scale),
          Math.floor(w.y * scale),
          Math.max(1, Math.floor(w.w * scale)),
          Math.max(1, Math.floor(w.h * scale)),
        ).data;
        // The backdrop's middle: the median pixel by brightness.
        const px: number[][] = [];
        for (let i = 0; i < data.length; i += 4)
          px.push([data[i], data[i + 1], data[i + 2]]);
        px.sort((a, b) => lum(a) - lum(b));
        const bg = px[px.length >> 1];
        const a = w.fg[3];
        const fg = [0, 1, 2].map((i) => w.fg[i] * a + bg[i] * (1 - a));
        const l1 = lum(fg);
        const l2 = lum(bg);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio < w.need)
          out.push(
            `${where} ${w.name} ${ratio.toFixed(2)} < ${w.need} (fg rgb(${fg.map((v) => v | 0)}), bg rgb(${bg}))`,
          );
      }
      return out;
    },
    { png, list, where },
  );
}

test.describe("website", () => {
  test.afterEach(() => expect(siteErrors()).toEqual([]));

  // The roster is a select screen (owner, 18 Dec: "A kết hợp C"): the first
  // champion is on show from the start, a card picks another, and the page's
  // address stays clean until the reader picks.
  test("the select screen shows the first champion, without a hash", async ({
    page,
  }) => {
    await openSite(page);
    await expect(page.locator("#champ-name")).toHaveText("Voltkit");
    await expect(
      page.locator('.roster [data-champion="voltkit"]'),
    ).toHaveAttribute("aria-current", "true");
    expect(new URL(page.url()).hash).toBe("");
  });

  test("a card shows its champion, with the loop of each look in the strip", async ({
    page,
  }) => {
    await openSite(page);
    await page.locator("#champions").scrollIntoViewIfNeeded();
    await page.click('.roster [data-champion="coilemur"]');
    await expect(page.locator("#champ-name")).toHaveText("Coilemur");
    await expect(
      page.locator('.roster [data-champion="coilemur"]'),
    ).toHaveAttribute("aria-current", "true");
    await expect(
      page.locator('.roster [data-champion="voltkit"]'),
    ).not.toHaveAttribute("aria-current", "true");
    expect(new URL(page.url()).hash).toBe("#champion-coilemur");
    await page.click('[data-step="-1"]');
    await expect(page.locator("#champ-name")).toHaveText("Voltkit");
    const video = page.locator("#champ-video");
    // The Classic look first, its poster shown until the loop plays.
    await expect(video).toHaveAttribute("src", "media/skins/voltkit.mp4");
    await expect(video).toHaveAttribute("poster", "img/skins/voltkit.webp");
    // Classic and the four featured skins, rarest first.
    const looks = page.locator("#champ-skins button");
    await expect(looks).toHaveCount(5);
    await looks.nth(1).click();
    await expect(video).toHaveAttribute(
      "src",
      "media/skins/voltkit-stormcrown.mp4",
    );
    await expect(looks.nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#champ-look")).toContainText("Mythical");
    // Every move shows the game's own icon, drawn whole, in its tab and
    // beside the move's name.
    const icons = page.locator("#champ-tabs .mv-i, #champ-move .move-icon");
    await expect(icons).toHaveCount(6);
    await expect
      .poll(() =>
        icons.evaluateAll((imgs) =>
          (imgs as HTMLImageElement[]).every(
            (i) => i.complete && i.naturalWidth > 0,
          ),
        ),
      )
      .toBe(true);
    await page.click("#champ-tab-4");
    await expect(page.locator("#champ-move .move-icon")).toHaveAttribute(
      "src",
      "img/skills/thunderstorm.webp",
    );
    // Next: the next champion, back on their Classic look.
    await page.click('[data-step="1"]');
    await expect(page.locator("#champ-name")).toHaveText("Coilemur");
    await expect(video).toHaveAttribute("src", "media/skins/coilemur.mp4");
  });

  test("a link to a champion shows them on the stage", async ({ page }) => {
    await openSite(page, "#champion-pangrove");
    await expect(page.locator("#champ-name")).toHaveText("Pangrove");
    await expect(page.locator(".champ-stage")).toBeInViewport();
  });

  // The corner's back-to-top button sat on the stage's Ult tab on a phone
  // (lead, 18 Dec); it steps aside while the select screen shows.
  for (const [w, h] of [
    [390, 844],
    [844, 390],
  ])
    test(`back to top keeps off the skill tabs, ${w}x${h}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      const toTop = page.locator(".to-top");
      await page
        .locator(".champ-info .mv")
        .filter({ hasText: /ult/i })
        .first()
        .evaluate((tab) => {
          const r = tab.getBoundingClientRect();
          scrollTo(0, scrollY + r.bottom - innerHeight + 30);
        });
      await expect(page.locator(".to-top.is-shown")).toHaveCount(1);
      await expect(toTop).toBeHidden();
      await page.locator("#shop").evaluate((s) => s.scrollIntoView());
      await expect(toTop).toBeVisible();
    });

  // The corner's back-to-top button lay over the Shop's "Dens" tab on a
  // phone while Ways to play was being read (20 Dec): it steps aside while
  // a row of tabs is where it sits. Every tab on the page is brought under
  // the button's place in turn (its top, middle and bottom edge), in each
  // tab of Ways to play and the Shop: the button is never shown over it.
  for (const [w, h] of [
    [390, 844],
    [667, 375],
    [844, 390],
    [1440, 900],
    [1920, 1080],
  ])
    test(`back to top never sits on a tab, ${w}x${h}`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      const sat: string[] = [];
      let brought = 0;
      const panels = page.locator(".tabs [role=tab]");
      for (let p = 0; p < (await panels.count()); p++) {
        await panels.nth(p).evaluate((tab) => (tab as HTMLElement).click());
        const found = await page.evaluate(async () => {
          const frames = (n: number) =>
            new Promise<void>((done) => {
              const step = () =>
                n-- > 0 ? requestAnimationFrame(step) : done();
              step();
            });
          const button = document.querySelector<HTMLElement>(".to-top")!;
          const tabs = [
            ...document.querySelectorAll<HTMLElement>('[role="tab"]'),
          ].filter((t) => t.getClientRects().length);
          const sat: string[] = [];
          let brought = 0;
          // Only a tab in the button's column can come under it. (Every
          // tab at every height took CI's renderer past three minutes at
          // 1920x1080.)
          const column = button.getBoundingClientRect();
          const under = tabs.filter((tab) => {
            const t = tab.getBoundingClientRect();
            return t.left < column.right && t.right > column.left;
          });
          for (const tab of under)
            for (const edge of ["top", "middle", "bottom"] as const) {
              const b = button.getBoundingClientRect();
              const t = tab.getBoundingClientRect();
              const at = {
                top: t.top,
                middle: (t.top + t.bottom) / 2,
                bottom: t.bottom,
              }[edge];
              scrollTo({
                top: scrollY + at - (b.top + b.bottom) / 2,
                behavior: "instant",
              });
              // The page answers a scroll a frame or two later (to-top.js,
              // site.js's observers).
              await frames(4);
              // Its fade played out, so it is fully shown or fully hidden.
              await Promise.all(
                button.getAnimations().map((a) => a.finished.catch(() => {})),
              );
              const now = tab.getBoundingClientRect();
              const on = button.getBoundingClientRect();
              const over =
                now.left < on.right &&
                now.right > on.left &&
                now.top < on.bottom &&
                now.bottom > on.top;
              if (!over) continue;
              brought++;
              if (getComputedStyle(button).visibility === "visible")
                sat.push(
                  `"${tab.textContent!.trim().slice(0, 24)}" (${edge}) at scroll ${Math.round(scrollY)}`,
                );
            }
          return { sat, brought };
        });
        sat.push(...found.sat);
        brought += found.brought;
      }
      expect(sat, "tabs the button was shown over").toEqual([]);
      // Where the page's column reaches the corner, tabs do come under it.
      if (w < 1760) expect(brought).toBeGreaterThan(0);
    });

  // The champion panel on a phone, every champion in every language: Play
  // clear of the element and the name (it sat on the name at 667 px, lead,
  // 18 Dec), the element's colour set (the language pages' data carried the
  // translated word, so --el was empty there), every tab's key inside its
  // tab ("Đánh thường" ran out of a 55 px tab).
  for (const [w, h] of [
    [667, 375],
    [844, 390],
    [390, 844],
  ])
    test(`the champion panel keeps Play, colour and tabs whole, ${w}x${h}`, async ({
      page,
    }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      const problems: string[] = [];
      for (const lang of ["", "vi/", "es/", "ja/", "ko/", "zh-Hans/"]) {
        if (lang) await page.goto(HOME + lang);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator("#champ-name")).not.toBeEmpty();
        const found = await page.evaluate(async () => {
          const out: string[] = [];
          const probe = document.createElement("b");
          for (const card of document.querySelectorAll<HTMLElement>(
            ".mon-btn",
          )) {
            card.click();
            await new Promise((r) => requestAnimationFrame(r));
            const name = document.querySelector("#champ-name")!;
            const who = name.textContent;
            const play = document
              .querySelector(".champ-info > .champ-play")!
              .getBoundingClientRect();
            const hit = (r: DOMRect) =>
              r.left < play.right + 2 &&
              r.right > play.left - 2 &&
              r.top < play.bottom + 2 &&
              r.bottom > play.top - 2;
            for (const s of ["#champ-el", "#champ-range", "#champ-name"])
              if (hit(document.querySelector(s)!.getBoundingClientRect()))
                out.push(`${who}: Play on ${s}`);
            // --el resolves to a colour, not to nothing.
            probe.style.color = "var(--el)";
            document.querySelector(".champ")!.append(probe);
            if (
              getComputedStyle(probe).color ===
              getComputedStyle(document.querySelector(".champ")!).color
            )
              out.push(`${who}: no element colour`);
            probe.remove();
            // The five tabs are one size, each key on one line (the
            // Vietnamese Basic stacked two that touched, 23 Dec).
            const wide = [...document.querySelectorAll(".champ-info .mv")].map(
              (tab) => tab.getBoundingClientRect().width,
            );
            if (Math.max(...wide) - Math.min(...wide) > 1)
              out.push(`${who}: tabs ${wide.map(Math.round).join("/")} px`);
            // The skins line never breaks just before its dot.
            const count = document.querySelector("#champ-count")!.firstChild!;
            const dot = count.textContent!.indexOf("·");
            const top = (from: number) => {
              const r = document.createRange();
              r.setStart(count, from);
              r.setEnd(count, from + 1);
              return r.getBoundingClientRect().top;
            };
            if (dot < 2 || Math.abs(top(dot) - top(dot - 2)) > 2)
              out.push(`${who}: the skins line opens with its dot`);
            for (const key of document.querySelectorAll(".champ-info .mv-k")) {
              const size = parseFloat(getComputedStyle(key).fontSize);
              if (key.getBoundingClientRect().height > size * 1.5)
                out.push(`${who}: tab "${key.textContent}" on two lines`);
              const range = document.createRange();
              range.selectNodeContents(key);
              const t = range.getBoundingClientRect();
              const tab = key.closest(".mv")!.getBoundingClientRect();
              if (t.left < tab.left - 0.5 || t.right > tab.right + 0.5)
                out.push(
                  `${who}: tab "${key.textContent}" ${Math.round(t.width)} px in ${Math.round(tab.width)}`,
                );
            }
          }
          return out;
        });
        problems.push(...found.map((f) => `${lang || "en/"} ${f}`));
      }
      expect(problems).toEqual([]);
    });

  // At the foot of the page the corner's button sits below the footer's
  // links, never on them: the footer's column runs to the gutter, and the
  // button touched its last language chip at 1694 px (18 Dec).
  for (const [w, h] of [
    [1280, 800],
    [1440, 900],
    [1694, 1270],
    [1760, 1000],
    [1920, 1080],
  ])
    test(`back to top keeps off the footer, ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      // To the very bottom, again as pictures load and the page grows.
      await expect
        .poll(() =>
          page.evaluate(() => {
            scrollTo(0, document.documentElement.scrollHeight);
            return (
              scrollY + innerHeight >= document.documentElement.scrollHeight - 1
            );
          }),
        )
        .toBe(true);
      await expect(page.locator(".to-top.is-shown")).toHaveCount(1);
      await page.waitForTimeout(300);
      const clash = await page.evaluate(() => {
        const b = document.querySelector(".to-top")!.getBoundingClientRect();
        const near = (r: DOMRect) =>
          r.width > 0 &&
          r.left < b.right + 4 &&
          r.right > b.left - 4 &&
          r.top < b.bottom + 4 &&
          r.bottom > b.top - 4;
        return [...document.querySelectorAll(".foot a, .foot button")]
          .filter((e) => near(e.getBoundingClientRect()))
          .map((e) => e.textContent!.trim());
      });
      expect(clash).toEqual([]);
    });

  // The glyphs behind the page drift in its margins only where a margin
  // has room for them (backdrop.js MARGIN_MIN), masked at the column's edge:
  // on the home page that edge is the gutter; narrower, they drift in the
  // bands' gaps instead. The Privacy page keeps its centred column.
  for (const [w, h, where, mode] of [
    [1280, 800, "", "in-band"],
    [1694, 1270, "", "in-band"],
    [1920, 1080, "", "is-edges"],
    [2560, 1440, "", "is-edges"],
    [1694, 1270, "privacy/", "is-edges"],
  ] as const)
    test(`the glyphs keep to the margins, ${where || "home"} ${w}x${h}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      if (where) await page.goto(HOME + where);
      await expect(page.locator(`.drift.${mode}`).first()).toBeAttached();
      if (mode !== "is-edges") {
        await expect(page.locator(".drift.is-edges")).toHaveCount(0);
        return;
      }
      const seen = await page.evaluate(() => {
        const layer = document.querySelector<HTMLElement>(".drift.is-edges")!;
        const probe = document.createElement("b");
        probe.style.cssText = "position:absolute;width:var(--gap);height:1px";
        layer.append(probe);
        const mask = probe.getBoundingClientRect().width;
        probe.remove();
        const wrap = document.querySelector(".wrap");
        const column = wrap
          ? parseFloat(getComputedStyle(wrap).paddingLeft)
          : (innerWidth - 1140) / 2;
        const starts = [...layer.querySelectorAll("i")].map((i) => {
          const x = i.getBoundingClientRect().left;
          return Math.min(x, innerWidth - x);
        });
        return { mask, column, starts };
      });
      expect(seen.mask).toBeCloseTo(seen.column - 16, 0);
      expect(seen.mask).toBeGreaterThanOrEqual(80);
      for (const x of seen.starts) expect(x).toBeLessThan(seen.mask);
    });

  // "Beta on TestFlight" broke in two at 844 px (lead, 18 Dec).
  for (const [w, h] of [
    [390, 844],
    [667, 375],
    [844, 390],
    [1440, 900],
  ])
    test(`each store sticker and name is one line, ${w}x${h}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: w, height: h });
      // In every language: at 844 px two cards share a row, and the
      // iPhone card's sticker ran past its card in Vietnamese and Japanese
      // (21 Dec).
      for (const lang of ["", "es/", "vi/", "ja/", "ko/", "zh-Hans/"]) {
        await openSite(page, lang);
        await page.evaluate(() => document.fonts.ready);
        // The card's name too: ANDROID ran past its card at 844 px, and
        // Korean broke both names inside a word (22 Dec).
        const names = await page.locator(".store-n").evaluateAll((all) =>
          all.map((n) => {
            const words = document.createRange();
            words.selectNodeContents(n);
            const card = n.closest(".store")!;
            const pad = parseFloat(getComputedStyle(card).paddingRight);
            return {
              text: n.textContent!.trim(),
              lines: words.getClientRects().length,
              inside:
                words.getBoundingClientRect().right <=
                card.getBoundingClientRect().right - pad + 0.5,
            };
          }),
        );
        expect(names.length).toBe(2);
        for (const name of names)
          expect(name, `${lang || "en"}: ${name.text}`).toMatchObject({
            lines: 1,
            inside: true,
          });
        for (const sticker of await page.locator(".store-k").all()) {
          const fit = await sticker.evaluate((k) => {
            const lineHeight = parseFloat(getComputedStyle(k).lineHeight);
            const card = k.closest(".store")!.getBoundingClientRect();
            const r = k.getBoundingClientRect();
            return {
              text: k.textContent!.trim(),
              lines: Math.round(
                (k.clientHeight -
                  parseFloat(getComputedStyle(k).paddingTop) -
                  parseFloat(getComputedStyle(k).paddingBottom)) /
                  lineHeight,
              ),
              inside: r.right <= card.right + 0.5,
            };
          });
          expect(fit, `${lang || "en"}: ${fit.text}`).toMatchObject({
            lines: 1,
            inside: true,
          });
        }
      }
    });

  // The first screen says what the game is, offers Play now and shows
  // what's new, at every size (owner, 4 Dec: "players don't have to scroll
  // down so much"); and the whole page stays within a screenful budget, about
  // half of what it was before Round 7 (docs/website.md).
  for (const [w, h, most] of [
    // 7.6 since the Android card's install steps (owner, 21 Dec): +55 px.
    [390, 844, 7.6],
    // 10.1 and 9.6 since Apple's credit line in the footer (legal, owner,
    // 21 Dec): two lines of small print, 42 px at 844.
    [667, 375, 10.1],
    [844, 390, 9.6],
    [1440, 900, 5.5],
  ])
    test(`the first screen has Play now, the App Store and what's new; the page is at most ${most} screens, ${w}x${h}`, async ({
      page,
    }) => {
      // Motion paused: the hero's gallery never stops turning otherwise.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      await page.evaluate(() => document.fonts.ready);
      await settle(page);
      for (const sel of [
        ".hero h1",
        ".hero-in .btn-play",
        ".hero .store-badge",
        ".hero .new-tag",
        ".new-list li:first-child",
        ".new-list li:last-child",
      ]) {
        const r = await page.locator(sel).boundingBox();
        expect(r, sel).not.toBeNull();
        expect(r!.y + r!.height, sel).toBeLessThanOrEqual(h);
        expect(r!.x + r!.width, sel).toBeLessThanOrEqual(w);
      }
      // Every picture loaded, so the height is the real one.
      await page.evaluate(async () => {
        for (const img of document.querySelectorAll("img")) {
          (img as HTMLImageElement).loading = "eager";
          await (img as HTMLImageElement).decode().catch(() => {});
        }
      });
      const screens = await page.evaluate(
        () => document.documentElement.scrollHeight / innerHeight,
      );
      expect(screens).toBeLessThanOrEqual(most);
    });

  // Each "New" link opens its tab and brings it into view, whatever the
  // strip lists today (gen-data.ts newItems), in the Shop or Ways to play.
  for (const [w, h] of [
    [390, 844],
    [844, 390],
  ])
    test(`the New strip opens each new thing's tab, ${w}x${h}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      const news = await page
        .locator(".new-list a")
        .evaluateAll((as) => as.map((a) => a.getAttribute("href")!.slice(1)));
      expect(news.length).toBeGreaterThanOrEqual(4);
      for (const id of news) {
        await page.locator(`.new-list a[href="#${id}"]`).click();
        const panel = page.locator(`#${id}`);
        await expect(panel).toBeVisible();
        await expect(page.locator(`#tab-${id}`)).toHaveAttribute(
          "aria-selected",
          "true",
        );
        await expect(page.locator(`#tab-${id}`)).toBeInViewport();
        // One panel of its row at a time.
        const row = page.locator(`#tab-${id}`).locator("xpath=..");
        const ids = await row
          .locator("[role=tab]")
          .evaluateAll((ts) => ts.map((t) => t.getAttribute("aria-controls")));
        const shown = await page.evaluate(
          (ids) => ids.filter((i) => !document.getElementById(i!)!.hidden),
          ids,
        );
        expect(shown).toEqual([id]);
        await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      }
      // The keyboard moves along a row of tabs.
      await page.locator("#tab-duels").click();
      await page.keyboard.press("ArrowRight");
      await expect(page.locator("#tab-teams")).toBeFocused();
      await expect(page.locator("#teams")).toBeVisible();
      await expect(page.locator("#duels")).toBeHidden();
    });

  // Sharp pictures (owner, 4 Dec: "the pictures are blurry and low
  // resolution"): every picture on show, in every tab, has at least the
  // pixels it is drawn at (its drawn size times the screen's density, a
  // little slack for rounding), on a 3x phone both ways and a 2x desktop.
  //
  // The full-bleed hero's paintings (.hero-slide) have a little slack: the
  // owner found them blurry on a 1694 x 1270 window (18 Dec), so each now
  // comes in widths up to 3840 px from a 4x master (make-images.py,
  // PAINTING_MASTERS), and none is drawn more than 1.2x past its file's
  // pixels: srcset steps and the slow drift's 3% need the rest.
  const HERO_UPSCALE_CAP = 1.2;
  for (const [w, h, dpr] of [
    [390, 844, 3],
    [852, 393, 3],
    [1440, 900, 2],
    [1694, 1270, 1],
    [1694, 1270, 2],
  ])
    test(`every picture is sharp at ${w}x${h} (${dpr}x)`, async ({
      browser,
    }) => {
      test.setTimeout(120_000);
      const context = await browser.newContext({
        viewport: { width: w, height: h },
        deviceScaleFactor: dpr,
        reducedMotion: "reduce",
      });
      try {
        const page = await context.newPage();
        await openSite(page);
        const soft = new Map<string, string>();
        const look = async () => {
          const found = await page.evaluate(
            async ([dpr, cap]) => {
              const out: string[] = [];
              for (const img of document.querySelectorAll("img")) {
                if (!img.offsetParent || !img.currentSrc) continue;
                if (img.currentSrc.endsWith(".svg")) continue;
                const r = img.getBoundingClientRect();
                if (r.width < 60) continue;
                img.loading = "eager";
                await img.decode().catch(() => {});
                // The file's own pixels (naturalWidth is divided by the
                // density srcset chose).
                const file = new Image();
                file.src = img.currentSrc;
                await file.decode().catch(() => {});
                const cover = getComputedStyle(img).objectFit === "cover";
                const fileRatio = file.naturalWidth / file.naturalHeight;
                // A picture cut to cover a wider box is drawn by its height.
                const drawn =
                  cover && fileRatio > r.width / r.height
                    ? r.height * fileRatio
                    : r.width;
                const enough = img.closest(".hero-slide")
                  ? file.naturalWidth * cap >= r.width * dpr
                  : file.naturalWidth >= drawn * dpr * 0.9;
                if (!enough)
                  out.push(
                    `${img.currentSrc.split("/img/")[1]} ${file.naturalWidth} px, drawn ${Math.round(drawn * dpr)}`,
                  );
              }
              return out;
            },
            [dpr, HERO_UPSCALE_CAP] as const,
          );
          for (const f of found) soft.set(f.split(" ")[0], f);
        };
        await look();
        const tabs = page.locator(".tabs [role=tab]");
        for (let i = 0; i < (await tabs.count()); i++) {
          await tabs.nth(i).click();
          await look();
        }
        expect([...soft.values()]).toEqual([]);
      } finally {
        await context.close();
      }
    });

  // Smooth swaps (owner, 4 Dec: "switching between pictures goes black and
  // isn't smooth"): on a slow network, a pick keeps the picture on show
  // until the next has decoded, then fades over it. Never a frame of the
  // empty, dark stage between them.
  test("a picture swap never shows an empty stage, on a slow network", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1280, height: 800 });
    await openSite(page);
    // Every picture arrives late (a phone on a slow connection).
    await page.route(/\.(webp|avif)$/, async (route) => {
      await new Promise((r) => setTimeout(r, 700));
      await route.fallback();
    });
    for (const [tab, stage, pick] of [
      ["#tab-raids", "#raids .raid-stage", "#pick-somnara"],
      ["#tab-plaza", "#plaza .plaza-stage", "#pick-place-pond"],
      ["#tab-dens", "#dens .plaza-stage", "#pick-den-space"],
    ]) {
      await page.click(tab);
      const box = page.locator(stage);
      await box.scrollIntoViewIfNeeded();
      // The first picture is in before the reader picks another.
      await expect
        .poll(() =>
          box.evaluate((el) =>
            [...el.querySelectorAll("img")]
              .filter((i) => i.offsetParent)
              .every((i) => i.complete && i.naturalWidth > 0),
          ),
        )
        .toBe(true);
      await page.click(pick);
      // Through the swap: something is always drawn, and every picture
      // shown has its pixels.
      for (let i = 0; i < 16; i++) {
        const state = await box.evaluate((el) => {
          const shown = [...el.children].filter(
            (c) => !(c as HTMLElement).hidden,
          );
          const imgs = shown.flatMap((c) => [...c.querySelectorAll("img")]);
          return {
            shown: shown.length,
            empty: imgs.filter((img) => !(img.complete && img.naturalWidth))
              .length,
          };
        });
        expect(state.shown, `${stage} @${i}`).toBeGreaterThan(0);
        expect(state.empty, `${stage} @${i}`).toBe(0);
        await page.waitForTimeout(100);
      }
      await expect(page.locator(pick)).toHaveAttribute("aria-selected", "true");
      const id = await page.locator(pick).getAttribute("aria-controls");
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
  });

  // The hero's paintings (owner, 4 Dec: "some have too much left over at
  // the bottom; fix the crop"; 18 Dec: "the painting spread full"): each
  // covers its whole frame, edge to edge, at every size, zoomed by its own
  // --z (at most 1.15).
  for (const [w, h] of [
    [390, 844],
    [667, 375],
    [1280, 800],
    [1440, 900],
    [1694, 1270],
    [2560, 1440],
  ])
    test(`each hero painting covers its frame, ${w}x${h}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      const slides = await page.locator(".hero-slide").evaluateAll((els) =>
        els.map((el) => {
          const cs = getComputedStyle(el);
          const art = el.getBoundingClientRect();
          const img = el.querySelector("img")!.getBoundingClientRect();
          return {
            set: ["--fy", "--z", "--left", "--right"].every((k) =>
              cs.getPropertyValue(k),
            ),
            z: Number(cs.getPropertyValue("--z")),
            covers:
              img.left <= art.left + 0.5 &&
              img.top <= art.top + 0.5 &&
              img.right >= art.right - 0.5 &&
              img.bottom >= art.bottom - 0.5,
          };
        }),
      );
      expect(slides.length).toBe(13);
      for (const [i, s] of slides.entries()) {
        expect(s, `slide ${i + 1}`).toMatchObject({ set: true, covers: true });
        expect(s.z, `slide ${i + 1}`).toBeLessThanOrEqual(1.15);
      }
    });

  // The fighters stay clear of the words (lead, 18 Dec: a New chip sat on
  // a fighter's face). Held upright, the painting starts under the chips;
  // wide or held sideways, see the next test.
  test("held upright, the hero's painting starts under its words", async ({
    page,
  }) => {
    for (const [w, h] of [
      [360, 740],
      [390, 844],
      [430, 932],
    ]) {
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      const gap = await page.evaluate(
        () =>
          document.querySelector(".hero-art")!.getBoundingClientRect().top -
          document.querySelector(".hero > .new")!.getBoundingClientRect()
            .bottom,
      );
      // Its inked top (18%) may slide 14 px under the chips, no more.
      expect(gap, `${w}x${h}`).toBeGreaterThanOrEqual(-14.5);
    }
  });

  // Wide, every slide's fighters stand whole inside the window (lead,
  // 18 Dec: a fighter must never be cut by the window's edge), from where
  // its leftmost fighter starts (--left) to where its rightmost ends
  // (--right), both shares of the painting's width; and clear of the words
  // too wherever a placement that covers the frame allows it (the owner's
  // 1694 x 1270 window put a fighter under them; 18 Dec, the painting
  // spreads full, so a painting whose fighters stand at its left keeps them
  // there, under the words' ombre). In the longest languages too.
  for (const [w, h] of [
    [667, 375],
    [844, 390],
    [1280, 800],
    [1440, 900],
    [1694, 1270],
    [1920, 1080],
    [2560, 1440],
  ])
    test(`each painting's fighters stand whole, clear of the words where there is room, ${w}x${h}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: w, height: h });
      for (const lang of ["", "es/", "vi/"]) {
        await openSite(page, lang);
        await page.evaluate(() => document.fonts.ready);
        const rows = await page.locator(".hero-slide").evaluateAll((els) => {
          const words = Math.max(
            ...[".hero h1", ".hero .cta", ".hero .lede"].map(
              (s) => document.querySelector(s)!.getBoundingClientRect().right,
            ),
          );
          return els.map((el) => {
            const cs = getComputedStyle(el);
            const share = (k: string) => Number(cs.getPropertyValue(k));
            const img = el.querySelector("img")!.getBoundingClientRect();
            const start = img.left + share("--left") * img.width;
            const end = img.left + share("--right") * img.width;
            // As far right as the painting can sit while it covers the frame
            // and its rightmost fighter stays in (2% margin): from there, can
            // the group clear the words (1% margin)?
            const rightmost = Math.min(
              0,
              innerWidth * 0.98 - share("--right") * img.width,
            );
            return {
              start: Math.round(start),
              end: Math.round(end),
              words,
              fits:
                rightmost + share("--left") * img.width >=
                words + innerWidth * 0.01 + 1,
            };
          });
        });
        for (const [i, r] of rows.entries()) {
          const at = `${lang || "en/"} slide ${i + 1}`;
          expect(r.start, at).toBeGreaterThanOrEqual(0);
          expect(r.end, at).toBeLessThanOrEqual(w);
          if (r.fits) expect(r.start, at).toBeGreaterThan(r.words);
        }
      }
    });

  // The hero's words read on every painting, not only the first (owner,
  // 18 Dec: the ink behind them is now a soft gradient, not a band).
  test.describe("the hero's words on every painting", () => {
    // The measure hides the words with a style of its own, which the live
    // CSP would refuse (as in "easy to read", below).
    test.use({ bypassCSP: true });
    for (const [w, h] of [
      [1440, 900],
      [1694, 1270],
    ])
      test(`the hero's words keep their contrast on every painting, ${w}x${h}`, async ({
        page,
      }) => {
        test.setTimeout(180_000);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize({ width: w, height: h });
        await openSite(page);
        await page.evaluate(() => document.fonts.ready);
        const n = await page.locator(".hero-slide").count();
        const low: string[] = [];
        for (let i = 1; i <= n; i++) {
          if (i > 1) {
            await page.locator('.hero-step[data-turn="1"]').click();
            await expect(page.locator(".hero-at")).toHaveText(String(i));
          }
          await page.evaluate(() =>
            document
              .querySelector<HTMLImageElement>(".hero-slide.is-on img")!
              .decode(),
          );
          await settle(page);
          low.push(...(await lowContrast(page, `slide ${i}`)));
        }
        expect(low).toEqual([]);
      });
  });

  // The game left open beta (owner, 8 Dec 2026): the hero keeps its one
  // "Free to play" sticker, and the line under it no longer says beta.
  test("the hero says free to play, no beta", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openSite(page);
    const stickers = page.locator(".hero .stickers .sticker");
    await expect(stickers).toHaveText(["Free to play"]);
    await expect(stickers.first()).toBeInViewport();
    await expect(page.locator(".hero .fine").last()).not.toContainText(/beta/i);
  });

  // The hero is a gallery of the game's loading paintings (owner, 29 Nov):
  // it turns on its own while motion is on, steps with its buttons, and
  // downloads a painting only just before its turn.
  for (const [w, h] of [
    [390, 844],
    [852, 393],
    [1280, 720],
  ])
    test(`the hero turns through the loading paintings, ${w}x${h}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      const art = page.locator(".hero-art");
      const slides = art.locator(".hero-slide");
      const n = await slides.count();
      expect(n).toBeGreaterThan(4);
      await expect(art.locator(".hero-count")).toHaveText(`1 / ${n}`);
      await expect(slides.first()).toHaveClass(/is-on/);
      // Turning on its own (the bar under the count runs).
      await expect(art).toHaveClass(/turning/);
      // Nothing past the next painting has been downloaded.
      const fetched = () =>
        slides.evaluateAll((els) =>
          els.map((el) => !!el.querySelector("img")!.getAttribute("src")),
        );
      expect((await fetched()).slice(2)).not.toContain(true);
      // Next shows the second painting, and fetches the third.
      await art.locator('[data-turn="1"]').click();
      await expect(slides.nth(1)).toHaveClass(/is-on/);
      await expect(art.locator(".hero-at")).toHaveText("2");
      await expect(slides.nth(1)).not.toHaveAttribute("aria-hidden", "true");
      await expect(slides.first()).toHaveAttribute("aria-hidden", "true");
      await expect.poll(async () => (await fetched())[2]).toBe(true);
      expect((await fetched()).slice(3)).not.toContain(true);
      // Back twice wraps round to the last.
      await art.locator('[data-turn="-1"]').click();
      await expect(art.locator(".hero-at")).toHaveText("1");
      await art.locator('[data-turn="-1"]').click();
      await expect(art.locator(".hero-at")).toHaveText(String(n));
      await expect(slides.last()).toHaveClass(/is-on/);
      // Pausing motion stops the turning; the buttons still step.
      await art.locator(".motion").click();
      await expect(art).not.toHaveClass(/turning/);
      await art.locator('[data-turn="1"]').click();
      await expect(art.locator(".hero-at")).toHaveText("1");
      // Every control a thumb's size, inside the painting, clear of the
      // stickers and of each other.
      await settle(page);
      const frame = (await art.boundingBox())!;
      const boxes = await page
        .locator(".hero-art .hero-step, .hero-art > .motion, .hero .sticker")
        .evaluateAll((els) =>
          els.map((el) => ({
            c: el.className,
            ...el.getBoundingClientRect().toJSON(),
          })),
        );
      for (const b of boxes.filter((b) => !b.c.includes("sticker"))) {
        expect(b.width, b.c).toBeGreaterThanOrEqual(44);
        expect(b.height, b.c).toBeGreaterThanOrEqual(44);
        expect(b.left).toBeGreaterThanOrEqual(frame.x);
        expect(b.right).toBeLessThanOrEqual(frame.x + frame.width + 0.5);
        expect(b.bottom).toBeLessThanOrEqual(frame.y + frame.height + 0.5);
      }
      for (const [i, a] of boxes.entries())
        for (const b of boxes.slice(i + 1)) {
          const apart =
            a.right <= b.left ||
            b.right <= a.left ||
            a.bottom <= b.top ||
            b.bottom <= a.top;
          expect(apart, `${a.c} / ${b.c}`).toBe(true);
        }
      expect(siteErrors()).toEqual([]);
    });

  // The Plaza is a tab of Ways to play (Round 7; it was a band of its own):
  // a picture for each place on the Plaza's map, one at a time, turning on
  // its own like the Shop's spotlight (owner, 29 Nov).
  for (const [w, h] of [
    [390, 844],
    [667, 375],
  ])
    test(`the Plaza's tab shows every place in it, ${w}x${h}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      await page.locator("#tab-plaza").click();
      const band = page.locator("#plaza");
      await expect(band).toBeVisible();
      await expect(band.locator(".way-intro")).toContainText("Plaza");
      // One pick and one picture per place; the first on show.
      const picks = band.locator(".plaza-pick");
      await expect(picks).toHaveCount(PLAZA_PLACES.length);
      await expect(band.locator(".plaza-scene:not([hidden])")).toHaveCount(1);
      await expect(band.locator("#place-fountain")).toBeVisible();
      await picks.last().scrollIntoViewIfNeeded();
      const drawn = await band.locator("img").evaluateAll((imgs) =>
        Promise.all(
          (imgs as HTMLImageElement[]).map(async (img) => {
            img.loading = "eager";
            await img.decode().catch(() => {});
            return img.naturalWidth > 0;
          }),
        ),
      );
      expect(drawn.every(Boolean), "a picture did not load").toBe(true);
      // Every pick a finger high, its name whole, a row one height.
      const sizes = await picks.evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          const name = el.querySelector("span")!;
          return {
            top: Math.round(r.top),
            h: Math.round(r.height),
            cut: name.scrollWidth > name.clientWidth + 1,
          };
        }),
      );
      for (const s of sizes) {
        expect(s.h).toBeGreaterThanOrEqual(44);
        expect(s.cut).toBe(false);
      }
      const rows = new Map<number, Set<number>>();
      for (const s of sizes)
        rows.set(s.top, (rows.get(s.top) ?? new Set()).add(s.h));
      expect([...rows.values()].every((hs) => hs.size === 1)).toBe(true);
      // A pick shows its place: its picture, name and line.
      const pond = PLAZA_PLACES.at(-1)!;
      await picks.last().click();
      const scene = band.locator(`#place-${pond.id}`);
      await expect(scene).toBeVisible();
      await expect(scene.locator("figcaption")).toContainText(pond.blurb);
      await expect(band.locator(".plaza-scene:not([hidden])")).toHaveCount(1);
      await expect(picks.last()).toHaveAttribute("aria-selected", "true");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    });

  test("the Plaza's places turn on their own while on screen, and stop for good once the reader picks", async ({
    page,
  }) => {
    await page.clock.install();
    await page.setViewportSize({ width: 1280, height: 800 });
    await openSite(page);
    // Motion on (a device asking for less starts paused).
    await page.evaluate(() => {
      if (document.documentElement.dataset.motion === "paused")
        (document.querySelector("[data-motion-toggle]") as HTMLElement).click();
    });
    await page.locator("#tab-plaza").click();
    const show = page.locator("#plaza .plaza-show");
    await show.scrollIntoViewIfNeeded();
    await expect(show).toHaveClass(/turning/);
    const picks = show.locator(".plaza-pick");
    await expect(picks.nth(0)).toHaveAttribute("aria-selected", "true");
    await page.clock.runFor(7100);
    await expect(picks.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(page.locator(`#place-${PLAZA_PLACES[1].id}`)).toBeVisible();
    // The reader picks: it stays there.
    await picks.nth(4).click();
    await expect(show).not.toHaveClass(/turning/);
    await pauseClock(page);
    await page.clock.runFor(15_000);
    await expect(picks.nth(4)).toHaveAttribute("aria-selected", "true");
  });

  test("a device asking for less motion starts paused; the switch plays", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openSite(page);
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-motion", "paused");
    // The spotlight's loop waits on its poster.
    const loop = page.locator("#skins .spot:not([hidden]) video");
    await loop.scrollIntoViewIfNeeded();
    await expect(loop).toHaveJSProperty("paused", true);
    const toggle = page.locator(
      "#skins .spot:not([hidden]) [data-motion-toggle]",
    );
    await expect(toggle).toHaveAttribute("aria-label", "Play motion");
    await toggle.click();
    await expect(html).toHaveAttribute("data-motion", "on");
    await expect(toggle).toHaveAttribute("aria-label", "Pause motion");
    // Kept for the next visit on this device.
    expect(
      await page.evaluate(() => localStorage.getItem("ea-site-motion")),
    ).toBe("on");
  });

  test.describe("easy to read", () => {
    // The measure hides the words with a style of its own, which the live
    // CSP would refuse; the tests above check the CSP.
    test.use({ bypassCSP: true });
    // Customers read every word (owner, 28 Nov): each one keeps WCAG AA
    // contrast against what is really drawn under it, on the whole page at a
    // phone's and a desktop's size, in the champion panel in every element's
    // colour, and on every Shop piece.
    for (const [w, h] of [
      [390, 844],
      [1440, 900],
    ])
      test(`every word reads at AA contrast, ${w}x${h}`, async ({ page }) => {
        test.setTimeout(300_000);
        // Motion paused: nothing is caught half-way through an entrance.
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize({ width: w, height: h });
        await openSite(page);
        await page.evaluate(() => document.fonts.ready);
        const low: string[] = [];
        const height = await page.evaluate(
          () => document.documentElement.scrollHeight,
        );
        for (let y = 0; y < height; y += Math.round(h * 0.7)) {
          await page.evaluate((y) => scrollTo(0, y), y);
          await page.waitForTimeout(150);
          // Two frames, so site.js's observers have answered the scroll (the
          // nav's current link) before we look: on a slow renderer 150 ms
          // can pass without one.
          await page.evaluate(
            () =>
              new Promise((done) =>
                requestAnimationFrame(() => requestAnimationFrame(done)),
              ),
          );
          await settle(page);
          low.push(...(await lowContrast(page, `page@${y}`)));
        }
        // Every tab's panel (the modes, the Weekend Cup, raids, the Plaza;
        // the Shop's skins, heritage sets, pets and dens), and every piece
        // on each Shop stage (both rarities' colours).
        const tabs = page.locator(".tabs [role=tab]");
        for (let t = 0; t < (await tabs.count()); t++) {
          const tab = tabs.nth(t);
          const id = (await tab.getAttribute("aria-controls"))!;
          await tab.click();
          const panel = page.locator(`#${id}`);
          await expect(panel).toBeVisible();
          await panel.scrollIntoViewIfNeeded();
          await page.evaluate(
            (id) =>
              document
                .getElementById(id)!
                .scrollIntoView({ block: "start", behavior: "instant" }),
            id,
          );
          await settle(page);
          low.push(...(await lowContrast(page, `tab ${id}`)));
          const picks = panel.locator(".shop-pick");
          for (let i = 0; i < (await picks.count()); i++) {
            await picks.nth(i).click();
            // The piece shows once its poster has decoded (site.js).
            const spot = page.locator(
              `#${await picks.nth(i).getAttribute("aria-controls")}`,
            );
            await expect(spot).toBeVisible();
            await spot.scrollIntoViewIfNeeded();
            await settle(page);
            low.push(...(await lowContrast(page, `${id}#${i}`)));
          }
        }
        // The champion panel in each element's colour, top and bottom.
        const ELEMENTS = [
          "voltkit",
          "cindrake",
          "tidefin",
          "auralynx",
          "lumoth",
          "mystowl",
          "terradon",
          "duskveil",
          "pangrove",
        ];
        for (const id of ELEMENTS) {
          await page.evaluate(
            (id) =>
              document
                .querySelector<HTMLElement>(`.roster [data-champion="${id}"]`)!
                .click(),
            id,
          );
          await expect(page.locator("#champ-name"), id).toHaveText(
            new RegExp(id, "i"),
          );
          await settle(page);
          await page.evaluate(() =>
            document
              .querySelector(".champ-stage")!
              .scrollIntoView({ block: "start" }),
          );
          await settle(page);
          low.push(...(await lowContrast(page, `${id}:top`)));
          await page.evaluate(() =>
            document
              .querySelector(".champ-info")!
              .scrollIntoView({ block: "end" }),
          );
          await settle(page);
          low.push(...(await lowContrast(page, `${id}:end`)));
        }
        expect(low).toEqual([]);
      });
  });

  for (const [w, h] of [
    [390, 844],
    [667, 375],
    [852, 393],
  ])
    test(`fits a ${w}x${h} phone: no sideways scroll, controls 44 px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
      await page.locator("#champions").scrollIntoViewIfNeeded();
      await page.click('.roster [data-champion="halcyra"]');
      await expect(page.locator("#champ-name")).toHaveText("Halcyra");
      const small = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            ".bar a, #champ button, #champ a, .new-list a, .tabs .tab, .chip",
          ),
        ]
          .filter((el) => el.offsetParent)
          .map((el) => {
            const r = el.getBoundingClientRect();
            return {
              what: el.getAttribute("aria-label") || el.textContent?.trim(),
              w: Math.round(r.width),
              h: Math.round(r.height),
            };
          })
          .filter((b) => b.w < 44 || b.h < 44),
      );
      expect(small).toEqual([]);
    });
  // A pick's name stays inside its pick (CLAUDE.md rule 5: nothing cut or
  // overlapping). From 640 to 899 px wide the Pets tab's three picks stood
  // in the side column beside the picture, 49 px each, and "Sproutling"
  // (77 px) ran into "Quillpup" (16 Dec). The raid picker's names are read
  // out only under 760 px (visually hidden), so they don't count there.
  for (const [w, h] of [
    [390, 844],
    [667, 375],
    [760, 400],
    [844, 390],
    [852, 393],
    [1440, 900],
  ])
    test(`every pick's name fits its pick, ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await openSite(page);
      const cut = await page.evaluate(() => {
        for (const panel of document.querySelectorAll<HTMLElement>(
          "[role=tabpanel]",
        ))
          panel.hidden = false;
        return [
          ...document.querySelectorAll<HTMLElement>(
            ".plaza-pick span, .shop-pick span, .pick .n",
          ),
        ]
          .filter((s) => getComputedStyle(s).clipPath === "none")
          .flatMap((s) => {
            const pick = s.closest("button")!.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(s);
            const text = range.getBoundingClientRect();
            return pick.width &&
              (text.left < pick.left - 1 || text.right > pick.right + 1)
              ? [
                  `${s.textContent?.trim()}: ${Math.round(text.width)} px in ${Math.round(pick.width)}`,
                ]
              : [];
          });
      });
      expect(cut).toEqual([]);
    });
  // Support and Privacy (the game's pages, copied by legal-pages.mjs) in
  // Poster, as the rest of the site (owner, 28 Nov): every word at AA, no
  // sideways scroll, every control a finger wide, with a question open.
  test.describe("Support and Privacy", () => {
    test.use({ bypassCSP: true });
    for (const [w, h] of [
      [390, 844],
      [667, 375],
      [1440, 900],
    ])
      for (const name of ["support", "privacy"])
        test(`${name} reads and fits at ${w}x${h}`, async ({ page }) => {
          test.setTimeout(120_000);
          await page.setViewportSize({ width: w, height: h });
          await openSite(page, `${name}/`);
          await page.evaluate(() => document.fonts.ready);
          await page.evaluate(() =>
            document
              .querySelectorAll("details")
              .forEach((d) => (d.open = true)),
          );
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth - innerWidth,
            ),
          ).toBeLessThanOrEqual(0);
          const small = await page.evaluate(() =>
            [
              ...document.querySelectorAll<HTMLElement>(
                ".bar a, .btn, summary, .tile, .toc ol a, .foot a",
              ),
            ]
              .filter((el) => el.offsetParent)
              .map((el) => {
                const r = el.getBoundingClientRect();
                return {
                  what: el.textContent?.trim().slice(0, 30),
                  w: Math.round(r.width),
                  h: Math.round(r.height),
                };
              })
              .filter((b) => b.w < 44 || b.h < 44),
          );
          expect(small).toEqual([]);
          const low: string[] = [];
          const height = await page.evaluate(
            () => document.documentElement.scrollHeight,
          );
          for (let y = 0; y < height; y += Math.round(h * 0.7)) {
            await page.evaluate(
              (y) => scrollTo({ top: y, behavior: "instant" }),
              y,
            );
            await page.waitForTimeout(100);
            low.push(...(await lowContrast(page, `${name}@${y}`)));
          }
          expect(low).toEqual([]);
        });
  });

  // Scroll-driven motion (owner, 27 Nov): the reading stripe, the hero
  // leaving, titles and cards in and out, the boss faces and the phone.
  // CSS timelines only; none of it where they are missing or motion is
  // paused.
  const ANDROID_UA =
    "Mozilla/5.0 (Linux; Android 15; Pixel 8a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36";
  const IPHONE_UA =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
  // An iPad asks for desktop pages as a Mac; its touch points give it away.
  const IPAD_UA =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15";
  const LANGS = ["", "es/", "vi/", "ja/", "ko/", "zh-Hans/"];

  // The App Store badge leads the first screen on every device, in every
  // language (owner, 22 Dec 2026), by Apple's marketing guidelines: at least
  // 40 px tall, never stretched, a quarter of its height clear on every
  // side. Korean's is the widest. The badge's row is one height.
  for (const [device, userAgent, sizes] of [
    [
      "an iPhone",
      IPHONE_UA,
      [
        [390, 844],
        [667, 375],
        [844, 390],
        [852, 393],
      ],
    ],
    [
      "an Android phone",
      ANDROID_UA,
      [
        [360, 740],
        [412, 915],
        [667, 375],
        [844, 390],
      ],
    ],
    [
      "a computer",
      undefined,
      [
        [1024, 768],
        [1366, 650],
        [1440, 900],
        [1920, 1080],
      ],
    ],
  ] as const)
    test.describe(`the App Store badge on ${device}`, () => {
      if (userAgent) test.use({ userAgent });
      test("whole, clear and in the first screen, in every language", async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        for (const lang of LANGS) {
          await openSite(page, lang);
          await page.evaluate(() => document.fonts.ready);
          const badge = page.locator(".store-badge img");
          await expect(badge).toHaveCount(1);
          for (const [w, h] of sizes) {
            await page.setViewportSize({ width: w, height: h });
            await settle(page);
            const m = await badge.evaluate(async (i: HTMLImageElement) => {
              await i.decode();
              const r = i.getBoundingClientRect();
              const GOLD_EDGE = 5; // the gold button's hard edge falls this far
              /** How far `el` stays from the badge, on its nearer axis. */
              const gap = (el: Element) => {
                const o = el.getBoundingClientRect();
                const edge = el.matches(".btn-play") ? GOLD_EDGE : 0;
                return Math.max(
                  o.left - r.right,
                  r.left - o.right - edge,
                  o.top - r.bottom,
                  r.top - o.bottom - edge,
                );
              };
              const shown = (el: Element) => el.getClientRects().length > 0;
              const row = [...i.closest(".cta")!.children].filter(shown);
              const around = [
                ...row.filter((el) => !el.contains(i)),
                ...document.querySelectorAll(
                  ".hero h1, .hero .lede, .hero .new-tag, .hero .new-list a, .hero-nav",
                ),
              ].filter(shown);
              return {
                height: r.height,
                stretch:
                  r.width / r.height / (i.naturalWidth / i.naturalHeight),
                clear: Math.min(...around.map(gap)),
                bottom: r.bottom,
                right: r.right,
                buttons: row
                  .filter((el) => el.matches("a"))
                  .map((el) => Math.round(el.getBoundingClientRect().height)),
              };
            });
            const at = `${lang || "en"} at ${w}x${h}`;
            expect(m.height, at).toBeGreaterThanOrEqual(40);
            // naturalWidth is whole pixels: 119.66 reads 120.
            expect(Math.abs(m.stretch - 1), at).toBeLessThan(0.02);
            expect(m.clear, at).toBeGreaterThanOrEqual(m.height / 4 - 0.1);
            expect(m.bottom, at).toBeLessThanOrEqual(h);
            expect(m.right, at).toBeLessThanOrEqual(w);
            expect(new Set(m.buttons).size, `${at}: ${m.buttons}`).toBe(1);
            expect(m.buttons[0], at).toBeGreaterThanOrEqual(44);
          }
        }
      });
    });

  // Each device gets its own way in (device.js): the App Store first on an
  // iPhone or iPad, with the browser second; Play now first elsewhere, with
  // the badge beside it and, on Android, the steps to install from Chrome
  // (owner, 21 and 22 Dec 2026). No store is named for Android (its Play
  // listing isn't live).
  /** The hero's ways in and the bar's button, in order, as shown. */
  const wayIn = (page: Page) =>
    page.evaluate(() => {
      const shown = (sel: string) =>
        [...document.querySelectorAll<HTMLElement>(sel)]
          .filter((el) => el.getClientRects().length > 0)
          .map(
            (el) =>
              `${el.classList.contains("btn-play") ? "gold " : ""}${el.getAttribute("href")}`,
          );
      return {
        bar: shown(".bar .btn"),
        hero: shown(".hero .cta a"),
        mobile: shown("#mobile .cta a"),
      };
    });
  const GAME = "https://play.tussletails.com/";
  const STORE = "https://apps.apple.com/app/id6834571864";
  const noStoreNamed = async (page: Page) => {
    expect(await page.locator("body").innerText()).not.toMatch(
      /Google Play|Play Store/i,
    );
    await expect(page.locator("#android-install")).toBeVisible();
  };

  test.describe("on an Android phone", () => {
    test.use({ userAgent: ANDROID_UA });
    for (const [w, h] of [
      [390, 844],
      [667, 375],
    ])
      test(`Play now, the badge and Android's own button, ${w}x${h}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: w, height: h });
        await openSite(page);
        expect(await wayIn(page)).toEqual({
          bar: [`gold ${GAME}`],
          hero: [`gold ${GAME}`, STORE, "#android-install"],
          mobile: [`gold ${GAME}`, "#android-install"],
        });
        await noStoreNamed(page);
        await expect(page.locator(".app-qr")).toBeHidden();
        // The hero's button leads to the steps.
        await page.locator('.hero a[href="#android-install"]').click();
        await expect(page.locator("#android-install")).toBeInViewport();
      });
  });

  const APPLE_WAYS = {
    bar: [`gold ${STORE}`],
    hero: [STORE, GAME],
    mobile: [`gold ${STORE}`, GAME],
  };
  test.describe("on an iPhone", () => {
    test.use({ userAgent: IPHONE_UA });
    test("the App Store first, then the browser", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openSite(page);
      expect(await wayIn(page)).toEqual(APPLE_WAYS);
      await noStoreNamed(page);
    });
  });
  test.describe("on an iPad", () => {
    test.use({ userAgent: IPAD_UA });
    test("the App Store first, no QR code", async ({ page }) => {
      await page.addInitScript(() =>
        Object.defineProperty(Navigator.prototype, "maxTouchPoints", {
          get: () => 5,
        }),
      );
      await page.setViewportSize({ width: 1180, height: 820 });
      await openSite(page);
      expect(await wayIn(page)).toEqual(APPLE_WAYS);
      await expect(page.locator(".app-qr")).toBeHidden();
    });
  });

  test("on a computer, Play now first and the badge beside it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openSite(page);
    expect(await wayIn(page)).toEqual({
      bar: [`gold ${GAME}`],
      hero: [`gold ${GAME}`, STORE],
      mobile: [`gold ${GAME}`],
    });
    await noStoreNamed(page);
  });

  // The QR code is read off the drawn page by a decoder that has nothing to
  // do with its encoder, on a 1x screen and a 2x one, and stands exactly as
  // tall as Play now over the badge.
  for (const dpr of [1, 2])
    test.describe(`the QR code at ${dpr}x`, () => {
      test.use({ deviceScaleFactor: dpr });
      test("scans to the app's short link", async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await openSite(page);
        const card = page.locator(".app-qr");
        await expect(card).toBeVisible();
        const png = await card.screenshot();
        // A blank page of its own: the site's CSP refuses other scripts.
        const reader = await page.context().newPage();
        await reader.addScriptTag({ path: JSQR });
        const read = await reader.evaluate(
          async (src) => {
            const img = new Image();
            img.src = src;
            await img.decode();
            const g = Object.assign(document.createElement("canvas"), {
              width: img.width,
              height: img.height,
            }).getContext("2d")!;
            g.drawImage(img, 0, 0);
            const { data } = g.getImageData(0, 0, img.width, img.height);
            return (window as any).jsQR(data, img.width, img.height)?.data;
          },
          `data:image/png;base64,${png.toString("base64")}`,
        );
        expect(read).toBe(APP_QR_LINK);
        const [qr, play, badge] = await Promise.all(
          [".app-qr", ".hero .cta .btn-play", ".store-badge"].map((sel) =>
            page.locator(sel).boundingBox(),
          ),
        );
        expect(Math.abs(qr!.y - play!.y)).toBeLessThanOrEqual(0.5);
        expect(
          Math.abs(qr!.y + qr!.height - badge!.y - badge!.height),
        ).toBeLessThanOrEqual(0.5);
      });
    });

  test.describe("scroll-driven motion", () => {
    /** The animations that follow the scroll, by name, and their progress. */
    const scrollDriven = (page: Page) =>
      page.evaluate(() =>
        document
          .getAnimations()
          .filter(
            (a) =>
              a.timeline instanceof ScrollTimeline ||
              a.timeline instanceof ViewTimeline,
          )
          .map((a) => ({
            name: (a as CSSAnimation).animationName,
            active: a.currentTime !== null,
            // The page's own scroller, not a band that clips with
            // overflow: hidden (a scroller that never moves: frozen).
            page:
              (a.timeline as ScrollTimeline).source ===
              document.scrollingElement,
            progress: a.effect?.getComputedTiming().progress ?? null,
          })),
      );
    const NEW = [
      "read-on",
      "sink-back",
      "face-up",
      "phone-up",
      "wipe-out",
      "lift-off",
      "phone-off",
    ];

    for (const [w, h] of [
      [390, 844],
      [1440, 900],
    ])
      test(`each follows the page's own scroll, ${w}x${h}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: w, height: h });
        await openSite(page);
        // The raid bosses' faces are in the Raids tab of Ways to play (it
        // shows once its first picture has decoded).
        await page.locator("#tab-raids").click();
        await expect(page.locator("#raids")).toBeVisible();
        const names = new Set((await scrollDriven(page)).map((a) => a.name));
        for (const name of NEW) expect(names, name).toContain(name);
        // The outlined name behind the hero went with Round 7.
        expect(names.has("word-drift")).toBe(false);
        // Each follows the page, not a box of its own that never scrolls (a
        // band with overflow: hidden is a scroller: its timeline sat still).
        // Polled, scrolling again each time: lazy pictures above can still
        // load and push the box down after the first jump (CI is slow).
        const at = async (sel: string, name: string) => {
          await expect
            .poll(
              async () => {
                await page.evaluate((sel) => {
                  const el = document.querySelector(sel)!;
                  const r = el.getBoundingClientRect();
                  scrollTo({
                    top: scrollY + r.top + r.height / 2 - innerHeight * 0.75,
                    behavior: "instant",
                  });
                }, sel);
                await page.waitForTimeout(100);
                const list = (await scrollDriven(page)).filter(
                  (a) => a.name === name,
                );
                return (
                  list.length > 0 &&
                  list.every((a) => a.active && a.page && (a.progress ?? 0) > 0)
                );
              },
              { message: name, timeout: 15_000 },
            )
            .toBe(true);
        };
        await at(".raid-picks", "face-up");
        await at(".phone", "phone-up");
        await page.evaluate(() =>
          scrollTo({ top: innerHeight / 3, behavior: "instant" }),
        );
        await page.waitForTimeout(200);
        const sink = (await scrollDriven(page)).find(
          (a) => a.name === "sink-back",
        )!;
        expect(sink.progress ?? 0).toBeGreaterThan(0);
        const read = (await scrollDriven(page)).find(
          (a) => a.name === "read-on",
        )!;
        expect(read.progress ?? 0).toBeGreaterThan(0);
      });

    /** Where the moving pieces sit, as the page draws them. */
    const pieces = (page: Page) =>
      page.evaluate(() => {
        const t = (sel: string) =>
          getComputedStyle(document.querySelector(sel)!).transform;
        return {
          stripe: getComputedStyle(document.querySelector(".bar")!, "::after")
            .content,
          art: t(".hero-art"),
          phone: t(".phone"),
          hidden: [
            ...document.querySelectorAll<HTMLElement>(
              ".pick, .phone, .roster > li, .stores > li",
            ),
          ].filter((el) => Number(getComputedStyle(el).opacity) < 1).length,
        };
      });
    /** The still page: each piece in its own place (rotate(-2deg) is the
     * phone's own lean; the outlined name's is translateX(-50%) and -6deg). */
    const still = async (page: Page) => {
      for (const y of [0, 300, 0.5, 0.8]) {
        await page.evaluate(
          (y) =>
            scrollTo({
              top: y < 1 ? document.documentElement.scrollHeight * y : y,
              behavior: "instant",
            }),
          y,
        );
        await page.waitForTimeout(200);
        const p = await pieces(page);
        expect(p.stripe, `stripe @${y}`).toBe("none");
        expect(p.art, `art @${y}`).toBe("none");
        expect(p.phone, `phone @${y}`).toBe(
          "matrix(0.999391, -0.0348995, 0.0348995, 0.999391, 0, 0)",
        );
        expect(p.hidden, `faded @${y}`).toBe(0);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    };

    // No entrance changes at the moment it starts (owner, 28 Nov: on an
    // iPhone a title at the screen's foot showed whole, blinked out and came
    // back). Safari draws the page under its bottom toolbar too, below the
    // edge the timeline measures, so whatever an element looks like just
    // before that edge is seen: it must be what it looks like just after.
    test("an entrance never jumps as it starts", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openSite(page);
      await page.locator("#tab-raids").click();
      await expect(page.locator("#raids")).toBeVisible();
      /** Its look with its top `below` px under the screen's foot. */
      const lookAt = (sel: string, below: number) =>
        page.evaluate(
          async ([sel, below]) => {
            const el = document.querySelector<HTMLElement>(sel)!;
            const frame = () =>
              new Promise((r) => requestAnimationFrame(() => r(null)));
            // Again until it is where it was asked (lazy pictures above
            // can still move it).
            for (let i = 0; i < 6; i++) {
              const top = el.getBoundingClientRect().top;
              scrollTo({
                top: scrollY + top - innerHeight - below,
                behavior: "instant",
              });
              await frame();
              await frame();
              if (
                Math.abs(el.getBoundingClientRect().top - innerHeight - below) <
                1
              )
                break;
            }
            const style = getComputedStyle(el);
            const m = new DOMMatrix(
              style.transform === "none" ? undefined : style.transform,
            );
            return {
              opacity: Number(style.opacity),
              x: m.m41,
              y: m.m42,
              turn: Math.atan2(m.b, m.a),
            };
          },
          [sel, below] as const,
        );
      for (const sel of [
        "#shop .head > .eyebrow",
        "#shop .head > h2",
        ".roster > li:nth-child(15)",
        ".pick:nth-child(2)",
        ".phone",
        ".stores > li",
      ]) {
        const before = await lookAt(sel, 4);
        const after = await lookAt(sel, -2);
        expect(Math.abs(before.opacity - after.opacity), sel).toBeLessThan(
          0.25,
        );
        expect(Math.abs(before.x - after.x), sel).toBeLessThan(8);
        expect(Math.abs(before.y - after.y), sel).toBeLessThan(8);
        expect(Math.abs(before.turn - after.turn), sel).toBeLessThan(0.02);
      }
    });

    for (const [w, h] of [
      [1440, 900],
      [1920, 1080],
    ])
      test(`a chapter's painting drifts inside its box, slack even, ${w}x${h}`, async ({
        page,
      }) => {
        // The owner, 21 Dec: the Play and Shop paintings were cut at the
        // top. The drift's extra height was pulled up by a margin, whose
        // percentage is of the box's width, so far more hid above the box
        // than below it.
        await page.setViewportSize({ width: w, height: h });
        await openSite(page);
        const fits = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>(".chap-art")].map(
            (box) => {
              const img = box.querySelector("img")!;
              const boxH = box.clientHeight;
              const imgH = img.offsetHeight;
              // The layout's place, without the drift's transform.
              const above = -img.offsetTop;
              const below = img.offsetTop + imgH - boxH;
              // The drift moves it 8% of its own height each way.
              const drift = 0.08 * imgH;
              return { above, below, drift };
            },
          ),
        );
        expect(fits.length).toBeGreaterThanOrEqual(2);
        for (const { above, below, drift } of fits) {
          expect(Math.abs(above - below)).toBeLessThan(1.5);
          expect(above).toBeGreaterThanOrEqual(drift);
          expect(below).toBeGreaterThanOrEqual(drift);
        }
      });

    test("with motion paused, nothing follows the scroll", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1440, height: 900 });
      await openSite(page);
      await expect(page.locator("html")).toHaveAttribute(
        "data-motion",
        "paused",
      );
      expect(await scrollDriven(page)).toEqual([]);
      await still(page);
    });

    test("a browser without scroll timelines gets the whole page, still", async ({
      page,
    }) => {
      // iOS 18 and older: no animation-timeline, in CSS or in site.js.
      await page.addInitScript(() => {
        const supports = CSS.supports.bind(CSS);
        CSS.supports = ((...args: [string, string?]) =>
          /animation-timeline/.test(args.join(" "))
            ? false
            : supports(...(args as [string]))) as typeof CSS.supports;
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await openSite(page, "", (text) =>
        text.replaceAll("(animation-timeline: view())", "(x-no-timelines: 1)"),
      );
      expect(await scrollDriven(page)).toEqual([]);
      // Scrolled through once, so site.js's fallback has shown every card.
      const height = await page.evaluate(
        () => document.documentElement.scrollHeight,
      );
      for (let y = 0; y < height; y += 300) {
        await page.evaluate(
          (y) => scrollTo({ top: y, behavior: "instant" }),
          y,
        );
        await page.waitForTimeout(80);
      }
      // Every card the fallback dimmed has been seen, and its fade is over.
      // On a slow renderer (CI's) a frame can outlast a step of the sweep,
      // and a card that crossed the screen between two frames was never
      // seen: so bring each one still dimmed to the middle of the screen
      // and let the observer see it, as a visitor stopping there would.
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const dimmed = document.querySelectorAll(".reveal:not(.in)");
              dimmed[0]?.scrollIntoView({
                block: "center",
                behavior: "instant",
              });
              return dimmed.length;
            }),
          { intervals: [150], timeout: 30_000 },
        )
        .toBe(0);
      // Then wait for those fades to end (0.6 s after a stagger of up to
      // 0.3 s), not a guessed time: on CI's slow renderer the last ones
      // start late, and 800 ms left two or three still fading at the top
      // (#1221's run, shard 9). Only those fades: motion plays here, and a
      // carousel in view (the hero, the Shop, the Plaza) restarts its turn
      // bar every few seconds, so "every animation that ends has ended"
      // never comes while one is on screen (#1310's run, shard 2).
      await page.waitForFunction(
        () =>
          document
            .getAnimations()
            .every(
              (a) =>
                !(a instanceof CSSTransition) ||
                a.playState !== "running" ||
                !(
                  a.effect as KeyframeEffect | null
                )?.target?.classList.contains("reveal"),
            ),
        null,
        { timeout: 20_000, polling: 100 },
      );
      await still(page);
    });

    for (const [w, h] of [
      [390, 844],
      [844, 390],
      [667, 375],
      [852, 393],
    ])
      test(`no sideways scroll at any point of the page, ${w}x${h}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: w, height: h });
        await openSite(page);
        const height = await page.evaluate(
          () => document.documentElement.scrollHeight,
        );
        for (let y = 0; y < height; y += Math.round(h * 0.6)) {
          await page.evaluate(
            (y) => scrollTo({ top: y, behavior: "instant" }),
            y,
          );
          await page.waitForTimeout(50);
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth - innerWidth,
            ),
            `@${y}`,
          ).toBeLessThanOrEqual(0);
        }
      });
  });
});
