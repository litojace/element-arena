/**
 * The first and the last frame of each shot of episode 3, to look at every cut
 * without filming the shots:
 *   npx tsx scripts/series/episodes/ep3/film/picture-ends.mts <folder> [shot…]
 * All shots if none is named. <folder>/<shot>-start.jpg and -end.jpg.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FPS } from "../../../engine/scene";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { orItDies } from "../clips/or-it-dies";
import { CUT_SHOTS, cutShot, filmedAs, type CutShot } from "../plan/cut";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
mkdirSync(folder, { recursive: true });
const shots = asked.length ? asked.map(cutShot) : CUT_SHOTS,
  PAGES = 2,
  /** What swings comes to rest on the way to the last frame. */
  LEAD = 0.4;

async function ends({ name, lasts }: CutShot) {
  const urls = await withFilmPage((page) =>
    orItDies(
      page,
      `shot ${name}`,
      page.evaluate(
        async ({ module, fonts, shot, times }) => {
          const { openMoving } = (await import(
            /* @vite-ignore */ module
          )) as typeof import("../clips/clip-page");
          const clip = await openMoving(fonts, shot);
          return times.map((t) => clip.frame(t).url);
        },
        {
          module: moduleUrl("scripts/series/episodes/ep3/clips/clip-page.ts"),
          ...{ fonts: FONT_URLS, shot: filmedAs(name) },
          times: [0, Math.max(0, lasts - LEAD), lasts - 1 / FPS],
        },
      ),
    ),
  );
  for (const [end, url] of [
    ["start", urls[0]],
    ["end", urls[2]],
  ])
    writeFileSync(
      join(folder, `${name}-${end}.jpg`),
      Buffer.from(url.split(",")[1], "base64"),
    );
}
const failed: string[] = [];
await withServer(() =>
  Promise.all(
    Array.from({ length: PAGES }, async (_, page) => {
      for (const shot of shots.filter((_, i) => i % PAGES === page))
        await ends(shot).catch((error: unknown) => {
          failed.push(`shot ${shot.name}: ${String(error).split("\n")[0]}`);
        });
    }),
  ),
);
for (const it of failed) console.error(it);
console.log(`${shots.length - failed.length} of ${shots.length} shots`);
if (failed.length) process.exitCode = 1;
