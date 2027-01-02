/**
 * Small pictures kept at hand, so none flashes in when a screen or a fight
 * shows it. `stock` downloads them ahead, a few at a time
 * (ahead-line.ts), and leaves them as files: the browser decodes one when it
 * is first drawn. Asked for all at once and decoded, the 173 skill tiles
 * stopped the game for a quarter of a second as it opened and kept 75 MB
 * (docs/skill-tiles.md, "Downloaded early, decoded when shown").
 *
 * `ready` is for a fight, which decodes nothing once it runs: that picture
 * comes now, ahead of the rest, and is decoded too.
 */
import { ahead, type AheadOf } from "./ahead-line";
import { pictureReady } from "./picture-ready";

interface Kept {
  /** Held on to: the browser forgets a picture nobody holds. */
  image: HTMLImageElement;
  /** Whether it is decoded, or can't be had; undefined until asked. */
  decoded?: boolean;
}

export interface PicturesAtHand {
  /** Downloads these in this order, each when its turn in the line comes
   *  (ahead-line.ts): `of` is what they are. */
  stock(of: AheadOf, urls: readonly string[]): void;
  /** Whether this one is here and decoded; asks for it now if it isn't. One
   *  that can't be had counts, so that it never holds a match back. */
  ready(url: string): boolean;
}

export function createPicturesAtHand(): PicturesAtHand {
  const kept = new Map<string, Kept>();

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
  return {
    stock(of, urls) {
      for (const url of urls) void ahead(of, () => download(url));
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
