/** A finished video's size, and its frames as gray pixels. */
import { execFileSync, spawn } from "node:child_process";
import type { Size } from "./edge-strips";

export function sizeOfVideo(video: string): Size & { fps: number } {
  const probe = execFileSync(
    "ffprobe",
    [
      ...["-v", "error", "-of", "json"],
      ...["-select_streams", "v", "-show_streams", video],
    ],
    { encoding: "utf8" },
  );
  const [stream] = JSON.parse(probe).streams;
  if (!stream) throw new Error(`No picture in ${video}`);
  const [frames, seconds] = stream.r_frame_rate.split("/").map(Number);
  return {
    width: stream.width,
    height: stream.height,
    fps: frames / seconds,
  };
}
/** Every frame of it, gray, one after the other in the same memory. */
export async function* grayFrames(video: string, { width, height }: Size) {
  const film = spawn(
    "ffmpeg",
    [
      ...["-v", "error", "-i", video],
      ...["-f", "rawvideo", "-pix_fmt", "gray", "-"],
    ],
    { stdio: ["ignore", "pipe", "inherit"] },
  );
  const frame = new Uint8Array(width * height);
  let filled = 0;
  for await (const chunk of film.stdout as AsyncIterable<Buffer>)
    for (let read = 0; read < chunk.length;) {
      const some = chunk.subarray(read, read + frame.length - filled);
      frame.set(some, filled);
      filled += some.length;
      read += some.length;
      if (filled < frame.length) continue;
      yield frame;
      filled = 0;
    }
}
