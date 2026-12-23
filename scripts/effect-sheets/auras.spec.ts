/**
 * The Shop's auras worn (README.md, "Auras"): in a match on COURT at three
 * moments, in the Lobby, on the Shop's stage and on its card. ONLY picks some;
 * SHOTS=match,lobby,shop,wardrobe,plaza picks where (the Plaza: seven players at
 * once, or ALONE=1 for CHAMPION with one aura at a time).
 * SHOTS=wearers: each of WEARERS (champion or champion:skin) in a match from
 * the front, the side and the back. CHAMPION and PET=<pet skin> pick
 * who stands in the menus.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { openLobby, openPlaza } from "../../tests/visual/helpers";
import { shopServer, taking } from "../../tests/visual/shop-server";
import { clearLane, FPS, onPage, openMatch, seat, step } from "./stage";

const OUT = resolve(process.env.OUT ?? "aura-sheets");
const COURT = process.env.COURT ?? "classic";
const CHAMPION = process.env.CHAMPION ?? "voltkit";
const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);
const SHOTS = (process.env.SHOTS ?? "match").split(",");
const WEARERS = (process.env.WEARERS ?? "voltkit").split(",");
const VIEW = {
  width: Number(process.env.WIDTH) || 844,
  height: Number(process.env.HEIGHT) || 390,
};
/** Seconds after the match has come to rest. */
const MOMENTS = [0, 0.8, 1.6];
/** The crop round the feet, in world units. */
const CROP = { left: 62, up: 98, width: 124, height: 134 };
/** Where a match's three fighters stand from the first. */
const SPOTS = [0, 125, 250];

const auras = LOOK_ITEMS.filter((i) => i.slot === "aura")
  .map((i) => i.id)
  .filter((id) => !ONLY.length || ONLY.includes(id));

const seatId = (i: number) => (i ? `f${i}` : "me");
/** A picture round the `i`th fighter's feet. */
async function snapAt(page: Page, i: number, name: string) {
  const p = await onPage(page, seatId(i));
  await page.screenshot({
    path: join(OUT, `${name}.png`),
    animations: "allow",
    clip: {
      x: p.x - CROP.left * p.unit,
      y: p.y - CROP.up * p.unitY,
      width: CROP.width * p.unit,
      height: CROP.height * p.unitY,
    },
  });
}

test.beforeAll(() => void mkdirSync(OUT, { recursive: true }));

if (SHOTS.includes("match"))
  for (let n = 0; n < auras.length; n += SPOTS.length) {
    const trio = auras.slice(n, n + SPOTS.length);
    test(`match: ${trio.join(", ")}`, async ({ browser }) => {
      const page = await openMatch(browser);
      await seat(
        page,
        trio.map((aura, i) => ({
          id: seatId(i),
          champion: CHAMPION,
          dx: SPOTS[i],
          dy: 0,
          facing: "front",
          look: { aura },
        })),
        { court: COURT, at: clearLane(COURT, SPOTS[2]) },
      );
      let frame = 0;
      for (const at of MOMENTS) {
        const to = Math.round(at * FPS);
        await step(page, to - frame);
        frame = to;
        for (const [i, id] of trio.entries()) {
          await snapAt(page, i, `aura__${id}__${at.toFixed(2)}`);
        }
      }
      await page.context().close();
    });
  }

if (SHOTS.includes("wearers"))
  for (const id of auras)
    for (const wearer of WEARERS)
      test(`${id} on ${wearer}`, async ({ browser }) => {
        const [champion, skin] = wearer.split(":");
        const page = await openMatch(browser);
        const ways = ["front", "left", "back"] as const;
        await seat(
          page,
          ways.map((facing, i) => ({
            id: seatId(i),
            champion,
            skin,
            dx: SPOTS[i],
            dy: 0,
            facing,
            look: { aura: id },
          })),
          { court: COURT, at: clearLane(COURT, SPOTS[2]) },
        );
        for (const [i, way] of ways.entries())
          await snapAt(page, i, `worn__${id}__${skin ?? champion}__${way}`);
        await page.context().close();
      });

/** How each menu is reached from the Lobby, with the aura `id` on its stage. */
const MENUS: Record<string, (page: Page, id: string) => Promise<void>> = {
  lobby: async () => {},
  wardrobe: async (page) => {
    await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
    await page.click('[data-fit-slot="aura"]');
  },
  shop: async (page, id) => {
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await page.click("[data-ui-section=collections]");
    const { collection } = LOOK_ITEMS.find((i) => i.id === id)!;
    await page.click(`[data-fit-collection=${collection}]`);
    await page.click(`.fit-room [data-ui-item="${id}"]`);
  },
};
for (const [where, open] of Object.entries(MENUS).filter(([w]) =>
  SHOTS.includes(w),
))
  for (const id of auras)
    test(`${where}: ${id}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: VIEW,
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await shopServer(page, {
        owned: [id],
        cleared: [CHAMPION],
        loadout: { aura: id },
        ...(process.env.PET ? taking(process.env.PET) : {}),
      });
      await page.addInitScript(
        (id) => localStorage.setItem("arena-featured-fighter", id),
        CHAMPION,
      );
      await openLobby(page);
      await open(page, id);
      await page.waitForTimeout(2500);
      await page.screenshot({
        path: join(OUT, `${where}__${id}__${VIEW.width}x${VIEW.height}.png`),
        animations: "allow",
      });
      await context.close();
    });

/** Where the others stand in the Plaza, from you: `[x, y]` in its units, clear
 *  of the jump pads, the lamps and the map. */
const CROWD = [
  [-70, -5],
  [70, -5],
  [-55, 70],
  [55, 70],
  [0, 100],
  [-130, -100],
  [130, -100],
];
/** How many stand there at once. */
const PLAYERS = process.env.ALONE ? 1 : CROWD.length;
if (SHOTS.includes("plaza"))
  for (let n = 0; n < auras.length; n += PLAYERS) {
    const group = auras.slice(n, n + PLAYERS),
      name = PLAYERS === 1 ? group[0] : n / PLAYERS + 1;
    test(`plaza: ${group.join(", ")}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: VIEW,
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await openPlaza(page);
      await page.evaluate(
        ({ group, spots, champions }) => {
          const world = (window as any).__plazaWorld,
            me = world.bodyOf("local");
          group.forEach((aura, i) => {
            const key = `worn-${i}`;
            world.join(key, `acct-${key}`, {
              name: aura.replace("-aura", ""),
              title: null,
              titleColor: null,
              level: 3,
              character: champions[i % champions.length],
              skin: null,
              look: { aura },
            });
            Object.assign(world.bodyOf(key), {
              x: me.x + spots[i][0],
              y: me.y + spots[i][1],
            });
          });
        },
        { group, spots: CROWD, champions: [CHAMPION, "wombolder", "glacelle"] },
      );
      await page.waitForTimeout(4000);
      await page.screenshot({
        path: join(OUT, `plaza__${name}__${VIEW.width}.png`),
        animations: "allow",
      });
      await context.close();
    });
  }
