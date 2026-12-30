/**
 * The golden blessings on the card choice between floors: after a zone's
 * elite (three of them), and one among the ordinary cards that completes a
 * pair. The room is a real climb (harness/rooms.ts); only the hands and the
 * cards on offer are set, so every thing and pair is looked at.
 */
import { expect, test, type Page } from "@playwright/test";
import { drawnSpireItems } from "../../packages/shared/src/spire-items";
import {
  askReducedMotion,
  box,
  createRoom,
  exposeBattleGame,
  inside,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { withRecord } from "./spire-record";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

const SIZES = [
  { name: "667", width: 667, height: 375, phone: true },
  { name: "844", width: 844, height: 390, phone: true },
  { name: "852-island", width: 852, height: 393, phone: true, inset: ISLAND },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
const DEALS = {
  // The elite's gift; the first completes a pair, the others don't yet.
  elite: {
    offer: ["overflow", "dancer", "domino"],
    hand: { harvest: 2, keen: 1 },
  },
  "elite-2": {
    offer: ["streak", "finish", "buddy"],
    hand: { surge: 1, focus: 1 },
  },
  // One among ordinary cards, and an ordinary card that completes a pair.
  mixed: { offer: ["wake", "streak", "keen"], hand: { dancer: 1, keen: 2 } },
};

async function cards(page: Page, deal: (typeof DEALS)[keyof typeof DEALS]) {
  await page.evaluate(({ offer, hand }) => {
    const w = window as any;
    const spire = w.__spireArena.raid.spire;
    spire.offers.me = offer;
    spire.blessings.me = hand;
    w.__spireArena.deadline = w.__spireArena.time + 20;
    w.__spireStep(0.04);
  }, deal);
  await expect(page.locator(".is-spire .choice-card")).toHaveCount(3);
  await settle(page);
}

for (const size of SIZES)
  for (const lang of size.name === "667"
    ? ["en", "vi", "es", "zh-Hans", "ja", "ko"]
    : ["en", "vi"])
    test(`golden blessing cards at ${size.name} in ${lang}`, async ({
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
        await page.addInitScript(
          (id) => localStorage.setItem("ea-locale", id),
          lang,
        );
        // Under the cards: what floor 10 gives (spire/prize/next.ts).
        await withRecord(page, 5);
        const errors = await openHub(page);
        if (size.inset) await setInsets(page, size.inset);
        await page.evaluate(() =>
          (window as any).__room("spire", { floor: 6, stage: "intermission" }),
        );
        await openPlayPanel(page);
        await createRoom(page);
        await pushUntilBattle(page, { court: false });
        for (const [name, deal] of Object.entries(DEALS)) {
          await cards(page, deal);
          await snap(page, info, `rares-${name}-${size.name}-${lang}`);
          const options = await box(page, ".is-spire .choice-cards");
          const prize = await page
            .locator(".rites-foot .sp-prize")
            .boundingBox();
          if (drawnSpireItems().length)
            expect(
              prize!.y - options.y - options.height,
              `${name}: the next prize stands clear under the cards`,
            ).toBeGreaterThanOrEqual(4);
          for (const card of await page
            .locator(".is-spire .choice-card")
            .all()) {
            const edge = (await card.boundingBox())!;
            expect(inside(edge, options)).toBe(true);
            // Clear of the gold rim (3 px) and 8 px of air inside it.
            for (const part of await card
              .locator(".cc-name, .cc-text, .cc-note")
              .all()) {
              const words = (await part.boundingBox())!;
              expect(
                Math.min(
                  words.x - edge.x,
                  edge.x + edge.width - words.x - words.width,
                  edge.y + edge.height - words.y - words.height,
                ),
                `${name}: the words' room on their card`,
              ).toBeGreaterThanOrEqual(10.5);
            }
          }
          await expectMarksWhole(page, `rares-${name}-${lang}-${size.name}`);
          expect(
            await layoutProblems(page, {
              phone: size.phone,
              inset: size.inset,
            }),
          ).toEqual([]);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

/**
 * In a fight: the shield's plates, Hot Streak's flames, Dash Dancer's heels
 * and Domino's blast, at every graphics level (CLAUDE.md, "Cosmetics show at
 * every graphics level" and "Warnings stay full size").
 */
for (const level of ["high", "low", "reduced"] as const)
  test(`the golden blessings in a fight, ${level}`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await exposeBattleGame(page, "__fight");
      await page.addInitScript(
        (graphics) => localStorage.setItem("ea-graphics", graphics),
        level === "low" ? "low" : "high",
      );
      const errors = await openHub(page);
      await askReducedMotion(page, level === "reduced");
      await page.evaluate(() =>
        (window as any).__room("spire", { floor: 3, stage: "playing" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      const wearing = (ward: number, hits: number) =>
        page.evaluate(
          ({ ward, hits }) => {
            const w = window as any,
              a = w.__spireArena,
              r = a.rares;
            a.raid.spire.blessings.me = { finish: 1, streak: 1, dancer: 1 };
            const me = a.players.find((p: any) => p.id === "me");
            Object.assign(me, { x: 660, y: 420, vx: 0, vy: 0 });
            // Nobody near, so what is worn is what is looked at.
            for (const p of a.players)
              if (p.echo) Object.assign(p, { x: 1150, y: 420 });
            r.wards.set("me", {
              amount: r.full(me) * ward,
              until: a.time + 60,
              finish: true,
            });
            r.streaks.set("me", { hits, counted: a.time });
            r.dashed.set("me", a.time + 60);
            w.__spireStep(0.04);
          },
          { ward, hits },
        );
      await wearing(0.25, 4);
      await page.waitForTimeout(1500);
      await wearing(0.25, 4);
      await page.waitForTimeout(400);
      await snap(page, info, `rares-fight-${level}-full`);
      await wearing(0.08, 1);
      await page.waitForTimeout(400);
      await snap(page, info, `rares-fight-${level}-worn`);
      // Domino, picture after picture: the blast lasts under a second.
      await page.evaluate(() => {
        const w = window as any;
        // Slowed down, so a slow renderer still shows it going off.
        for (const s of w.__fight.scene.getScenes(true))
          s.tweens.timeScale = 0.03;
        w.__spireArena.event(
          "burst",
          { x: 860, y: 420 },
          0xb79bff,
          undefined,
          "me",
          "spire-domino",
        );
        w.__spireStep(0.04);
      });
      for (let i = 0; i < 4; i++)
        await snap(page, info, `rares-fight-${level}-domino-${i}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
