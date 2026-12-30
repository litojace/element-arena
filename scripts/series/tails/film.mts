/** Films acts with the tails soft_tail.py gave, over the same act in episode 2's
 *  way, and says which frames break the film's rules for tails:
 *    npx tsx scripts/series/tails/film.mts <folder> [act...] */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { actsAsked, withActs, type Acts } from "./act-page.mts";
import { softTailAt, type SoftTailFile } from "./soft-tail";

const [, , folder, ...asked] = process.argv;
if (!folder) throw new Error("Usage: film.mts <folder> [act...]");
await withActs(async (page) => {
  for (const name of await actsAsked(page, asked)) {
    const file = JSON.parse(
        readFileSync(`${folder}/${name}.tail.json`, "utf8"),
      ) as SoftTailFile,
      shots = `${folder}/${name}-frames`,
      faults = new Map<string, number[]>();
    rmSync(shots, { recursive: true, force: true });
    mkdirSync(shots, { recursive: true });
    for (const i of file.frames.keys()) {
      const t = i / file.fps;
      const drawn = await page.evaluate(
        ([it, t, soft]) =>
          (window as unknown as { acts: Acts }).acts.picture(it, t, soft),
        [name, t, softTailAt(file, t)] as const,
      );
      writeFileSync(
        `${shots}/${String(i).padStart(4, "0")}.jpg`,
        Buffer.from(drawn.picture.split(",")[1], "base64"),
      );
      for (const fault of drawn.faults) {
        const kind = fault.replace(/[\d.]+/g, "#");
        faults.set(kind, [...(faults.get(kind) ?? []), i]);
      }
    }
    execFileSync("ffmpeg", [
      ...["-y", "-loglevel", "error", "-framerate", "30"],
      ...["-i", `${shots}/%04d.jpg`, "-pix_fmt", "yuv420p", "-crf", "18"],
      `${folder}/${name}.mp4`,
    ]);
    console.log(`${name}: ${file.frames.length} frames`);
    for (const [kind, at] of faults)
      console.log(`  ${kind}: ${at.length} frames, ${at[0]} to ${at.at(-1)}`);
  }
});
