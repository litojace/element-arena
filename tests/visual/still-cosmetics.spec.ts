import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
import { shopServer } from "./shop-server";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const ME = "11111111-1111-4111-8111-111111111111";

/**
 * What a player owns never disappears (owner, 22 Dec 2026): at Low, where
 * the menus show a still fighter without the live rig, its Aura and its
 * skin's effects are two pictures in the same box, behind it and in front
 * (art/still-cosmetics.ts), on every stage, for you and your friends.
 */
test.use({
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  isMobile: true,
});

/** You and a friend in the Lobby, each with an Aura. */
async function dressedLobby(page: Page, graphics: "low" | "high") {
  await page.addInitScript(
    (level) => localStorage.setItem("ea-graphics", level),
    graphics,
  );
  await skipTour(page);
  await openLobby(page);
  await page.evaluate(
    (me) =>
      (window as any).__sock.fire("party", {
        code: "PARTYE",
        leader: me,
        members: [
          {
            id: me,
            name: "tester",
            character: "voltkit",
            look: { aura: "borealis-aura" },
            skin: { skin: "voltkit-goldmend", stage: 3 },
          },
          {
            id: "33333333-3333-4333-8333-333333333333",
            name: "Pal",
            character: "tidefin",
            look: { aura: "solar-aura" },
          },
        ],
      }),
    ME,
  );
}
/** The pictures in a still's box, back to front, each with a drawing. */
const layers = (page: Page, art: string) =>
  page.locator(`${art} > svg`).evaluate((svg) =>
    Array.from(svg.children)
      .filter((n) => n.matches("image[href]"))
      .map(
        (n) =>
          (n as SVGElement).dataset.stillFx?.replace(/^s\d+-/, "") ?? "fighter",
      ),
  );
const YOU = "#lobby-fighter-art",
  FRIEND = "#lobby-slot-0 .lobby-member-art";

test("at Low, you and a friend wear your Auras in the Lobby", async ({
  page,
}) => {
  await dressedLobby(page, "low");
  for (const art of [YOU, FRIEND])
    await expect
      .poll(() => layers(page, art), { timeout: 20_000 })
      .toEqual(["behind", "fighter", "front"]);
});

test("they are there as soon as graphics drop to Low in the Lobby", async ({
  page,
}) => {
  await dressedLobby(page, "high");
  await expect(page.locator(`${YOU}.is-ready`)).toHaveCount(1, {
    timeout: 30_000,
  });
  await page.evaluate(() => {
    localStorage.setItem("ea-graphics", "low");
    document.dispatchEvent(new Event("ea-graphics-change"));
  });
  for (const art of [YOU, FRIEND])
    await expect
      .poll(() => layers(page, art), { timeout: 20_000 })
      .toEqual(["behind", "fighter", "front"]);
});

/** Opens the Lobby at Low with an Aura on: what its fighter wore the first
 *  frame the loading curtain no longer covered it. */
async function wornAsCurtainLifts(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("ea-graphics", "low");
    const w = window as any;
    const look = () => {
      const art = document.querySelector("#lobby-fighter-art > svg");
      const curtain = document.getElementById("server-startup");
      if (
        !art ||
        document.getElementById("app-boot") ||
        (curtain && !curtain.classList.contains("is-leaving"))
      )
        return requestAnimationFrame(look);
      const worn = Array.from(art.querySelectorAll("image.still-fx"));
      w.__uncovered = {
        pictures: worn.length,
        painted: worn.filter((i) => i.hasAttribute("href")).length,
      };
    };
    requestAnimationFrame(look);
  });
  await shopServer(page, {
    owned: ["borealis-aura"],
    loadout: { aura: "borealis-aura" },
  });
  await skipTour(page);
  await openLobby(page);
  // The Lobby can be open a frame or more before the curtain is off it.
  const uncovered = await page.waitForFunction(
    () => (window as any).__uncovered,
  );
  return uncovered.jsonValue();
}

test("what you wear is painted before the loading curtain lifts", async ({
  page,
}) => {
  expect(await wornAsCurtainLifts(page)).toEqual({ pictures: 2, painted: 2 });
});

test("it is on a phone too busy starting to be idle", async ({ page }) => {
  // Such a phone left the queue waiting for an idle moment, and `toBlob`
  // (which waits for one too) seconds a picture: the curtain gave up first.
  await page.addInitScript(() => {
    const LATE_MS = 6_000;
    window.requestIdleCallback = (run) =>
      window.setTimeout(
        () => run({ didTimeout: true, timeRemaining: () => 0 }),
        LATE_MS,
      );
    const { toBlob } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.toBlob = function (...args) {
      setTimeout(() => toBlob.apply(this, args), LATE_MS);
    };
  });
  expect(await wornAsCurtainLifts(page)).toEqual({ pictures: 2, painted: 2 });
});

test("both pictures are made ready at the same time, before the curtain gives up", async ({
  page,
}) => {
  // Decoding is most of a picture's wait on a slow phone. One after the
  // other, two this slow outlast the curtain (SCENE_SETTLE_MS, 2.5 s).
  await page.addInitScript(() => {
    const DECODE_MS = 1_400;
    const { decode } = HTMLImageElement.prototype;
    HTMLImageElement.prototype.decode = async function () {
      if (this.src.startsWith("blob:"))
        await new Promise((r) => setTimeout(r, DECODE_MS));
      return decode.call(this);
    };
  });
  expect(await wornAsCurtainLifts(page)).toEqual({ pictures: 2, painted: 2 });
});

/** The browser fails to show the first `failures` PNGs the page makes (the
 *  fighter's own stage picture is an SVG); `__failures`: how many are left. */
const failsToDecode = (page: Page, failures: number) =>
  page.addInitScript((failures) => {
    const w = window as any;
    w.__failures = failures;
    const pngs = new Set<string>();
    const { createObjectURL } = URL;
    URL.createObjectURL = (blob: Blob) => {
      const url = createObjectURL.call(URL, blob);
      if (blob.type === "image/png") pngs.add(url);
      return url;
    };
    const { decode } = HTMLImageElement.prototype;
    HTMLImageElement.prototype.decode = async function () {
      if (pngs.has(this.src) && w.__failures-- > 0) {
        Object.defineProperty(this, "naturalWidth", { value: 0 });
        throw new DOMException("The source image cannot be decoded.");
      }
      return decode.call(this);
    };
  }, failures);

test("a picture the browser fails to show is painted again", async ({
  page,
}) => {
  // Both the first time, one the second.
  await failsToDecode(page, 3);
  expect(await wornAsCurtainLifts(page)).toEqual({ pictures: 2, painted: 2 });
});

test("a look it kept failing to show is tried anew when a stage shows it again", async ({
  page,
}) => {
  await failsToDecode(page, 1_000);
  expect(await wornAsCurtainLifts(page)).toEqual({ pictures: 2, painted: 0 });
  await page.evaluate(() => ((window as any).__failures = 0));
  for (const step of ["1", "-1"])
    await page
      .locator(`[data-lobby-step="${step}"]`)
      .evaluate((b) => (b as HTMLElement).click());
  await expect
    .poll(() => layers(page, YOU), { timeout: 20_000 })
    .toEqual(["behind", "fighter", "front"]);
});

test("swiping through the fighters at Low paints nothing until you stop", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  // Your own Aura, which every fighter you pick wears.
  await shopServer(page, {
    owned: ["borealis-aura"],
    loadout: { aura: "borealis-aura" },
  });
  await skipTour(page);
  await openLobby(page);
  await expect
    .poll(() => layers(page, YOU), { timeout: 20_000 })
    .toEqual(["behind", "fighter", "front"]);
  // The first fighter's Entrance and Victory may still be being painted ahead:
  // they wait for the swipes to end too, then what was begun is finished.
  const begun = await page.locator("image.still-fx:not([href])").count();
  await page.evaluate(() => {
    const made = ((window as any).__made = [] as number[]);
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (...args) {
      made.push(performance.now());
      return toBlob.apply(this, args);
    };
  });
  const swipes = await page.evaluate(async () => {
    const at: number[] = [];
    for (let i = 0; i < 6; i++) {
      at.push(performance.now());
      document.querySelector<HTMLElement>('[data-lobby-step="1"]')!.click();
      await new Promise((r) => setTimeout(r, 200));
    }
    return at;
  });
  await page.waitForTimeout(2500);
  const made: number[] = await page.evaluate(() => (window as any).__made);
  // Each picture against the swipe before it, not the last one: a slow
  // runner can pause between two swipes for longer than the game waits, and
  // the game may then paint the fighter it paused on (CI, 25 Dec).
  for (const at of made)
    expect(at - Math.max(...swipes.filter((s) => s <= at))).toBeGreaterThan(
      300,
    );
  // Only a fighter you stopped on: a picture behind it, one in front.
  const stops = swipes.filter((s, i) => (swipes[i + 1] ?? Infinity) - s > 300);
  expect(made.length).toBeLessThanOrEqual(2 * stops.length + begun);
  expect(made.filter((at) => at > swipes.at(-1)!).length).toBeGreaterThan(0);
});

test("no skin's effects, Aura, Entrance or Victory is cut by the picture's edge", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.route("**/still-cosmetics-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/still-cosmetics-page");
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  const found = await page.evaluate(async (root) => {
    const from = (path: string) => import(`/@fs${root}/${path}`);
    const paint = await from("apps/client/src/art/still-cosmetics-paint.ts");
    const piece = await from("apps/client/src/art/still-piece-paint.ts");
    const own = await from("apps/client/src/skins/still-skin-piece.ts");
    const { SKIN_ART, isMythicArt } = await from(
      "apps/client/src/skins/skin-art.ts",
    );
    const { CHARACTERS } = await from("packages/shared/src/index.ts");
    const { LOOK_ITEMS } = await from("packages/shared/src/shop.ts");
    const { RAID_COSMETICS } = await from("packages/shared/src/raid.ts");
    const { JOURNEY_ITEMS } = await from("packages/shared/src/journey.ts");
    const champions = Object.keys(CHARACTERS);
    const looks = [
      ...LOOK_ITEMS,
      ...Object.entries(RAID_COSMETICS).map(([id, c]) => ({
        id,
        slot: (c as { slot: string }).slot,
      })),
      ...JOURNEY_ITEMS,
    ] as { slot: string; id: string }[];
    const auras = looks.filter((i) => i.slot === "aura").map((i) => i.id);
    // Sparks fly at random: the same way each time here.
    let seed = 1;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const GROUNDS = ["voltkit", "wombolder", "shadopus"];
    const worn = [
      ...Object.keys(SKIN_ART).flatMap((skin) =>
        (isMythicArt(SKIN_ART[skin]) ? [1, 2, 3] : [1]).flatMap((stage) =>
          // Standing, and with its ultimate going off.
          [false, true].map((ultimate) => ({
            champion: champions.find((c) => skin.startsWith(`${c}-`)),
            skin: { skin, stage },
            ultimate,
          })),
        ),
      ),
      // Every Aura, on the champions with the widest and the lowest ground.
      ...auras.flatMap((aura) =>
        GROUNDS.map((champion) => ({
          champion,
          aura,
        })),
      ),
    ].filter((w) => w.champion);
    type Side = CanvasRenderingContext2D;
    const drawings = [
      ...worn.map((wearer) => ({
        name: JSON.stringify(wearer),
        must: "aura" in wearer,
        box: paint.boxOf(wearer),
        draw(behind: Side, front: Side) {
          for (const _ of paint.paintStillCosmetics(behind, front, wearer));
        },
      })),
      ...looks
        .filter((i) => i.slot === "entrance" || i.slot === "victory")
        .flatMap((look) =>
          GROUNDS.map((champion) => ({
            name: `${look.id} on ${champion}`,
            must: true,
            box: piece.PIECE_BOX,
            draw: (behind: Side, front: Side) =>
              piece.paintStillPiece(behind, front, look, champion),
          })),
        ),
      // What the Legendary skins bring themselves.
      ...Object.keys(SKIN_ART).flatMap((skin) =>
        (["entrance", "victory"] as const)
          .filter((slot) => own.stillSkinPiece(slot, skin))
          .map((slot) => ({
            name: `${skin}'s own ${slot}`,
            must: true,
            box: piece.PIECE_BOX,
            draw: (behind: Side, front: Side) =>
              piece.paintStillPiece(
                behind,
                front,
                { slot, skin },
                champions.find((c) => skin.startsWith(`${c}-`)),
              ),
          })),
      ),
    ];
    // Painted with room all round, one pixel per art unit, and measured.
    const M = 60;
    const both = [0, 1].map(() =>
      document
        .createElement("canvas")
        .getContext("2d", { willReadFrequently: true })!,
    );
    let worst = "",
      reach = -Infinity,
      drawn = 0;
    const blank: string[] = [];
    for (const { name, must, box, draw } of drawings) {
      const { x, y, w, h } = box;
      for (const c of both) {
        // (A new size clears it.)
        c.canvas.width = w + 2 * M;
        c.canvas.height = h + 2 * M;
        c.setTransform(1, 0, 0, 1, M - x, M - y);
      }
      draw(both[0], both[1]);
      let past = -Infinity;
      for (const c of both) {
        const d = c.getImageData(0, 0, w + 2 * M, h + 2 * M).data;
        for (let i = 3; i < d.length; i += 4) {
          if (d[i] < 8) continue;
          const px = ((i - 3) / 4) % (w + 2 * M),
            py = Math.floor((i - 3) / 4 / (w + 2 * M));
          past = Math.max(past, M - px, M - py, px + 1 - M - w, py + 1 - M - h);
        }
      }
      if (past > -Infinity) drawn++;
      else if (must) blank.push(name);
      if (past > reach) {
        reach = past;
        worst = name;
      }
    }
    return { reach, worst, drawn, all: drawings.length, blank };
  }, ROOT);
  console.log(JSON.stringify(found));
  expect(found.blank).toEqual([]);
  expect(found.drawn).toBeGreaterThan(found.all / 2);
  expect(found.reach, found.worst).toBeLessThan(0);
});
