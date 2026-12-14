/**
 * Fight-size clips for the Legendary effects audit
 * (docs/skins/legendary-fx-proposal/README.md): one fighter wearing a skin
 * idles, walks, dashes, attacks, casts a skill and its ultimate at a
 * training dummy, at 844×390 (a phone in landscape), on Playwright's clock
 * as scripts/ult-video does (each frame stepped by 1/30 s and saved).
 *
 *   LOOKS=voltkit-hero-squad,voltkit-sky-pirates,voltkit-stormcrown OUT=/tmp/fx \
 *     npx playwright test --config scripts/legendary-fx/playwright.config.ts scripts/legendary-fx/fight.spec.ts --trace off
 *
 * Writes <OUT>/<look>.mp4 (the whole screen), <look>-zoom.mp4 (the fighter
 * at 3×) and <look>-strip.png (one frame of each beat, zoomed).
 * GRAPHICS=low|medium|high (default high), MOTION=reduced, STAGE=1..3.
 */
import { test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";

const LOOKS = (process.env.LOOKS ?? "voltkit-sky-pirates").split(",");
const OUT = resolve(process.env.OUT ?? "legendary-fx");
const GRAPHICS = process.env.GRAPHICS ?? "high";
const REDUCED = process.env.MOTION === "reduced";
const STAGE = Number(process.env.STAGE) || 3;
/** The skill cast at 3.3 s (0-based; Astrabun's Skill 1 is a blink that
 * leaves the zoomed box, so its clips cast Skill 2). */
const SKILL = Number(process.env.SKILL) || 0;
/** The court (an ArenaId, e.g. neon-rooftop); a random one otherwise. */
const COURT = process.env.COURT ?? null;
const FPS = 30;
const VIEW = {
  width: Number(process.env.WIDTH) || 844,
  height: Number(process.env.HEIGHT) || 390,
};
/** Beats of the clip, in seconds: what the fighter does from then on. */
const BEATS = [
  { at: 0, name: "idle" },
  { at: 1.0, name: "walk" },
  { at: 2.0, name: "dash" },
  { at: 2.4, name: "basic, walk back" },
  { at: 3.3, name: "skill" },
  { at: 4.1, name: "ultimate" },
] as const;
const SECONDS = 7;
/** When the walk back after the dash ends (WALK_BACK env to tune). */
const WALK_BACK = Number(process.env.WALK_BACK) || 3.1;
/** Frames picked for the strip: the middle of each beat. */
const STRIP_AT = [0.5, 1.15, 2.1, 2.45, 3.6, 4.4, 5.2];

for (const look of LOOKS)
  test(`fight ${look}`, async ({ browser }) => {
    test.setTimeout(900_000);
    const champion = look.split("-")[0];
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
        try {
          localStorage.setItem("ea-graphics", graphics as string);
          if (reduced) localStorage.setItem("ea-reduce-motion", "on");
        } catch {}
      },
      [GRAPHICS, REDUCED] as const,
    );
    await page.clock.install();
    await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(
      async ({ champion, look, stage, court }) => {
        const w = window as any;
        const m = await import("/rooms.ts");
        const a = new m.Arena("PVP123", "duel");
        a.serial = w.__arena?.serial ?? 0;
        // The player's own fighter stands still: the client predicts it from
        // the page's own (empty) input, so the skinned fighter is another
        // seat, driven here, and "me" is the training dummy it fights.
        a.add("me", "Dummy", champion === "terradon" ? "voltkit" : "terradon");
        a.add("hero", "Skin", champion);
        const [dummy, me] = a.players;
        if (look !== champion)
          me.championLooks = { [champion]: { skin: look, stage } };
        if (court) {
          a.rotateArenas = false;
          a.arenaId = court;
        }
        a.start();
        a.phase = "playing";
        a.deadline = a.time + 185;
        me.x = 820;
        me.y = 560;
        dummy.x = 960;
        dummy.y = 470;
        w.__arena = a;
        w.__act = { dx: 0, dy: 0, dash: false, basic: false, skill: -1 };
        w.__tick = () => {
          const act = w.__act;
          w.__act = {
            dx: act.dx,
            dy: act.dy,
            dash: false,
            basic: false,
            skill: -1,
          };
          for (const p of a.players) p.hp = Math.max(p.hp, 500);
          if (act.skill === m.ULT_SLOT) me.ult = 100;
          a.submit(me, {
            ...m.blankInput(),
            seq: me.ack + 1,
            dx: act.dx,
            dy: act.dy,
            aimX: dummy.x,
            aimY: dummy.y,
            dash: act.dash,
            basic: act.basic,
            skill: act.skill,
          });
          a.submit(dummy, {
            ...m.blankInput(),
            seq: dummy.ack + 1,
            aimX: me.x,
            aimY: me.y,
          });
          a.tick();
          w.__snap = m.packSnapshot(a.snapshot());
          w.__push();
        };
        w.__ult = m.ULT_SLOT;
      },
      { champion, look, stage: STAGE, court: COURT },
    );
    for (let i = 0; i < 40; i++) {
      await page.evaluate(() => (window as any).__tick());
      await page.clock.runFor(1000 / FPS);
    }
    await page.waitForTimeout(1500);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    const dir = join(OUT, `${look}-frames`);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const frames = Math.round(SECONDS * FPS);
    const at = (s: number) => Math.round(s * FPS);
    for (let f = 0; f < frames; f++) {
      // Down and back, a dash left and a walk back, an attack, a skill and
      // the ultimate, so the fighter stays in the zoomed box.
      const script: Record<number, string> = {
        [at(1.0)]: "w.__act.dy = 1",
        [at(1.3)]: "w.__act.dy = -1",
        [at(1.6)]: "w.__act.dy = 0",
        [at(2.0)]: "w.__act.dx = -1; w.__act.dash = true",
        [at(2.1)]: "w.__act.dx = 0",
        [at(2.4)]: "w.__act.basic = true",
        [at(2.5)]: "w.__act.dx = 1",
        [at(WALK_BACK)]: "w.__act.dx = 0",
        [at(3.3)]: `w.__act.skill = ${SKILL}`,
        [at(4.1)]: "w.__act.skill = w.__ult",
      };
      const act = script[f] ?? "";
      if (act) await page.evaluate(`(() => { const w = window; ${act}; })()`);
      await page.evaluate(() => (window as any).__tick());
      await page.clock.runFor(1000 / FPS);
      writeFileSync(
        join(dir, `${String(f).padStart(4, "0")}.png`),
        await page.screenshot({ animations: "allow" }),
      );
    }
    const ff = (...args: string[]) =>
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
    const enc = [
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "20",
      "-movflags",
      "+faststart",
    ];
    ff(
      "-framerate",
      String(FPS),
      "-i",
      join(dir, "%04d.png"),
      ...enc,
      join(OUT, `${look}.mp4`),
    );
    // The camera follows the dummy; the skinned fighter stands at the same
    // spot on screen in every clip. At 2× device pixels the 1688×780 frame
    // is cut to a 560×420 box round it, then shown at 840×630 (3× CSS).
    // The zoomed box was placed for 844×390; other sizes keep the screen.
    if (VIEW.width === 844 && VIEW.height === 390) {
      const crop = "crop=560:420:380:270,scale=840:630:flags=lanczos";
      ff(
        "-framerate",
        String(FPS),
        "-i",
        join(dir, "%04d.png"),
        "-vf",
        crop,
        ...enc,
        join(OUT, `${look}-zoom.mp4`),
      );
      const picks = STRIP_AT.map((s) =>
        join(dir, `${String(at(s)).padStart(4, "0")}.png`),
      );
      execFileSync("convert", [
        ...picks.flatMap((p) => [
          "(",
          p,
          "-crop",
          "560x420+380+270",
          "+repage",
          ")",
        ]),
        "+append",
        join(OUT, `${look}-strip.png`),
      ]);
    }
    writeFileSync(
      join(OUT, `${look}.json`),
      JSON.stringify({
        look,
        graphics: GRAPHICS,
        reduced: REDUCED,
        stage: STAGE,
        beats: BEATS,
        strip: STRIP_AT,
      }),
    );
    if (!process.env.SHOTS) rmSync(dir, { recursive: true, force: true });
    await context.close();
  });
