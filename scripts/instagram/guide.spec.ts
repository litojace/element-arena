/**
 * The "How to play" carousel's pictures (docs/instagram.md, post 16): the
 * real client drawing the real simulation, the whole phone screen as a
 * player sees it, at the owner's iPhone size held sideways (956 × 440 at
 * 3×, with its Dynamic Island's safe areas), in Poster.
 *
 * - controls: a duel, nobody casting, the ultimate charged; each control's
 *   box (joystick, basic attack, skills, ultimate, dash, jump, target) goes
 *   to boxes.json so make-posts.mjs rings and numbers it where it is.
 * - orbs: 2v2, a wave of healing orbs just appeared, one at each spot (top
 *   and bottom of the court's middle: ORB_SPOTS), as every 18 s. The court
 *   alone on a wide screen: a phone's camera follows the player, so one
 *   spot is always off its screen.
 * - ring: a duel in a round's last minute, the safe circle closing.
 *
 * Writes instagram-clips/guide/<name>.png (and controls.json).
 *
 *   npx playwright test --config scripts/instagram/playwright.config.ts guide
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  createRoom,
  lookShown,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { setInsets } from "../../tests/visual/ui-measure";
import { CLEAN, SCENES, stage, step, type Scene } from "../site-clips/scenes";

const OUT = "instagram-clips/guide";
const scene = (name: string) => SCENES.find((s) => s.name === name)!;

/** A scene staged on the phone, nobody casting, the player's ultimate full. */
async function open(page: Page, s: Scene) {
  await openHub(page);
  expect(await lookShown(page)).toBe("poster");
  await setInsets(page, { left: 62, right: 62, bottom: 21, top: 0 });
  await page.evaluate((args) => (window as any).__room(...args), s.room);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.addStyleTag({ content: "#toast { display: none !important; }" });
  await stage(page, s);
  await page.evaluate(() => {
    const shot = (window as any).__shot;
    const keep = shot.keep;
    shot.inputs = () => null;
    shot.keep = () => {
      keep();
      const me = shot.a.players.find((p: any) => p.id === "me");
      if (me) me.ult = 100;
    };
  });
  for (let i = 0; i < 30; i++) await step(page, 2, true);
}

for (const name of ["controls", "orbs", "ring"] as const)
  test(`guide ${name}`, async ({ browser }) => {
    test.setTimeout(300_000);
    const context = await browser.newContext(
      name === "orbs"
        ? { viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2 }
        : {
            viewport: { width: 956, height: 440 },
            deviceScaleFactor: 3,
            isMobile: true,
            hasTouch: true,
          },
    );
    try {
      const page = await context.newPage();
      mkdirSync(OUT, { recursive: true });
      if (name === "controls") {
        await open(page, scene("duels"));
        const boxes: Record<string, number[]> = {};
        for (const [key, sel] of [
          ["move", "#mobile-controls .joystick"],
          ["attack", "#mobile-controls .touch-attack"],
          ["skill1", '#mobile-controls [data-skill="0"]'],
          ["skill2", '#mobile-controls [data-skill="1"]'],
          ["skill3", '#mobile-controls [data-skill="2"]'],
          ["ultimate", '#mobile-controls [data-skill="3"]'],
          ["dash", '#mobile-controls [data-action="dash"]'],
          ["jump", '#mobile-controls [data-action="jump"]'],
          ["target", "#mobile-controls .touch-target"],
        ]) {
          const b = await page.locator(sel).boundingBox();
          expect(b, key).toBeTruthy();
          // As shares of the screen, so the post can place rings at any size.
          boxes[key] = [
            (b!.x + b!.width / 2) / 956,
            (b!.y + b!.height / 2) / 440,
            Math.max(b!.width, b!.height) / 956,
          ];
        }
        writeFileSync(`${OUT}/controls.json`, JSON.stringify(boxes, null, 1));
      } else if (name === "orbs") {
        // Fighters to the sides, so both spots in the court's middle show.
        // A computer's camera follows the player too since 5 Dec (it sees
        // 1333 x 750 of the court, as a phone does): the player stands by
        // the middle, so both spots stay in view.
        const teams = scene("teams");
        await open(page, {
          ...teams,
          arena: "classic",
          fighters: [
            ["Blaze", "voltkit", 680, 450],
            ["Moss", "cindrake", 560, 340],
            ["Frost", "tidefin", 1080, 560],
            ["Hoot", "glacelle", 1040, 340],
          ],
        });
        // The harness's made-up ping is no reading to show.
        await page.addStyleTag({
          content: `${CLEAN} .ping-badge { display: none !important; }`,
        });
        // The next wave now (the first one heals), as the clock would bring.
        await page.evaluate(() => {
          const a = (window as any).__shot.a;
          a.orbWave = 0;
          a.nextOrb = a.time;
        });
        for (let i = 0; i < 12; i++) await step(page, 2, true);
        expect(
          await page.evaluate(() => (window as any).__shot.a.orbs.length),
        ).toBe(2);
      } else {
        await open(page, {
          ...scene("duels"),
          fighters: [
            ["Blaze", "halcyra", 700, 450],
            ["Frost", "coilemur", 900, 450],
          ],
        });
        // 20 s left in the round: the ring is two thirds of the way in. (The
        // scene's keep() holds 80 s left each tick; this runs after it.)
        await page.evaluate(() => {
          const shot = (window as any).__shot;
          const keep = shot.keep;
          shot.keep = () => {
            keep();
            shot.a.deadline = shot.a.time + 20;
          };
        });
        for (let i = 0; i < 12; i++) await step(page, 2, true);
      }
      await page.waitForTimeout(400);
      writeFileSync(`${OUT}/${name}.png`, await page.screenshot());
    } finally {
      await context.close();
    }
  });
