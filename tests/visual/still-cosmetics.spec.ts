import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";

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

test("no skin's effects or Aura are cut by the picture's edge", async ({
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
    const { STAGE_PICTURE_ROOM: room } = await from(
      "apps/client/src/art/stage-picture.ts",
    );
    const { RIG_FRAME } = await from("apps/client/src/fighter-selection.ts");
    const { SKIN_ART, isMythicArt } = await from(
      "apps/client/src/skins/skin-art.ts",
    );
    const { CHARACTERS } = await from("packages/shared/src/index.ts");
    const { LOOK_ITEMS } = await from("packages/shared/src/shop.ts");
    const { RAID_COSMETICS } = await from("packages/shared/src/raid.ts");
    const { JOURNEY_ITEMS } = await from("packages/shared/src/journey.ts");
    const champions = Object.keys(CHARACTERS);
    const auras = [
      ...LOOK_ITEMS,
      ...Object.entries(RAID_COSMETICS).map(([id, c]) => ({
        id,
        slot: (c as { slot: string }).slot,
      })),
      ...JOURNEY_ITEMS,
    ]
      .filter((i: { slot: string }) => i.slot === "aura")
      .map((i: { id: string }) => i.id);
    const wearers = [
      ...Object.keys(SKIN_ART).flatMap((skin) =>
        (isMythicArt(SKIN_ART[skin]) ? [1, 2, 3] : [1]).map((stage) => ({
          champion: champions.find((c) => skin.startsWith(`${c}-`)),
          skin: { skin, stage },
        })),
      ),
      // Every Aura, on the champions with the widest and the lowest ground.
      ...auras.flatMap((aura) =>
        ["voltkit", "wombolder", "shadopus"].map((champion) => ({
          champion,
          aura,
        })),
      ),
    ].filter((w) => w.champion);
    const [x, y, w, h] = RIG_FRAME.split(" ").map(Number);
    // Painted with twice the room, one pixel per art unit, and measured.
    const M = 2 * room;
    const side = () => {
      const canvas = document.createElement("canvas");
      canvas.width = w + 2 * M;
      canvas.height = h + 2 * M;
      return canvas.getContext("2d", { willReadFrequently: true })!;
    };
    const both = [side(), side()];
    let worst = "",
      reach = -Infinity,
      drawn = 0;
    const blankAuras: string[] = [];
    for (const wearer of wearers) {
      for (const c of both) {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, w + 2 * M, h + 2 * M);
        c.setTransform(1, 0, 0, 1, M - x, M - y);
      }
      paint.paintStillCosmetics(both[0], both[1], wearer);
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
      else if ("aura" in wearer) blankAuras.push(wearer.aura);
      if (past > reach) {
        reach = past;
        worst = JSON.stringify(wearer);
      }
    }
    return { room, reach, worst, drawn, all: wearers.length, blankAuras };
  }, ROOT);
  console.log(JSON.stringify(found));
  expect(found.blankAuras).toEqual([]);
  expect(found.drawn).toBeGreaterThan(found.all / 2);
  expect(found.reach, found.worst).toBeLessThan(found.room);
});
