/**
 * A Reel's song, at its level in the game (music.spec.ts), to OUT/<reel>/song.wav.
 *
 *   npx tsx scripts/instagram/plaza-january/song.ts <reel>
 */
import { copyFileSync } from "node:fs";
import { run } from "../reel-page";
import { REELS } from "./reels";
import { OUT } from "./view";

const name = process.argv[2];
const reel = REELS[name];
if (!reel) throw new Error(`song: no reel "${name}"`);
Object.assign(process.env, {
  MUSIC_SONG: reel.song.name,
  MUSIC_FROM: String(reel.song.from),
  MUSIC_SECONDS: String(reel.seconds),
});
// prettier-ignore
run("npx", ["playwright", "test", "--config", "scripts/instagram/playwright.config.ts", "music.spec.ts", "--trace", "off"]);
copyFileSync("instagram-clips/music.wav", `${OUT}/${name}/song.wav`);
