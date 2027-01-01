/**
 * Lists every shot with the box in it, and how its camera sees the box:
 *   npx tsx scripts/series/episodes/ep2/film/box-views.mts > scripts/series/episodes/ep2/plan/box-views.md
 */
import { moduleUrl, withFilmPage, withServer } from "../../../page";

await withServer(() =>
  withFilmPage(async (page) => {
    const all = await page.evaluate(
      async (module) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./box-views-page")
        ).boxViews(),
      moduleUrl("scripts/series/episodes/ep2/film/box-views-page.ts"),
    );
    console.log(
      "# Every shot with the box, and how its camera sees it\n\nMade by `npx tsx scripts/series/episodes/ep2/film/box-views.mts > scripts/series/episodes/ep2/plan/box-views.md`, at the start, the middle and the end of each shot.\n\n| Shot | At | Box | Faces us | Camera over it | Camera to its right | Turned | Front, px |\n| - | - | - | - | - | - | - | - |",
    );
    for (const it of all)
      console.log(
        `| ${it.shot} | ${it.t.toFixed(1)} s | ${it.how} | ${it.faces} | ${it.over.toFixed(0)}° | ${it.beside.toFixed(0)}° | ${it.tip.toFixed(0)}° | ${it.wide.toFixed(0)} |`,
      );
  }),
);
