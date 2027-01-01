/** A recording in any format ffmpeg reads, as stereo at our rate. */
import { execFileSync } from "node:child_process";
import { RATE } from "./dsp";
import { broughtFile } from "./private-file";
import type { Stereo } from "./mix";

const SAMPLE_BYTES = 4;
/** A minute of it: more than any recording here. */
const MOST_BYTES = RATE * 60 * 2 * SAMPLE_BYTES;

export function readRecording(file: string): Stereo {
  const data = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", broughtFile(file)].concat([
      ...["-ac", "2", "-ar", String(RATE), "-f", "f32le", "-"],
    ]),
    { maxBuffer: MOST_BYTES },
  );
  const length = Math.floor(data.length / (2 * SAMPLE_BYTES));
  if (!length) throw new Error(`${file}: nothing in it`);
  const ear = (side: number) =>
    Float32Array.from({ length }, (_, i) =>
      data.readFloatLE((i * 2 + side) * SAMPLE_BYTES),
    );
  return [ear(0), ear(1)];
}
