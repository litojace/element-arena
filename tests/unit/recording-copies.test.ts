// The lossless copies of the game's recordings that a visual test renders
// (tests/visual/story-last-note.spec.ts): CI's Chromium can't decode the
// recordings themselves, and only this says a copy is of today's. After
// changing a recording, copy it again, cut to its length (ffmpeg keeps the
// padding after an AAC file's end, a browser doesn't), and write its hash:
//
//   ffmpeg -i apps/client/src/sounds/<id>.m4a -t <seconds> -sample_fmt s16 \
//     -compression_level 12 tests/fixtures/recordings/<id>.flac
//   sha256sum apps/client/src/sounds/<id>.m4a
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

const COPIES = "tests/fixtures/recordings";
const copiedFrom: Record<string, string> = JSON.parse(
  readFileSync(`${COPIES}/copied-from.json`, "utf8"),
);

it.each(Object.entries(copiedFrom))(
  "%s's copy is of the recording the game ships",
  (id, sha256) => {
    expect(existsSync(`${COPIES}/${id}.flac`)).toBe(true);
    const recording = readFileSync(`apps/client/src/sounds/${id}.m4a`);
    expect(createHash("sha256").update(recording).digest("hex")).toBe(sha256);
  },
);
