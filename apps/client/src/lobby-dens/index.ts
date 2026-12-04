/**
 * Dens on the page (docs/lobby-dens.md): each den's drawing is its own
 * small script, loaded the first time it is shown, so the game's start
 * carries none of them. Rules and prices are in
 * packages/shared/src/lobby-dens.ts; the look and the motion in
 * themes/poster/lobby-dens.css.
 */
import { DEFAULT_DEN, isDenId, type DenId } from "../../../../packages/shared/src/lobby-dens";

type Draw = () => string;
const loaders = import.meta.glob<{ default: Draw }>("./dens/*.ts");
const drawn = new Map<DenId, string>();
const loading = new Map<DenId, Promise<string>>();

/** A den's drawing, loaded once, then kept. */
export function denArt(id: DenId): Promise<string> {
  const kept = drawn.get(id);
  if (kept) return Promise.resolve(kept);
  let load = loading.get(id);
  if (!load) {
    const loader = loaders[`./dens/${id}.ts`];
    load = (loader ? loader() : Promise.reject(new Error(`No den ${id}`))).then(
      (m) => {
        const art = m.default();
        drawn.set(id, art);
        loading.delete(id);
        return art;
      },
      (error) => {
        loading.delete(id);
        throw error;
      },
    );
    loading.set(id, load);
  }
  return load;
}

let drawings = 0;
/**
 * The markup with ids of its own: the stage and the picker's thumbnails may
 * show the same den at once, and two equal ids on a page would point each
 * gradient at whichever came first.
 */
export function ownIds(art: string) {
  const prefix = `den${++drawings}-`;
  return art.replace(/id="den-/g, `id="${prefix}`).replace(/url\(#den-/g, `url(#${prefix}`);
}

/**
 * Show a den in a box: the box keeps what it shows until the new drawing has
 * loaded (no empty flash), and a newer call wins over an older one still
 * loading. Resolves to whether this den is now showing.
 */
export async function showDen(box: HTMLElement, wanted: unknown): Promise<boolean> {
  const id: DenId = isDenId(wanted) ? wanted : DEFAULT_DEN;
  if (box.dataset.den === id && box.firstElementChild) return true;
  box.dataset.denWanted = id;
  let art: string;
  try {
    art = await denArt(id);
  } catch {
    if (id === DEFAULT_DEN) return false;
    return showDen(box, DEFAULT_DEN);
  }
  if (box.dataset.denWanted !== id || !box.isConnected) return false;
  box.innerHTML = ownIds(art);
  box.dataset.den = id;
  return true;
}
