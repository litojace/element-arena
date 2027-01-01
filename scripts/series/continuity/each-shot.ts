/** Opens each shot of a film in turn, a few side by side: a shot has a page to
 *  itself, since one that went on through them all would fill up. */
import { withFilmPage, withServer } from "../page";
import { openedIn, type FilmShot } from "./film-shot";

/** (No more: a page takes 2 to 3 GB, and so many fill a machine of 16. Run one
 *  film at a time.) */
const PAGES = 2;
type OpenShot = Awaited<ReturnType<typeof openedIn>>;

/** Goes on past a shot that fails: names it at once, for whoever watches a long
 *  run, and again at the end. */
export async function eachShot(
  shots: readonly FilmShot[],
  work: (shot: FilmShot, opened: OpenShot) => Promise<void>,
) {
  const queue = [...shots],
    failed: string[] = [];
  async function workOn() {
    for (let shot = queue.shift(); shot; shot = queue.shift()) {
      const it = shot;
      await withFilmPage(async (page) =>
        work(it, await openedIn(page, it)),
      ).catch((error: unknown) => {
        const what = `shot ${it.name}: ${String(error).split("\n")[0]}`;
        console.error(`FAILED ${what}`);
        failed.push(what);
      });
    }
  }
  await withServer(() => Promise.all(Array.from({ length: PAGES }, workOn)));
  for (const it of failed) console.error(`FAILED ${it}`);
  console.log(`${shots.length - failed.length} of ${shots.length} shots`);
  if (failed.length) process.exitCode = 1;
}
