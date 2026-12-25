import { expect, test, type Page } from "@playwright/test";
import {
  askReducedMotion,
  box,
  openLobby,
  playMode,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
  startPractice,
  waitHubCoverGone,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { levelThreshold } from "../../packages/shared/src/journey";
import tree, {
  TREE_BRANCH,
  TREE_HOLLOW,
  TREE_VIEW,
  branchAt,
} from "../../apps/client/src/lobby-dens/dens/tree";

// Dens (docs/lobby-dens.md): the room behind the Lobby's stage, the Den
// button and its picker, buying a den, a guest standing in the leader's den,
// and the drawings standing still when motion is reduced.

const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 844, height: 390, phone: true },
  {
    width: 852,
    height: 393,
    phone: true,
    inset: { left: 59, right: 59, bottom: 21, top: 0 },
  },
  { width: 1440, height: 900, phone: false },
];
const DENS = [
  "club",
  "locker",
  "tree",
  "dojo",
  "beach",
  "cabin",
  "roof",
  "space",
] as const;

const overlaps = (
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

async function openAt(
  browser: import("@playwright/test").Browser,
  size: (typeof SIZES)[number],
  dens?: { den: string; owned: string[] },
  account: { xp?: number; balance?: number; lang?: Locale } = {},
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    ...(size.phone ? { isMobile: true, hasTouch: true } : {}),
  });
  const page = await context.newPage();
  await skipTour(page);
  if (dens)
    await page.addInitScript((dens) => {
      (window as any).__dens = dens;
    }, dens);
  await page.addInitScript(({ xp, balance, lang }) => {
    if (lang) localStorage.setItem("ea-locale", lang);
    if (xp === undefined && balance === undefined) return;
    (window as any).__economyPatch = {
      ...(balance === undefined ? {} : { balance }),
      ...(xp === undefined
        ? {}
        : {
            journey: {
              xp,
              recent: [],
              season: {
                id: "2026-10",
                xp: 0,
                week: "2026-W43",
                goals: {},
                completed: [],
              },
              unlocked: [],
            },
          }),
    };
  }, account);
  const errors = await openLobby(page);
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

/** The den shown behind the stage, once its drawing is in. */
const shownDen = (page: Page) =>
  page.evaluate(() => {
    const den = document.getElementById("lobby-den")!;
    return den.querySelector(":scope > svg") ? den.dataset.den : undefined;
  });
/** How many of the den's pieces are moving now. */
const denMoving = (page: Page) =>
  page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(
          (a) =>
            a.playState === "running" &&
            (a.effect as KeyframeEffect | null)?.target instanceof Element &&
            ((a.effect as KeyframeEffect).target as Element).classList.contains(
              "den-m",
            ),
        ).length,
  );

for (const size of SIZES) {
  const name = `${size.width}x${size.height}${size.inset ? "-notch" : ""}`;
  test(`the den stands behind the stage, its icon beside the Lobby's tab opens the picker (${name})`, async ({
    browser,
  }, info) => {
    // Coins for the Rooftop (2,500) but 160 short of the Space Deck.
    const { context, page, errors } = await openAt(browser, size, undefined, {
      balance: 3340,
    });
    try {
      await expect.poll(() => shownDen(page)).toBe("club");
      // The den's icon, first in the top bar's switch beside the Lobby's
      // tab: a finger big, its sofa centred, and the switch still clear of
      // the player card, the chat button and the coins (scene-switch-place.ts).
      const button = page.locator("#hub-den");
      await expect(button).toBeVisible();
      await snap(page, info, `lobby-den-${name}`);
      const hit = await button.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const after = getComputedStyle(el, "::after");
        const a =
          after.content === "none"
            ? { w: 0, h: 0 }
            : { w: parseFloat(after.width), h: parseFloat(after.height) };
        const icon = el.querySelector("svg")!.getBoundingClientRect();
        return {
          w: Math.max(r.width, a.w),
          h: Math.max(r.height, a.h),
          dx: Math.abs(icon.left + icon.width / 2 - (r.left + r.width / 2)),
          dy: Math.abs(icon.top + icon.height / 2 - (r.top + r.height / 2)),
        };
      });
      expect(hit.w, JSON.stringify(hit)).toBeGreaterThanOrEqual(
        size.phone ? 44 : 40,
      );
      expect(hit.h, JSON.stringify(hit)).toBeGreaterThanOrEqual(
        size.phone ? 44 : 40,
      );
      expect(hit.dx).toBeLessThan(2);
      expect(hit.dy).toBeLessThan(2);
      const tabs = await box(page, "#hub-scenes");
      for (const other of [
        "#account-profile",
        "#account-coins",
        "#chat-button",
      ]) {
        const shown = await page.locator(other).isVisible();
        if (!shown) continue;
        const o = await box(page, other);
        expect(overlaps(tabs, o), `the switch covers ${other}`).toBe(false);
      }

      // The picker: eight dens, each with its picture and what it takes.
      await button.click();
      const sheet = page.locator("#den-picker");
      await expect(sheet).toBeVisible();
      await settle(page);
      const tiles = sheet.locator(".den-tile");
      await expect(tiles).toHaveCount(8);
      // Each tile's picture is the den's thumbnail, a small picture made
      // with the den's paintings, loaded: no tile draws a den whole.
      await expect(sheet.locator(".den-thumb > img")).toHaveCount(8);
      await expect(sheet.locator(".den-thumb svg")).toHaveCount(0);
      expect(
        await sheet
          .locator(".den-thumb > img")
          .evaluateAll((all) =>
            (all as HTMLImageElement[]).map(
              (img) => img.complete && img.naturalWidth,
            ),
          ),
      ).toEqual(Array(8).fill(640));
      // The harness player is level 12.
      expect(
        await tiles.evaluateAll((all) =>
          all.map((t) => [
            (t as HTMLElement).dataset.den,
            [...t.classList].find((c) => c.startsWith("is-")),
          ]),
        ),
      ).toEqual([
        ["club", "is-use"],
        ["locker", "is-open"],
        ["tree", "is-open"],
        ["dojo", "is-open"],
        ["beach", "is-level"],
        ["cabin", "is-level"],
        ["roof", "is-coins"],
        ["space", "is-coins"],
      ]);
      // Each tile's foot reads in full and its touch target is big enough.
      for (const t of await tiles.all()) {
        const r = await t.boundingBox();
        expect(r!.height).toBeGreaterThanOrEqual(44);
        expect(
          await t.evaluate((el) =>
            [
              ...el.querySelectorAll<HTMLElement>(
                ".den-tile-foot b, .den-tile-tag",
              ),
            ].every((e) => e.scrollWidth <= e.clientWidth + 1),
          ),
        ).toBe(true);
      }
      // A price reads on its tag (not gold on gold), and the icon stays lit
      // while its sheet is open.
      expect(
        await sheet
          .locator('[data-den="space"] .den-tile-tag')
          .evaluate((tag) => {
            const num = tag.querySelector(".ui-price > span")!;
            // Poster's colours can come back as oklch(): through a canvas.
            const rgb = (css: string) => {
              const c = document.createElement("canvas").getContext("2d")!;
              c.fillStyle = css;
              c.fillRect(0, 0, 1, 1);
              return [...c.getImageData(0, 0, 1, 1).data].join();
            };
            return [
              rgb(getComputedStyle(num).color) !==
                rgb(getComputedStyle(tag).backgroundColor),
              num.textContent?.replace(/\D/g, ""),
            ];
          }),
      ).toEqual([true, "3500"]);
      await expect(page.locator("#hub-scenes")).toHaveClass(/is-den-open/);
      // Lit: the sofa itself in the gold, as a bare icon under a finger.
      const [sofa, gold] = await button.evaluate((el) => {
        const rgb = (css: string) => {
          const c = document.createElement("canvas").getContext("2d")!;
          c.fillStyle = css;
          c.fillRect(0, 0, 1, 1);
          return [...c.getImageData(0, 0, 1, 1).data].join();
        };
        return [
          rgb(getComputedStyle(el.querySelector("svg")!).color),
          rgb(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--gold",
            ),
          ),
        ];
      });
      expect(sofa).toBe(gold);
      await snap(page, info, `lobby-den-picker-${name}`);

      // A free den: the stage changes behind the sheet, and it is saved.
      await sheet.locator('[data-den="tree"]').click();
      await expect.poll(() => shownDen(page)).toBe("tree");
      await expect(sheet.locator('[data-den="tree"]')).toHaveClass(/is-use/);
      // (The stage moves at once; the server hears of it behind that.)
      await expect
        .poll(() => page.evaluate(() => (window as any).__denCalls))
        .toEqual(["/api/account/den:tree"]);
      // A level ahead says which; coins short says how many.
      await sheet.locator('[data-den="beach"]').click();
      await expect(page.locator("#toast")).toContainText("15");
      await sheet.locator('[data-den="space"]').click();
      await expect(page.locator("#toast")).toContainText("160");
      expect(
        await page.evaluate(() => (window as any).__denCalls),
      ).toHaveLength(1);

      // Buying: the confirm with the den's picture, price and what's left.
      await sheet.locator('[data-den="roof"]').click();
      const confirm = page.locator("[data-ui-confirm] .ui-modal");
      await expect(confirm).toBeVisible();
      await settle(page);
      await expect(confirm.locator(".den-thumb > img")).toHaveCount(1);
      expect(
        await confirm
          .locator(".den-thumb > img")
          .evaluate((img: HTMLImageElement) => img.naturalWidth),
      ).toBe(640);
      await expect(confirm).toContainText("2,500");
      await expect(confirm).toContainText("840");
      await snap(page, info, `lobby-den-buy-${name}`);
      await confirm.locator("[data-ui-confirm-ok]").click();
      await expect.poll(() => shownDen(page)).toBe("roof");
      await expect(sheet.locator('[data-den="roof"]')).toHaveClass(/is-use/);
      expect(await page.evaluate(() => (window as any).__denCalls)).toEqual([
        "/api/account/den:tree",
        "/api/account/den/buy:roof",
        "/api/account/den:roof",
      ]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

// One test per den, here and in the two "the <den> den keeps" checks below:
// each opens the whole Lobby in its own context, and eight in one test took
// 41 to 72 s of the suite's 90 s on CI, by the runner (main's full runs
// 50899513916, 50992496545, 51025594854 and 51033624957, 21 to 22 Dec).
for (const den of DENS)
  test(`the ${den} den draws behind the stage, and moves only while motion is on`, async ({
    browser,
  }, info) => {
    const size = SIZES[1];
    const { context, page, errors } = await openAt(browser, size, {
      den,
      owned: ["cabin", "roof", "space"],
    });
    try {
      // Pretend the account may stand in a level den (the fake doesn't check).
      await expect.poll(() => shownDen(page)).toBe(den);
      const moving = await page.evaluate(
        () =>
          [...document.querySelectorAll("#lobby-den .den-m")].filter(
            (el) => getComputedStyle(el).animationName !== "none",
          ).length,
      );
      expect(moving, `${den} has moving pieces`).toBeGreaterThan(0);
      await page.waitForTimeout(400);
      await snap(page, info, `lobby-den-${den}-${size.width}x${size.height}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// No band over the room (owner, 4 Dec: option E): the drawing runs up to
// the screen's top edge and the top bar stands on it. So the strip the bar
// covers (down to y 106 of the drawing's 720 units, where a phone's card
// ends) holds no detail: a piece of the drawing that lies wholly in it is
// a wall, a beam, a ceiling or a sky, or a dot, a star or a cord too small
// to miss. A lamp, a hatch or leaves there hid behind the card or the coins.
for (const den of DENS)
  test(`the ${den} den keeps the strip behind the top bar plain, and runs up under it`, async ({
    browser,
  }) => {
    const size = SIZES[0];
    const { context, page, errors } = await openAt(browser, size, {
      den,
      owned: ["cabin", "roof", "space"],
    });
    try {
      await expect.poll(() => shownDen(page)).toBe(den);
      const found = await page.evaluate(() => {
        const host = document.getElementById("lobby-den")!,
          svg = host.querySelector(":scope > svg") as SVGSVGElement,
          toDrawing = svg.getScreenCTM()!.inverse(),
          at = (x: number, y: number) =>
            new DOMPoint(x, y).matrixTransform(toDrawing),
          band = getComputedStyle(host, "::after"),
          shown = svg.getBoundingClientRect();
        const hidden: string[] = [];
        for (const e of svg.querySelectorAll(
          "path, rect, circle, ellipse, polygon, polyline, line",
        )) {
          if (e.closest("defs, clipPath, pattern")) continue;
          // What travels across the room (petals, snow, a comet, a cloud)
          // passes through the strip; what hangs there stays.
          if (
            e.closest(
              ".den-fall, .den-sakura, .den-comet, .den-shoot, .den-cross, .den-drift, .den-stream",
            )
          )
            continue;
          const r = e.getBoundingClientRect();
          const a = at(r.left, r.top),
            b = at(r.right, r.bottom),
            w = b.x - a.x,
            h = b.y - a.y;
          // Wholly in the strip; not a whole wall or sky; not a dot, a star
          // or a cord; not a moving piece still off the drawing's edge.
          if (b.y > 106 || w > 500 || (w < 24 && h < 24) || w < 5 || h < 5)
            continue;
          if (a.x < 0 || b.x > 1600) continue;
          // Above the box: drawn for the camera's pulled-back view
          // (docs/lobby-dens.md, "Drawn past its box"), never in this one.
          if (b.y <= 0) continue;
          hidden.push(
            `${e.tagName} ${Math.round(a.x)},${Math.round(a.y)} → ${Math.round(b.x)},${Math.round(b.y)}`,
          );
        }
        return {
          hidden,
          band: band.content !== "none" && band.display !== "none",
          top: Math.round(shown.top),
        };
      });
      expect(found.hidden, `${den}: detail behind the top bar`).toEqual([]);
      expect(found.band, `${den}: a band over the room`).toBe(false);
      expect(found.top, `${den}: the room starts at the top`).toBe(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Nothing on the floor in front of the party (owner, 4 Dec: "hạn chế đặt
// items ở đằng trước chỗ tướng sẽ đứng … đặt items ở đằng phía sau lưng").
// Four friends fill the stage from x 300 to 1300 of the drawing, their feet
// at about y 500 on a phone (625 on a desktop), so what stands on the floor
// stands with its foot at or above y 510, by the wall: behind them. That
// goes for the corners too (owner, 5 Dec: the Clubhouse's arcade still
// stood in front, "t bảo m move items của background về phía vách tường
// phía sau rồi mà sao còn cái máy chơi game đặt ở đằng trước").
// The floor itself (planks, tiles, sand, a rug, a mat, light on it) is
// kit.ts's ground(); a glow (a gradient with no outline) is light, not a
// thing; a mark too thin or too small to stand (a scuff, a mote) is skipped.
for (const den of DENS)
  test(`the ${den} den keeps the floor in front of the party clear: its props stand behind`, async ({
    browser,
  }) => {
    const { context, page, errors } = await openAt(browser, SIZES[3], {
      den,
      owned: ["cabin", "roof", "space"],
    });
    try {
      await expect.poll(() => shownDen(page)).toBe(den);
      const front = await page.evaluate(() => {
        const svg = document.querySelector("#lobby-den > svg") as SVGSVGElement,
          toDrawing = svg.getScreenCTM()!.inverse(),
          at = (x: number, y: number) =>
            new DOMPoint(x, y).matrixTransform(toDrawing);
        const found: string[] = [];
        for (const e of svg.querySelectorAll(
          "path, rect, circle, ellipse, polygon, polyline, line",
        )) {
          if (e.closest("defs, clipPath, pattern, .den-ground")) continue;
          if (
            e.closest(
              ".den-fall, .den-sakura, .den-comet, .den-shoot, .den-cross, .den-drift, .den-stream",
            )
          )
            continue;
          if (
            e.getAttribute("fill")?.startsWith("url(") &&
            !e.hasAttribute("stroke")
          )
            continue;
          const r = e.getBoundingClientRect();
          const a = at(r.left, r.top),
            b = at(r.right, r.bottom),
            w = b.x - a.x,
            h = b.y - a.y;
          if (b.y <= 510 || w > 1000 || h < 6 || (w < 14 && h < 14)) continue;
          found.push(
            `${e.tagName} ${Math.round(a.x)},${Math.round(a.y)} → ${Math.round(b.x)},${Math.round(b.y)}`,
          );
        }
        return found;
      });
      expect(
        front,
        `${den}: a prop on the floor in front of the party`,
      ).toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("Reduce motion and Low graphics keep the den still", async ({
  browser,
}) => {
  const { context, page } = await openAt(browser, SIZES[1], {
    den: "space",
    owned: ["space"],
  });
  try {
    await expect.poll(() => shownDen(page)).toBe("space");
    const moving = () =>
      page.evaluate(
        () =>
          [...document.querySelectorAll("#lobby-den .den-m")].filter(
            (el) => getComputedStyle(el).animationName !== "none",
          ).length,
      );
    expect(await moving()).toBeGreaterThan(0);
    await askReducedMotion(page, true);
    await expect.poll(moving).toBe(0);
    // A new fighter in the middle doesn't stir a still den either.
    await page.click('[data-lobby-step="1"]');
    await page.waitForTimeout(300);
    await expect(page.locator("#lobby-den")).not.toHaveClass(/is-stirred/);
    expect(await moving()).toBe(0);
  } finally {
    await context.close();
  }
});

test("in a friend's party you stand in the leader's den, and the den icon says so", async ({
  browser,
}, info) => {
  for (const size of [SIZES[0], SIZES[2]]) {
    const { context, page, errors } = await openAt(browser, size);
    try {
      const me = "11111111-1111-4111-8111-111111111111",
        lead = "44444444-4444-4444-8444-444444444444";
      await page.evaluate(() => {
        (window as any).__reply = () => ({ ok: true });
      });
      await page.evaluate(
        ([me, lead]) =>
          (window as any).__sock.fire("party", {
            code: "PARTY3",
            leader: lead,
            members: [
              { id: lead, name: "Leader", character: "tidefin", den: "beach" },
              { id: me, name: "tester", character: "voltkit" },
            ],
            room: null,
            invites: [],
          }),
        [me, lead] as const,
      );
      await expect.poll(() => shownDen(page)).toBe("beach");
      // Not yours to change: the icon stays (the tabs never move) and says
      // whose den it is; no picker opens.
      await expect(page.locator("#lobby-host-name")).toContainText("Leader");
      await page.locator("#hub-den").click();
      await expect(page.locator("#toast")).toContainText("leader's den");
      await expect(page.locator("#den-picker")).toHaveCount(0);
      await snap(
        page,
        info,
        `lobby-den-guest-${size.width}x${size.height}${size.inset ? "-notch" : ""}`,
      );
      // Back on your own: your den, and the icon opens your picker.
      await page.evaluate(() => (window as any).__sock.fire("party", null));
      await expect.poll(() => shownDen(page)).toBe("club");
      await page.locator("#hub-den").click();
      await expect(page.locator("#den-picker")).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test("on the Plaza the den icon folds away, and comes back with the Lobby", async ({
  browser,
}, info) => {
  const { context, page, errors } = await openAt(browser, SIZES[1]);
  try {
    await page.evaluate(() => {
      localStorage.setItem("ea-plaza-help", "1");
      localStorage.setItem("ea-plaza-gift-hint", "1");
    });
    const den = page.locator("#hub-den");
    const middle = async () => {
      const b = await box(page, "#hub-scenes");
      return b.x + b.width / 2;
    };
    // The two tabs, as wide and tall as they were beside the den.
    const tabSizes = () =>
      page.evaluate(() =>
        Array.from(
          document.querySelectorAll<HTMLElement>(
            "#hub-scenes [data-hub-scene]",
          ),
          (el) => [el.offsetWidth, el.offsetHeight],
        ),
      );
    const before = await middle();
    const tabsBefore = await tabSizes();
    await page.click('#hub-scenes [data-hub-scene="plaza"]');
    await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible();
    // Gone: no width, out of reach and out of the tab order; the switch
    // keeps its middle, its two tabs a finger big.
    await settle(page);
    await expect(den).toBeHidden();
    expect(await den.evaluate((el) => (el as HTMLElement).inert)).toBe(true);
    // Its own width (the switch's slant widens its bounding box).
    expect(await den.evaluate((el) => (el as HTMLElement).offsetWidth)).toBe(0);
    expect(Math.abs((await middle()) - before)).toBeLessThan(1.5);
    expect(await tabSizes()).toEqual(tabsBefore);
    await snap(page, info, "plaza-switch-no-den");
    // The same button comes back with the Lobby, and opens the picker.
    const same = await den.evaluate((el) => {
      (window as any).__den = el;
      return true;
    });
    expect(same).toBe(true);
    await page.click('#hub-scenes [data-hub-scene="lobby"]');
    await expect(den).toBeVisible();
    expect(await den.evaluate((el) => el === (window as any).__den)).toBe(true);
    await settle(page);
    expect(
      await den.evaluate((el) => (el as HTMLElement).offsetWidth),
    ).toBeGreaterThan(30);
    expect(Math.abs((await middle()) - before)).toBeLessThan(1.5);
    await snap(page, info, "lobby-switch-den-back");
    await den.click();
    await expect(page.locator("#den-picker")).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// The Snow Cabin opens at level 15, as the Beach Hut does (owner, 22 Dec
// 2026: "free cho người chơi nhưng yêu cầu lv 15 như bãi biển").
for (const [size, lang] of [
  [SIZES[0], "vi"],
  [SIZES[0], "es"],
  [SIZES[1], "en"],
  [SIZES[3], "en"],
] as const) {
  const name = `${lang}-${size.width}x${size.height}`;
  const words = MESSAGES[lang];
  const LEVEL_DENS = ["beach", "cabin"] as const;

  test(`the Snow Cabin is locked under level 15, like the Beach Hut (${name})`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await openAt(browser, size, undefined, {
      xp: levelThreshold(15) - 1,
      balance: 9000,
      lang,
    });
    try {
      await page.locator("#hub-den").click();
      const sheet = page.locator("#den-picker");
      await expect(sheet).toBeVisible();
      await settle(page);
      for (const den of LEVEL_DENS) {
        const tile = sheet.locator(`[data-den="${den}"]`);
        await expect(tile).toHaveClass(/is-level/);
        await expect(tile.locator(".den-tile-tag")).toHaveText(
          words["hub.den.level"].replace("{level}", "15"),
        );
      }
      await sheet.locator('[data-den="cabin"]').scrollIntoViewIfNeeded();
      await expectMarksWhole(page, `lobby-den-cabin-locked-${name}`);
      await snap(page, info, `lobby-den-cabin-locked-${name}`);
      // Coins don't open it: a tap says the level, and nothing is asked.
      await sheet.locator('[data-den="cabin"]').click();
      await expect(page.locator("#toast")).toContainText(
        words["hub.den.reachLevel"].replace("{level}", "15"),
      );
      await expect(page.locator("[data-ui-confirm]")).toHaveCount(0);
      expect(
        await page.evaluate(() => (window as any).__denCalls ?? []),
      ).toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

  test(`the Snow Cabin is free at level 15, and yours to stand in (${name})`, async ({
    browser,
  }, info) => {
    // As the server answers at level 15: `owned` lists the dens your level
    // opens too (for apps built when the Snow Cabin cost coins).
    const { context, page, errors } = await openAt(
      browser,
      size,
      { den: "club", owned: ["dojo", "beach", "cabin"] },
      { xp: levelThreshold(15), balance: 0, lang },
    );
    try {
      await page.locator("#hub-den").click();
      const sheet = page.locator("#den-picker");
      await expect(sheet).toBeVisible();
      await settle(page);
      for (const den of LEVEL_DENS) {
        const tile = sheet.locator(`[data-den="${den}"]`);
        await expect(tile).toHaveClass(/is-open/);
        await expect(tile.locator(".den-tile-tag")).toHaveText(
          words["hub.den.free"],
        );
      }
      await sheet.locator('[data-den="cabin"]').scrollIntoViewIfNeeded();
      await snap(page, info, `lobby-den-cabin-open-${name}`);
      await sheet.locator('[data-den="cabin"]').click();
      await expect.poll(() => shownDen(page)).toBe("cabin");
      await expect(sheet.locator('[data-den="cabin"]')).toHaveClass(/is-use/);
      await expect
        .poll(() => page.evaluate(() => (window as any).__denCalls))
        .toEqual(["/api/account/den:cabin"]);
      await expectMarksWhole(page, `lobby-den-cabin-chosen-${name}`);
      await snap(page, info, `lobby-den-cabin-chosen-${name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

for (const lang of ["es", "vi"]) {
  test(`the picker reads in full in the longest languages (${lang}, 667x375)`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      const errors = await openLobby(page);
      await page.locator("#hub-den").click();
      const sheet = page.locator("#den-picker");
      await expect(sheet).toBeVisible();
      await settle(page);
      // Every name on one line, every tag whole (it drops under the name
      // on a narrow tile), nothing cut.
      expect(
        await sheet.evaluate((el) =>
          [
            ...el.querySelectorAll<HTMLElement>(
              ".den-tile-foot b, .den-tile-tag, .den-picker-note",
            ),
          ]
            .filter(
              (e) =>
                e.scrollWidth > e.clientWidth + 1 ||
                (e.tagName === "B" &&
                  e.getBoundingClientRect().height >
                    parseFloat(getComputedStyle(e).lineHeight) * 1.5),
            )
            .map((e) => e.textContent),
        ),
      ).toEqual([]);
      await expectMarksWhole(page, `lobby-den-picker-${lang}-667x375`);
      await snap(page, info, `lobby-den-picker-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("pieces a panel hides whole rest, and move on as if they never had", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await skipTour(page);
  const errors = await openLobby(page);
  await expect.poll(() => denMoving(page)).toBeGreaterThan(0);
  /** When each piece's loop began, on the page's clock; null while paused. */
  const began = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll("#lobby-den .den-m")).map((e) => {
        const a = e.getAnimations()[0];
        return a?.playState === "running" && a.startTime !== null
          ? Math.round(Number(a.startTime))
          : null;
      }),
    );
  await expect.poll(async () => (await began()).includes(null)).toBe(false);
  const first = await began();
  for (const [name, opener] of [
    ["Settings", "#home-settings"],
    ["Fighters", '.lobby-rail [data-lobby-action="fighters"]'],
  ] as const) {
    await page.click(opener);
    const resting = page.locator("#lobby-den .is-behind");
    await expect
      .poll(() => resting.count(), { message: `some rest under ${name}` })
      .toBeGreaterThan(5);
    // Wherever its loop takes a resting piece, the panel hides it.
    const shown = await page.evaluate(() => {
      const panel = Array.from(
          document.querySelectorAll(".ui-panel, dialog[open]"),
        )
          .map((e) => e.getBoundingClientRect())
          .sort((a, b) => b.width * b.height - a.width * a.height)[0]!,
        den = document.getElementById("lobby-den")!.getBoundingClientRect(),
        out: string[] = [];
      for (const piece of document.querySelectorAll("#lobby-den .is-behind")) {
        const loops = piece.getAnimations({ subtree: true }).map((a) => ({
            a,
            at: a.currentTime,
            length: Number(a.effect!.getTiming().duration),
          })),
          boxes = [piece, ...piece.querySelectorAll("*")];
        for (let i = 0; i < 24; i++) {
          for (const { a, length } of loops) a.currentTime = (i / 24) * length;
          for (const e of boxes) {
            const r = e.getBoundingClientRect(),
              left = Math.max(r.left, den.left, 0),
              top = Math.max(r.top, den.top, 0),
              right = Math.min(r.right, den.right, innerWidth),
              bottom = Math.min(r.bottom, den.bottom, innerHeight);
            if (
              left < right &&
              top < bottom &&
              (left < panel.left ||
                top < panel.top ||
                right > panel.right ||
                bottom > panel.bottom)
            )
              out.push(`${piece.className} at ${i}/24`);
          }
        }
        for (const { a, at } of loops) a.currentTime = at;
      }
      return out;
    });
    expect(shown, `resting pieces that show round ${name}`).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(resting, `all move once ${name} leaves`).toHaveCount(0);
    // In step: each loop is where it would be had it never stopped.
    await expect.poll(began).toEqual(first);
  }
  expect(errors).toEqual([]);
});

test("the den moves whenever it can be seen: under every sheet, panel and dialog, as they open and close; it pauses only under a full-screen layer", async ({
  page,
}) => {
  // The owner (10 Dec): "lúc từ màn hình mode trở về lobby thì DEN sẽ ngưng
  // animation, bấm vô lại nút hình sofa … thì animation mới hoạt động trở
  // lại"; "không chỉ mode mà tất cả các panel luôn"; "cứ cho animation chạy
  // nền trừ khi qua plaza hoặc vô toàn màn hình như mode ... lúc ra khỏi
  // toàn màn hình thì animation phải được hoạt động tiếp ngay lập tức".
  // The den used to rest 10 s after every screen that covered the Lobby
  // and after every tap off the stage. Now it pauses only where the Lobby
  // is hidden whole (lobby-screen.ts LOBBY_HIDERS), and moves from the
  // frame that layer starts to leave.
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 844, height: 390 });
  await skipTour(page);
  const errors = await openLobby(page);
  const running = () => denMoving(page);
  /** The fewest den pieces moving at any moment from now (read every 50 ms). */
  const watch = () =>
    page.evaluate(() => {
      const w = window as any;
      clearInterval(w.__denWatch);
      w.__denSeen = { min: Infinity, reads: 0 };
      w.__denWatch = setInterval(() => {
        const n = document.getAnimations().filter(
          (a) =>
            // (One a panel hides whole may rest: the test after this.)
            (a.playState === "running" ||
              (
                (a.effect as KeyframeEffect | null)?.target as Element | null
              )?.closest(".is-behind")) &&
            (
              (a.effect as KeyframeEffect | null)?.target as Element | null
            )?.classList.contains("den-m"),
        ).length;
        w.__denSeen.min = Math.min(w.__denSeen.min, n);
        w.__denSeen.reads++;
      }, 50);
    });
  /** What the watch saw, once it has read at least three times (a slow
   * runner can hold the page longer than the wait before this). */
  const watched = async () => {
    await page.waitForFunction(() => (window as any).__denSeen.reads > 2);
    return page.evaluate(() => {
      const w = window as any;
      clearInterval(w.__denWatch);
      return w.__denSeen as { min: number; reads: number };
    });
  };
  /** Really moving: a piece's animation is further on once frames are drawn. */
  const advances = async (when: string) => {
    const at = () =>
      page.evaluate(() => {
        const a = document
          .getAnimations()
          .find(
            (a) =>
              a.playState === "running" &&
              (
                (a.effect as KeyframeEffect | null)?.target as Element | null
              )?.classList.contains("den-m"),
          );
        return a ? Number(a.currentTime) : NaN;
      });
    const before = await at();
    // An animation's time moves on with each frame drawn, never between
    // them, and how long a frame takes is not this test's claim: a slow
    // runner drew none in 200 ms under Fighters, and none in 5 s after the
    // Lobby was built again on the way back from the Plaza (CI, 10 Dec).
    // So no limit of its own here: the next frames, however long they take
    // (the suite's 20 s). A den that never moves, or is built anew on
    // every frame, still fails.
    try {
      await expect
        .poll(at, { intervals: [100], message: `the den is moving ${when}` })
        .toBeGreaterThan(before);
    } catch (error) {
      // What the page was doing, for whoever reads the failure.
      const state = await page.evaluate(() => {
        const as = document
          .getAnimations()
          .filter((a) =>
            (
              (a.effect as KeyframeEffect | null)?.target as Element | null
            )?.classList.contains("den-m"),
          );
        const cover = document.getElementById("hub-cover");
        return {
          pieces: as.length,
          running: as.filter((a) => a.playState === "running").length,
          pending: as.filter((a) => a.pending).length,
          firstTime: as[0] ? Number(as[0].currentTime) : null,
          timeline: Number(document.timeline.currentTime),
          now: performance.now(),
          cover: !cover ? "none" : cover.hidden ? "down" : cover.className,
          scene: document.body.dataset.hubScene,
          layer: document.querySelector(".lobby-layer")?.className,
        };
      });
      (error as Error).message +=
        `\nbefore: ${before}; the page then: ${JSON.stringify(state)}`;
      throw error;
    }
  };
  /** The cover between the Lobby and the Plaza is down: the scene is whole
   * on screen (hub-cover.ts; it stays up to 12 s on a slow machine). */
  const coverDown = () => waitHubCoverGone(page);
  await expect.poll(running).toBeGreaterThan(0);
  const pieces = await running();

  // 1. Every screen the Lobby opens over itself: the den never stops, from
  // the tap, through the opening, while it is up, and through its closing.
  const screens: [string, string][] = [
    ["Profile", "#account-profile"],
    ["Fighters", '.lobby-rail [data-lobby-action="fighters"]'],
    ["the Shop", '.lobby-rail [data-lobby-action="shop"]'],
    ["Missions", '.lobby-rail [data-lobby-action="missions"]'],
    ["Ranks", '.lobby-rail [data-lobby-action="ranks"]'],
    ["Friends", '.lobby-rail [data-lobby-action="friends"]'],
    ["the Journey", "#lobby-journey"],
    ["Settings", "#home-settings"],
    ["the den picker", "#hub-den"],
  ];
  const up = page.locator(
    ".ui-panel-host:not([data-ui-parked]) .ui-panel:not([data-ui-leaving]), dialog[open]",
  );
  for (const [name, opener] of screens) {
    await watch();
    await page.click(opener);
    await expect(up.first(), `${name} opens`).toBeVisible();
    await page.waitForTimeout(700);
    const opening = await watched();
    expect(opening.min, `den pieces moving as ${name} opens`).toBe(pieces);
    // Once the pieces nobody can see have come to rest, the others move on.
    await page.waitForTimeout(900);
    if (await running()) await advances(`under ${name}`);
    await watch();
    await page.keyboard.press("Escape");
    await expect(up, `${name} closes`).toHaveCount(0);
    // (Within half a second of the close, and at every read on the way.)
    await page.waitForTimeout(500);
    const closing = await watched();
    expect(closing.min, `den pieces moving as ${name} closes`).toBe(pieces);
    await advances(`after ${name} closes`);
  }

  // 2. A tap on a control that opens nothing pauses nothing.
  await watch();
  await page
    .locator('.lobby-rail [data-lobby-action="ranks"]')
    .dispatchEvent("pointerdown");
  await page.waitForTimeout(400);
  expect((await watched()).min, "after a tap that opens nothing").toBe(pieces);

  // 3. A full-screen layer hides the Lobby whole: the den pauses under
  // PLAY's mode screen, and moves again in the frame it starts to leave,
  // while the layer is still in the page.
  await page.locator("#lobby-play").click();
  await expect(page.locator(".play-modes")).toBeVisible();
  await expect.poll(running).toBe(0);
  const leaving = await page.evaluate(async () => {
    document
      .querySelector<HTMLElement>(".play-modes [data-play-close]")!
      .click();
    // The press's own microtasks: syncCovered hears of the leaving there.
    // (Read from the styles, not from frames: a slow runner may draw its
    // next frame after the layer has gone.)
    await Promise.resolve();
    const pieces = [...document.querySelectorAll("#lobby-den .den-m")];
    return {
      stillThere: !!document.querySelector(".play-modes"),
      away: document
        .querySelector(".lobby-layer")!
        .classList.contains("is-away"),
      pieces: pieces.length,
      running: pieces.filter(
        (el) => getComputedStyle(el).animationPlayState === "running",
      ).length,
    };
  });
  expect(leaving.stillThere, "the mode screen is still leaving").toBe(true);
  expect(leaving.away).toBe(false);
  expect(leaving.pieces).toBeGreaterThan(0);
  expect(leaving.running, "running as the screen starts to leave").toBe(
    leaving.pieces,
  );
  await expect(page.locator(".play-modes")).toHaveCount(0);
  await advances("after PLAY's mode screen");
  // …and by Escape, and under Rooms, the other full-screen layer.
  await page.locator("#lobby-play").click();
  await expect(page.locator(".play-modes")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".play-modes")).toHaveCount(0);
  await advances("after Escape from the mode screen");
  await playMode(page, "room");
  await expect(page.locator(".rooms-screen")).toBeVisible();
  await expect.poll(running).toBe(0);
  await page.locator(".rooms-screen [data-rooms-close]").click();
  await expect(page.locator(".rooms-screen")).toHaveCount(0);
  await advances("after Rooms");
  // Raids too (raid-screen.css): paused under it. Its Back leaves to PLAY's
  // mode screen it was opened from, marked leaving in the same task (so
  // the den would move from that frame), the Lobby still hidden under
  // PLAY; out of PLAY, the den moves.
  await playMode(page, "raid");
  await expect(page.locator(".raid-screen")).toBeVisible();
  await expect.poll(running).toBe(0);
  expect(
    await page.evaluate(() => {
      const screen = document.querySelector<HTMLElement>(".raid-screen")!;
      screen.querySelector<HTMLElement>(".rs-back")!.click();
      return screen.hasAttribute("data-ui-leaving");
    }),
    "the raid screen is marked leaving as Back is pressed",
  ).toBe(true);
  await expect(page.locator(".raid-screen")).toHaveCount(0);
  await expect(page.locator(".play-modes")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".play-modes")).toHaveCount(0);
  await advances("after Raids");

  // 4. The Plaza and back: nothing of the den runs while the Plaza is up.
  // Each way the cover stands until the scene is whole on screen (the
  // Plaza paints its ground in one go, the Lobby is built anew), so the
  // den is asked to move once the Lobby can be seen again.
  await page.click('#hub-scenes [data-hub-scene="plaza"]');
  await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible();
  await expect.poll(running).toBe(0);
  await coverDown();
  await page.click('#hub-scenes [data-hub-scene="lobby"]');
  await expect(page.locator(".lobby-layer")).toBeVisible();
  await coverDown();
  await expect.poll(running).toBe(pieces);
  await advances("back from the Plaza");

  // 5. A match and back to the menu: the Lobby is built again, moving.
  await page.evaluate(() => (window as any).__room("practice"));
  await startPractice(page);
  await pushUntilBattle(page);
  await page.evaluate(() => {
    const w = window as any;
    delete w.__snap.practice;
    const rival = w.__snap.players.find((p: any) => p.id !== "me");
    Object.assign(w.__snap, {
      phase: "finished",
      matchId: "den-test",
      winner: "me",
      vsBot: "easy",
      activityStatus: "saved",
      scores: { me: 3, [rival.id]: 1 },
    });
    w.__push();
  });
  await expect(page.locator(".action-overlay h2")).toBeVisible();
  await page.locator(".action-overlay #return").click();
  await expect(page.locator(".lobby-layer")).toBeVisible();
  await expect.poll(running).toBeGreaterThan(0);
  await advances("back from a match");
  expect(errors).toEqual([]);
});

test("the den's motion costs one layout and one restyle a frame, no more", async ({
  browser,
}) => {
  // The den moves under every sheet, panel and dialog now (owner, 10 Dec),
  // so what it costs is paid while a screen opens too. Its pieces turn by
  // CSS alone: each frame the browser restyles them once and lays the den
  // out once, inside its own box (contain: strict), and nothing reads the
  // page's layout for it. Counted, not timed: a script that drove a piece,
  // or a read of its box each frame, would show here as more than one a
  // frame (panel-open-budget.spec.ts counts the screens' own layouts with
  // the den stilled).
  test.setTimeout(120_000);
  for (const den of ["club", "roof"] as const) {
    const { context, page, errors } = await openAt(browser, SIZES[1], {
      den,
      owned: ["roof"],
    });
    try {
      await expect.poll(() => shownDen(page)).toBe(den);
      await expect.poll(() => denMoving(page)).toBeGreaterThan(0);
      await page.waitForTimeout(1500);
      const cdp = await context.newCDPSession(page);
      await cdp.send("Performance.enable");
      const counts = async () => {
        const { metrics } = await cdp.send("Performance.getMetrics");
        const of = (name: string) =>
          metrics.find((m) => m.name === name)!.value;
        return { layouts: of("LayoutCount"), restyles: of("RecalcStyleCount") };
      };
      /** Frames, layouts and restyles over two seconds of the Lobby at rest. */
      const twoSeconds = async () => {
        await page.evaluate(() => {
          const w = window as any;
          w.__frames = 0;
          const tick = () => {
            w.__frames++;
            w.__frameLoop = requestAnimationFrame(tick);
          };
          w.__frameLoop = requestAnimationFrame(tick);
        });
        const before = await counts();
        await page.waitForTimeout(2000);
        const after = await counts();
        const frames = await page.evaluate(() => {
          const w = window as any;
          cancelAnimationFrame(w.__frameLoop);
          return w.__frames as number;
        });
        return {
          frames,
          layouts: after.layouts - before.layouts,
          restyles: after.restyles - before.restyles,
        };
      };
      const moving = await twoSeconds();
      // Stilled, for what the rest of the Lobby does on its own.
      await page.addStyleTag({
        content:
          "#lobby-den .den-m { animation-play-state: paused !important; }",
      });
      await page.waitForTimeout(300);
      const still = await twoSeconds();
      const said = `${den}: ${JSON.stringify({ moving, still })}`;
      expect(moving.frames, said).toBeGreaterThan(10);
      // One a frame at most (a few frames' slack for the reads' own timing).
      expect(moving.layouts - still.layouts, said).toBeLessThanOrEqual(
        moving.frames + 6,
      );
      expect(moving.restyles - still.restyles, said).toBeLessThanOrEqual(
        moving.frames + 6,
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test("the den moves like a room, not a metronome, and stirs when the stage changes", async ({
  page,
}) => {
  // The owner (5 Dec) asked for den motion that feels smart and natural:
  // each piece keeps its own tempo, gusts cross the room from left to
  // right, and a new fighter in the middle (or a friend joining) stirs it
  // (lobby-dens index.ts placeGusts and stirDen, lobby-dens.css).
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 844, height: 390 });
  await skipTour(page);
  await page.addInitScript(() => {
    (window as any).__dens = { den: "club", owned: [] };
  });
  const errors = await openLobby(page);
  await expect.poll(() => shownDen(page)).toBe("club");
  const den = page.locator("#lobby-den");
  await expect(den).toHaveAttribute("data-gusts", "club");
  const pieces = await page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        "#lobby-den .den-sway, #lobby-den .den-sway-slow",
      ),
    ].map((el) => {
      const r = el.getBoundingClientRect();
      return {
        x: r.x + r.width / 2,
        s: Number(el.style.getPropertyValue("--s")),
        gx: Number(el.style.getPropertyValue("--gx")),
      };
    }),
  );
  expect(pieces.length).toBeGreaterThan(4);
  // Tempos differ from piece to piece, within a gentle range.
  for (const p of pieces) {
    expect(p.s).toBeGreaterThanOrEqual(0.8);
    expect(p.s).toBeLessThanOrEqual(1.25);
  }
  expect(new Set(pieces.map((p) => p.s)).size).toBeGreaterThan(
    pieces.length / 2,
  );
  // A gust reaches a piece on the left before one on the right.
  const byX = [...pieces].sort((a, b) => a.x - b.x);
  for (let i = 1; i < byX.length; i++)
    expect(byX[i].gx).toBeGreaterThanOrEqual(byX[i - 1].gx);
  expect(byX[0].gx).toBeLessThan(byX[byX.length - 1].gx);
  for (const p of pieces) {
    expect(p.gx).toBeGreaterThanOrEqual(0);
    expect(p.gx).toBeLessThanOrEqual(1);
  }

  /** The sway animations running now: name and start time, per piece. */
  const sway = () =>
    page.evaluate(() =>
      document
        .getAnimations()
        .filter(
          (a) =>
            a.playState === "running" &&
            // The flutter on the piece's box, its gust and stir on boxes
            // inside it (docs/lobby-dens.md, "Moving pieces, composited").
            (
              (a.effect as KeyframeEffect | null)?.target as Element | null
            )?.matches?.(
              "#lobby-den :is(.den-sway, .den-sway-slow), #lobby-den :is(.den-sway, .den-sway-slow) > .den-gust, #lobby-den :is(.den-sway, .den-sway-slow) > .den-gust > .den-stir",
            ),
        )
        .map((a) => ({
          name: (a as CSSAnimation).animationName,
          start: a.startTime,
        })),
    );
  await expect.poll(async () => (await sway()).length).toBeGreaterThan(0);
  const steady = (await sway()).filter((a) => a.name !== "den-stir");
  expect(steady.some((a) => a.name === "den-gust")).toBe(true);
  // The next fighter stirs the room: an extra gust over the swaying that
  // was already going, which carries on where it was.
  await page.click('[data-lobby-step="1"]');
  await expect(den).toHaveClass(/is-stirred/);
  await expect
    .poll(
      async () => (await sway()).filter((a) => a.name === "den-stir").length,
    )
    .toBeGreaterThan(0);
  const during = (await sway()).filter((a) => a.name !== "den-stir");
  expect(during).toEqual(steady);
  // It settles on its own.
  await expect(den).not.toHaveClass(/is-stirred/, { timeout: 6000 });
  expect(errors).toEqual([]);
});

test("every den's drawing loads behind the loading screen", async ({
  page,
}) => {
  // owner, 5 Dec: better a moment's wait at the start than a den that
  // shows late (accounts.ts warmLobby, lobby-dens preloadDens).
  const asked = new Set<string>();
  page.on("request", (r) => {
    const m = /lobby-dens\/dens\/([a-z]+)\.ts/.exec(r.url());
    if (m) asked.add(m[1]);
  });
  await page.setViewportSize({ width: 844, height: 390 });
  await skipTour(page);
  const errors = await openLobby(page);
  await expect.poll(() => [...asked].sort()).toEqual([...DENS].sort());
  expect(errors).toEqual([]);
});

test("a den you choose moves at once, even right after another screen", async ({
  page,
}) => {
  // The owner (5 Dec): a den chosen in the picker stood still a while
  // before it moved. The picker is where you look at the den, so it never
  // pauses the den (nor does any sheet or panel, since 10 Dec).
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 844, height: 390 });
  await skipTour(page);
  const errors = await openLobby(page);
  const running = () => denMoving(page);
  await expect.poll(running).toBeGreaterThan(0);
  // A screen that covered it just closed (the den once rested 10 s here,
  // and only the sofa woke it)…
  await page.click('.lobby-rail [data-lobby-action="ranks"]');
  await expect(
    page.locator(".ui-panel-host:not([data-ui-parked]) .ui-panel"),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".lobby-layer")).not.toHaveClass(/has-panel/);
  // …it moves behind the picker,
  await page.locator("#hub-den").click();
  const sheet = page.locator("#den-picker");
  await expect(sheet).toBeVisible();
  await expect.poll(running, { timeout: 2000 }).toBeGreaterThan(0);
  // the den you pick moves as soon as it shows,
  await sheet.locator('[data-den="tree"]').click();
  await expect.poll(() => shownDen(page)).toBe("tree");
  await expect.poll(running, { timeout: 2000 }).toBeGreaterThan(0);
  // and keeps moving once the picker closes.
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(page.locator(".lobby-layer")).not.toHaveClass(/has-panel/);
  await page.waitForTimeout(600);
  expect(await running()).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test("the Beach Hut's palm keeps its trunk still and rustles only its crown; its gulls perch", async ({
  browser,
}, info) => {
  // The owner (8 Dec): "rung rinh tán cây nhẹ thôi chứ đừng đung đưa nguyên
  // cái thân cây". The trunk (data-paint="palm") stands in no moving group;
  // the crown turns a little about the trunk's top, so it never leaves it.
  test.setTimeout(60_000);
  const { context, page, errors } = await openAt(browser, SIZES[2], {
    den: "beach",
    owned: ["beach"],
  });
  try {
    await expect.poll(() => shownDen(page)).toBe("beach");
    const trunk = page.locator('#lobby-den [data-paint="palm"]');
    const crown = page.locator('#lobby-den [data-paint="crown"]');
    await expect(trunk).toHaveAttribute("href", /./);
    await expect(crown).toHaveAttribute("href", /./);
    expect(
      await trunk.evaluate((el) => !!el.closest(".den-m")),
      "the trunk moves",
    ).toBe(false);
    // The gulls perch on the islet, still (owner, 8 Dec: "đậu ngay ngắn"),
    // and the crabs crawl slowly, in short steps (den-crawl, 16 s a way).
    const gulls = page.locator('#lobby-den [data-paint="gulls"]');
    await expect(gulls).toHaveAttribute("href", /./);
    expect(
      await gulls.evaluate((el) => !!el.closest(".den-m")),
      "the gulls move",
    ).toBe(false);
    expect(
      await page.evaluate(() =>
        [...document.querySelectorAll("#lobby-den .den-crawl")].map(
          (el) => getComputedStyle(el).animationDuration,
        ),
      ),
    ).toEqual(["16s", "16s"]);
    // Each frame: the crown's animation set to a moment, the rest paused.
    const frame = (ms: number) =>
      page.evaluate((ms) => {
        const img = document.querySelector('#lobby-den [data-paint="crown"]')!;
        const group = img.closest(".den-m")!;
        for (const a of document.getAnimations()) {
          a.pause();
          if ((a.effect as KeyframeEffect).target === group) a.currentTime = ms;
        }
        const name = getComputedStyle(group).animationName;
        // Where the trunk's top (18, -68 in the palm's own units) is on
        // screen, and where the crown's box has put that same point. The
        // crown moves as a box of its own (docs/lobby-dens.md, "Moving
        // pieces, composited"): its drawing, in the palm's units, sits in
        // the box's <svg>.
        const palm = document.querySelector('#lobby-den [data-paint="palm"]')!
          .parentElement as unknown as SVGGraphicsElement;
        const held = img.parentElement as unknown as SVGGraphicsElement;
        const at = (m: DOMMatrix) => new DOMPoint(18, -68).matrixTransform(m);
        const top = at(palm.getScreenCTM()!);
        const crownAt = held.getScreenCTM()!;
        const turn = palm.getScreenCTM()!.inverse().multiply(crownAt);
        const t = (
          document.querySelector(
            '#lobby-den [data-paint="palm"]',
          ) as SVGGraphicsElement
        ).getBoundingClientRect();
        const moved = at(crownAt);
        return {
          name,
          drift: Math.hypot(top.x - moved.x, top.y - moved.y),
          angle: (Math.atan2(turn.b, turn.a) * 180) / Math.PI,
          trunk: { x: t.x, y: t.y, width: t.width, height: t.height },
        };
      }, ms);
    const trunks: string[] = [];
    const crowns: Buffer[] = [];
    const angles: number[] = [];
    for (const ms of [0, 1200, 2600, 4100]) {
      const f = await frame(ms);
      expect(f.name).toBe("den-flutter");
      // The crown stays on the trunk's top, to a fraction of a pixel.
      expect(f.drift, JSON.stringify(f)).toBeLessThan(0.5);
      angles.push(f.angle);
      trunks.push(JSON.stringify(f.trunk));
      const c = await crown.boundingBox();
      crowns.push(await page.screenshot({ clip: c! }));
      await snap(page, info, `lobby-den-beach-palm-${ms}`);
    }
    // …the trunk stays exactly where it was while the crown moves…
    expect(new Set(trunks).size).toBe(1);
    expect(crowns.slice(1).some((c) => !c.equals(crowns[0]))).toBe(true);
    // …and the crown moves gently: under 2 degrees either way.
    const spread = Math.max(...angles) - Math.min(...angles);
    expect(spread).toBeGreaterThan(0.5);
    expect(Math.max(...angles.map(Math.abs))).toBeLessThan(2);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("the dojo's petals land on the floor, rest, fade, and never cross the champion", async ({
  browser,
}) => {
  // The owner (8 Dec): petals fell past the floor and over the champion.
  // Each now stops on the floor by the wall (y 470 to 565 in the drawing),
  // lies still there, fades, and falls again; none crosses the fighter.
  test.setTimeout(90_000);
  for (const size of [SIZES[0], SIZES[2]]) {
    const { context, page, errors } = await openAt(browser, size, {
      den: "dojo",
      owned: ["dojo"],
    });
    try {
      await expect.poll(() => shownDen(page)).toBe("dojo");
      await expect(
        page.locator('#lobby-den .den-sakura [data-paint="petal"]').first(),
      ).toHaveAttribute("href", /./);
      let flying = 0,
        landed = 0;
      for (let ms = 0; ms < 17_000; ms += 400) {
        const seen = await page.evaluate((ms) => {
          for (const a of document.getAnimations()) {
            a.pause();
            a.currentTime = ms;
          }
          const svg = document.querySelector(
            "#lobby-den > svg",
          ) as SVGSVGElement;
          const toDrawing = svg.getScreenCTM()!.inverse();
          const fighter = document
            .querySelector<HTMLElement>(".lobby-party > .lobby-fighter")!
            .getBoundingClientRect();
          const feet = document
            .querySelector(".lobby-party > .lobby-fighter .lobby-floor")!
            .getBoundingClientRect();
          const body = {
            l: fighter.left + fighter.width * 0.12,
            r: fighter.right - fighter.width * 0.12,
            t: fighter.top,
            b: feet.top + feet.height / 2,
          };
          return [...document.querySelectorAll(".den-sakura")].flatMap((g) => {
            const anim = g
              .getAnimations()
              .find(
                (a) => (a as CSSAnimation).animationName === "den-sakura-fall",
              )!;
            const t = anim.effect!.getComputedTiming().progress ?? 0;
            const r = g.querySelector("image")!.getBoundingClientRect();
            // Not yet in from the top edge, or faded.
            if (r.bottom < 0 || Number(getComputedStyle(g).opacity) < 0.05)
              return [];
            const mid = new DOMPoint(
              r.left + r.width / 2,
              r.top + r.height / 2,
            ).matrixTransform(toDrawing);
            const hits =
              r.right > body.l &&
              r.left < body.r &&
              r.bottom > body.t &&
              r.top < body.b;
            return [{ t, y: mid.y, hits }];
          });
        }, ms);
        for (const p of seen) {
          expect(p.hits, JSON.stringify({ ms, ...p })).toBe(false);
          // Never below the floor by the wall; lying on it once landed.
          expect(p.y, JSON.stringify({ ms, ...p })).toBeLessThan(568);
          if (p.t >= 0.55) expect(p.y).toBeGreaterThan(468);
          if (p.t >= 0.55) landed++;
          else flying++;
        }
      }
      expect(flying).toBeGreaterThan(20);
      expect(landed).toBeGreaterThan(20);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test("the dojo's petals fall from the top of the den as seen, across it, alone and with four", async ({
  browser,
}, info) => {
  // The owner (9 Dec): "cho những cánh đào rơi từ trên cùng của den xuống
  // luôn (nhớ account for when the lobby is extended because of 4
  // people)". Each petal starts just above the stage's top edge, wherever
  // the camera stands, and the starts reach out to both sides of what the
  // stage shows, either side of the party, and none crosses a fighter on
  // its way down (owner, 8 Dec).
  test.setTimeout(240_000);
  const me = "11111111-1111-4111-8111-111111111111",
    lead = "44444444-4444-4444-8444-444444444444";
  const members = [
    { id: lead, name: "Leader", character: "tidefin", den: "dojo" },
    { id: me, name: "tester", character: "voltkit" },
    {
      id: "33333333-3333-4333-8333-333333333333",
      name: "Pal",
      character: "pyranda",
    },
    {
      id: "66666666-6666-4666-8666-666666666666",
      name: "Bo",
      character: "lumoth",
    },
  ];
  for (const size of SIZES) {
    const { context, page, errors } = await openAt(browser, size, {
      den: "dojo",
      owned: ["dojo"],
    });
    try {
      await expect.poll(() => shownDen(page)).toBe("dojo");
      for (const count of [1, 4]) {
        if (count === 4) {
          await page.evaluate(() => {
            (window as any).__reply = () => ({ ok: true });
          });
          await page.evaluate(
            ([members, lead]) =>
              (window as any).__sock.fire("party", {
                code: "PARTY9",
                leader: lead,
                members,
                room: null,
                invites: [],
              }),
            [members, lead] as const,
          );
          await expect(page.locator("#lobby-party-bar")).toContainText("4/4");
        }
        await expect(
          page.locator('#lobby-den .den-sakura [data-paint="petal"]').first(),
        ).toHaveAttribute("href", /./);
        // The camera at rest (its 620 ms move).
        await page.waitForTimeout(900);
        await settle(page);
        const at = async (p: number) =>
          page.evaluate((p) => {
            const den = document.getElementById("lobby-den")!;
            const box = den.getBoundingClientRect();
            const svg = den.querySelector(":scope > svg") as SVGSVGElement;
            const toDrawing = svg.getScreenCTM()!.inverse();
            // Every fighter's body (its frame less 12% each side, down to
            // its feet), as the champion test measures one.
            const bodies = [
              ...document.querySelectorAll<HTMLElement>(
                ".lobby-party > :is(.lobby-fighter, .lobby-slot-wrap:not(.lobby-invite)):not([hidden])",
              ),
            ]
              .filter((el) => el.querySelector(".lobby-floor, .lobby-podium"))
              .map((el) => {
                const f = el.getBoundingClientRect();
                const feet = el
                  .querySelector(".lobby-floor, .lobby-podium")!
                  .getBoundingClientRect();
                return {
                  l: f.left + f.width * 0.12,
                  r: f.right - f.width * 0.12,
                  t: f.top,
                  b: feet.top + feet.height / 2,
                };
              });
            for (const a of document.getAnimations()) a.pause();
            const petals = [...den.querySelectorAll(".den-sakura")].map((g) => {
              for (const el of [g, g.querySelector(".den-sakura-turn")!])
                for (const a of el.getAnimations()) {
                  const { delay, duration } = a.effect!.getTiming();
                  // A loop in, so a negative delay never leaves it before
                  // its start.
                  a.currentTime = (p + 1) * Number(duration) + Number(delay);
                }
              const r = g.querySelector("image")!.getBoundingClientRect();
              const mid = new DOMPoint(
                r.left + r.width / 2,
                r.bottom,
              ).matrixTransform(toDrawing);
              const hits = bodies.some(
                (b) =>
                  r.right > b.l &&
                  r.left < b.r &&
                  r.bottom > b.t &&
                  r.top < b.b,
              );
              return {
                x: r.left + r.width / 2 - box.left,
                top: r.top - box.top,
                bottom: r.bottom - box.top,
                w: box.width,
                floor: mid.y,
                hits,
              };
            });
            const l = Math.min(...bodies.map((b) => b.l)) - box.left,
              r = Math.max(...bodies.map((b) => b.r)) - box.left;
            return { petals, party: { l, r }, count: bodies.length };
          }, p);
        const label = `${size.width}x${size.height}, ${count}`;
        const first = await at(0),
          start = first.petals,
          soon = (await at(0.06)).petals,
          down = (await at(0.56)).petals,
          party = first.party;
        expect(first.count, label).toBe(count);
        expect(start.length, label).toBe(10);
        for (let i = 0; i < start.length; i++) {
          // Just above the top edge as seen, then in through it.
          expect(
            start[i].bottom,
            `${label}: petal ${i} starts`,
          ).toBeLessThanOrEqual(2);
          expect(
            start[i].bottom,
            `${label}: petal ${i} starts`,
          ).toBeGreaterThan(-40);
          expect(
            soon[i].bottom,
            `${label}: petal ${i} comes in`,
          ).toBeGreaterThan(0);
          // Down to the floor by the wall.
          expect(down[i].floor, `${label}: petal ${i} lands`).toBeGreaterThan(
            465,
          );
          expect(down[i].floor, `${label}: petal ${i} lands`).toBeLessThan(575);
        }
        // None crosses a fighter, all the way down (owner, 8 Dec).
        for (let p = 0; p <= 0.6; p += 0.04)
          for (const [i, q] of (await at(p)).petals.entries())
            expect(q.hits, `${label}: petal ${i} at ${p.toFixed(2)}`).toBe(
              false,
            );
        // Across the stage either side of the party: where a side has room,
        // a start near its edge, and no gap there wider than a fifth.
        const w = start[0].w;
        const sides = [
          {
            xs: start.filter((q) => q.x < party.l).map((q) => q.x),
            from: 0,
            to: party.l,
          },
          {
            xs: start.filter((q) => q.x > party.r).map((q) => q.x),
            from: party.r,
            to: w,
          },
        ];
        for (const [k, side] of sides.entries()) {
          if (side.to - side.from < w * 0.15) continue;
          const xs = [...side.xs].sort((a, b) => a - b);
          const msg = `${label}, side ${k}: ${JSON.stringify(xs.map(Math.round))} in ${Math.round(side.from)}..${Math.round(side.to)}`;
          expect(xs.length, msg).toBeGreaterThanOrEqual(4);
          if (k === 0) expect(xs[0], msg).toBeLessThan(w * 0.16);
          else expect(xs[xs.length - 1], msg).toBeGreaterThan(w * 0.84);
          for (let n = 1; n < xs.length; n++)
            expect(xs[n] - xs[n - 1], msg).toBeLessThanOrEqual(w * 0.2);
        }
        // Back to running for the picture.
        await page.evaluate(() => {
          for (const a of document.getAnimations()) a.play();
        });
        await snap(
          page,
          info,
          `lobby-dojo-petals-${count}-${size.width}x${size.height}${size.inset ? "-notch" : ""}`,
        );
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test("a den you tap shows in the same frame, painted, with nothing fetched, before the server answers", async ({
  browser,
}) => {
  // The owner (9 Dec): "chuyển đổi qua lại DEN còn có độ trễ". The stage
  // waited for the server's answer (a trip to the server and on to the
  // database), a den first shown came in ink and was painted when its
  // pictures had downloaded, and the sheet drawn again for each change
  // held the frame. Now every den's pictures come in behind the loading
  // screen, the den shows in the tap itself, and the server hears of it
  // behind that, in the order you tapped.
  test.setTimeout(120_000);
  const me = "11111111-1111-4111-8111-111111111111";
  for (const size of [SIZES[0], SIZES[3]]) {
    const { context, page, errors } = await openAt(browser, size, {
      den: "club",
      owned: ["cabin", "roof", "space"],
    });
    try {
      await expect.poll(() => shownDen(page)).toBe("club");
      // You lead a party of two: your den is theirs, told once it is saved.
      await page.evaluate(() => {
        (window as any).__reply = () => ({ ok: true });
      });
      await page.evaluate(
        (me) =>
          (window as any).__sock.fire("party", {
            code: "PARTY2",
            leader: me,
            members: [
              { id: me, name: "tester", character: "voltkit" },
              {
                id: "33333333-3333-4333-8333-333333333333",
                name: "Pal",
                character: "pyranda",
              },
            ],
            room: null,
            invites: [],
          }),
        me,
      );
      await expect(page.locator("#lobby-party-bar")).toContainText("2/4");
      await page.locator("#hub-den").click();
      const sheet = page.locator("#den-picker");
      await expect(sheet).toBeVisible();
      await settle(page);
      // From here on: the server's answers wait at a gate (or are refused),
      // every picture asked for is counted, and so is what the party is told.
      await page.evaluate(() => {
        const w = window as any;
        w.__gate = { open: null as null | (() => void), refuse: false };
        const held = () =>
          new Promise<void>((done) => {
            const before = w.__gate.open;
            w.__gate.open = () => {
              before?.();
              done();
            };
          });
        const inner = window.fetch.bind(window);
        window.fetch = (async (input: any, init?: any) => {
          const url = String(input instanceof Request ? input.url : input);
          if (url.includes("/api/account/den") && init?.method === "POST") {
            await held();
            if (w.__gate.refuse)
              return Response.json({ error: "No" }, { status: 400 });
          }
          return inner(input, init);
        }) as typeof fetch;
        w.__fetched = [] as string[];
        new PerformanceObserver((list) => {
          // A den's picture: lobby-dens/painted/ here, assets/den-… built.
          for (const e of list.getEntries())
            if (/lobby-dens\/painted\/|\/den-[^/]+\.webp/.test(e.name))
              w.__fetched.push(e.name);
        }).observe({ type: "resource" });
        w.__told = [] as string[];
        const emit = w.__emit;
        w.__emit = (ev: string, data: unknown) => {
          w.__told.push(ev);
          emit?.(ev, data);
        };
      });
      /** Tap a tile and read the page before the tap's own task ends. */
      const tap = (den: string) =>
        page.evaluate((den) => {
          const box = document.getElementById("lobby-den")!;
          const tile = document.querySelector<HTMLElement>(
            `#den-picker .den-tile[data-den="${den}"]`,
          )!;
          tile.click();
          const pictures = [
            ...box.querySelectorAll<SVGImageElement>("image.den-paint"),
          ];
          return {
            den: box.dataset.den,
            drawings: box.querySelectorAll(":scope > svg").length,
            pictures: pictures.length,
            painted: pictures.filter((p) => p.getAttribute("href")).length,
            inUse: tile.classList.contains("is-use"),
            pressed: tile.getAttribute("aria-pressed"),
            calls: ((window as any).__denCalls ?? []).length,
          };
        }, den);
      const calls = await page.evaluate(
        () => ((window as any).__denCalls ?? []).length,
      );
      // 1. In the tap itself: the den, whole and painted, its tile in use;
      // the server hasn't answered (it hasn't even been reached).
      const roof = await tap("roof");
      expect(roof.den).toBe("roof");
      expect(roof.drawings).toBe(1);
      expect(roof.pictures).toBeGreaterThan(0);
      expect(roof.painted).toBe(roof.pictures);
      expect(roof.inUse).toBe(true);
      expect(roof.pressed).toBe("true");
      expect(roof.calls).toBe(calls);
      // 2. The next taps don't wait for that answer: each shows at once.
      const space = await tap("space");
      expect(space.den).toBe("space");
      expect(space.painted).toBe(space.pictures);
      const cabin = await tap("cabin");
      expect(cabin.den).toBe("cabin");
      expect(cabin.painted).toBe(cabin.pictures);
      await expect(sheet.locator(".den-tile.is-use")).toHaveCount(1);
      await expect(sheet.locator('[data-den="cabin"]')).toHaveClass(/is-use/);
      // The party hasn't been told: the server still has the old den.
      expect(await page.evaluate(() => (window as any).__told)).not.toContain(
        "party-look",
      );
      // 3. The answers come: the server heard them in order, the stage
      // stays on the last, and the party is told now.
      await page.evaluate(async () => {
        const w = window as any;
        for (let i = 0; i < 3; i++) {
          w.__gate.open?.();
          w.__gate.open = null;
          await new Promise((r) => setTimeout(r, 60));
        }
      });
      await expect
        .poll(() =>
          page.evaluate(() => ((window as any).__denCalls ?? []).slice(-3)),
        )
        .toEqual([
          "/api/account/den:roof",
          "/api/account/den:space",
          "/api/account/den:cabin",
        ]);
      await expect
        .poll(() => page.evaluate(() => (window as any).__told))
        .toContain("party-look");
      expect(await shownDen(page)).toBe("cabin");
      await expect(sheet.locator('[data-den="cabin"]')).toHaveClass(/is-use/);
      // 4. Refused: back to the den the server has, and the sheet says so.
      await page.evaluate(() => ((window as any).__gate.refuse = true));
      const tree = await tap("tree");
      expect(tree.den).toBe("tree");
      await page.evaluate(() => (window as any).__gate.open?.());
      await expect(page.locator("#toast")).toContainText("Couldn't change");
      await expect.poll(() => shownDen(page)).toBe("cabin");
      await expect(sheet.locator('[data-den="cabin"]')).toHaveClass(/is-use/);
      await expect(sheet.locator('[data-den="tree"]')).not.toHaveClass(
        /is-use/,
      );
      // 5. Nothing was fetched for any of it: every den's pictures came in
      // behind the loading screen.
      expect(await page.evaluate(() => (window as any).__fetched)).toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test("the den picker opens on eight small pictures: nothing drawn whole, nothing fetched, the den behind it never stops", async ({
  browser,
}) => {
  // The owner (10 Dec): tapping the sofa made the den stutter as the picker
  // opened. Each tile drew its den whole: eight drawings, 2,237 elements
  // and every den's pictures decoded at once, one frame of 301 to 368 ms
  // at a quarter of a desktop's speed on every open. Now a tile is one
  // thumbnail (640×288, made by scripts/den-paint, loaded behind the
  // loading screen): 91 elements in the sheet, the longest frame 88 to
  // 150 ms on the same machine, where a frame at rest is about 55 ms.
  // Counted here, not timed.
  test.setTimeout(90_000);
  for (const size of [SIZES[0], SIZES[3]]) {
    const { context, page, errors } = await openAt(browser, size, {
      den: "club",
      owned: ["roof"],
    });
    try {
      await expect.poll(() => shownDen(page)).toBe("club");
      await expect.poll(() => denMoving(page)).toBeGreaterThan(0);
      const pieces = await denMoving(page);
      // The eight thumbnails come in behind the loading screen, which
      // waits for them within its caps: on a slow runner the last may land
      // just after it lifts.
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              (
                performance.getEntriesByType(
                  "resource",
                ) as PerformanceResourceTiming[]
              ).filter(
                (e) =>
                  e.initiatorType === "img" && /den-[a-z]+-thumb/.test(e.name),
              ).length,
          ),
        )
        .toBe(8);
      await page.waitForTimeout(300);
      await page.evaluate(() => {
        const w = window as any;
        w.__fetched = [] as string[];
        new PerformanceObserver((list) => {
          for (const e of list.getEntries())
            if (/lobby-dens\/painted\/|\/den-[^/]+\.webp/.test(e.name))
              w.__fetched.push(e.name);
        }).observe({ type: "resource" });
        w.__denSeen = { min: Infinity, reads: 0 };
        w.__denWatch = setInterval(() => {
          const n = document
            .getAnimations()
            .filter(
              (a) =>
                a.playState === "running" &&
                (
                  (a.effect as KeyframeEffect | null)?.target as Element | null
                )?.classList.contains("den-m"),
            ).length;
          w.__denSeen.min = Math.min(w.__denSeen.min, n);
          w.__denSeen.reads++;
        }, 50);
      });
      // In the tap's own task: the sheet with all eight pictures, loaded.
      const opened = await page.evaluate(() => {
        document.getElementById("hub-den")!.click();
        const sheet = document.getElementById("den-picker");
        const pictures = [
          ...(sheet?.querySelectorAll<HTMLImageElement>(".den-thumb > img") ??
            []),
        ];
        return {
          sheet: !!sheet,
          pictures: pictures.length,
          loaded: pictures.filter((p) => p.complete && p.naturalWidth === 640)
            .length,
          drawings: sheet?.querySelectorAll(".den-thumb svg").length,
          elements: sheet?.querySelectorAll("*").length ?? 0,
        };
      });
      expect(opened.sheet).toBe(true);
      expect(opened.pictures).toBe(8);
      expect(opened.loaded).toBe(8);
      expect(opened.drawings).toBe(0);
      // (2,237 when each tile held a den's whole drawing.)
      expect(opened.elements).toBeLessThan(200);
      await expect(page.locator("#den-picker")).toBeVisible();
      await page.waitForTimeout(800);
      // (At least three reads: a slow runner can hold the page that long.)
      await page.waitForFunction(() => (window as any).__denSeen.reads > 2);
      const seen = await page.evaluate(() => {
        const w = window as any;
        clearInterval(w.__denWatch);
        return { ...w.__denSeen, fetched: w.__fetched } as {
          min: number;
          reads: number;
          fetched: string[];
        };
      });
      expect(seen.min, "den pieces moving as the picker opens").toBe(pieces);
      expect(seen.fetched).toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test("every den's birds perch still", async ({ browser }) => {
  // The owner (8 Dec): "cho đứng yên luôn hết". The Beach Hut's gulls,
  // the Dojo's bird on the stone lantern, the Tree House's bluebird and
  // its sleeping owl (and the owl's dream bubbles) never move.
  test.setTimeout(90_000);
  for (const [den, birds] of [
    ["beach", ['[data-paint="gulls"]']],
    ["dojo", ['[data-paint="bird"]']],
    ["tree", ['[data-paint="bird"]']],
  ] as const) {
    const { context, page, errors } = await openAt(browser, SIZES[1], {
      den,
      owned: [den],
    });
    try {
      await expect.poll(() => shownDen(page)).toBe(den);
      for (const sel of birds) {
        const bird = page.locator(`#lobby-den ${sel}`).first();
        await expect(bird).toHaveCount(1);
        expect(
          await bird.evaluate((el) => !!el.closest(".den-m")),
          `${den} ${sel} moves`,
        ).toBe(false);
      }
      if (den === "tree") {
        // The owl in its knot hole (dens/tree.ts, about 1400..1484 by
        // 230..340): nothing that moves is drawn over it, its dream bubbles
        // included.
        await expect(page.locator("#lobby-den .den-zz")).toHaveCount(0);
        const overOwl = await page.evaluate(() => {
          // Each moving piece is a box of its own (docs/lobby-dens.md,
          // "Moving pieces, composited"): its place in drawing units.
          const svg = document.querySelector(
            "#lobby-den > svg",
          ) as SVGSVGElement;
          const toDrawing = svg.getScreenCTM()!.inverse();
          return [
            ...document.querySelectorAll<HTMLElement>("#lobby-den .den-m"),
          ]
            .map((el) => {
              const r = el.getBoundingClientRect();
              const a = new DOMPoint(r.left, r.top).matrixTransform(toDrawing);
              const b = new DOMPoint(r.right, r.bottom).matrixTransform(
                toDrawing,
              );
              return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y };
            })
            .filter(
              (b) =>
                b.x < 1484 &&
                b.x + b.width > 1400 &&
                b.y < 340 &&
                b.y + b.height > 230,
            ).length;
        });
        expect(overOwl).toBe(0);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test("the Treehouse's bluebird stands on its branch, the owl sits in its hole, and its lights glow", async ({
  browser,
}, info) => {
  // The owner (8 Dec): "ánh đèn đồ đang bị lỗi ánh sáng đen, chim ngoài cửa
  // sổ ko đậu đúng trên cây. Cú thì ko nằm trong lỗ cây". Checked in the
  // painted den's own pixels, as a player sees it.
  test.setTimeout(60_000);
  const { context, page, errors } = await openAt(browser, SIZES[3], {
    den: "tree",
    owned: ["tree"],
  });
  try {
    await expect.poll(() => shownDen(page)).toBe("tree");
    await expect(
      page.locator('#lobby-den [data-paint="bird"]'),
    ).toHaveAttribute("href", /./);
    // Every animation off, so each piece shows as drawn.
    await page.evaluate(() =>
      document.getAnimations().forEach((a) => a.cancel()),
    );

    /** A picture of the den's, read pixel by pixel in drawing units. */
    const opaque = (sel: string) =>
      page.evaluate(async (sel) => {
        const img = document.querySelector(sel) as SVGImageElement;
        const pic = new Image();
        pic.src = img.href.baseVal;
        await pic.decode();
        const cv = document.createElement("canvas");
        cv.width = pic.naturalWidth;
        cv.height = pic.naturalHeight;
        const c = cv.getContext("2d")!;
        c.drawImage(pic, 0, 0);
        const data = c.getImageData(0, 0, cv.width, cv.height).data;
        const x = img.x.baseVal.value,
          y = img.y.baseVal.value,
          k = img.width.baseVal.value / cv.width;
        // The lowest opaque row, and where along it the pixels are.
        for (let row = cv.height - 1; row >= 0; row--) {
          const xs: number[] = [];
          for (let col = 0; col < cv.width; col++)
            if (data[(row * cv.width + col) * 4 + 3] > 60) xs.push(col);
          if (xs.length)
            return {
              bottom: y + (row + 1) * k,
              x: x + ((xs[0] + xs[xs.length - 1]) / 2 + 0.5) * k,
            };
        }
        return null;
      }, sel);

    // 1. The bird's feet end on the branch's top half (the painted branch
    // is about 4 wide), never in the air or down past it.
    const feet = await opaque('#lobby-den [data-paint="bird"]');
    expect(feet).not.toBeNull();
    let lo = 0,
      hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      // x falls from the branch's start to its end.
      if (branchAt(mid).x > feet!.x) lo = mid;
      else hi = mid;
    }
    const line = branchAt(lo).y;
    expect(feet!.x).toBeLessThan(TREE_BRANCH[0][0]);
    expect(feet!.x).toBeGreaterThan(TREE_BRANCH[3][0]);
    expect(
      feet!.bottom - line,
      `feet end at y ${feet!.bottom.toFixed(1)}, the branch's middle at ${line.toFixed(1)}`,
    ).toBeLessThanOrEqual(1);
    expect(feet!.bottom - line).toBeGreaterThanOrEqual(-3);

    // 2. The owl inside its hole: just past the hole's edge, all round its
    // lower half, is the dark rim, never the owl's light feathers.
    const ring = await page.evaluate(async (H) => {
      const imgs = [
        ...document.querySelectorAll<SVGImageElement>("#lobby-den image"),
      ].filter((img) => {
        const x = img.x.baseVal.value,
          y = img.y.baseVal.value;
        return (
          !img.closest(".den-m") &&
          x <= H.cx - H.rx - 9 &&
          x + img.width.baseVal.value >= H.cx + H.rx + 9 &&
          y <= H.cy - H.ry - 9 &&
          y + img.height.baseVal.value >= H.cy + H.ry + 9
        );
      });
      // The last such picture is the one on top: the hollow's.
      const img = imgs[imgs.length - 1];
      if (!img) return null;
      const pic = new Image();
      pic.src = img.href.baseVal;
      await pic.decode();
      const cv = document.createElement("canvas");
      cv.width = pic.naturalWidth;
      cv.height = pic.naturalHeight;
      const c = cv.getContext("2d")!;
      c.drawImage(pic, 0, 0);
      const kx = cv.width / img.width.baseVal.value,
        ky = cv.height / img.height.baseVal.value;
      const out: { deg: number; lum: number }[] = [];
      for (let deg = 5; deg <= 175; deg += 5) {
        const a = (deg * Math.PI) / 180;
        // Just past the hole's edge, on the rim.
        const x = H.cx + Math.cos(a) * (H.rx + 2.5),
          y = H.cy + Math.sin(a) * (H.ry + 2.5);
        const p = c.getImageData(
          Math.round((x - img.x.baseVal.value) * kx),
          Math.round((y - img.y.baseVal.value) * ky),
          1,
          1,
        ).data;
        out.push({ deg, lum: 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2] });
      }
      return out;
    }, TREE_HOLLOW);
    expect(ring, "no picture holds the owl's hollow").not.toBeNull();
    // The rim is #6b4528 (luminance about 75, shaded either way); the owl is
    // #a7845f (about 136).
    for (const p of ring!)
      expect(p.lum, `the owl past its hole at ${p.deg}°`).toBeLessThan(105);

    // 3. Every string light and firefly jar glows: the wall right round it
    // is brighter than the wall farther out, never a dark halo.
    // Only the den shows for this picture (the cards and the bar stand
    // over some lights).
    await page.addStyleTag({
      content:
        "body * { visibility: hidden !important } #lobby-den, #lobby-den * { visibility: visible !important }",
    });
    const shot = await page.screenshot();
    // Every light the drawing has (a glow circle), wherever painting put it.
    const lights = [
      ...tree().matchAll(
        /<circle[^>]*cx="([\d.]+)" cy="([\d.]+)" r="(\d+)" fill="url\(#den-glow\)"/g,
      ),
    ]
      .map((m) => [Number(m[1]), Number(m[2]), Number(m[3])])
      // The room's lights, not the sun in the window's view (inside its
      // frame).
      .filter(
        ([x, y, r]) =>
          r >= 30 &&
          Math.hypot(
            x - (TREE_VIEW.x + TREE_VIEW.w / 2),
            y - (TREE_VIEW.y + TREE_VIEW.h / 2),
          ) >
            TREE_VIEW.w / 2 + 24,
      );
    expect(lights.length).toBeGreaterThanOrEqual(13);
    const halos = await page.evaluate(
      async ({ png, lights }) => {
        const pic = new Image();
        pic.src = `data:image/png;base64,${png}`;
        await pic.decode();
        const cv = document.createElement("canvas");
        cv.width = pic.naturalWidth;
        cv.height = pic.naturalHeight;
        const c = cv.getContext("2d")!;
        c.drawImage(pic, 0, 0);
        const scale = cv.width / innerWidth;
        const svg = document.querySelector("#lobby-den > svg") as SVGSVGElement;
        const m = svg.getScreenCTM()!;
        const lum = (x: number, y: number) => {
          const p = c.getImageData(
            Math.round(x * scale),
            Math.round(y * scale),
            1,
            1,
          ).data;
          return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
        };
        /** Mean luminance on a ring round a point, in drawing units. */
        const around = (cx: number, cy: number, r: number) => {
          let sum = 0,
            count = 0;
          for (let deg = 0; deg < 360; deg += 15) {
            const a = (deg * Math.PI) / 180;
            const p = new DOMPoint(
              cx + Math.cos(a) * r,
              cy + Math.sin(a) * r,
            ).matrixTransform(m);
            if (p.x < 0 || p.y < 0 || p.x >= innerWidth || p.y >= innerHeight)
              return null;
            sum += lum(p.x, p.y);
            count++;
          }
          return sum / count;
        };
        return lights
          .map(([cx, cy, r]) => ({
            at: [cx, cy],
            near: around(cx, cy, r * 0.6),
            far: around(cx, cy, r * 1.4),
          }))
          .filter((h) => h.near !== null && h.far !== null);
      },
      { png: shot.toString("base64"), lights },
    );
    expect(halos.length, "lights on screen").toBeGreaterThanOrEqual(6);
    for (const h of halos)
      expect(h.near!, `the light at ${h.at}`).toBeGreaterThan(h.far!);
    await snap(page, info, "lobby-den-tree-perch-owl-lights");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
