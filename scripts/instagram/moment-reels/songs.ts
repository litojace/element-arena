/**
 * The songs a Reel can carry (README.md here), and the second each starts on
 * so that one of its bars opens on a tick of the fight. The recordings are
 * OUT/songs/<name>.m4a, never committed here.
 */
import { existsSync } from "node:fs";
import type { Page } from "@playwright/test";
import { playedOn, shownFrames } from "./edit-list";
import { FPS, OUT } from "./plan";
import type { Reel } from "./reel";

/** Each song's level in the game's mix, and its tempo (four beats a bar). */
export const SONGS = {
  "pvp-funk": { gain: 0.346, bpm: 128 },
  "pvp-hero": { gain: 0.338, bpm: 160 },
  "lobby-stroll": { gain: 0.221, bpm: 100 },
};
/** The song whose place in the game's sound a Reel's song takes, and its
 * level there (music-files.ts, MUSIC_TRACKS). */
const PLACE = { track: "pvp", gain: 0.363 } as const;

/** The second of its song a Reel starts on. */
export function songFrom({ edit, song }: Pick<Reel, "edit" | "song">) {
  const frame = playedOn(shownFrames(edit), song.on).at(-1);
  if (frame === undefined)
    throw new Error(`songs: ${song.name}'s tick ${song.on} is never played`);
  const from = (song.bar * 240) / SONGS[song.name].bpm - frame / FPS;
  if (from < 0)
    throw new Error(`songs: ${song.name}'s bar ${song.bar} comes too early`);
  return from;
}

/** Has the page play a Reel's recording where the game plays its own; gives
 * what renderGameSound needs. */
export async function serveSong(page: Page, reel: Reel) {
  const { name } = reel.song;
  const file = `${OUT}/songs/${name}.m4a`;
  if (!existsSync(file)) throw new Error(`songs: no recording at ${file}`);
  await page.route(
    new RegExp(`/music/${PLACE.track}\\.m4a(\\?(?!.*import).*)?$`),
    (route) => route.fulfill({ path: file, contentType: "audio/mp4" }),
  );
  return {
    song: PLACE.track,
    songFrom: songFrom(reel),
    backgroundGain: SONGS[name].gain / PLACE.gain,
  };
}
