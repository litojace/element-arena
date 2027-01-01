import { expect, test, type Page } from "@playwright/test";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import type { Locale } from "../../apps/client/src/i18n/all";
import { DOUBLE_TAP_MS } from "../../apps/client/src/story/press-guard";
import { exposeBattleGame, settle, snap } from "./helpers";
import { briefingReady, openStageRoom } from "./story-stage-open";

/*
 * "I'm ready" can be tapped while this device still loads: the tap is kept,
 * and told to the room once, when everything is in (battle/kept-ready.ts).
 * In the new briefing (a Keeper's stage) and in the Reveal (a plain stage).
 */
const BUTTONS = [
  { stage: "c1-t8", at: "#raid-instructions" },
  { stage: "c1-t2", at: "#instructions-ready" },
] as const;

/** A briefing whose fighters are not in until `load(page, true)`. */
async function heldBriefing(page: Page, stage: string, lang: Locale) {
  await exposeBattleGame(page, "__bg");
  const errors = await openStageRoom(page, stage, lang);
  await briefingReady(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__told = 0;
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) => {
      if (ev !== "instructions-ready") return reply(ev, data);
      w.__told++;
      return { ok: true };
    };
    const scene = w.__bg.scene.getScene("arena");
    w.__held = true;
    const { fightersReady, loadMark, fighterProgress } = scene;
    scene.fightersReady = (s: unknown) =>
      !w.__held && fightersReady.call(scene, s);
    // Something keeps coming in, so the wait doesn't give up.
    scene.loadMark = (s: unknown) =>
      w.__held ? String(performance.now()) : loadMark.call(scene, s);
    scene.fighterProgress = (s: unknown) =>
      w.__held ? { ready: 2, total: 5 } : fighterProgress.call(scene, s);
  });
  await push(page);
  // The panel's friends have walked in, for the pictures.
  await page.waitForTimeout(1500);
  return errors;
}
const push = (page: Page) => page.evaluate(() => (window as any).__push());
const load = (page: Page) =>
  page.evaluate(() => {
    (window as any).__held = false;
    for (let i = 0; i < 5; i++) (window as any).__push();
  });
/** Everyone else has said ready, or nobody has. */
const others = (page: Page, ready: boolean) =>
  page.evaluate((ready) => {
    const w = window as any;
    w.__snap.instructionsReady = ready
      ? w.__snap.players
          .map((p: any) => p.id)
          .filter((id: string) => id !== "me")
      : [];
    w.__push();
  }, ready);
const told = (page: Page) =>
  page.evaluate(() => (window as any).__told as number);

for (const { stage, at } of BUTTONS) {
  test(`a tap while loading is kept, and told once when loaded (${at})`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 852, height: 393 });
    const errors = await heldBriefing(page, stage, "en");
    const button = page.locator(at);
    const is = (state: string) =>
      expect(button).toHaveAttribute("data-ready-state", state);
    await is("loading");
    await settle(page);
    await snap(page, info, `kept-ready-${stage}-1-loading`);
    await button.click();
    await is("kept");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    // Cream with the pointer still on it.
    await expect(button).toHaveCSS("filter", "none");
    await snap(page, info, `kept-ready-${stage}-2-kept`);
    // A second tap takes it back, a third keeps it again.
    for (const state of ["loading", "kept"]) {
      await page.waitForTimeout(DOUBLE_TAP_MS + 50);
      await button.click();
      await is(state);
    }
    await push(page);
    expect(await told(page), "told while it still loads").toBe(0);
    await load(page);
    await expect.poll(() => told(page)).toBe(1);
    await push(page);
    expect(await told(page), "told once").toBe(1);
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.instructionsReady = ["me"];
      w.__push();
    });
    await is("sent");
    await expect(button).toBeDisabled();
    await snap(page, info, `kept-ready-${stage}-4-sent`);
    expect(errors).toEqual([]);
  });

  test(`nobody taps: loaded, it waits for the press (${at})`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 852, height: 393 });
    await heldBriefing(page, stage, "en");
    await load(page);
    const button = page.locator(at);
    await expect(button).toHaveAttribute("data-ready-state", "ready");
    await settle(page);
    await snap(page, info, `kept-ready-${stage}-3-ready`);
    expect(await told(page)).toBe(0);
    await button.click();
    await expect.poll(() => told(page)).toBe(1);
  });
}

for (const { id: lang } of LOCALES)
  test(`the words of each state fit the smallest phone's button (${lang})`, async ({
    browser,
  }, info) => {
    const page = await browser.newPage({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    for (const { stage, at } of BUTTONS) {
      await heldBriefing(page, stage, lang);
      const button = page.locator(at);
      await settle(page);
      for (const state of ["loading", "kept", "kept-others"] as const) {
        if (state === "kept") {
          await others(page, true);
          await button.click();
        }
        if (state === "kept-others") await others(page, false);
        await expect(button).toHaveAttribute(
          "data-ready-state",
          state === "loading" ? "loading" : "kept",
        );
        // Alone it starts; with others still to say so, it only says ready.
        if (state !== "loading")
          await expect(
            page.locator(".ready-note, .rv-load span"),
          ).toContainText(
            MESSAGES[lang][
              state === "kept"
                ? "raid.brief.keptNote"
                : "raid.brief.keptNoteOthers"
            ],
          );
        await snap(page, info, `kept-ready-${stage}-${lang}-${state}`);
        const room = await button.evaluate((b) => {
          const whole = b.getBoundingClientRect();
          // The Reveal's button is its own label; the briefing's has parts.
          const parts = [...b.querySelectorAll("span, .ready-note")];
          const shown = [
            ...b.querySelectorAll(":scope > svg, .ready-note, .ready-bar"),
          ].filter((e) => getComputedStyle(e).display !== "none");
          const words = (parts.length ? parts : [b]).map((e) => {
            const range = document.createRange();
            range.selectNodeContents(e);
            return range.getBoundingClientRect();
          });
          const label = words[0]!;
          const bottom = Math.max(...words.map((w) => w.bottom));
          const bar = shown.find((e) => e.matches(".ready-bar"));
          const icon = shown.find((e) => e.matches("svg"));
          const at = icon?.getBoundingClientRect();
          return {
            height: whole.height,
            sides: Math.min(
              ...words.flatMap((w) => [
                w.left - whole.left,
                whole.right - w.right,
              ]),
            ),
            above: label.top - whole.top,
            overBar:
              (bar ? bar.getBoundingClientRect().top : whole.bottom) - bottom,
            iconOffLine: at
              ? Math.abs((at.top + at.bottom - label.top - label.bottom) / 2)
              : 0,
          };
        });
        const where = `${stage} ${lang} ${state}`;
        expect(room.height, where).toBeGreaterThanOrEqual(44);
        expect(room.sides, `${where}: beside`).toBeGreaterThanOrEqual(10);
        expect(room.above, `${where}: above`).toBeGreaterThanOrEqual(0);
        expect(room.overBar, `${where}: over the bar`).toBeGreaterThanOrEqual(
          0,
        );
        expect(room.iconOffLine, `${where}: its icon`).toBeLessThan(4);
      }
      await page.goto("about:blank");
    }
    await page.close();
  });
