/**
 * The real skill effects for v6's key art (key-art-v6.ts): each caster
 * casts a skill at its rival in the game's own battle (the visual harness),
 * on Playwright's clock. At the frames asked, everything but the effects
 * is hidden (the court, the fighters, their names and bars) and the frame
 * is drawn on black. The battle's effects are light (mostly added on top),
 * so the key art takes each pixel's brightness as its cover
 * (key-art-v6.ts, fxLayer) and lays the game's own drawing over its picture.
 *
 *   npx playwright test --config scripts/store-art/playwright.config.ts
 *   DUMP=1 ...   prints the scene's objects instead (to see what to hide)
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { lightToRgba } from "./png";
import { resolve } from "node:path";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";

export const FX_OUT = resolve(process.env.FX_OUT ?? "scripts/store-art/fx");
const FPS = 30;
/** Caster and target on the court (world units), the caster on the left. */
const FROM = { x: 640, y: 470 };
const TO = { x: 900, y: 470 };

type Shot = {
  name: string;
  caster: string;
  target: string;
  slot: number;
  /** The target casts this at the same time (a guard). */
  targetSlot?: number;
  /** Frames after the cast to keep. */
  frames: number[];
};
export const SHOTS: Shot[] = (
  [
    // Cindrake's ultimate, Sunfire Pillar, crashing down where it aimed.
    {
      name: "cindrake-pillar",
      caster: "cindrake",
      target: "pangrove",
      slot: 3,
      frames: [20],
    },
    // Mystowl's Third-Eye Ray on Terradon, who goes Shell Up.
    {
      name: "mystowl-ray",
      caster: "mystowl",
      target: "terradon",
      slot: 0,
      targetSlot: 1,
      frames: [10],
    },
    // Lumoth's Eyespot Flash.
    {
      name: "lumoth-flash",
      caster: "lumoth",
      target: "duskveil",
      slot: 1,
      frames: [4],
    },
    // Tidefin's Gill Siphon, a water tether on Auralynx.
    {
      name: "tidefin-siphon",
      caster: "tidefin",
      target: "auralynx",
      slot: 0,
      frames: [14],
    },
    // Voltkit's ultimate, Thunderstorm: a bolt from the sky onto Voltkit.
    {
      name: "voltkit-storm",
      caster: "voltkit",
      target: "cindrake",
      slot: 3,
      frames: process.env.STORM
        ? process.env.STORM.split(",").map(Number)
        : [18],
    },
  ] as Shot[]
).filter(
  (s) => !process.env.ONLY || process.env.ONLY.split(",").includes(s.name),
);

test("skill effects", async ({ browser }) => {
  test.setTimeout(120_000 + SHOTS.length * 180_000);
  const context = await browser.newContext({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
      "window.__arenaGame=gameInstance;gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
    );
    await route.fulfill({ response, body });
  });
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ea-graphics", "high");
    } catch {}
  });
  await page.clock.install();
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  mkdirSync(FX_OUT, { recursive: true });
  // Only the battle's canvas: the HUD (names, bars, scores) hidden.
  await page.addStyleTag({
    content:
      "body * { visibility: hidden !important; } #game, #game * { visibility: visible !important; }",
  });

  for (const shot of SHOTS) {
    await page.evaluate(
      async ({ shot, FROM, TO }) => {
        const w = window as any;
        const m = await import("/rooms.ts");
        const a = new m.Arena("FX" + shot.name, "duel");
        a.serial = w.__arena?.serial ?? 0;
        a.add("me", "Player 1", shot.caster);
        a.add("dummy", "Dummy", shot.target);
        a.start();
        a.phase = "playing";
        a.deadline = a.time + 185;
        // An open court: nothing between the two.
        a.courtWalls = () => [];
        const [me, dummy] = a.players;
        Object.assign(me, FROM);
        Object.assign(dummy, TO);
        w.__arena = a;
        w.__cast = { me: -2, dummy: -2 };
        w.__tick = () => {
          for (const [p, other, key] of [
            [me, dummy, "me"],
            [dummy, me, "dummy"],
          ] as const) {
            p.hp = Math.max(p.hp, 900);
            const cast = w.__cast[key];
            w.__cast[key] = -2;
            if (cast === m.ULT_SLOT) p.ult = 100;
            a.submit(p, {
              ...m.blankInput(),
              seq: p.ack + 1,
              aimX: other.x,
              aimY: other.y,
              skill: cast,
            });
            // Hold still where placed.
            Object.assign(p, key === "me" ? FROM : TO);
          }
          a.tick();
          w.__snap = m.packSnapshot(a.snapshot());
          w.__push();
        };
      },
      { shot, FROM, TO },
    );
    // Fighters' art loads (real time).
    for (let i = 0; i < 40; i++) {
      await page.evaluate(() => (window as any).__tick());
      await page.clock.runFor(1000 / FPS);
    }
    await page.waitForTimeout(1500);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);

    if (process.env.DUMP) {
      console.log(
        await page.evaluate(() => {
          const s = (window as any).__arenaGame.scene.getScene("arena");
          return s.children.list
            .map(
              (o: any) =>
                `${o.type} name=${o.name} depth=${o.depth?.toFixed?.(2)} vis=${o.visible} tex=${o.texture?.key ?? ""} n=${o.list?.length ?? ""} blend=${o.blendMode}`,
            )
            .join("\n");
        }),
      );
      return;
    }
    await page.evaluate(
      ({ slot, targetSlot }) => {
        const w = window as any;
        w.__cast.me = slot;
        if (targetSlot !== undefined) w.__cast.dummy = targetSlot;
      },
      { slot: shot.slot, targetSlot: shot.targetSlot },
    );
    const last = Math.max(...shot.frames);
    for (let f = 1; f <= last; f++) {
      await page.evaluate(() => (window as any).__tick());
      await page.clock.runFor(1000 / FPS);
      if (!shot.frames.includes(f)) continue;
      const shots: Buffer[] = [];
      let lastInfo = { from: { x: 0, y: 0 }, to: { x: 0, y: 0 } };
      for (const bg of [0x000000]) {
        const info = await page.evaluate(
          ({ bg, FROM, TO }) => {
            const w = window as any;
            const g = w.__arenaGame;
            const s = g.scene.getScene("arena");
            const cam = s.cameras.main;
            // Hide the court (its pictures), the fighters (containers),
            // every word, and the floor's rings and shadows (graphics at
            // depth 0). The effects engine's layers stay.
            const hidden: any[] = [];
            const court = /^(court-|arena-floor)/;
            for (const o of s.children.list)
              if (
                o.visible &&
                ((o.type === "Image" && court.test(o.texture?.key ?? "")) ||
                  o.type === "Container" ||
                  o.type === "Text" ||
                  (o.type === "Graphics" && o.depth === 0))
              ) {
                hidden.push(o);
                o.setVisible(false);
              }
            w.__hidden = hidden;
            const old = cam.backgroundColor.color;
            cam.setBackgroundColor(bg);
            g.renderer.preRender();
            s.sys.render(g.renderer);
            g.renderer.postRender();
            w.__oldBg = old;
            const toScreen = (p: { x: number; y: number }) => ({
              x: (p.x - cam.worldView.x) * cam.zoom,
              y: (p.y - cam.worldView.y) * cam.zoom,
            });
            return {
              from: toScreen(FROM),
              to: toScreen(TO),
              zoom: cam.zoom,
              w: g.canvas.width,
              h: g.canvas.height,
            };
          },
          { bg, FROM, TO },
        );
        const canvas = page.locator("#game canvas").first();
        shots.push(await canvas.screenshot({ animations: "allow" }));
        await page.evaluate(() => {
          const w = window as any;
          for (const o of w.__hidden) o.setVisible(true);
          w.__arenaGame.scene
            .getScene("arena")
            .cameras.main.setBackgroundColor(w.__oldBg);
        });
        lastInfo = info;
      }
      // The effect alone, with its transparency, and where caster and
      // target stand in it.
      const fx = lightToRgba(shots[0]);
      if (!fx) throw new Error(`${shot.name}: nothing drawn at frame ${f}`);
      const tag = shot.frames.length > 1 ? `${shot.name}-${f}` : shot.name;
      writeFileSync(`${FX_OUT}/${tag}.png`, fx.png);
      const at = (p: { x: number; y: number }) => ({
        x: Math.round(p.x - fx.x),
        y: Math.round(p.y - fx.y),
      });
      writeFileSync(
        `${FX_OUT}/${tag}.json`,
        JSON.stringify({
          w: fx.w,
          h: fx.h,
          from: at(lastInfo.from),
          to: at(lastInfo.to),
        }) + "\n",
      );
      console.log(`${shot.name} frame ${f}`);
    }
  }
  await context.close();
});
