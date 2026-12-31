/**
 * Renders a Reel's sound with the game's own code (README.md here): its song
 * without a break, and the fight's sounds under the frames that play it; a
 * photo and the rewind have the song alone, and the Reel's own cues. To OUT/sound/<reel>.wav.
 *
 *   REEL=<reel> npx playwright test \
 *     --config scripts/instagram/moment-reels/playwright.config.ts sound.spec.ts --trace off
 */
import { test } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { renderGameSound, type SoundFrame } from "../../pvp-video/game-sound";
import { openSoundPage } from "../render-sound";
import { addCues, cuesOf } from "./cues";
import { shownFrames } from "./edit-list";
import { FPS, OUT, WARM_UP } from "./plan";
import { reelOf } from "./reels";
import { serveSong } from "./songs";

type Heard = {
  events: { id: number }[];
  players: { id: string; x: number; y: number }[];
};
const name = process.env.REEL ?? "";

test(`sound ${name}`, async ({ page }) => {
  test.setTimeout(600_000);
  const reel = reelOf(name);
  const { edit, take } = reel;
  const file = `${OUT}/dumps/${name}-heard.json`;
  const snaps: Heard[] = JSON.parse(readFileSync(file, "utf8"));
  // The renderer plays each event id once; a blow shown twice is heard twice.
  let id = 0;
  let newest = 0;
  const timeline: SoundFrame[] = shownFrames(edit).map(
    ({ tick, how }, f, all) => {
      const at = WARM_UP + tick - take.from;
      const snap = snaps[at];
      if (!snap) throw new Error(`sound: ${file} has no tick ${tick}`);
      // A snapshot repeats the last moments' events: only its own are new.
      if (all[f - 1]?.tick !== tick - 1)
        newest = Math.max(0, ...(snaps[at - 1]?.events ?? []).map((e) => e.id));
      const own = snap.events.filter((e) => e.id > newest);
      newest = Math.max(newest, ...own.map((e) => e.id));
      const hero = snap.players.find((p) => p.id === "me")!;
      return {
        phase: "playing",
        remaining: 60,
        won: false,
        me: { x: hero.x, y: hero.y, ult: 0 },
        events: how === "played" ? own.map((e) => ({ ...e, id: ++id })) : [],
      };
    },
  );
  await openSoundPage(page);
  const music = await serveSong(page, reel);
  const wav = await page.evaluate(renderGameSound, {
    root: path.resolve("."),
    timeline,
    tick: FPS,
    tail: 0,
    ...music,
  });
  mkdirSync(`${OUT}/sound`, { recursive: true });
  const sound = `${OUT}/sound/${name}.wav`;
  writeFileSync(sound, Buffer.from(wav, "base64"));
  addCues(sound, cuesOf(reel, shownFrames(edit)));
});
