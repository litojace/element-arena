/** Stereo sound as a 32-bit float WAV, and back. */
import { readFileSync, writeFileSync } from "node:fs";
import { RATE } from "./dsp";
import type { Stereo } from "./mix";

const HEADER = 44;
const FRAME_BYTES = 8;

export function writeWav(file: string, [left, right]: Stereo) {
  const data = Buffer.alloc(HEADER + left.length * FRAME_BYTES);
  data.write("RIFF", 0);
  data.writeUInt32LE(data.length - 8, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(3, 20); // IEEE float
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(RATE, 24);
  data.writeUInt32LE(RATE * FRAME_BYTES, 28);
  data.writeUInt16LE(FRAME_BYTES, 32);
  data.writeUInt16LE(32, 34);
  data.write("data", 36);
  data.writeUInt32LE(left.length * FRAME_BYTES, 40);
  for (let i = 0; i < left.length; i++) {
    data.writeFloatLE(left[i], HEADER + i * FRAME_BYTES);
    data.writeFloatLE(right[i], HEADER + i * FRAME_BYTES + 4);
  }
  writeFileSync(file, data);
}
/** How a WAV says "float", itself or (as ffmpeg does) farther on. */
const FLOATS = [3, 0xfffe];
/** Reads what `writeWav` writes, and what ffmpeg makes of it. */
export function readWav(file: string): Stereo {
  const data = readFileSync(file);
  if (
    !FLOATS.includes(data.readUInt16LE(20)) ||
    data.readUInt32LE(24) !== RATE ||
    data.readUInt16LE(32) !== FRAME_BYTES
  )
    throw new Error(`${file}: not one of our own WAV files`);
  const starts = data.indexOf("data", 36) + 8;
  const frames = Math.floor((data.length - starts) / FRAME_BYTES);
  const ears = [new Float32Array(frames), new Float32Array(frames)] as const;
  for (let i = 0; i < frames; i++) {
    ears[0][i] = data.readFloatLE(starts + i * FRAME_BYTES);
    ears[1][i] = data.readFloatLE(starts + i * FRAME_BYTES + 4);
  }
  return ears;
}
/** One mono take, as `voices/measure_takes.py` writes them: 16-bit, our rate. */
export function readTake(file: string): Float32Array {
  const data = readFileSync(file);
  const [kind, ears, rate, bits] = [
    data.readUInt16LE(20),
    data.readUInt16LE(22),
    data.readUInt32LE(24),
    data.readUInt16LE(34),
  ];
  if (kind !== 1 || ears !== 1 || rate !== RATE || bits !== 16)
    throw new Error(`${file}: not a mono 16-bit take at ${RATE} Hz`);
  return Float32Array.from(
    { length: (data.length - HEADER) / 2 },
    (_, i) => data.readInt16LE(HEADER + i * 2) / 32768,
  );
}
