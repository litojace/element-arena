import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
} from "./helpers";
import { expectNoFontFallback } from "./font-fallback";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * An ultimate's name over its caster (battle/ult-callout.ts) is drawn over
 * the name plates and health bars it crosses, never under them (#320,
 * task 3: the name was drawn in the canvas, under the plates' HTML). It
 * stays under the touch controls, inside the view, clear of its caster's
 * own plate, and goes again after about a second.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
const CASES = [
  ...SIZES.flatMap((size) =>
    (["duel", "teams"] as const).map((mode) => ({ size, mode, lang: "en" })),
  ),
  { size: SIZES[0], mode: "teams" as const, lang: "vi" },
  { size: SIZES[0], mode: "teams" as const, lang: "es" },
];

/** Push the fake server's snapshot `n` times, a beat apart. */
async function beats(page: Page, n: number) {
  for (let i = 0; i < n; i++) {
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.time += 0.2;
      w.__push();
    });
    await page.waitForTimeout(200);
  }
}

/** What is wrong with the callout's layer and place ("" when nothing). */
function problems(page: Page) {
  return page.evaluate(() => {
    const callout = document.querySelector<HTMLElement>(".ult-callout");
    if (!callout) return { out: "no callout", crossed: 0, boxes: "" };
    const name = callout.querySelector(".ult-callout-name")!;
    const box = name.getBoundingClientRect();
    const game = document.getElementById("game")!.getBoundingClientRect();
    const z = (e: Element) => Number(getComputedStyle(e).zIndex);
    const out: string[] = [];
    let crossed = 0;
    // Where each box was, for a failure's message.
    const at = (r: DOMRect) =>
      [r.left, r.top, r.right, r.bottom].map(Math.round).join(",");
    const boxes = [`name ${at(box)}`];
    for (const plate of document.querySelectorAll<HTMLElement>(
      ".battle-nameplate",
    )) {
      if (plate.hidden) continue;
      const r = plate.getBoundingClientRect();
      if (r.width === 0) continue;
      boxes.push(`${plate.dataset.fighter} ${at(r)}`);
      if (plate.dataset.fighter === "me" && box.bottom > r.top + 0.5)
        out.push("on its caster's plate");
      const meets =
        r.left < box.right &&
        box.left < r.right &&
        r.top < box.bottom &&
        box.top < r.bottom;
      if (!meets) continue;
      crossed++;
      // Over it: the same stacking context, a layer at least as high, and
      // after it where the layers are equal.
      const over =
        plate.parentElement === callout.parentElement &&
        (z(callout) > z(plate) ||
          (z(callout) === z(plate) &&
            !!(
              plate.compareDocumentPosition(callout) &
              Node.DOCUMENT_POSITION_FOLLOWING
            )));
      if (!over) out.push(`under ${plate.dataset.fighter}'s plate`);
    }
    const pad = document.querySelector<HTMLElement>(".touch-pad");
    if (pad && getComputedStyle(pad).display !== "none" && z(callout) >= z(pad))
      out.push("over the touch controls");
    if (box.left < game.left - 0.5 || box.right > game.right + 0.5)
      out.push("off the side");
    return { out: out.join(", "), crossed, boxes: boxes.join("; ") };
  });
}

for (const { size, mode, lang } of CASES)
  test(`an ultimate's name is drawn over the name plates (${mode}, ${lang}, ${size.name})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      if (lang !== "en")
        await page.addInitScript(
          (id) => localStorage.setItem("ea-locale", id),
          lang,
        );
      await exposeBattleGame(page, "__ultGame");
      const errors = await openHub(page);
      await page.evaluate(
        (mode) =>
          (window as any).__room("pvp", {
            mode,
            phase: "playing",
            arena: "classic",
          }),
        mode,
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      if (size.island) await setInsets(page, ISLAND);
      // The others just above the caster: their plates sit where its name
      // goes.
      await page.evaluate(() => {
        const w = window as any,
          s = w.__snap;
        s.phase = "playing";
        s.remaining = 60;
        Object.assign(
          s.players.find((p: any) => p.id === "me"),
          { x: 700, y: 560, vx: 0, vy: 0, hp: 100 },
        );
        s.players
          .filter((p: any) => p.id !== "me")
          .forEach((p: any, i: number) =>
            Object.assign(p, {
              x: 700 + i * 90,
              y: 500 - i * 10,
              vx: 0,
              vy: 0,
              hp: 100,
            }),
          );
        w.__push();
      });
      await beats(page, 6);
      // Every fighter drawn at its spot and the camera at rest before the
      // cast: both move there on the game's clock, which on CI's slow
      // renderer runs behind the wall's, and the name and the plates are
      // placed from what is drawn (a plate near the top is also pushed
      // below the HUD, so where it sits depends on the camera).
      let lastView = "";
      await expect
        .poll(
          async () => {
            await beats(page, 1);
            const now = await page.evaluate(() => {
              const w = window as any,
                scene = w.__ultGame.scene.getScene("arena"),
                at = scene.positions,
                v = scene.aimView;
              const placed = w.__snap.players.every((p: any) => {
                const d = at.get(p.id);
                return !!d && Math.hypot(d.x - p.x, d.y - p.y) < 2;
              });
              return placed && v
                ? [v.x, v.y, v.zoomX, v.zoomY].map((n) => n.toFixed(1)).join()
                : "";
            });
            const still = !!now && now === lastView;
            lastView = now;
            return still;
          },
          { timeout: 30_000, message: "fighters at their spots, camera still" },
        )
        .toBe(true);
      await page.evaluate(() => {
        const w = window as any;
        w.__ultGame.scene
          .getScene("arena")
          .ultimateMoment(w.__snap.players.find((p: any) => p.id === "me"));
      });
      await expect(page.locator(".ult-callout")).toHaveCount(1);
      // Kept on the page while it is measured and checked (a slow renderer
      // can take longer than it shows), then let go.
      await page.evaluate(() => {
        (window as any).__ultGame.scene.getScene("arena").time.paused = true;
      });
      // Its motion stopped at 400 ms: swept in (240 ms), holding until
      // 820 ms. The motion runs on the wall's clock, so the measure and the
      // picture see the same frame on any renderer.
      await page.evaluate(() => {
        for (const a of document
          .querySelector(".ult-callout")!
          .getAnimations({ subtree: true })) {
          a.pause();
          a.currentTime = 400;
        }
      });
      const found = await problems(page);
      // A picture of the moment (snap() would finish its animations, which
      // end with it faded away).
      const body = await page.screenshot();
      await info.attach(`ult-callout-${mode}-${lang}-${size.name}`, {
        body,
        contentType: "image/png",
      });
      if (process.env.VISUAL_SHOTS) {
        const { mkdirSync, writeFileSync } = await import("node:fs");
        mkdirSync(process.env.VISUAL_SHOTS, { recursive: true });
        writeFileSync(
          `${process.env.VISUAL_SHOTS}/ult-callout-${mode}-${lang}-${size.name}.png`,
          body,
        );
      }
      expect(found.out).toBe("");
      // The case is real: its name crosses another fighter's plate.
      if (mode === "teams")
        expect(
          found.crossed,
          `plates crossed (${found.boxes})`,
        ).toBeGreaterThan(0);
      if (lang !== "en") {
        await expectNoFontFallback(page, "ult-callout", {
          root: ".ult-callout",
        });
      }
      // Gone again after about a second (1.18 s) of the game's clock, which
      // lives it: nothing stays in the way. Measured on that clock, not the
      // wall's: Phaser smooths and caps each frame's step, so on CI's slow
      // desktop renderer a game second takes several real ones.
      await page.evaluate(() => {
        const w = window as any,
          scene = w.__ultGame.scene.getScene("arena");
        w.__ultDue = false;
        scene.time.paused = false;
        scene.time.delayedCall(1300, () => (w.__ultDue = true));
      });
      await expect
        .poll(() => page.evaluate(() => (window as any).__ultDue), {
          timeout: 30_000,
        })
        .toBe(true);
      // Checked once, now (a locator's timeout of 0 would wait forever).
      expect(await page.locator(".ult-callout").count()).toBe(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
