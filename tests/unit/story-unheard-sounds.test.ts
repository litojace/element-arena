// A sound nothing plays is a file every player carries for nothing, and a
// cue somebody will take for one that is heard. When the last page that plays
// one lets it go, its cue and its recording go too (sounds/CREDITS.md keeps a
// row only for what ships).
import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";
import {
  PREMIERE_FILM,
  TITLE_CUES,
} from "../../apps/client/src/story/premiere/film";

const SRC = "apps/client/src";
/** Everybody's to use, whether or not a page does just now. */
const STOCK = ["stepGround"];

/** The client's code, but for where sounds and cues are listed. */
const CODE = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((f) => f.endsWith(".ts"))
  .filter(
    (f) => !/^(sounds\/(files\/|sound-files)|story\/comic\/cues\/)/.test(f),
  )
  // (A page's own sounds are read from its panels: its words and ids are not
  // sounds.)
  .filter((f) => !/^(story\/comic\/chapters\/|i18n\/)/.test(f))
  .map((f) => readFileSync(`${SRC}/${f}`, "utf8"))
  .filter((text) => /COMIC_CUES|ComicCue|comicCall|SoundId|bed:|sfx/.test(text))
  .join("\n");

it("every cue of the comics is heard somewhere", () => {
  // (The premiere is a film of the comics' own kind: story/premiere/.)
  const heard = new Set<string>([
    ...[...COMICS, PREMIERE_FILM]
      .flatMap(({ pages }) => pages)
      .flatMap(({ panels }) => panels)
      .flatMap((panel) => panelCues(panel).map(([, cue]) => cue)),
    ...TITLE_CUES.map(({ cue }) => cue),
  ]);
  const unheard = Object.keys(COMIC_CUES).filter(
    (cue) =>
      !heard.has(cue) &&
      !new RegExp(`"${cue}"|COMIC_CUES\\.${cue}\\b`).test(CODE),
  );
  expect(unheard.filter((cue) => !STOCK.includes(cue))).toEqual([]);
});

it("every recording belongs to a cue, or is asked for by name", () => {
  const ofCues = new Set<string>(
    Object.values(COMIC_CUES).flatMap(({ recording, ...cue }) => [
      recording,
      ...("takes" in cue ? cue.takes : []),
    ]),
  );
  const nobodys = Object.keys(SOUND_FILES).filter(
    (id) => !ofCues.has(id) && !CODE.includes(`"${id}"`),
  );
  expect(nobodys).toEqual([]);
});
