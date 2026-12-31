import { readdirSync } from "node:fs";
import { basename, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { MUSIC_TRACKS } from "../../apps/client/src/music-files";
import { AUDIO_CACHES } from "../../apps/client/src/sounds/audio-caches";

const SRC = resolve(__dirname, "../../apps/client/src");
/** The recordings the game ships, songs aside. */
const sounds = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".m4a") && !/^music\W/.test(file))
  .map((file) => basename(file, ".m4a"));
/** Hashes as Vite writes them: letters, digits, "-" and "_". */
const HASHES = ["CwXXjqLN", "CLc2SV_k", "DTWO6-jx"];
/** The cache that keeps a file: the first rule that matches (sw.ts). */
const cacheOf = (name: string, hash: string) =>
  AUDIO_CACHES.find((rule) => rule.test.test(`/assets/${name}-${hash}.m4a`));

describe("the service worker's caches of the recordings", () => {
  it("keeps songs and short sounds apart, so no sound pushes a song out", () => {
    expect(sounds.length).toBeGreaterThan(100);
    for (const hash of HASHES) {
      for (const song of Object.keys(MUSIC_TRACKS))
        expect(cacheOf(song, hash)?.cache, song).toBe("arena-music-v1");
      for (const sound of sounds)
        expect(cacheOf(sound, hash)?.cache, sound).toBe("arena-sounds-v1");
    }
  });
  it("has room for every song and every sound at once", () => {
    const [songRule, soundRule] = AUDIO_CACHES;
    expect(songRule.max).toBeGreaterThanOrEqual(
      Object.keys(MUSIC_TRACKS).length,
    );
    expect(soundRule.max).toBeGreaterThanOrEqual(sounds.length);
  });
});
