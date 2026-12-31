/** Films a scene that a page draws moment by moment: its frames into a folder
 *  of their own, then a small silent clip of them. */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TO_VIDEO } from "./video-levels";

export interface FilmedFrame {
  /** A picture as a data URL. */
  url: string;
  /** What is wrong in it. */
  faults: readonly string[];
}
export interface Filming {
  folder: string;
  name: string;
  seconds: number;
  fps: number;
  /** In their order: what swings goes on from the frame before. */
  frame(t: number): Promise<FilmedFrame>;
}
/** How many faults it had; each is told with its moment. */
export async function filmFrames({
  folder,
  name,
  seconds,
  fps,
  frame,
}: Filming): Promise<number> {
  const frames = join(folder, name);
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });
  let wrong = 0;
  for (let i = 0; i < Math.round(seconds * fps); i++) {
    const t = i / fps,
      { url, faults } = await frame(t);
    writeFileSync(
      join(frames, `${String(i).padStart(4, "0")}.jpg`),
      Buffer.from(url.split(",")[1], "base64"),
    );
    for (const it of faults)
      console.log(`WRONG ${name}, ${t.toFixed(2)} s: ${it}`);
    wrong += faults.length;
  }
  execFileSync("ffmpeg", [
    ...["-v", "error", "-y", "-framerate", String(fps)],
    ...["-i", join(frames, "%04d.jpg")],
    ...["-vf", `scale=720:-2,${TO_VIDEO}`],
    ...["-c:v", "libx264", "-crf", "20", "-movflags", "+faststart"],
    join(folder, `${name}.mp4`),
  ]);
  return wrong;
}
