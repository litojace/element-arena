// In the harness page: a shipped page with its faces painted anew. A whole
// page takes minutes to paint; its faces alone take seconds, so a face can be
// looked at on its boss while it is being drawn.
import { canvas2d } from "../../../apps/client/src/app/canvas2d";
import {
  paintAtlas,
  type PieceSpec,
} from "../../../apps/client/src/boss-redesign/kit/atlas";
import type { PagePicture } from "../../../apps/client/src/boss-redesign/kit/page";

/** The pieces that are a face, or carry one: eyes, mouths, noses, glasses. */
const FACES = /^(fz_|ck_)?(eyes?_|mouth_|sunglasses_|whisker_)|^head_[0-2]/;
const isFace = (name: string) => FACES.test(name);
const pieceOf = (frame: string) => frame.split("~")[0];

const loaded = (url: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => fail(Error("a shipped page didn't load"));
    image.src = url;
  });

/** The page with every face repainted from `pieces`, laid under the old ones. */
export async function withFreshFaces(
  page: PagePicture,
  pieces: PieceSpec[],
): Promise<PagePicture> {
  const old = await loaded(page.url),
    fresh = paintAtlas(pieces.filter(({ name }) => isFace(name))),
    canvas = document.createElement("canvas");
  canvas.width = Math.max(old.width, fresh.canvas.width);
  canvas.height = old.height + fresh.canvas.height;
  const ctx = canvas2d(canvas, "a page with fresh faces");
  ctx.drawImage(old, 0, 0);
  ctx.drawImage(fresh.canvas, 0, old.height);
  const kept = <T>(all: Record<string, T>) =>
    Object.entries(all).filter(([name]) => !isFace(pieceOf(name)));
  return {
    url: canvas.toDataURL(),
    frames: Object.fromEntries([
      ...kept(page.frames),
      ...Object.entries(fresh.frames).map(([name, f]) => [
        name,
        { ...f, y: f.y + old.height },
      ]),
    ]),
    splits: Object.fromEntries([
      ...kept(page.splits),
      ...Object.entries(fresh.splits),
    ]),
  };
}
