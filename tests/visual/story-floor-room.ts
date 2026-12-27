/** A floor game of the finale, or a stage with somebody to look after, in the real battle scene, for its specs. */
import { expect, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

export interface FloorRoom {
  scene: "shy" | "octave" | "tussle" | "pound";
  /** First Tussle's last page isn't read yet: the press will open it. */
  lastPage?: boolean;
}
/**
 * Open one on the harness's story room (harness/story-floor-demo.ts), in
 * play: `window.__floor` runs it. Gives the page's errors.
 */
export async function openFloorRoom(
  page: Page,
  size: { lang: Locale; island?: boolean },
  { scene, lastPage = false }: FloorRoom,
) {
  await page.addInitScript(
    ([lang, read]) => {
      localStorage.setItem("ea-locale", lang);
      if (!localStorage.getItem("ea-story-comics-read"))
        localStorage.setItem("ea-story-comics-read", JSON.stringify(read));
    },
    [size.lang, lastPage ? [] : ["c8.bump"]] as const,
  );
  await exposeBattleGame(page, "__floorGame");
  const errors = await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("raid", { boss: "grumblecrag" });
    // The harness starts the raid already in play, where the server
    // refuses the Lobby fighter the client sends on entering ("browse").
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "browse" ? { ok: true } : reply(ev, data);
  });
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate(async (scene) => {
    const w = window as any;
    const demo = await import("/story-floor-demo.ts");
    w.__floor = demo.createFloorDemo(
      (w.__raidArena?.serial ?? 0) + 1000,
      "voltkit",
      false,
      scene,
    );
    w.__floor.snapshot();
  }, scene);
  if (lastPage)
    await expect
      .poll(
        () =>
          page.evaluate(async () =>
            (await import("/story-floor-demo.ts" as string)).lastPageMade(),
          ),
        { timeout: 60_000 },
      )
      .toBe(true);
  return errors;
}

/** What the room has made and fetched so far: none of it in the fight. */
export const madeAndFetched = (page: Page) =>
  page.evaluate(() => ({
    textures: Object.keys((window as any).__floorGame.textures.list)
      // A floating number ("-1") is a label's own canvas, as in every fight.
      .filter((key) => !/^[0-9a-f-]{36}$/.test(key))
      .sort(),
    fetched: performance
      .getEntriesByType("resource")
      .map((entry) => entry.name)
      .filter((name) => /\.(webp|png|svg|mp3|ogg|m4a|wav)(\?|$)/.test(name)),
  }));

/**
 * The same, once the harness's own raid, open before this room, has stopped
 * making its fighters: nothing new for a second and a half.
 */
export async function onceQuiet(page: Page) {
  let was = await madeAndFetched(page);
  await expect
    .poll(
      async () => {
        const now = await madeAndFetched(page);
        const same =
          now.textures.length === was.textures.length &&
          now.fetched.length === was.fetched.length;
        was = now;
        return same;
      },
      { intervals: [1500], timeout: 45_000 },
    )
    .toBe(true);
  return was;
}
