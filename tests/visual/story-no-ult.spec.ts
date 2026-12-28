import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import es from "../../apps/client/src/i18n/areas/story/es";
import vi from "../../apps/client/src/i18n/areas/story/vi";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * A story stage without ultimates (chapter 1's T2, "Don't Wake the
 * Mountain": story/story-rules.ts): started through the dev way in
 * (story/story-stage-dev.ts; the room names its stage in every snapshot,
 * `story`), its ultimate button wears a hush mark, on a
 * desktop's skill row and a phone's touch buttons; any other room's
 * doesn't. The harness's four-way room stands in for the stage's.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];

/** The rule's words on the button (i18n/areas/story, story.rule.noUltimate). */
/** What the ultimate button says of the rule, from the game's own words. */
const RULE = {
  es: es["story.rule.noUltimate"],
  vi: vi["story.rule.noUltimate"],
};

/** A four-way fight, entered as the story stage `stageId`. */
async function openStage(
  page: Page,
  size: (typeof SIZES)[number],
  lang: Locale,
  stageId: string,
) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await exposeBattleGame(page, "__noUltGame");
  const errors = await openHub(page);
  await page.evaluate((stageId) => {
    const w = window as any;
    w.__room("pvp", { mode: "ffa", phase: "playing" });
    // As the server: the stage's room, like any room's seat, whose every
    // snapshot names its stage and the rules shown (storySnapshot).
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "story-stage"
        ? { ok: true, id: "me", token: "t", code: w.__snap.code }
        : reply(ev, data);
    w.__snap.story = {
      stageId,
      encore: false,
      ...(stageId === "c1-t2" ? { noUltimate: true } : {}),
    };
  }, stageId);
  await expect
    .poll(() => page.evaluate(() => !!(window as any).__storyStage))
    .toBe(true);
  const reply = await page.evaluate(
    (id) => (window as any).__storyStage.start(id),
    stageId,
  );
  expect(reply).toMatchObject({ ok: true });
  await pushUntilBattle(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.waitForTimeout(300);
  return errors;
}

/** The ultimate button on screen, and its hush mark if it has one. */
function mark(page: Page, phone: boolean) {
  return page.evaluate((phone) => {
    const button = document.querySelector<HTMLElement>(
      phone ? ".touch-buttons button.touch-ultimate" : "#ability-3",
    );
    if (!button) return null;
    const after = getComputedStyle(button, "::after");
    const b = button.getBoundingClientRect();
    return {
      hushed: document.body.classList.contains("story-no-ult"),
      content: after.content,
      size: [after.width, after.height],
      // The mark sits inside the button (nothing of it cut off).
      inside: (() => {
        const r = button.getBoundingClientRect(),
          cs = getComputedStyle(button);
        return { position: cs.position, overflow: cs.overflow, w: r.width };
      })(),
      button: { left: b.left, top: b.top, right: b.right, bottom: b.bottom },
    };
  }, phone);
}

for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`T2's ultimate button wears a hush mark (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      test.setTimeout(180_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        const errors = await openStage(page, size, lang, "c1-t2");
        const m = await mark(page, size.phone);
        expect(m).toMatchObject({
          hushed: true,
          content: '""',
          size: ["22px", "22px"],
        });
        // A computer's button says why, in your language.
        if (!size.phone)
          expect(await page.getAttribute("#ability-3", "aria-label")).toContain(
            RULE[lang],
          );
        await snap(page, info, `story-no-ult-${lang}-${size.name}`);
        // Zoomed in on the button, for its mark (CLAUDE.md, rule 11).
        const b = m!.button;
        await page.screenshot({
          path: info.outputPath(`story-no-ult-button-${lang}-${size.name}.png`),
          clip: {
            x: Math.max(0, b.left - 6),
            y: Math.max(0, b.top - 6),
            width: b.right - b.left + 12,
            height: b.bottom - b.top + 12,
          },
        });
        if (process.env.VISUAL_SHOTS)
          await page.screenshot({
            path: `${process.env.VISUAL_SHOTS}/story-no-ult-button-${lang}-${size.name}.png`,
            clip: {
              x: Math.max(0, b.left - 6),
              y: Math.max(0, b.top - 6),
              width: b.right - b.left + 12,
              height: b.bottom - b.top + 12,
            },
          });
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

test("another stage's ultimate button has no hush mark", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    // T1 (a duel) has ultimates: no mark.
    const errors = await openStage(page, SIZES[1], "en", "c1-t1");
    const m = await mark(page, true);
    expect(m?.hushed).toBe(false);
    expect(m?.content).toBe("none");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// A page reloaded in T2's room: the client has started no stage itself,
// and the snapshot alone (`story`) still marks the button.
test("T2's hush mark comes back with the snapshot after a reload", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("ea-locale", "en"));
    await exposeBattleGame(page, "__noUltGame");
    const errors = await openHub(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__room("pvp", { mode: "ffa", phase: "playing" });
      w.__snap.story = { stageId: "c1-t2", encore: false, noUltimate: true };
    });
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    expect(await mark(page, true)).toMatchObject({ hushed: true });
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
