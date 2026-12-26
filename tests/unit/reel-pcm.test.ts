import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { readWav } from "../../scripts/instagram/launch-reel/pcm";

/** One left and one right sample, 16-bit, with `extra` chunks before them. */
function wav(extra = Buffer.alloc(0)) {
  const head = Buffer.alloc(36);
  head.write("RIFF", 0);
  head.write("WAVEfmt ", 8);
  head.writeUInt16LE(2, 22);
  head.writeUInt32LE(48_000, 24);
  head.writeUInt16LE(16, 34);
  const data = Buffer.alloc(12);
  data.write("data", 0);
  data.writeInt16LE(0x4000, 8);
  data.writeInt16LE(-0x4000, 10);
  const file = join(mkdtempSync(join(tmpdir(), "pcm-")), "sound.wav");
  writeFileSync(file, Buffer.concat([head, extra, data]));
  return file;
}

test("a plain WAV is read, left then right", () => {
  expect([...readWav(wav())]).toEqual([0.5, -0.5]);
});

test("a WAV with a tag in its header is refused, not read shifted", () => {
  const tag = Buffer.from("LIST\x02\0\0\0ab", "latin1");
  expect(() => readWav(wav(tag))).toThrow(/-bitexact/);
});
