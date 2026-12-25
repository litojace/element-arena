/**
 * Renders a Reel's sounds with the game's own code
 * (scripts/pvp-video/game-sound.ts): a song alone, or one of the game's
 * sounds alone, each to a WAV. Used by launch-reel/ and reels-2-0/.
 */
import type { Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FPS } from "../app-store/preview/film";
import {
  realSongs,
  renderGameSound,
  type SoundFrame,
  type SoundInput,
} from "../pvp-video/game-sound";
import type { Clip } from "./launch-reel/hits";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
/** The player who hears a clip also makes it, so it plays full and centred. */
const ME = { x: 800, y: 450, ult: 0 };
const SILENT: SoundFrame = {
  phase: "playing",
  remaining: 60,
  won: false,
  me: ME,
  events: [],
};
const CLIP_SECONDS = 2;

/** The page the sounds render in: the harness, with the game's real songs. */
export async function openSoundPage(page: Page) {
  await realSongs(page, ROOT);
  await page.goto("/");
}

async function render(
  page: Page,
  file: string,
  timeline: SoundFrame[],
  music: Pick<SoundInput, "song" | "songFrom" | "backgroundGain">,
) {
  const wav = await page.evaluate(renderGameSound, {
    root: ROOT,
    timeline,
    tick: FPS,
    tail: 0,
    ...music,
  });
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(wav, "base64"));
}
const silence = (frames: number) =>
  Array.from({ length: frames }, () => SILENT);

/** `frames` of a song from `songFrom` seconds in, nothing over it. */
export const renderSong = (
  page: Page,
  file: string,
  song: SoundInput["song"],
  songFrom: number,
  frames: number,
) => render(page, file, silence(frames), { song, songFrom, backgroundGain: 1 });

/** One of the game's sounds, no song under it. */
export function renderClip(page: Page, file: string, event: Clip) {
  const by = { ...ME, id: 1, owner: "me", source: "me", target: "foe" };
  const timeline = silence(CLIP_SECONDS * FPS);
  timeline[0] = { ...SILENT, events: [{ ...by, ...event }] };
  return render(page, file, timeline, { songFrom: 0, backgroundGain: 0 });
}
