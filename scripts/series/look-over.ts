/** Looks over a film, stretch by stretch, on a few pages side by side. */
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";
import type { stretchesOf } from "./stretches";

type OpenFilm = Awaited<ReturnType<typeof openFilm>>;
type Stretch = ReturnType<typeof stretchesOf>[number];

/** Pages looking side by side: no more, the machine is shared. */
const PAGES = 3;
/** A page looks at so many stretches, then a fresh one goes on: what it keeps
 *  grows with every frame, to gigabytes over a whole film. */
const PER_PAGE = 4;

/** Has `look` see each of `stretches` once, in no order it can count on. */
export async function lookOver(
  stretches: readonly Stretch[],
  look: (film: OpenFilm, stretch: Stretch) => Promise<void>,
) {
  const waiting = [...stretches];
  const onePage = () =>
    withFilmPage(async (page) => {
      const film = await openFilm(page);
      for (const stretch of waiting.splice(0, PER_PAGE))
        await look(film, stretch);
    });
  const lookOn = async () => {
    while (waiting.length) await onePage();
  };
  await withServer(() => Promise.all(Array.from({ length: PAGES }, lookOn)));
}
