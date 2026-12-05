/**
 * Dens on the page (docs/lobby-dens.md): each den's drawing is its own
 * small script, loaded behind the loading screen (preloadDens) or the first
 * time it is shown, so the game's own code carries none of them. Rules and prices are in
 * packages/shared/src/lobby-dens.ts; the look and the motion in
 * themes/poster/lobby-dens.css.
 */
import {
  DEFAULT_DEN,
  DEN_IDS,
  isDenId,
  type DenId,
} from "../../../../packages/shared/src/lobby-dens";
import { handAngles } from "./kit";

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

/**
 * Every den's drawing, loaded ahead while the loading screen is up
 * (accounts.ts warmLobby), so the Lobby's den, the picker's pictures and a
 * den you choose all show at once (owner, 5 Dec: "cho khách đợi chút cũng
 * không sao"). Eight small scripts, about 190 KB before compression.
 * Never fails: a den that didn't load loads when it shows.
 */
export function preloadDens(): Promise<unknown> {
  return Promise.allSettled(DEN_IDS.map((id) => denArt(id)));
}

let drawings = 0;
/**
 * The markup with ids of its own: the stage and the picker's thumbnails may
 * show the same den at once, and two equal ids on a page would point each
 * gradient at whichever came first.
 */
export function ownIds(art: string) {
  const prefix = `den${++drawings}-`;
  return art
    .replace(/id="den-/g, `id="${prefix}`)
    .replace(/url\(#den-/g, `url(#${prefix}`);
}

/**
 * Show a den in a box: the box keeps what it shows until the new drawing has
 * loaded (no empty flash), and a newer call wins over an older one still
 * loading. Resolves to whether this den is now showing.
 */
export async function showDen(
  box: HTMLElement,
  wanted: unknown,
): Promise<boolean> {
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
  setClocks(box);
  keepClocks();
  return true;
}

/**
 * Turn the hands of every den clock under `root` to the device's time now
 * (kit.ts clock()). A den resting under a screen (paused, lobby-dens.css)
 * is skipped and catches up when it shows again. Returns how many clocks
 * are on the page.
 */
export function setClocks(root: ParentNode = document, now = new Date()) {
  const at = handAngles(now);
  const hands = root.querySelectorAll<SVGGElement>(".den-hand");
  for (const hand of Array.from(hands)) {
    if (hand.closest(".is-covered, .has-panel, .is-settling")) continue;
    const turn = at[hand.dataset.hand as "h" | "m" | "s"];
    if (turn === undefined) continue;
    hand.setAttribute(
      "transform",
      `rotate(${Math.round(turn * 10) / 10} ${hand.dataset.c})`,
    );
  }
  return hands.length;
}
let clockTimer: ReturnType<typeof setInterval> | undefined;
/** One timer for every clock on the page, while there is one. */
function keepClocks() {
  if (clockTimer) return;
  clockTimer = setInterval(() => {
    if (document.hidden) return;
    if (!setClocks()) {
      clearInterval(clockTimer);
      clockTimer = undefined;
    }
  }, 1000);
}
