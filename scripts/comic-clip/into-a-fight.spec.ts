/**
 * From the Lobby into a comic, and out of it into a fight, in real time, with
 * the sound the game itself makes: nothing is mixed here. It is how one song
 * gives way to the next is heard (audio.ts holdMusic, music/reading-song.ts).
 *
 *   COMIC=ch1.knock STAGE=c1-t7 OUT=/tmp/clips \
 *     npx playwright test into-a-fight --config scripts/comic-clip/playwright.config.ts
 *
 * Writes OUT/into-a-fight.webm, its picture as this machine drew it, with its
 * sound; and into-a-fight.json, when each part began (s). The picture is no
 * measure of the game's smoothness: nothing is stepped.
 */
import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  openLobby,
  pushUntilBattle,
  skipTour,
} from "../../tests/visual/helpers";
import { briefingReady } from "../../tests/visual/story-stage-open";

const SRC = fileURLToPath(new URL("../../apps/client/src/", import.meta.url));
const COMIC = process.env.COMIC ?? "ch1.knock";
const STAGE = process.env.STAGE ?? "c1-t7";
const OUT = resolve(process.env.OUT ?? "comic-clips");
const SIZE = { width: 852, height: 393 };
/** In the Lobby first, and in the fight (ms). */
const LOBBY_MS = 6000,
  FIGHT_MS = 10_000;

/** What the page plays is recorded from its first sound on. */
function recordSound() {
  const w = window as any;
  const connect = AudioNode.prototype.connect as any;
  AudioNode.prototype.connect = function (this: AudioNode, ...to: any[]) {
    const { context } = this as { context: any };
    if (to[0] === context.destination && context instanceof AudioContext) {
      const ctx = context as any;
      if (!ctx.__tap) {
        ctx.__tap = ctx.createMediaStreamDestination();
        const recorder = new MediaRecorder(ctx.__tap.stream, {
          audioBitsPerSecond: 256_000,
        });
        const parts: Blob[] = [];
        recorder.ondataavailable = (e) => parts.push(e.data);
        recorder.onstart = () => (w.__soundFrom = Date.now());
        recorder.start();
        w.__sound = () =>
          new Promise<string>((done) => {
            recorder.onstop = () => {
              const reader = new FileReader();
              reader.onload = () =>
                done((reader.result as string).split(",")[1]!);
              reader.readAsDataURL(new Blob(parts));
            };
            recorder.stop();
          });
      }
      connect.call(this, ctx.__tap);
    }
    return connect.apply(this, to);
  } as any;
}

/** Read by its own Auto, to its end. */
async function read(page: Page, id: string) {
  await page.evaluate((comic) => {
    void (window as any).__storyComic.open(comic);
  }, id);
  await page.locator(".story-comic .sc-auto").click({ timeout: 60_000 });
  await expect(page.locator(".story-comic")).toHaveCount(0, {
    timeout: 180_000,
  });
}

/** A stage's fight, from its real room (tests/visual/story-stage-open.ts). */
async function fight(page: Page) {
  await page.evaluate(
    async ([path, id]) => {
      const w = window as any;
      w.__stage = (await import(/* @vite-ignore */ path!)).stageSnapshots(id);
      w.__room("pvp", { mode: "duel", phase: "briefing" });
      w.__snap = { ...w.__stage.briefing, code: w.__snap.code };
      const reply = w.__reply;
      w.__reply = (ev: string, data: unknown) =>
        ev === "story-stage"
          ? { ok: true, id: "me", token: "t", code: w.__snap.code }
          : reply(ev, data);
      w.__storyStage.start(id);
    },
    ["/story-stage-room.ts", STAGE],
  );
  await pushUntilBattle(page, { courtWithin: 120_000 });
  await briefingReady(page);
}

test("a comic, and the fight after it", async ({ browser }) => {
  mkdirSync(OUT, { recursive: true });
  const filmed = Date.now();
  const context = await browser.newContext({
    viewport: SIZE,
    isMobile: true,
    hasTouch: true,
    recordVideo: { dir: OUT, size: SIZE },
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page] ${e.message}`));
  await page.addInitScript(recordSound);
  await skipTour(page);
  // (The harness answers every song with silence.)
  await page.route(/\/music\/[a-z0-9-]+\.m4a$/, (route) => {
    const { pathname } = new URL(route.request().url());
    const folder = pathname.includes("/story/") ? "story/music" : "music";
    return route.fulfill({
      path: join(SRC, folder, basename(pathname)),
      contentType: "audio/mp4",
    });
  });
  await openLobby(page);
  const parts: [string, number][] = [];
  const began = (part: string) => void parts.push([part, Date.now()]);
  // (A tap starts the game's sound.)
  await page.touchscreen.tap(SIZE.width / 2, 8);
  began("lobby");
  await page.waitForTimeout(LOBBY_MS);
  began(COMIC);
  await read(page, COMIC);
  began("closed");
  await fight(page);
  began("fight");
  await page.evaluate((seconds) => {
    const w = window as any;
    const until = Date.now() + seconds * 1000;
    w.__fighting = setInterval(() => {
      if (Date.now() > until) return clearInterval(w.__fighting);
      w.__snap = { ...w.__stage.run(0.05), code: w.__snap.code };
      w.__push();
    }, 50);
  }, FIGHT_MS / 1000);
  await page.waitForTimeout(FIGHT_MS);
  began("over");
  const [sound, from] = await page.evaluate(async () => [
    (await (window as any).__sound()) as string,
    (window as any).__soundFrom as number,
  ]);
  const video = page.video()!;
  await context.close();
  const raw = join(OUT, "into-a-fight.sound.webm");
  writeFileSync(raw, Buffer.from(sound, "base64"));
  const late = ((from - filmed) / 1000).toFixed(3);
  execFileSync("ffmpeg", [
    ...["-v", "error", "-y", "-i", await video.path()],
    ...["-itsoffset", late, "-i", raw, "-map", "0:v", "-map", "1:a"],
    ...["-c", "copy", join(OUT, "into-a-fight.webm")],
  ]);
  const times = parts.map(([part, at]) => [part, (at - filmed) / 1000]);
  writeFileSync(
    join(OUT, "into-a-fight.json"),
    JSON.stringify({ soundFrom: +late, parts: times }),
  );
  console.log(JSON.stringify(times));
});
