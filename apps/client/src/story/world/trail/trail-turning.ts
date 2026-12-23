/**
 * A trail's place turning in front of the player, the first time they come
 * back after the win that turns it (trail-turns.ts): its pictures from
 * before lie over the new ones and fade away, so the new ones fade in.
 * Only then are both loaded; every other look loads the one it shows.
 */
import { trailPictureUrls } from "./trail-pictures";

/** How long the new pictures take to come in. */
const TURN_MS = 1000;

/** Which picture each layer shows, in the trail's markup (trail-view.ts). */
const LAYERS = { far: ".wt-far-pic", ground: ".wt-ground-pic" } as const;

/** Lay the pictures from before over the trail's own; `fade` takes them away. */
export function coverWithBefore(root: HTMLElement, chapter: string) {
  const own = trailPictureUrls(chapter, true);
  const before = trailPictureUrls(chapter, false);
  const covers = (["far", "ground"] as const).flatMap((layer) => {
    const url = before?.[layer];
    if (!url || url === own?.[layer]) return [];
    return Array.from(
      root.querySelectorAll<HTMLImageElement>(LAYERS[layer]),
    ).map((picture) => {
      const cover = picture.cloneNode() as HTMLImageElement;
      cover.src = url;
      picture.after(cover);
      return cover;
    });
  });
  return {
    async fade() {
      await Promise.all(
        covers.map((cover) =>
          cover
            .animate([{ opacity: 1 }, { opacity: 0 }], {
              duration: TURN_MS,
              easing: "ease-in-out",
              fill: "forwards",
            })
            // Left (the map closed): nothing to wait for.
            .finished.catch(() => undefined),
        ),
      );
      for (const cover of covers) cover.remove();
    },
  };
}
