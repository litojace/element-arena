import { expect, type Page } from "@playwright/test";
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
  await pushUntilBattle(page);
  return errors;
}
