/**
 * Every shot shows what it is about (../subjects.ts), in its first frame, its
 * middle and its last, clear of where an app writes:
 *   npx tsx scripts/series/episodes/ep2/film/check-subjects.mts [shot…]
 * Fails where less of one is seen than SHOWN, and for a shot with no word on
 * what it is about.
 */
import { SAFE } from "../../../engine/captions";
import { FPS } from "../../../engine/scene";
import { isRead } from "../../../engine/subjects";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { numberFrom } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { SUBJECTS } from "../subjects";

/** So much of a subject is seen, at least. */
const SHOWN = 0.75;
const PAGES = 2;

const asked = process.argv.slice(2).map(numberFrom),
  shots = timedShots().filter(
    ({ number }) => !asked.length || asked.includes(number),
  ),
  wrong: string[] = [];
let looked = 0;
for (const { number } of shots)
  if (!SUBJECTS[number])
    wrong.push(`shot ${number}: say what it is about, in subjects.ts`);
const waiting = shots.filter(({ number }) => SUBJECTS[number]?.shows.length);
/** A page for each shot: one that went on through them all would fill up. */
async function look() {
  for (let shot = waiting.shift(); shot; shot = waiting.shift()) {
    const { number, lasts } = shot;
    await withFilmPage(async (page) => {
      const { shows, at = [0, lasts / 2, lasts - 1 / FPS] } = SUBJECTS[number];
      const seen = await page.evaluate(
        async ({ module, fonts, number, times, names }) => {
          const { openSubjects } = (await import(
              /* @vite-ignore */ module
            )) as typeof import("./subjects-page"),
            look = await openSubjects(fonts, number),
            all = [];
          for (const t of times) all.push(await look(t, names));
          return all;
        },
        {
          module: moduleUrl(
            "scripts/series/episodes/ep2/film/subjects-page.ts",
          ),
          ...{ fonts: FONT_URLS, number, times: at, names: shows },
        },
      );
      seen.forEach((subjects, i) => {
        for (const { name, shows, of, low } of subjects) {
          looked++;
          const when = `shot ${number} at ${at[i].toFixed(2)} s: ${name}`;
          if (shows < of * SHOWN || !of)
            wrong.push(`${when} is not seen whole (${shows} of ${of} spots)`);
          if (isRead(name) && low > SAFE.bottom)
            wrong.push(`${when} is where an app writes (down to ${low})`);
        }
      });
    });
    console.log(`shot ${number} looked at`);
  }
}
await withServer(() => Promise.all(Array.from({ length: PAGES }, look)));
for (const it of wrong) console.log(`WRONG ${it}`);
console.log(`${shots.length} shots, ${looked} looks, ${wrong.length} wrong`);
if (!looked) throw new Error("No subject was looked at");
if (wrong.length) process.exitCode = 1;
