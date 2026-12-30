/**
 * What rests on a head (the box, the hat) touches it in every frame: its foot
 * reaches a little into the fur, never air between them.
 *   npx tsx scripts/series/episodes/ep3/clips/check-rests.mts [--every n] [shot…]
 * The measure itself is any episode's: props/rests-on.ts.
 * Fails where there is air; says each shot's least and most, in rig units (a
 * champion is 85 high). Shot 2b is asked for as "forty-floors".
 */
import { parseArgs } from "node:util";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { orItDies } from "../../../or-it-dies";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { every: { type: "string", default: "1" } },
});
type InPage = typeof import("./rests-page");
const module = moduleUrl("scripts/series/episodes/ep3/clips/rests-page.ts"),
  every = Number(values.every);
/** A page of its own each: one page for all runs out of memory. */
const restsIn = (shot: string) =>
  withFilmPage((page) =>
    orItDies(
      page,
      `shot ${shot}`,
      page.evaluate(
        async ({ module, fonts, shot, every }) =>
          ((await import(/* @vite-ignore */ module)) as InPage).restsIn(
            fonts,
            shot,
            every,
          ),
        { module, fonts: FONT_URLS, shot, every },
      ),
    ),
  );
let [looks, wrong] = [0, 0];
await withServer(async () => {
  for (const shot of positionals) {
    const found = await restsIn(shot);
    for (const key of new Set(found.map((it) => `${it.who}'s ${it.what}`))) {
      const its = found.filter((it) => `${it.who}'s ${it.what}` === key),
        into = its.map((it) => it.into),
        air = its.filter((it) => it.into < 0);
      looks += its.length;
      wrong += air.length;
      console.log(
        `${air.length ? "WRONG " : ""}shot ${shot}: ${key} reaches ${Math.min(...into).toFixed(2)} to ${Math.max(...into).toFixed(2)} into the head, ${its.length} frames${air.length ? `, air in ${air.map((it) => it.frame).join(" ")}` : ""}`,
      );
    }
  }
});
console.log(`${looks} looks, air in ${wrong}`);
if (!looks) throw new Error("Nothing rests on a head there: nothing was seen");
if (wrong) process.exitCode = 1;
