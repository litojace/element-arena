import { expect, type Page } from "@playwright/test";
import { ARENA_WAIT_TOTAL_MAX_MS } from "../../apps/client/src/arena-wait";
import { PICTURE_TOTAL_MS } from "../../apps/client/src/art/picture-download";
import type { Locale } from "../../apps/client/src/i18n/all";
import { openHub, pushUntilBattle } from "./helpers";

/** A story stage's briefing, from its real room (harness/story-stage-room.ts). */
export async function openStageRoom(
  page: Page,
  stageId: string,
  lang: Locale,
  /** Before the briefing draws a word. */
  ready: () => Promise<void> = async () => {},
) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  const errors = await openHub(page);
  await ready();
  await page.evaluate(
    async ([path, id]) => {
      const w = window as any;
      w.__stage = (await import(/* @vite-ignore */ path!)).stageSnapshots(id);
      w.__room("pvp", { mode: "duel", phase: "briefing" });
      w.__snap = { ...w.__stage.briefing, code: w.__snap.code };
      const reply = w.__reply;
      w.__reply = (ev: string, data: unknown) =>
        ev === "story-stage"
          ? { ok: true, id: "me", token: "t", code: w.__snap.code }
          : reply(ev, data);
    },
    ["/story-stage-room.ts", stageId],
  );
  await expect
    .poll(() => page.evaluate(() => !!(window as any).__storyStage))
    .toBe(true);
  await page.evaluate((id) => (window as any).__storyStage.start(id), stageId);
  // A Keeper's arena and its boss took over 60 s to show on a slow CI runner
  // (chapter 2's, 27 Dec), with the next try through.
  await pushUntilBattle(page, { courtWithin: 120_000 });
  return errors;
}

/** The module that holds "I'm ready" back: the same one the page runs. */
const RENDERER = new URL(
  "../../apps/client/src/battle/battle-renderer.ts",
  import.meta.url,
).pathname;

/**
 * The briefing is done loading: "I'm ready" can be pressed, and a Reveal's
 * cards have turned over (it draws itself again until then). Waits as long as
 * the game itself may hold the button: until there is a court, whose pictures
 * may take PICTURE_TOTAL_MS, and ARENA_WAIT_TOTAL_MAX_MS for the rest
 * (arena-wait.ts). 20 s was less than four fighters' art takes on CI's
 * renderer (27 Dec), and 70 s less than chapter 2's whole load (2 Jan 2027).
 * When it stays shut, the failure says how far the load was.
 */
export async function briefingReady(page: Page) {
  await expect
    .poll(
      () =>
        page.evaluate(async (renderer) => {
          const button = document.querySelector<HTMLElement>(
            "#instructions-ready, #raid-instructions",
          );
          const state = button?.dataset.readyState ?? "no button";
          if (state === "ready") return state;
          const { arenaWait } = await import(/* @vite-ignore */ renderer);
          const court = document.getElementById("game")?.dataset.ground;
          return `${state}, court: ${court ?? "none yet"}, ${JSON.stringify(arenaWait)}`;
        }, `/@fs${RENDERER}`),
      {
        message: "the briefing's button opens",
        timeout: PICTURE_TOTAL_MS + ARENA_WAIT_TOTAL_MAX_MS,
      },
    )
    .toBe("ready");
}
