/**
 * The game's own drawing of a tail, taken apart: its length, which bends, and
 * what is at its tip (a flame, a bead, the light round it), which doesn't.
 */
import type { CharacterId } from "@arena/shared";
import { rigAssets, rigKey } from "../../../apps/client/src/animation/assets";
import type { Facing } from "../../../apps/client/src/animation/controller";
import { framed } from "../../../apps/client/src/champion-redesign/frame";
import { CINDRAKE_TAIL } from "../../../apps/client/src/champion-redesign/plush/cindrake";
import { PYRANDA_TAIL } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import { VOLTKIT_TAIL } from "../../../apps/client/src/champion-redesign/plush/voltkit";
import { drawingOf, mirrored } from "./drawn-on";
import { rasterize, type Picture } from "./paint";
import { chainOf, type Spine, type Station } from "./tail-chain";

interface Tailed {
  front: Spine;
  side: Spine;
  /** What is at its tip: fire stands upright whichever way the tail goes, a
   *  bead turns with it. */
  tip: "fire" | "bead";
}
const TAILED: Partial<Record<CharacterId, Tailed>> = {
  cindrake: { front: CINDRAKE_TAIL, side: CINDRAKE_TAIL, tip: "fire" },
  voltkit: { front: VOLTKIT_TAIL, side: VOLTKIT_TAIL, tip: "bead" },
  pyranda: { ...PYRANDA_TAIL, tip: "fire" },
};
/** Whether it has one that bends. */
export const hasTail = (id: CharacterId) => !!TAILED[id];
export interface TailArt {
  tip: Tailed["tip"];
  /** As it is drawn, about its root. */
  rest: readonly Station[];
  root: { x: number; y: number };
  /** Each in the body's own art units, the tail on the right. */
  length: Picture;
  glow: Picture;
  end: Picture;
}
/** Pixels an art unit: fine enough for a figure 1100 pixels tall. */
const DENSE = 6;
/** The room round the drawing, in art units. */
const ROOM = { x: 90, y: 70, w: 125, h: 120 } as const;
/** The body's own art units in the finished picture's. */
const UNFRAME = (() => {
  const [x0, y0] = framed(0, 0),
    [x1] = framed(100, 0),
    k = 100 / (x1 - x0);
  return `scale(${k}) translate(${-x0} ${-y0})`;
})();

/** A drawing's pieces: what comes before its length, that, and the rest. */
function takenApart(key: string, drawing: string) {
  const svg = new DOMParser().parseFromString(drawing, "image/svg+xml"),
    shade = svg.querySelector("g[clip-path]"),
    group = shade?.parentElement;
  if (!shade || !group)
    throw new Error(`${key}: its tail is not one shaded shape any more`);
  const all = [...group.children],
    at = all.indexOf(shade),
    isLight = (it: Element) =>
      it.getAttribute("stroke") === "none" &&
      !!it.getAttribute("fill")?.startsWith("url("),
    length = all.slice(at - 1, at + 2),
    others = all.filter((it) => !length.includes(it));
  const only = (wanted: readonly Element[]) => {
    for (const it of all) it.toggleAttribute("data-out", !wanted.includes(it));
    const copy = svg.documentElement.cloneNode(true) as Element;
    for (const it of copy.querySelectorAll("[data-out]")) it.remove();
    return copy.innerHTML;
  };
  return {
    length: only(length),
    glow: only(others.filter(isLight)),
    end: only(others.filter((it) => !isLight(it))),
  };
}
async function paintTail(
  id: CharacterId,
  facing: Facing,
  { front, side, tip }: Tailed,
): Promise<TailArt> {
  // (To the right is the left's, mirrored by the game.)
  const view = facing === "right" ? "left" : facing,
    key = rigKey(id, view, "tail"),
    asset = rigAssets(id, null).find((it) => it.key === key);
  if (!asset) throw new Error(`${key}: the game has no such tail`);
  const spine = view === "left" ? side : front,
    parts = takenApart(key, drawingOf(asset)),
    paint = (name: string, art: string) => {
      const own = `<g transform="${UNFRAME}">${art}</g>`;
      return rasterize(
        `${key}'s ${name}`,
        view === "up" ? mirrored(own) : own,
        ROOM,
        DENSE,
      );
    };
  return {
    tip,
    rest: chainOf(spine),
    root: { x: spine[0][0], y: spine[0][1] },
    length: await paint("length", parts.length),
    glow: await paint("glow", parts.glow),
    end: await paint("tip", parts.end),
  };
}

/** The tails of those who have one, from every side. */
export async function paintTails(cast: readonly CharacterId[]) {
  const painted = new Map<string, TailArt>();
  await Promise.all(
    cast.flatMap((id) => {
      const tailed = TAILED[id];
      return tailed
        ? (["down", "left", "right", "up"] as const).map(async (facing) =>
            painted.set(`${id} ${facing}`, await paintTail(id, facing, tailed)),
          )
        : [];
    }),
  );
  return (id: CharacterId, facing: Facing) => {
    const art = painted.get(`${id} ${facing}`);
    if (!art) throw new Error(`${id} has no tail that bends`);
    return art;
  };
}
