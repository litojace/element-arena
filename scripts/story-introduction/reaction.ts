/** The film's last panel played by any champion in any look: the page side. */
import type { CharacterId } from "@arena/shared";
import { PREMIERE_FILM } from "../../apps/client/src/story/premiere/film";
import {
  makeFilm,
  type Film,
} from "../../apps/client/src/story/premiere/film-player";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

let film: Film | undefined;
export async function react(
  champion: CharacterId,
  skin: string | undefined,
  stage: number,
  change: Partial<ComicActor> = {},
) {
  film?.close();
  document.querySelector(".story-comic")?.remove();
  const page = PREMIERE_FILM.pages.at(-1)!;
  const [panel] = page.panels;
  film = await makeFilm(
    {
      ...PREMIERE_FILM,
      pages: [
        {
          ...page,
          panels: [
            {
              ...panel,
              actors: panel.actors.map((a) => ({ ...a, ...change })),
            },
          ],
        },
      ],
    },
    { champion, skin: skin ? { skin, stage } : null },
  );
  const layer = document.createElement("section");
  layer.className = "story-comic is-premiere";
  layer.classList.toggle("is-moving", film.moving);
  layer.append(film.pages);
  document.body.append(layer);
  film.play(layer, () => {});
}
export { stepAnimations } from "../comic-clip/page-side";
