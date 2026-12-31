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
/** How many pictures a video really has, each one read. */
export const picturesIn = (video: string) =>
  Number(
    execFileSync("ffprobe", [
      ...["-v", "error", "-select_streams", "v", "-count_frames"],
      ...["-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", video],
    ]),
  );
/** Throws at a video that has more or fewer: ffmpeg may drop
 *  pictures, and says nothing, where one is packed in another way than those
 *  before it. */
export function hasPictures(video: string, count: number) {
  const has = picturesIn(video);
  if (has !== count)
    throw new Error(
      `${video} has ${has} pictures, its shots add up to ${count}`,
    );
}
/** So many of a video's frames, from one of them on. */
export interface Stretch {
  first: number;
  count: number;
  fps: number;
}
/** What has ffmpeg read only those, each once. (From half a frame before the
 *  first: its own second, rounded, may be just past it. In a film
 *  with sound it would fill that half frame with the first one again.) */
export const readsOnly = (
  video: string,
  { first, count, fps }: Stretch,
): string[] => [
  ...["-ss", (Math.max(0, first - 0.5) / fps).toFixed(5)],
  ...["-i", video, "-frames:v", `${count}`, "-fps_mode", "passthrough"],
];
/** Every frame of it or of a stretch, gray, one after the other in the same
 *  memory. */
export async function* grayFrames(
  video: string,
  { width, height }: Size,
  only?: Stretch,
) {
  const film = spawn(
    "ffmpeg",
    [
      ...["-v", "error", ...(only ? readsOnly(video, only) : ["-i", video])],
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
