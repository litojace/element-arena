import { bubbleMarkup } from "../../apps/client/src/lobby/bubble-phrases";
import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { befriendAll } from "./story-friends";
import { ISLAND, setInsets } from "./ui-measure";
import {
  CHAMPION_QUIPS,
  COMMON_QUIPS,
  FRIEND_QUIPS,
  POKED_QUIPS,
} from "../../apps/client/src/lobby-quips";
import { MESSAGES } from "../../apps/client/src/i18n/all";

// Tap your fighter in the Lobby (lobby-quips.ts): it moves and says a
// random line in a bubble over its head.
/**
 * The top of the fighter's ink in the Lobby (CSS px from the viewport's
 * top), within [x0, x1]: the figure shot with its art shown and hidden.
 */
export async function fighterInkTop(page: Page, x0?: number, x1?: number) {
  const fig = page.locator("#lobby-fighter");
  const hide = (v: string) =>
    page.evaluate((v) => {
      document.querySelector<HTMLElement>(
        "#lobby-fighter-art",
      )!.style.visibility = v;
    }, v);
  // The den behind the stage moves on its own (its pennants sway): between
  // the two pictures a 1 px pennant edge moved and read as the top of the
  // head, 13-40 px above it, once the fighter stood centred under the
  // Clubhouse's bunting (PR #1124, CI only, where the two shots lie further
  // apart). Out of both pictures, only the fighter differs.
  const den = (v: string) =>
    page.evaluate((v) => {
      document.querySelector<HTMLElement>(".lobby-backdrop")!.style.visibility =
        v;
    }, v);
  const box = (await fig.boundingBox())!;
  await den("hidden");
  const shown = await page.screenshot({ clip: box, animations: "disabled" });
  await hide("hidden");
  const bare = await page.screenshot({ clip: box, animations: "disabled" });
  await hide("");
  await den("");
  return page.evaluate(
    async ({ a, b, top, left, x0, x1 }) => {
      const read = async (src: string) => {
        const img = new Image();
        img.src = `data:image/png;base64,${src}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, c.width, c.height);
      };
      const p = await read(a),
        q = await read(b);
      const dpr =
        p.width /
        document.querySelector("#lobby-fighter")!.getBoundingClientRect().width;
      const from =
        x0 === undefined ? 0 : Math.max(0, Math.floor((x0 - left) * dpr));
      const to =
        x1 === undefined
          ? p.width
          : Math.min(p.width, Math.ceil((x1 - left) * dpr));
      for (let y = 0; y < p.height; y++) {
        const xs: number[] = [];
        for (let x = from; x < to; x++) {
          const i = (y * p.width + x) * 4;
          const d =
            Math.abs(p.data[i] - q.data[i]) +
            Math.abs(p.data[i + 1] - q.data[i + 1]) +
            Math.abs(p.data[i + 2] - q.data[i + 2]);
          if (d > 90) xs.push(x);
        }
        if (xs.length >= 2) {
          // Where on the row the ink is, for a failure's message.
          (window as any).__inkRow = {
            y: top + y / dpr,
            from: left + xs[0] / dpr,
            to: left + xs[xs.length - 1] / dpr,
            n: xs.length,
          };
          return top + y / dpr;
        }
      }
      return Infinity;
    },
    {
      a: shown.toString("base64"),
      b: bare.toString("base64"),
      top: box.y,
      left: box.x,
      x0,
      x1,
    },
  );
}

const art = "#lobby-fighter-art";
const tap = "#lobby-fighter-tap";
const bubble = "#lobby-emote-bubble";
/** A move the Lobby fighter's rig plays on a tap (lobby-quips.ts). */
const MOVE = /^(wave|victory|jump|hurt|basic|skill[0-3])$/;
/**
 * Records what the fighter shows from now on: each move its rig plays
 * (data-rig-state, only when it is one of MOVE) and each hop of the still
 * artwork ("hop", when the art gains is-hopping). Both last well under a
 * second (a basic, hurt, jump or skill move 450-700 ms, a hop 600 ms), and
 * a poll's checks spread out to a second apart: on CI's renderer at
 * 1440x900 a tap's move began about 2 s after it and played between two
 * checks, so the test saw "idle" although the move had played. Recording
 * each change sees it however short it is. Read it with `shown`.
 */
async function recordShown(page: Page) {
  await page.evaluate(
    ({ s, move }) => {
      const el = document.querySelector<HTMLElement>(s)!;
      const shown: string[] = [];
      (window as unknown as { __shown: string[] }).__shown = shown;
      const moveState = new RegExp(move);
      let hopping = el.classList.contains("is-hopping");
      new MutationObserver(() => {
        const state = el.dataset.rigState ?? "";
        if (moveState.test(state) && shown.at(-1) !== state) shown.push(state);
        const hop = el.classList.contains("is-hopping");
        if (hop && !hopping) shown.push("hop");
        hopping = hop;
      }).observe(el, {
        attributes: true,
        attributeFilter: ["data-rig-state", "class"],
      });
    },
    { s: art, move: MOVE.source },
  );
}
/** What recordShown has seen so far, oldest first. */
const shown = (page: Page) =>
  page.evaluate(() => (window as unknown as { __shown: string[] }).__shown);

/** The bubble inside the screen's safe area, clear of the rail, the cards and the top bar. */
async function bubbleFits(page: Page) {
  return page.evaluate((s) => {
    const b = document.querySelector(s)!.getBoundingClientRect();
    const css = getComputedStyle(document.documentElement);
    const inset = (v: string) => parseFloat(css.getPropertyValue(v)) || 0;
    const box = (sel: string) =>
      document.querySelector(sel)?.getBoundingClientRect();
    const hits = [
      ".lobby-rail",
      ".lobby-cards",
      ".hub-scenes",
      ".lobby-play",
      "#account-profile",
      "#account-coins > *",
    ]
      .map((sel) => [sel, box(sel)] as const)
      .filter(
        ([, r]) =>
          r &&
          r.width &&
          b.left < r.right &&
          b.right > r.left &&
          b.top < r.bottom &&
          b.bottom > r.top,
      )
      .map(([sel]) => sel);
    return {
      box: [b.left, b.top, b.right, b.bottom].map(Math.round),
      inside:
        b.left >= inset("--safe-left") &&
        b.top >= inset("--safe-top") &&
        b.right <= innerWidth - inset("--safe-right") &&
        b.bottom <= innerHeight,
      hits,
      lines: (() => {
        const st = getComputedStyle(document.querySelector(s)!);
        return Math.round(
          (b.height -
            parseFloat(st.paddingTop) -
            parseFloat(st.paddingBottom)) /
            parseFloat(st.lineHeight),
        );
      })(),
    };
  }, bubble);
}

test("on a slow phone the line waits for the end of the fighter's own scene", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({
    viewport: { width: 568, height: 320 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    await expect(page.locator(art)).toHaveClass(/is-ready/, {
      timeout: 30_000,
    });
    // The Lobby's camera steps back while the scene plays, by the stage's
    // clock, which counts 250 ms a frame at most (frame-time.ts): in frames of
    // 380 ms it runs a third behind the wall's. The line came by the wall's,
    // onto a stage still small, and lay over the rail once it had grown back.
    const slow = await page.evaluate(
      async ({ tap, bubble, victory }) => {
        const figure = document.querySelector("#lobby-fighter")!,
          line = document.querySelector<HTMLElement>(bubble)!,
          real = Math.random,
          picks = [0.99, victory];
        let spinning = true;
        const spin = () => {
          const from = performance.now();
          while (performance.now() - from < 380);
          if (spinning) requestAnimationFrame(spin);
        };
        Math.random = () => picks.shift() ?? real();
        document.querySelector<HTMLElement>(tap)!.click();
        Math.random = real;
        requestAnimationFrame(spin);
        let steppedBack = false;
        while (line.hidden) {
          steppedBack ||= getComputedStyle(figure).scale !== "none";
          await new Promise((done) => setTimeout(done));
        }
        spinning = false;
        return { steppedBack, scale: getComputedStyle(figure).scale };
      },
      {
        tap,
        bubble,
        victory:
          (COMMON_QUIPS.findIndex((q) => q.key === "quips.common.thanks") +
            0.5) /
          COMMON_QUIPS.length,
      },
    );
    expect(slow.steppedBack, "the camera stepped back").toBe(true);
    expect(slow.scale, "as the line comes").toBe("none");
    await settle(page);
    expect((await bubbleFits(page)).hits).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

for (const size of [
  { name: "1440x900", width: 1440, height: 900, phone: false },
  { name: "852x393-island", width: 852, height: 393, phone: true },
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "568x320", width: 568, height: 320, phone: true },
])
  test(`tapping the Lobby fighter plays a move and says a line, at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
      deviceScaleFactor: 2,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      // The island only on the phone that has one (no 568 or 667 px wide
      // phone does).
      if (size.width === 852) await setInsets(page, ISLAND);
      await expect(page.locator(art)).toHaveClass(/is-ready/, {
        timeout: 30_000,
      });
      await expect(page.locator(bubble)).toBeHidden();
      await recordShown(page);
      const seen = new Set<string>();
      let last = "";
      for (let i = 0; i < 3; i++) {
        if (size.phone) await page.locator(tap).tap();
        else await page.locator(tap).click();
        await expect(page.locator(bubble)).toBeVisible();
        await expect(page.locator(bubble)).toHaveClass(/is-line/);
        // The last line goes first; this one comes once the fighter has
        // landed.
        await expect(page.locator(bubble)).not.toHaveText(last || /^$/);
        const text = (await page.locator(bubble).textContent()) ?? "";
        expect(text.length).toBeGreaterThan(0);
        last = text;
        seen.add(text);
        if (i === 0)
          // The rig plays the line's move.
          await expect
            .poll(async () => (await shown(page)).some((m) => MOVE.test(m)), {
              timeout: 5_000,
            })
            .toBe(true);
        // Measured at its full size, once the pop has ended.
        await settle(page);
        const fit = await bubbleFits(page);
        expect(fit.inside, text + JSON.stringify(fit)).toBe(true);
        expect(fit.hits, text).toEqual([]);
        expect(fit.lines, text).toBeLessThanOrEqual(2);
        if (i === 0) {
          // This machine renders on the CPU: a 2x screenshot takes longer
          // than the bubble stays, so it is held while the picture is taken.
          await page.evaluate((s) => {
            const b = document.querySelector<HTMLElement>(s)!;
            const hold = new MutationObserver(() => (b.hidden = false));
            hold.observe(b, { attributes: true, attributeFilter: ["hidden"] });
            (window as unknown as { __hold: MutationObserver }).__hold = hold;
          }, bubble);
          await snap(page, info, `lobby-quip-${size.name}`);
          await page.evaluate(() =>
            (
              window as unknown as { __hold: MutationObserver }
            ).__hold.disconnect(),
          );
        }
        await page.waitForTimeout(800);
      }
      expect(seen.size).toBeGreaterThanOrEqual(2);
      // One of Voltkit's longest lines (up to 44 characters, the most a line
      // may have), placed by the game: a pinned Math.random picks it.
      await expect(page.locator(art)).toHaveAttribute(
        "data-preview-champion",
        "voltkit",
      );
      // Math.random pinned for the tap's own click to one value that picks
      // it: under 2/3 (the own pool), and on that line's place among the
      // lines left once the one just said is set aside. One value for every
      // draw, so other code drawing in the same click can't shift it.
      // The longest of its first ten (a pinned draw reaches those: under
      // 2/3 of the fifteen left).
      const target = CHAMPION_QUIPS.voltkit
        .slice(0, 10)
        .map((q) => q.text)
        .reduce((a, b) => (b.length > a.length ? b : a));
      const sayPinned = async (line: string) => {
        const said = (await page.locator(bubble).textContent()) ?? "";
        const left = CHAMPION_QUIPS.voltkit
          .map((q) => q.text)
          .filter((t) => t !== said);
        expect(left, `"${line}" was just said`).toContain(line);
        const pinned = (left.indexOf(line) + 0.5) / left.length;
        expect(pinned).toBeLessThan(2 / 3);
        await page.evaluate(
          ({ s, pinned }) => {
            document.querySelector(s)!.addEventListener(
              "click",
              () => {
                const random = Math.random;
                Math.random = () => pinned;
                setTimeout(() => (Math.random = random));
              },
              { capture: true, once: true },
            );
          },
          { s: tap, pinned },
        );
        if (size.phone) await page.locator(tap).tap();
        else await page.locator(tap).click();
        await expect(page.locator(bubble)).toHaveText(line);
      };
      // The game never says the same line twice in a row: if the last random
      // tap already said it, say another line first. Taps 3 s apart, so it
      // doesn't count as poking (four taps within 3 s).
      if ((await page.locator(bubble).textContent()) === target) {
        await page.waitForTimeout(3100);
        await sayPinned(CHAMPION_QUIPS.voltkit[0].text);
        await page.waitForTimeout(800);
      }
      await sayPinned(target);
      await settle(page);
      const long = await bubbleFits(page);
      expect(long.inside, JSON.stringify(long)).toBe(true);
      expect(long.hits).toEqual([]);
      expect(long.lines).toBeLessThanOrEqual(2);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("the Lobby fighter answers the keyboard, and Low graphics hops the artwork", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  const errors = await openLobby(page);
  await expect(page.locator(art)).not.toHaveClass(/is-ready/);
  await page.locator(tap).focus();
  await recordShown(page);
  await page.keyboard.press("Enter");
  await expect(page.locator(bubble)).toBeVisible();
  await expect(page.locator(bubble)).toHaveClass(/is-line/);
  await expect.poll(async () => (await shown(page)).includes("hop")).toBe(true);
  // Many quick taps: it notices.
  const first = await page.locator(bubble).textContent();
  for (let i = 0; i < 4; i++) await page.keyboard.press("Enter");
  expect(await page.locator(bubble).textContent()).not.toBe(first);
  expect(errors).toEqual([]);
});

test("reduced motion: a line, but the fighter stays still", async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    await page.waitForTimeout(1500);
    await page.locator(tap).click();
    await expect(page.locator(bubble)).toBeVisible();
    await expect(page.locator(art)).not.toHaveClass(/is-hopping/);
    await page.waitForTimeout(400);
    const state = await page.locator(art).getAttribute("data-rig-state");
    expect(state ?? "idle").toMatch(/^(idle|blink)$/);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// Heads start anywhere from the top of the fighter's box (Cindrake's
// flames) to a third of the way down (Tidefin): the bubble's tail sits just
// above the drawn head, or, with no room above it, the bubble sits right
// under the top bar. Measured on pixels.
test("the bubble sits above each fighter's head, under the top bar", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const context = await browser.newContext({
    viewport: { width: 852, height: 393 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    await setInsets(page, ISLAND);
    for (const champion of ["voltkit", "cindrake", "tidefin", "auralynx"]) {
      for (let i = 0; i < 20; i++) {
        if (
          (await page.locator(art).getAttribute("data-preview-champion")) ===
          champion
        )
          break;
        await page.click('[data-lobby-step="1"]');
        await page.waitForTimeout(400);
      }
      await expect(page.locator(art)).toHaveAttribute(
        "data-preview-champion",
        champion,
      );
      await expect(page.locator(art)).toHaveClass(/is-ready/, {
        timeout: 30_000,
      });
      await page.waitForTimeout(1500);
      // The fighter breathes, so its head moves a few pixels: it holds still
      // (the game's reduced motion: one still frame, then the rig sleeps)
      // from measuring the head to placing the bubble, so both read the same
      // frame. (Measured a moment apart, this failed about one run in eight
      // on main, 27 Nov.) Not page.clock: it fakes requestAnimationFrame too,
      // and on a slow runner the rig's frames held the page's time to a
      // quarter of real time or less, so the bubble outlived any wait (#584).
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(page.locator(art)).toHaveAttribute(
        "data-rendering",
        "false",
      );
      const fig = (await page.locator("#lobby-fighter").boundingBox())!;
      // The head, in the middle third the game reads (shop-preview.ts).
      const head = await fighterInkTop(
        page,
        fig.x + fig.width * 0.3,
        fig.x + fig.width * 0.7,
      );
      // Cindrake says its Magma Leap line, where a line once slipped under
      // the top bar (#584: 250.4 px wide, its left edge 0.2 px into the
      // profile's column, which whole-pixel widths missed). Math.random
      // pinned for the tap's click: under 2/3 (its own lines), on that
      // line's place among them.
      const line =
        champion === "cindrake"
          ? CHAMPION_QUIPS.cindrake.find(
              (q) => q.key === "quips.cindrake.magmaBomb",
            )!.text
          : undefined;
      if (line) {
        const said = await page.locator(bubble).textContent();
        const left = CHAMPION_QUIPS.cindrake
          .map((q) => q.text)
          .filter((t) => t !== said);
        const pinned = (left.indexOf(line) + 0.5) / left.length;
        expect(pinned).toBeLessThan(2 / 3);
        await page.evaluate(
          ({ s, pinned }) => {
            document.querySelector(s)!.addEventListener(
              "click",
              () => {
                const random = Math.random;
                Math.random = () => pinned;
                setTimeout(() => (Math.random = random));
              },
              { capture: true, once: true },
            );
          },
          { s: tap, pinned },
        );
      }
      await page.locator(tap).tap();
      await expect(page.locator(bubble)).toBeVisible();
      if (line) await expect(page.locator(bubble)).toHaveText(line);
      await settle(page);
      const at = await page.evaluate((s) => {
        const b = document.querySelector(s)!.getBoundingClientRect();
        let limit = 6;
        for (const e of Array.from(
          document.querySelectorAll(
            ".hub-scenes, #account-profile, #account-coins, #home-settings",
          ),
        )) {
          const r = e.getBoundingClientRect();
          if (r.width && r.left < b.right && r.right > b.left)
            limit = Math.max(limit, r.bottom + 6);
        }
        return { top: b.top, bottom: b.bottom, limit };
      }, bubble);
      const tailTip = at.bottom + 8;
      const clear = tailTip <= head + 1.5;
      const underBar = Math.abs(at.top - at.limit) <= 1;
      // What the head reading saw, to tell a drawn head from something
      // else in the fighter's layer (CI read Voltkit 13 px higher than
      // the game did, 9 Dec, and its pictures can't be fetched).
      const seen =
        clear || underBar
          ? null
          : await page.evaluate(() => {
              const row = (window as any).__inkRow;
              const art = document.querySelector("#lobby-fighter-art")!;
              const r = (e: Element) => {
                const b = e.getBoundingClientRect();
                return [b.left, b.top, b.width, b.height].map(Math.round);
              };
              return {
                row,
                dpr: devicePixelRatio,
                parts: Array.from(art.children).map((e) => ({
                  tag: e.tagName,
                  cls: e.getAttribute("class"),
                  box: r(e),
                  px:
                    e instanceof HTMLCanvasElement
                      ? [e.width, e.height]
                      : undefined,
                  shown:
                    getComputedStyle(e).display +
                    "/" +
                    getComputedStyle(e).opacity,
                })),
                at: row
                  ? document
                      .elementsFromPoint((row.from + row.to) / 2, row.y + 1)
                      .slice(0, 4)
                      .map(
                        (e) =>
                          `${e.tagName}#${e.id}.${e.getAttribute("class") ?? ""}`,
                      )
                  : [],
              };
            });
      expect(
        clear || underBar,
        `${champion}: tail ${tailTip.toFixed(1)}, head ${head.toFixed(1)}, top ${at.top.toFixed(1)}, bar ${at.limit.toFixed(1)}, seen ${JSON.stringify(seen)}`,
      ).toBe(true);
      // Close to the head when there is room: no more than 12 px above it.
      if (!underBar) expect(head - tailTip, champion).toBeLessThanOrEqual(12);
      await snap(page, info, `lobby-quip-head-${champion}`);
      // The fighter moves again; wait for the bubble to go before the next.
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await expect(page.locator(bubble)).toBeHidden({ timeout: 15_000 });
    }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// Every line in every language fits the bubble in two lines on a small
// phone (owner, 7 Dec: 16 lines a champion, in six languages). Each line is
// set in the bubble the game opened and measured; then the longest line
// the game can be pinned to say is said by it, through the tap, and
// photographed (Spanish and Vietnamese run longest).
for (const lang of ["es", "vi", "en", "zh-Hans", "ja", "ko"] as const)
  test(`every line fits the bubble in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      const errors = await openLobby(page);
      await expect(page.locator(art)).toHaveClass(/is-ready/, {
        timeout: 30_000,
      });
      const words = MESSAGES[lang];
      const pools = [
        ...COMMON_QUIPS,
        ...POKED_QUIPS,
        ...Object.values(CHAMPION_QUIPS).flat(),
        ...Object.values(FRIEND_QUIPS).flat(),
      ];
      await page.locator(tap).tap();
      await expect(page.locator(bubble)).toBeVisible();
      // The game never says this one twice in a row: the pin below skips it.
      const said = (await page.locator(bubble).textContent()) ?? "";
      const tooLong = await page.evaluate(
        ({ s, lines }) => {
          const b = document.querySelector<HTMLElement>(s)!;
          const st = getComputedStyle(b);
          const lineHeight = parseFloat(st.lineHeight);
          const pad = parseFloat(st.paddingTop) + parseFloat(st.paddingBottom);
          const out: string[] = [];
          for (const { line, markup } of lines) {
            b.innerHTML = markup;
            const n = Math.round((b.offsetHeight - pad) / lineHeight);
            if (n > 2) out.push(`${n} lines: ${line}`);
          }
          return out;
        },
        {
          s: bubble,
          lines: pools.map((q) => ({
            line: words[q.key],
            markup: bubbleMarkup(words[q.key]),
          })),
        },
      );
      expect(tooLong).toEqual([]);
      // A line at the bubble's full size (two lines at its widest), set in
      // that bubble and photographed.
      await page.evaluate(
        ({ s, lines }) => {
          const b = document.querySelector<HTMLElement>(s)!;
          let widest = { markup: "", area: 0 };
          for (const { markup } of lines) {
            b.innerHTML = markup;
            const area = b.offsetWidth * b.offsetHeight;
            if (area > widest.area) widest = { markup, area };
          }
          b.innerHTML = widest.markup;
          b.dataset.held = "1";
          const hold = new MutationObserver(() => {
            if (b.dataset.held) b.hidden = false;
          });
          hold.observe(b, { attributes: true, attributeFilter: ["hidden"] });
        },
        {
          s: bubble,
          lines: pools.map((q) => ({
            line: words[q.key],
            markup: bubbleMarkup(words[q.key]),
          })),
        },
      );
      await settle(page);
      const widest = await bubbleFits(page);
      expect(widest.lines).toBeLessThanOrEqual(2);
      await snap(page, info, `lobby-quip-widest-${lang}`);
      await page.evaluate((s) => {
        const b = document.querySelector<HTMLElement>(s)!;
        delete b.dataset.held;
        b.hidden = true;
      }, bubble);
      await expect(page.locator(bubble)).toBeHidden({ timeout: 15_000 });
      // The longest line a pinned draw reaches (the first ten of a
      // champion's own: under 2/3 of the fifteen left), said by the game.
      let pick = { id: "", key: "", text: "" };
      for (const [id, own] of Object.entries(CHAMPION_QUIPS))
        for (const q of own.slice(0, 10))
          if (words[q.key].length > pick.text.length && words[q.key] !== said)
            pick = { id, key: q.key, text: words[q.key] };
      for (let i = 0; i < 20; i++) {
        if (
          (await page.locator(art).getAttribute("data-preview-champion")) ===
          pick.id
        )
          break;
        await page.click('[data-lobby-step="1"]');
        await page.waitForTimeout(300);
      }
      await expect(page.locator(art)).toHaveAttribute(
        "data-preview-champion",
        pick.id,
      );
      await expect(page.locator(art)).toHaveClass(/is-ready/, {
        timeout: 30_000,
      });
      const own = CHAMPION_QUIPS[pick.id as keyof typeof CHAMPION_QUIPS];
      const left = own.filter((q) => words[q.key] !== said).map((q) => q.key);
      const pinned = (left.indexOf(pick.key as never) + 0.5) / left.length;
      expect(pinned).toBeLessThan(2 / 3);
      await page.evaluate(
        ({ s, pinned }) => {
          document.querySelector(s)!.addEventListener(
            "click",
            () => {
              const random = Math.random;
              Math.random = () => pinned;
              setTimeout(() => (Math.random = random));
            },
            { capture: true, once: true },
          );
        },
        { s: tap, pinned },
      );
      await page.locator(tap).tap();
      await expect(page.locator(bubble)).toHaveText(pick.text);
      await page.evaluate((s) => {
        const b = document.querySelector<HTMLElement>(s)!;
        const hold = new MutationObserver(() => (b.hidden = false));
        hold.observe(b, { attributes: true, attributeFilter: ["hidden"] });
      }, bubble);
      await settle(page);
      const fit = await bubbleFits(page);
      expect(fit.inside, pick.text + JSON.stringify(fit)).toBe(true);
      expect(fit.hits, pick.text).toEqual([]);
      expect(fit.lines, pick.text).toBeLessThanOrEqual(2);
      await snap(page, info, `lobby-quip-longest-${lang}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Its friend lines come last in its own pool (pickQuip), so the last line of
// the pool tells a friend from a stranger.
for (const friend of [true, false])
  test(`the fighter ${friend ? "says its friend lines to a friend" : "keeps its friend lines from a stranger"}`, async ({
    page,
  }) => {
    if (friend) await befriendAll(page);
    await openLobby(page);
    const art = page.locator("#lobby-fighter-art");
    await expect(art).toHaveClass(/is-ready/, { timeout: 30_000 });
    const champion = (await art.getAttribute(
      "data-preview-champion",
    )) as keyof typeof FRIEND_QUIPS;
    const line = (friend ? FRIEND_QUIPS : CHAMPION_QUIPS)[champion].at(-1)!;
    // Its own pool speaks (under 2/3), then the last line of it.
    await page.evaluate(() => {
      document.querySelector("#lobby-fighter-tap")!.addEventListener(
        "click",
        () => {
          const draws = [0.1];
          const random = Math.random;
          Math.random = () => draws.shift() ?? 0.999;
          setTimeout(() => (Math.random = random));
        },
        { capture: true, once: true },
      );
    });
    await page.locator("#lobby-fighter-tap").click();
    await expect(page.locator("#lobby-emote-bubble")).toHaveText(
      MESSAGES.en[line.key],
    );
  });
