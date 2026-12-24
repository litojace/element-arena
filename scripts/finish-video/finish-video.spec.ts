/** Clips of knockout finishes (README.md): one duel, one free-for-all. */
import { test } from "@playwright/test";
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { RULES } from "../../packages/shared/src/index";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import {
  captureFrame,
  holdClock,
  joinFrames,
  stepFrame,
} from "../ult-video/stepped-clip";

const FINISH = process.env.FINISH ?? "woolly-boulder-finish";
/** The champion knocked out, and the skin it wears (stage III). */
const FOE = process.env.FOE ?? "cindrake";
const SKIN = process.env.SKIN ?? "";
const SCENES = (process.env.SCENE ?? "round").split(",");
const OUT = resolve(process.env.OUT ?? "finish-video");
const GRAPHICS = process.env.GRAPHICS ?? "high";
const REDUCED = process.env.MOTION === "reduced";
const FPS = 30;
/** Frames before the knockout, and seconds filmed after it. */
const BEFORE = 6;
/** Frames stepped but not filmed first. */
const SETTLE = 60;
const SECONDS = Number(process.env.SECONDS) || 2.6;
const VIEW = {
  width: Number(process.env.WIDTH) || 844,
  height: Number(process.env.HEIGHT) || 390,
};
/** Without the break screen or the results over it: to judge the art only. */
const BARE = !!process.env.BARE;
const suffix = `${SKIN ? `-${SKIN}` : FOE === "cindrake" ? "" : `-${FOE}`}${BARE ? "-bare" : ""}${GRAPHICS === "high" ? "" : `-${GRAPHICS}`}${REDUCED ? "-reduced" : ""}`;

for (const scene of SCENES)
  test(`finish clip: ${scene}`, async ({ browser }) => {
    test.setTimeout(400_000);
    const context = await browser.newContext({
      viewport: VIEW,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
    await page.addInitScript(
      ([graphics, reduced]) => {
        localStorage.setItem("ea-graphics", graphics as string);
        if (reduced) localStorage.setItem("ea-reduce-motion", "on");
      },
      [GRAPHICS, REDUCED] as const,
    );
    await page.clock.install();
    await openHub(page);
    const mode = scene === "ffa" || scene === "zone" ? "ffa" : "duel";
    await page.evaluate(
      (mode) => (window as any).__room("pvp", { mode, phase: "playing" }),
      mode,
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(
      async ({ scene, mode, finish, foe, skin, width }) => {
        const w = window as any;
        const m = await import("/rooms.ts" as string);
        const a = new m.Arena("PVP123", mode);
        // Carry on the event numbering (the client skips events it has passed).
        a.serial = w.__arena?.serial ?? 0;
        a.add("me", "Player 1", "voltkit");
        a.add("foe", "Dummy", foe);
        if (skin) a.players[1].championLooks = { [foe]: { skin, stage: 3 } };
        if (mode === "ffa") {
          a.add("p3", "Kai", "tidefin");
          a.add("p4", "Lua", "auralynx");
        }
        a.start();
        a.phase = "playing";
        a.deadline = a.time + 150;
        // Open floor for all four: nothing solid near where they stand.
        const solid = m.ARENAS[a.arenaId].obstacles;
        const open = (x: number, y: number) =>
          !solid.some(
            (o: any) =>
              Math.abs(o.x + o.w / 2 - x) < o.w / 2 + 60 &&
              Math.abs(o.y + o.h / 2 - y) < o.h / 2 + 70,
          );
        const offsets = [
          [0, 0],
          [130, 0],
          [250, -40],
          [-130, 50],
        ];
        let spots: number[][] = [];
        for (let y = 320; y < 640 && !spots.length; y += 20)
          for (let x = 420; x < 1200 && !spots.length; x += 20)
            if (offsets.every(([dx, dy]) => open(x + dx, y + dy)))
              spots = offsets.map(([dx, dy]) => [x + dx, y + dy]);
        if (!spots.length) throw new Error(`no open floor on ${a.arenaId}`);
        // Or the fallen one right at the court's edge, or against a wall's
        // near side.
        if (scene === "edge" || scene === "wall") {
          const wall = solid.find((o: any) =>
            open(o.x + o.w / 2 - 130, o.y + o.h + 60),
          );
          const rows = Array.from({ length: 16 }, (_, i) => 300 + i * 20),
            y = rows.find((y) => open(width - 40, y) && open(width - 170, y));
          const down =
            scene === "edge"
              ? y && [width - 40, y]
              : wall && [wall.x + wall.w / 2, wall.y + wall.h + 30];
          if (!down) throw new Error(`nowhere for "${scene}" on ${a.arenaId}`);
          spots = [[down[0] - 130, down[1] + 20], down];
        }
        a.players.forEach((p: any, i: number) => {
          [p.x, p.y] = spots[i];
          p.raidLook = { knockout: finish };
        });
        // One round from the match, for the scene that ends it.
        if (scene === "match")
          a.teamScores[a.teamOf(a.players[0])] = a.roundsToWin - 1;
        w.__arena = a;
        w.__tick = () => {
          a.tick();
          // A copy, as the wire gives: the arena's own events list would grow
          // inside the snapshot before.
          w.__snap = structuredClone(m.packSnapshot(a.snapshot()));
          w.__push();
        };
        w.__ko = () => {
          const [me, foe] = a.players;
          const [by, down] = scene === "out" ? [foe, me] : [me, foe];
          if (scene === "zone")
            a.zones.push({
              id: 9001,
              owner: "p3",
              x: down.x + 40,
              y: down.y + 10,
              radius: 90,
              until: a.time + 5,
              nextTick: a.time + 60,
              ability: m.CHARACTERS.tidefin.skills.find((s: any) => s.radius),
              color: m.CHARACTERS.tidefin.color,
            });
          down.hp = 1;
          a.damage(down, 30, by.id);
        };
      },
      {
        scene,
        mode,
        finish: FINISH,
        foe: FOE,
        skin: SKIN,
        width: RULES.width,
      },
    );
    if (BARE)
      await page.addStyleTag({
        content: "#arena-overlay { visibility: hidden !important; }",
      });
    // The fighters' art loads (real time: not filmed).
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < 30; i++) {
        await page.evaluate(() => (window as any).__tick());
        await page.clock.runFor(1000 / FPS);
      }
      await page.waitForTimeout(1000);
    }
    await holdClock(page);
    // The waits above ran the page's clock but not the arena's: let the
    // drawing catch up with the arena before the first filmed frame.
    for (let i = 0; i < SETTLE; i++) await stepFrame(page, FPS);
    const name = `${FINISH}-${scene}${suffix}`;
    const dir = join(OUT, `${name}-all`);
    const stills = join(OUT, `${name}-frames`);
    for (const d of [dir, stills]) {
      rmSync(d, { recursive: true, force: true });
      mkdirSync(d, { recursive: true });
    }
    const frames = BEFORE + Math.round(SECONDS * FPS);
    for (let f = 0; f < frames; f++) {
      if (f === BEFORE) await page.evaluate(() => (window as any).__ko());
      await stepFrame(page, FPS);
      await captureFrame(page, dir, f);
      const since = f - BEFORE;
      if (since >= 0 && since % (0.2 * FPS) === 0)
        copyFileSync(
          join(dir, `${String(f).padStart(4, "0")}.png`),
          join(stills, `${(since / FPS).toFixed(1)}s.png`),
        );
    }
    joinFrames(dir, join(OUT, `${name}.mp4`), FPS);
    rmSync(dir, { recursive: true, force: true });
    await context.close();
  });
