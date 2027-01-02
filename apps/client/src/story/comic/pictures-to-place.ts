/**
 * A comic's painted pictures on their way into its panels, each held once.
 * A node stands in one place, so a picture that is put in two panels is
 * copied for the first and goes itself into the last. (Every still and prop
 * was there twice till 2 Jan 2027, the one painted and its copy: 174 MB of
 * the heaviest comic's 650.)
 */
import { copyOfCanvas } from "./scenery/picture-canvas";

export class PicturesToPlace {
  /** How many times each is still wanted, by its key. */
  private readonly wanted = new Map<string, number>();

  /** `key`'s picture is wanted once more: to be put in a panel, or only to be
   *  looked at till then (`lookedAt`). */
  want(key: string) {
    this.wanted.set(key, (this.wanted.get(key) ?? 0) + 1);
  }

  /** One who wanted to look at `key`'s picture has. */
  lookedAt(key: string) {
    return this.spend(key);
  }

  /** `picture`, `key`'s, to put in a panel and to draw on there: itself, if
   *  nobody wants it after this, or else a copy. */
  take(key: string, picture: HTMLCanvasElement) {
    return this.spend(key) ? picture : copyOfCanvas(picture);
  }

  /** Whether that was the last one who wanted it. (Once it is gone, whoever
   *  comes unannounced has a copy.) */
  private spend(key: string) {
    const left = (this.wanted.get(key) ?? 0) - 1;
    this.wanted.set(key, left);
    return left === 0;
  }
}
