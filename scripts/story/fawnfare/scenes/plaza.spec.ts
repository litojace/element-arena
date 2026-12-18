/**
 * Each option in the Plaza after the story, trotting at the player's heels
 * by the fountain (docs/story/01-world-bible.md: "Fawnfare follows
 * champions round the Plaza fountain"). The Plaza is the real one, running
 * (the visual harness's Plaza world, midday). Fawnfare is painted into the
 * Plaza's own canvas, in its own pass over the bodies: a hook added in this
 * picture's copy of plaza-scene.ts right after each body is drawn, at the
 * body sprite's size and feet (PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP), so it
 * keeps the scale every fighter has there.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openPlaza } from "../../../../tests/visual/helpers";
import { assertNoFontFallback } from "../../../../tests/visual/font-fallback";
import { fawnSvg } from "../fawnfare";
import { OPTIONS, type OptionId } from "../options";

const OUT = process.env.FAWN_OUT ?? "fawnfare-shots";
mkdirSync(OUT, { recursive: true });
const HOOK = "drawWornFront(g, b, worn);";

for (const id of Object.keys(OPTIONS) as OptionId[])
  test(`plaza ${id}`, async ({ browser }) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.route(
      /\/apps\/client\/src\/plaza\/plaza-scene\.ts(?:\?|$)/,
      async (route) => {
        const response = await route.fetch(),
          body = await response.text();
        expect(body, "the Plaza's body pass moved").toContain(HOOK);
        await route.fulfill({
          response,
          body: body.replace(
            HOOK,
            `${HOOK}window.__afterBody?.(g, b, s, PLAZA_SPRITE_TOP);`,
          ),
        });
      },
    );
    // You, as one of the finale's leads.
    await page.addInitScript(
      () => ((window as any).__savedFighter = "auralynx"),
    );
    await openPlaza(page);
    const svg = fawnSvg(id, "tuned", "left", { prefix: `plaza-${id}` }).replace(
      "<svg ",
      '<svg width="600" height="606" ',
    );
    await page.evaluate(async (svg) => {
      const w = window as any;
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      await img.decode();
      // Painted once to pixels, as the Plaza paints its fighters.
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      c.getContext("2d")!.drawImage(img, 0, 0);
      w.__afterBody = (
        g: CanvasRenderingContext2D,
        b: any,
        s: number,
        top: number,
      ) => {
        if (!b.me) return;
        // At its heels, behind it, facing where it faces.
        const side = b.face > 0 ? -1 : 1;
        g.save();
        g.translate(b.x + side * s * 0.62, b.y - (b.z ?? 0) - 2);
        g.scale(b.face > 0 ? -1 : 1, 1);
        g.drawImage(c, -s / 2, -s * top, s, (s * 202) / 200);
        g.restore();
      };
      w.__plazaPosition(1300, 1046);
    }, svg);
    await page.waitForTimeout(2500);
    await assertNoFontFallback(page, `plaza ${id}`);
    await page.screenshot({ path: `${OUT}/plaza-${id}.png` });
    await context.close();
  });
