import { describe, expect, it } from "vitest";
import {
  isSongRequest,
  silentWav,
  STAND_IN_RATE,
  STAND_IN_SECONDS,
} from "../visual/song-stand-in";
import { MUSIC_TRACKS } from "../../apps/client/src/music-files";

// The visual harness answers the game's songs with a silent WAV that every
// Chromium decodes (tests/visual/song-stand-in.ts): CI's has no AAC decoder.
describe("the visual harness's stand-in songs", () => {
  it("is a PCM WAV whose header matches its samples", () => {
    const wav = silentWav();
    const samples = STAND_IN_SECONDS * STAND_IN_RATE;
    expect(wav.toString("ascii", 0, 4)).toBe("RIFF");
    expect(wav.readUInt32LE(4)).toBe(wav.length - 8);
    expect(wav.toString("ascii", 8, 16)).toBe("WAVEfmt ");
    expect(wav.readUInt16LE(20)).toBe(1);
    expect(wav.readUInt16LE(22)).toBe(1);
    expect(wav.readUInt32LE(24)).toBe(STAND_IN_RATE);
    expect(wav.readUInt32LE(28)).toBe(STAND_IN_RATE * 2);
    expect(wav.readUInt16LE(34)).toBe(16);
    expect(wav.toString("ascii", 36, 40)).toBe("data");
    expect(wav.readUInt32LE(40)).toBe(samples * 2);
    expect(wav.length).toBe(44 + samples * 2);
    expect(wav.subarray(44).every((b) => b === 0)).toBe(true);
  });

  it("answers every song the game has, as the dev server names it", () => {
    for (const theme of Object.keys(MUSIC_TRACKS))
      expect(
        isSongRequest(`/@fs/repo/apps/client/src/music/${theme}.m4a`),
        theme,
      ).toBe(true);
  });

  it("leaves the song's module and everything else to Vite", () => {
    for (const url of [
      "/@fs/repo/apps/client/src/music/lobby.m4a?import",
      "/@fs/repo/apps/client/src/music/lobby.m4a?t=1&import",
      "/@fs/repo/apps/client/src/music-files.ts",
      "/assets/music/lobby.webp",
      "/music/lobby.m4a.map",
    ])
      expect(isSongRequest(url), url).toBe(false);
  });
});
