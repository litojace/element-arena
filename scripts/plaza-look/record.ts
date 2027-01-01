// Records the page's screencast frames at the time each was shown. Writes
// frames/NNNNN.jpg and frames.txt, an ffmpeg concat list with each frame's
// true duration, into `out`:
//
//   ffmpeg -f concat -safe 0 -i frames.txt -vsync vfr -pix_fmt yuv420p clip.mp4
import type { Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

export async function record(
  page: Page,
  out: string,
  size: { width: number; height: number },
  act: () => Promise<void>,
) {
  mkdirSync(`${out}/frames`, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames: { t: number; file: string }[] = [];
  cdp.on("Page.screencastFrame", async (f) => {
    const file = `frames/${String(frames.length).padStart(5, "0")}.jpg`;
    frames.push({ t: f.metadata.timestamp ?? Date.now() / 1000, file });
    writeFileSync(`${out}/${file}`, Buffer.from(f.data, "base64"));
    await cdp
      .send("Page.screencastFrameAck", { sessionId: f.sessionId })
      .catch(() => {});
  });
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 88,
    maxWidth: size.width,
    maxHeight: size.height,
    everyNthFrame: 1,
  });
  await act();
  await cdp.send("Page.stopScreencast");
  if (!frames.length)
    throw new Error(`record.ts: the page sent no frames for ${out}`);
  // Each frame lasts until the next one came.
  const lines = frames.map((f, i) => {
    const next = frames[i + 1]?.t ?? f.t + 1 / 30;
    return `file '${f.file}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}`;
  });
  lines.push(`file '${frames[frames.length - 1].file}'`);
  writeFileSync(`${out}/frames.txt`, lines.join("\n") + "\n");
  writeFileSync(
    `${out}/times.json`,
    JSON.stringify(frames.map((f) => f.t - frames[0].t)),
  );
}
