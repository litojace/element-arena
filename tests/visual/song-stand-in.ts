// Songs the visual harness serves in place of the game's recordings.
//
// The game's songs are AAC (.m4a). The Chromium that Playwright installs
// on CI has no AAC decoder: every song failed there with "Unable to decode
// audio data", so the Lobby's was asked for again three times on every page
// (audio.ts, RETRY_MS), while the cloud container's Chromium decoded them
// all. A test that counts requests then saw different things in the two
// (the story comic's reading test, 20 Dec 2026). So the harness answers a
// song's URL with a short silent WAV, which every Chromium decodes: the
// music loads the same way everywhere, as it does on a player's phone.
// Only the harness does this; the game ships its recordings unchanged.
import type { Plugin } from "vite";

/** A stand-in's length and sample rate: 2 s of silence, mono, 16-bit. */
export const STAND_IN_SECONDS = 2;
export const STAND_IN_RATE = 8000;

/** A song's own URL (what audio.ts fetches), not its `?import` module. */
export function isSongRequest(url: string) {
  const [path, query = ""] = url.split("?");
  if (/(^|&)import(&|=|$)/.test(query)) return false;
  return /\/music\/[a-z0-9-]+\.m4a$/.test(path);
}

/** A silent PCM WAV file: the 44-byte header, then zeroed samples. */
export function silentWav(
  seconds = STAND_IN_SECONDS,
  rate = STAND_IN_RATE,
): Buffer {
  const bytesPerSample = 2;
  const dataBytes = Math.round(seconds * rate) * bytesPerSample;
  const wav = Buffer.alloc(44 + dataBytes);
  wav.write("RIFF", 0, "ascii");
  wav.writeUInt32LE(36 + dataBytes, 4);
  wav.write("WAVE", 8, "ascii");
  wav.write("fmt ", 12, "ascii");
  wav.writeUInt32LE(16, 16); // The fmt chunk's size.
  wav.writeUInt16LE(1, 20); // PCM.
  wav.writeUInt16LE(1, 22); // One channel.
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * bytesPerSample, 28); // Bytes a second.
  wav.writeUInt16LE(bytesPerSample, 32); // Bytes a frame.
  wav.writeUInt16LE(bytesPerSample * 8, 34); // Bits a sample.
  wav.write("data", 36, "ascii");
  wav.writeUInt32LE(dataBytes, 40);
  return wav;
}

/** The Vite plugin: every song request gets the silent stand-in. */
export function standInSongs(): Plugin {
  const wav = silentWav();
  return {
    name: "stand-in-songs",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!isSongRequest(req.url ?? "")) return next();
        res.statusCode = 200;
        res.setHeader("Content-Type", "audio/wav");
        res.setHeader("Content-Length", wav.length);
        res.end(wav);
      });
    },
  };
}
