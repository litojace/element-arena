/**
 * Each option on a court at battle size, beside two champions in a live
 * duel: the court, the champions, their shadows, names and the HUD are the
 * game's own (a duel staged in the visual harness, as the App Store's duel
 * scene is: scripts/app-store/scenes.ts). Fawnfare is its design picture
 * (fawnfare.ts), painted once into a texture and placed in the battle's own
 * Phaser scene at the champions' scale: an art unit is half a rig pixel
 * (animation/rig.ts), times the rig's scale.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../../../tests/visual/helpers";
import { assertNoFontFallback } from "../../../../tests/visual/font-fallback";
import { play } from "../../../app-store/scenes";
import { fawnSvg } from "../fawnfare";
import { creatureSvg } from "../../../../apps/client/src/creature-design";
import { OPTIONS, type OptionId } from "../options";

const OUT = process.env.FAWN_OUT ?? "fawnfare-shots";
mkdirSync(OUT, { recursive: true });
/** The finale's leads (docs/story/02-chapters.md, Finale). */
const CAST = ["mossloth", "auralynx"] as const;

for (const id of Object.keys(OPTIONS) as OptionId[])
  test(`court ${id}`, async ({ browser }) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await exposeBattleGame(page, "__fg");
    await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(async (cast) => {
      const w = window as any;
      const m = await import("/rooms.ts");
      const a = new m.Arena("PVP123", "duel");
      a.serial = (w.__arena?.serial ?? 0) + 5000;
      a.arenaId = "classic";
      a.add("me", "You", cast[0]);
      a.add("p2", "Auralynx", cast[1]);
      a.start();
      a.phase = "playing";
      const [me, foe] = a.players;
      me.x = 700;
      me.y = 470;
      foe.x = 920;
      foe.y = 450;
      w.__arena = a;
      w.__shot = {
        a,
        m,
        tick: 0,
        keep() {
          a.deadline = a.time + 84;
        },
        inputs(p: any, i: number) {
          const other = a.players[1 - i];
          return { aimX: other.x, aimY: other.y, skill: -1 };
        },
      };
    }, CAST);
    await play(page, 60);
    const svg = fawnSvg(id, "newborn", "left", {
      prefix: `court-${id}`,
    }).replace("<svg ", '<svg width="800" height="808" ');
    const calib = process.env.FAWN_CALIBRATE
      ? creatureSvg("mossloth", "down").replace(
          "<svg ",
          '<svg width="800" height="808" ',
        )
      : "";
    const report = await page.evaluate(
      async ([svg, calib]) => {
        const w = window as any;
        const scene = w.__fg.scene.getScene("arena");
        const rigs = [...scene.rigs.values()];
        const me = rigs[0];
        const sc = me.root.scaleX;
        const img = new Image();
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        await img.decode();
        if (scene.textures.exists("fawnfare"))
          scene.textures.remove("fawnfare");
        scene.textures.addImage("fawnfare", img);
        const b = me.root.getBounds();
        // Feet on the champion's ground line; just behind and beside it.
        const unit = sc * 0.5;
        const fawn = scene.add
          .image(me.root.x - 62 * unit * 2, b.bottom - 3 * unit, "fawnfare")
          .setOrigin(0.5, (171 + 12) / 202)
          .setScale((unit * 200) / 800)
          .setDepth(me.root.depth - 0.001);
        w.__fawn = fawn;
        // The right view is the left one mirrored: it follows you, facing
        // where you face.
        fawn.setFlipX(true);
        if (calib) {
          const c = new Image();
          c.src =
            "data:image/svg+xml;charset=utf-8," + encodeURIComponent(calib);
          await c.decode();
          scene.textures.addImage("calib", c);
          scene.add
            .image(me.root.x + 120 * unit, b.bottom - 3 * unit, "calib")
            .setOrigin(0.5, (171 + 12) / 202)
            .setScale((unit * 200) / 800)
            .setDepth(me.root.depth);
        }
        // Where Fawnfare and you are on the page, for the close-up.
        const cam = scene.cameras.main,
          r = w.__fg.canvas.getBoundingClientRect(),
          k = r.width / scene.scale.width;
        const fb = fawn.getBounds();
        const x0 = Math.min(fb.x, b.x),
          y0 = Math.min(fb.y, b.y),
          x1 = Math.max(fb.right, b.right),
          y1 = Math.max(fb.bottom, b.bottom);
        const sx = (x: number) => r.left + (x - cam.worldView.x) * cam.zoom * k,
          sy = (y: number) => r.top + (y - cam.worldView.y) * cam.zoom * k;
        w.__fawnClip = {
          x: sx(x0) - 26,
          y: sy(y0) - 22,
          width: sx(x1) - sx(x0) + 52,
          height: sy(y1) - sy(y0) + 36,
        };
        return {
          sc,
          bounds: [b.x, b.y, b.width, b.height],
          root: [me.root.x, me.root.y],
        };
      },
      [svg, calib],
    );
    console.log(id, JSON.stringify(report));
    await play(page, 6);
    await assertNoFontFallback(page, `court ${id}`);
    await page.screenshot({ path: `${OUT}/court-${id}.png` });
    const clip = await page.evaluate(() => (window as any).__fawnClip);
    await page.screenshot({ path: `${OUT}/court-${id}-zoom.png`, clip });
    // FAWN_BARE=1: the same close-up without Fawnfare, to tell its own
    // drawing from the court's and the fighters' (what is left is theirs).
    if (process.env.FAWN_BARE) {
      await page.evaluate(() => (window as any).__fawn.setVisible(false));
      await play(page, 2);
      await page.screenshot({ path: `${OUT}/court-${id}-zoom-bare.png`, clip });
    }
    await context.close();
  });
