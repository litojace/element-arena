import { expect, test, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import {
  askReducedMotion,
  createRoom,
  openHub,
  openLobby,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
} from "./helpers";

// The seven boss frames grow with their stars (scripts/boss-frames/): every
// star shows at the Lobby header's real size, no part is cut flat at its
// picture's edge, and only a portrait standing alone moves.
const FRAMES = [
  "conqueror",
  "reef",
  "crescent",
  "moonglass",
  "stained-glass",
  "brazier-frame",
  "conductor-frame",
];
const HEADER = "#account-profile .account-avatar";
const PHONE = { width: 667, height: 375 };

/** Put a frame on the header's own portrait, as framePortrait draws it. */
const wear = (page: Page, frame: string, stars: number) =>
  page.evaluate(
    async ([header, frame, stars]) => {
      const host = document.querySelector(header as string)!;
      host.innerHTML = `<span class="raid-cosmetic-preview portrait-frame" data-cosmetic="${frame}" data-portrait-frame="${frame}" data-frame-stars="${stars}"><span class="portrait-disc"></span></span>`;
      const el = host.firstElementChild as HTMLElement;
      const until = performance.now() + 5000;
      while (!el.querySelector(".frame-part") && performance.now() < until)
        await new Promise((r) => requestAnimationFrame(r));
      const files = [el, ...el.querySelectorAll(".frame-part")].flatMap((e) =>
        [undefined, "::before"].flatMap((pseudo) =>
          [
            ...getComputedStyle(e, pseudo).backgroundImage.matchAll(
              /url\("([^"]+)"\)/g,
            ),
          ].map((m) => m[1]),
        ),
      );
      await Promise.all(
        files.map((src) => Object.assign(new Image(), { src }).decode()),
      );
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
    },
    [HEADER, frame, stars] as const,
  );

/** The share of pixels that differ clearly between two screenshots. */
const difference = (page: Page, a: Buffer, b: Buffer) =>
  page.evaluate(
    async ([a, b]) => {
      const pixels = async (png: string) => {
        const img = Object.assign(new Image(), {
          src: `data:image/png;base64,${png}`,
        });
        await img.decode();
        const canvas = document.createElement("canvas");
        [canvas.width, canvas.height] = [img.width, img.height];
        const g = canvas.getContext("2d")!;
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, img.width, img.height).data;
      };
      const [p, q] = [await pixels(a), await pixels(b)];
      let changed = 0;
      for (let i = 0; i < p.length; i += 4)
        if (
          Math.abs(p[i] - q[i]) +
            Math.abs(p[i + 1] - q[i + 1]) +
            Math.abs(p[i + 2] - q[i + 2]) >
          60
        )
          changed++;
      return changed / (p.length / 4);
    },
    [a.toString("base64"), b.toString("base64")],
  );

test("every star changes the frame at the Lobby header's real size", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: PHONE,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await openLobby(page);
    await askReducedMotion(page, true);
    const box = (await page.locator(HEADER).boundingBox())!;
    const clip = {
      x: Math.max(0, box.x - box.width * 0.2),
      y: Math.max(0, box.y - box.height * 0.34),
      width: box.width * 1.4,
      height: box.height * 1.34,
    };
    const shares: Record<string, number> = {};
    for (const frame of FRAMES) {
      let before: Buffer | null = null;
      for (let stars = 0; stars <= 5; stars++) {
        await wear(page, frame, stars);
        const shot = await page.screenshot({ clip });
        if (before)
          shares[`${frame} ${stars - 1} to ${stars}`] = await difference(
            page,
            before,
            shot,
          );
        before = shot;
      }
    }
    // The faintest steps change about 3% of the header portrait's pixels.
    const faint = Object.entries(shares).filter(([, share]) => share < 0.025);
    expect(faint).toEqual([]);
  } finally {
    await context.close();
  }
});

test("no boss frame picture is cut at its edge", async ({ page }) => {
  const folder = new URL("../../apps/client/src/frames/", import.meta.url);
  const files = readdirSync(folder).filter((f) => f.startsWith("boss-"));
  expect(files.length).toBeGreaterThan(50);
  const cut: string[] = [];
  for (const file of files) {
    const svg = readFileSync(new URL(file, folder), "utf8");
    const strongest = await page.evaluate(async (svg) => {
      const [, , w, h] = /viewBox='([^']*)'/
        .exec(svg)![1]
        .split(" ")
        .map((n) => Math.round(Number(n) * 4));
      const img = Object.assign(new Image(), {
        src: `data:image/svg+xml,${encodeURIComponent(svg.replace("<svg ", `<svg width='${w}' height='${h}' `))}`,
      });
      await img.decode();
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [w, h];
      const g = canvas.getContext("2d")!;
      g.drawImage(img, 0, 0, w, h);
      const alphas = (x: number, y: number, cw: number, ch: number) =>
        g.getImageData(x, y, cw, ch).data.filter((_, i) => i % 4 === 3);
      return Math.max(
        ...alphas(0, 0, w, 1),
        ...alphas(0, h - 1, w, 1),
        ...alphas(0, 0, 1, h),
        ...alphas(w - 1, 0, 1, h),
      );
    }, svg);
    // A soft light may fade out right at the edge; a shape may not touch it.
    if (strongest > 12) cut.push(`${file}: alpha ${strongest}`);
  }
  expect(cut).toEqual([]);
});

/** The parts, with the ornament, that have an animation. */
const moving = (page: Page, selector: string) =>
  page.evaluate(
    (selector) =>
      document
        .querySelector(selector)!
        .getAnimations({ subtree: true })
        .filter((a) => a instanceof CSSAnimation)
        .map((a) => (a as CSSAnimation).animationName)
        .filter((name) => name.startsWith("frame-")).length,
    selector,
  );

test("a boss frame moves only where one portrait stands alone, and never in a fight, on Low or with Reduce motion", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await openLobby(page);
  for (const frame of FRAMES) {
    await wear(page, frame, 5);
    expect(
      await moving(page, HEADER),
      `${frame} in the header`,
    ).toBeGreaterThan(1);
    await page.evaluate(() => document.body.classList.add("battle-active"));
    expect(await moving(page, HEADER), `${frame} in a fight`).toBe(0);
    await page.evaluate(() => document.body.classList.remove("battle-active"));
    await page.evaluate(() =>
      document.documentElement.setAttribute("data-ui-effects", "light"),
    );
    expect(await moving(page, HEADER), `${frame} on Low`).toBe(0);
    await page.evaluate(() =>
      document.documentElement.removeAttribute("data-ui-effects"),
    );
    // The same markup in a list (Friends, a room, results): at rest.
    await page.evaluate((header) => {
      document.querySelector("#frame-in-list")?.remove();
      const list = document.createElement("div");
      list.id = "frame-in-list";
      list.innerHTML = document.querySelector(header)!.innerHTML;
      document.body.append(list);
    }, HEADER);
    expect(await moving(page, "#frame-in-list"), `${frame} in a list`).toBe(0);
  }
  await askReducedMotion(page, true);
  for (const frame of FRAMES) {
    await wear(page, frame, 5);
    expect(await moving(page, HEADER), `${frame}, Reduce motion`).toBe(0);
  }
});

// Raid results stack the raiders: a frame's crown stood on the star row of
// the raider above (22 Dec). Every party wears the tallest look here.
test("raid results: no frame covers the portrait above it at 667x375", async ({
  browser,
}) => {
  test.setTimeout(150_000);
  const context = await browser.newContext({
    viewport: PHONE,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await skipTour(page);
    await openHub(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__room("raid", { boss: "gloomshade" });
      w.__snap.phase = "briefing";
      for (const p of w.__snap.players) {
        p.raidLook = { frame: "crescent" };
        p.raidClears = { gloomshade: 50 };
      }
    });
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.phase = "finished";
      w.__snap.raid.result = "victory";
      w.__push();
    });
    await expect(
      page.locator('.rc-score-row [data-frame-stars="5"]'),
    ).toHaveCount(2);
    await expect(page.locator(".frame-stars")).toHaveCount(0);
    await settle(page);
    const overlap = await page.evaluate(() => {
      const box = (row: number, part: string) =>
        document
          .querySelectorAll(".rc-score-row")
          [row].querySelector(part)!
          .getBoundingClientRect();
      const below = box(1, ".portrait-frame");
      // How far a crown reaches above the portrait (frame-reach.spec.ts).
      return (
        box(0, ".portrait-disc").bottom - (below.top - below.height * 0.34)
      );
    });
    expect(overlap).toBeLessThanOrEqual(0);
  } finally {
    await context.close();
  }
});

for (const { width, height } of [PHONE, { width: 844, height: 390 }])
  test(`pick room: a framed portrait is whole and clear of the pick at ${width}x${height}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await openHub(page);
      await page.evaluate(() => {
        const w = window as any;
        w.__room("pvp", { mode: "teams", phase: "lobby" });
        for (const p of w.__snap.players) {
          p.raidLook = { frame: "crescent" };
          p.raidClears = { gloomshade: 50 };
        }
      });
      await openPlayPanel(page);
      await pickRoomMode(page, "teams");
      await createRoom(page);
      await expect
        .poll(async () => {
          await page.evaluate(() => (window as any).__push());
          return page.locator('.pr-portrait [data-frame-stars="5"]').count();
        })
        .toBe(4);
      await settle(page);
      await snap(page, info, `pick-room-frames-${width}x${height}`);
      const seats = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".pr-seat")].map((seat) => {
          const box = (el: Element) => el.getBoundingClientRect();
          const portrait = box(seat.querySelector(".pr-portrait")!);
          const art = box(seat.querySelector(".pr-seat-art")!);
          const column = box(seat.closest(".pr-side")!);
          return {
            // Past the column's edge its overflow cuts the ring (20% wide).
            cut: Math.max(
              0,
              portrait.right + portrait.width * 0.2 - column.right,
            ),
            overPick: Math.max(0, art.right - portrait.left),
            overStage:
              stars.left < stage.left
                ? Math.max(0, stars.right - stage.left)
                : 0,
          };
        }),
      );
      expect(seats).toHaveLength(4);
      await expect(page.locator(".frame-stars")).toHaveCount(0);
      for (const seat of seats) {
        expect(seat.cut).toBeLessThanOrEqual(0.5);
        expect(seat.overPick).toBeLessThanOrEqual(1);
      }
    } finally {
      await context.close();
    }
  });
