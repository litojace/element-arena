import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { COMBOS } from "../../packages/shared/src/index";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
} from "./helpers";

/*
 * The words over a blow ("COMBO CRISPY!", battle/scene-events.ts comboText)
 * read whole: above the plate of the fighter struck, never under it
 * (battle/word-over-plate.ts). Every champion's combo, in the two longest
 * languages, on the smallest phone.
 */
const PHONE = { width: 667, height: 375 };
const PLACES: Record<string, { x: number; y: number }> = {
  me: { x: 700, y: 560 },
  p2: { x: 820, y: 520 },
};

/** Says `event`'s combo words and holds them as they stand at full size:
 *  where they are on the page, and the struck fighter's plate. */
const sayAndHold = (page: Page, combo: string, struck: string) =>
  page.evaluate(
    ({ combo, struck }) => {
      const w = window as any,
        scene = w.__comboGame.scene.getScene("arena"),
        foe = w.__snap.players.find((p: any) => p.id === struck);
      scene.__held?.destroy();
      const before = new Set(scene.children.list);
      scene.comboText({
        id: 1,
        kind: "hit",
        x: foe.x,
        y: foe.y,
        color: 0,
        source: "me",
        target: struck,
        combo,
      });
      const label = scene.children.list.find((o: any) => !before.has(o));
      scene.tweens.killTweensOf(label);
      label.setScale(1);
      scene.__held = label;
      const { aimView: v, scale } = scene,
        game = document.getElementById("game")!.getBoundingClientRect(),
        half = {
          x: (label.displayWidth / 2) * v.zoomX * scale.zoom,
          y: (label.displayHeight / 2) * v.zoomY * scale.zoom,
        },
        x =
          game.left +
          ((label.x - v.x) * v.zoomX + scale.width / 2) * scale.zoom,
        y =
          game.top +
          ((label.y - v.y) * v.zoomY + scale.height / 2) * scale.zoom,
        plate = document
          .querySelector(`.battle-nameplate[data-fighter="${struck}"]`)!
          .getBoundingClientRect();
      return {
        words: label.text as string,
        left: x - half.x,
        right: x + half.x,
        top: y - half.y,
        bottom: y + half.y,
        plateTop: plate.top,
        plateMiddle: (plate.left + plate.right) / 2,
      };
    },
    { combo, struck },
  );

/** The fight, both fighters standing at their spots, the camera at rest. */
async function duel(page: Page, lang: string) {
  await skipTour(page);
  await page.addInitScript(
    (lang) => localStorage.setItem("ea-locale", lang),
    lang,
  );
  await exposeBattleGame(page, "__comboGame");
  await openHub(page);
  await page.evaluate((places) => {
    const w = window as any;
    w.__room("pvp", { mode: "duel", phase: "playing", arena: "classic" });
    for (const p of w.__snap.players)
      Object.assign(p, { vx: 0, vy: 0, hp: 100 }, places[p.id]);
  }, PLACES);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  let last = "";
  await expect
    .poll(
      async () => {
        const now = await page.evaluate(() => {
          const w = window as any;
          w.__snap.phase = "playing";
          w.__snap.remaining = 60;
          w.__snap.time += 0.2;
          w.__push();
          const v = w.__comboGame.scene.getScene("arena").aimView;
          return v ? [v.x, v.y, v.zoomX].map((n) => n.toFixed(1)).join() : "";
        });
        const still = !!now && now === last;
        last = now;
        return still;
      },
      { timeout: 30_000, intervals: [400] },
    )
    .toBe(true);
}

for (const lang of ["vi", "es"])
  test(`a combo's words stand over the plate of the fighter struck (${lang})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: PHONE,
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: Number(process.env.VISUAL_DPR ?? 1),
    });
    const page = await context.newPage();
    await duel(page, lang);
    const wrong: string[] = [];
    for (const [champion, { name }] of Object.entries(COMBOS)) {
      const at = await sayAndHold(page, name, "p2");
      const say = (what: string) => wrong.push(`${at.words}: ${what}`);
      if (at.bottom > at.plateTop + 0.5)
        say(`${(at.bottom - at.plateTop).toFixed(1)} px under the plate`);
      if (at.plateTop - at.bottom > 14)
        say(`${(at.plateTop - at.bottom).toFixed(1)} px off the plate`);
      if (at.left < 0 || at.right > PHONE.width || at.top < 0)
        say(`cut by the screen (${at.left}, ${at.top}, ${at.right})`);
      const middle = (at.left + at.right) / 2;
      if (Math.abs(middle - at.plateMiddle) > 1.5)
        say(`${(middle - at.plateMiddle).toFixed(1)} px off its middle`);
      if (!process.env.VISUAL_SHOTS) continue;
      // (snap() finishes animations, and the words go with theirs.)
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => done(0))),
      );
      mkdirSync(process.env.VISUAL_SHOTS, { recursive: true });
      writeFileSync(
        `${process.env.VISUAL_SHOTS}/combo-${champion}-${lang}.png`,
        await page.screenshot(),
      );
    }
    expect(wrong).toEqual([]);
    await context.close();
  });
