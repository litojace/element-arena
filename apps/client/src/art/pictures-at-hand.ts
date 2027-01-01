/**
 * Small pictures kept at hand, so none flashes in when a screen or a fight
 * shows it. `stock` downloads them ahead, a few at a time and only while the
 * browser is idle, and leaves them as files: the browser decodes one when it
 * is first drawn. Asked for all at once and decoded, the 173 skill tiles
 * stopped the game for a quarter of a second as it opened and kept 75 MB
 * (docs/skill-tiles.md, "Downloaded early, decoded when shown").
 *
 * `ready` is for a fight, which decodes nothing once it runs: that picture
 * comes now, ahead of the rest, and is decoded too.
 */
import { pictureReady } from "./picture-ready";
import { createQuietQueue } from "./quiet-queue";

/** How many are on their way at once. */
export const AT_ONCE = 12;

interface Kept {
  /** Held on to: the browser forgets a picture nobody holds. */
  image: HTMLImageElement;
  /** Whether it is decoded, or can't be had; undefined until asked. */
  decoded?: boolean;
}

export interface PicturesAtHand {
  /** Downloads these in a quiet moment, in this order. `name`: what they
   *  are, for the log; `mayLoad`: waited for before each few. */
  stock(
    name: string,
    urls: readonly string[],
    mayLoad?: () => Promise<void>,
  ): void;
  /** Whether this one is here and decoded; asks for it now if it isn't. One
   *  that can't be had counts, so that it never holds a match back. */
  ready(url: string): boolean;
}

export function createPicturesAtHand(): PicturesAtHand {
  const kept = new Map<string, Kept>();
  const queue = createQuietQueue();

  const take = (url: string) => {
    let picture = kept.get(url);
    if (!picture) {
      picture = { image: new Image() };
      picture.image.src = url;
      kept.set(url, picture);
    }
    return picture;
  };
  const download = (url: string) =>
    new Promise<void>((done) => {
      if (kept.has(url)) return done();
      const { image } = take(url);
      image.addEventListener("load", () => done(), { once: true });
      image.addEventListener(
        "error",
        () => {
          // (Offline: whoever needs it asks again.)
          if (kept.get(url)?.decoded === undefined) kept.delete(url);
          done();
        },
        { once: true },
      );
    });
  function* aFewAtATime(urls: readonly string[], mayLoad: () => Promise<void>) {
    for (let i = 0; i < urls.length; i += AT_ONCE)
      // One step: a pause between the two would let a match start in it.
      yield mayLoad().then(async () => {
        await Promise.all(urls.slice(i, i + AT_ONCE).map(download));
      });
  }

  return {
    stock(name, urls, mayLoad = () => Promise.resolve()) {
      queue.add({
        name,
        wanted: () => true,
        steps: aFewAtATime(urls, mayLoad),
      });
    },
    ready(url) {
      const picture = take(url);
      if (picture.decoded === undefined) {
        picture.decoded = false;
        void pictureReady(picture.image)
          .catch(() => undefined)
          .then(() => (picture.decoded = true));
      }
      return picture.decoded;
    },
  };
}
