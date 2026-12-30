/**
 * Is anybody's face in episode 2 covered for longer than a moment, by another's
 * head or the box (continuity/covered-faces.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-faces.mts [from-to | from to]
 * `from-to` is a stretch in the film's seconds, `from to` are two shots. It
 * looks only at who stands behind something (continuity/behind.ts). Some are
 * meant (one hides behind the box): look at each.
 */
import { behindIn } from "../../../continuity/behind";
import type { ByFrame } from "../../../continuity/by-frame";
import {
  reportCovered,
  type FaceSeen,
} from "../../../continuity/covered-faces";
import { FPS } from "../../../engine/scene";
import type { Subject } from "../../../engine/subjects";
import { FONT_URLS } from "../../../open-film";
import { againIfHung, inTime } from "../../../hung-pages";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { numberFrom } from "../plan/shots";
import { theShot } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";
import { readFrames } from "./read-staged";

const FACES = [
    "voltkit",
    "pyranda",
    "mossloth",
    "cindrake",
  ] as const satisfies readonly Subject[],
  /** Every so many frames. */
  STEP = 5,
  /** Pages side by side. */
  PAGES = 2;
interface Look {
  frame: number;
  names: Subject[];
}
const isFace = (who: string): who is (typeof FACES)[number] =>
  FACES.some((it) => it === who);
/** The frames of a shot in which somebody may be covered, and who. */
const looksAt = ({ frames }: ByFrame): Look[] =>
  frames
    .map(({ staged, view }, frame) => ({
      ...{ frame, view },
      names: behindIn(staged, view, new Set(FACES)).filter(isFace),
    }))
    .filter(({ frame, names }) => frame % STEP === 0 && names.length)
    .map(({ frame, names }) => ({ frame, names }));

/** So many looks to a page: one that hangs costs no more than these. */
const AT_ONCE = 8;
const seenOnPage = (number: number, looks: readonly Look[]) =>
  withFilmPage((page) =>
    inTime(
      page.evaluate(
        async ({ module, fonts, number, looks }) => {
          const { openSubjects } = (await import(
              /* @vite-ignore */ module
            )) as typeof import("./subjects-page"),
            look = await openSubjects(fonts, number),
            all = [];
          for (const { t, names } of looks) all.push(await look(t, names));
          return all;
        },
        {
          module: moduleUrl(
            "scripts/series/episodes/ep2/film/subjects-page.ts",
          ),
          ...{ fonts: FONT_URLS, number },
          looks: looks.map(({ frame, names }) => ({ t: frame / FPS, names })),
        },
      ),
      `frame ${looks[0].frame}`,
    ),
  );
async function seenIn(number: number, looks: readonly Look[]) {
  const all = [];
  for (let i = 0; i < looks.length; i += AT_ONCE)
    all.push(
      ...(await againIfHung(`shot ${number}`, () =>
        seenOnPage(number, looks.slice(i, i + AT_ONCE)),
      )),
    );
  return all;
}

const waiting = (await readFrames(...askedNumbers(process.argv.slice(2))))
    .map((it) => ({ number: numberFrom(it.shot), looks: looksAt(it) }))
    .filter(({ looks }) => looks.length),
  seen: FaceSeen[] = [];
async function look() {
  for (let it = waiting.shift(); it; it = waiting.shift()) {
    const { number, looks } = it,
      starts = Math.round(theShot(number).at * FPS);
    for (const [i, faces] of (await seenIn(number, looks)).entries())
      for (const { name, of, shows } of faces)
        seen.push({
          ...{ frame: starts + looks[i].frame, shot: number, who: name },
          // (behindIn names only who is in the picture.)
          ...{ of, inPicture: of, shows },
        });
  }
}
await withServer(() => Promise.all(Array.from({ length: PAGES }, look)));
reportCovered(seen, STEP);
