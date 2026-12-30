/**
 * Pyranda's flame burns upward in every frame, however the tail or the whole
 * body is turned; only a fast way blows it back (the owner, 30 Dec: on the
 * crawler it lay over its own tail).
 *   npx tsx scripts/series/episodes/ep3/clips/check-flames.mts [shot…]
 * All shots if none is named. Tells each shot's angles, in degrees from
 * straight up, clockwise, and its height in the film's pixels.
 */
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { burnsWrong } from "./burns-upright";
import { CLIP_SHOTS } from "./clip-shots";
import { orItDies } from "./or-it-dies";

type InPage = typeof import("./flames-page");
const module = moduleUrl("scripts/series/episodes/ep3/clips/flames-page.ts"),
  named = process.argv.slice(2).map(Number),
  shots = named.length ? named : CLIP_SHOTS;
const range = (all: readonly number[]) =>
  `${Math.min(...all).toFixed(0)} to ${Math.max(...all).toFixed(0)}`;
let [looks, wrong] = [0, 0];
await withServer(async () => {
  for (const shot of shots) {
    const seen = await withFilmPage((page) =>
      orItDies(
        page,
        `shot ${shot}`,
        page.evaluate(
          async ({ module, fonts, shot }) =>
            ((await import(/* @vite-ignore */ module)) as InPage).flamesIn(
              fonts,
              shot,
            ),
          { module, fonts: FONT_URLS, shot },
        ),
      ),
    );
    if (!seen.length) continue;
    const off = seen.filter(burnsWrong);
    looks += seen.length;
    wrong += off.length;
    console.log(
      `${off.length ? "WRONG " : ""}shot ${shot}: leans ${range(seen.map((it) => it.leans))}, ${range(seen.map((it) => it.tall))} px tall, ${seen.length} frames${off.length ? `, wrong in ${off.map((it) => it.frame).join(" ")}` : ""}`,
    );
  }
});
console.log(`${looks} flames looked at, ${wrong} not upward`);
if (!looks) throw new Error("No flame burnt: nothing was seen");
if (wrong) process.exitCode = 1;
