/**
 * The game's own drawing of a tail, taken apart: its length, which bends, and
 * what is at its tip (a flame, a bead, the light round it), which doesn't.
 */
import type { CharacterId } from "@arena/shared";
import {
  rigKey,
  type RigAsset,
} from "../../../apps/client/src/animation/assets";
import type { Facing } from "../../../apps/client/src/animation/controller";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import {
  framed,
  unframed,
} from "../../../apps/client/src/champion-redesign/frame";
import { CINDRAKE_TAIL } from "../../../apps/client/src/champion-redesign/plush/cindrake";
import {
  ribbon,
  ribbonEdge,
} from "../../../apps/client/src/champion-redesign/kit";
import { MIDDLE as CINDRAKE_TAIL_BEHIND } from "../../../apps/client/src/champion-redesign/plush/cindrake-tail-behind";
import {
  PYRANDA_TAIL,
  PYRANDA_TAIL_BEHIND,
} from "../../../apps/client/src/champion-redesign/plush/pyranda";
import {
  VOLTKIT_TAIL,
  VOLTKIT_TAIL_BEHIND,
} from "../../../apps/client/src/champion-redesign/plush/voltkit";
import { drawingOf, mirrored } from "./drawn-on";
import { flameFrom, onItsTail, type FlameArt } from "./flame-art";
import { partsInLook, type Looks } from "./looks";
import { rasterize, type Picture } from "./paint";
import { clipsItsShade, joinsTheBack, piecesOf } from "./tail-pieces";
import { chainOf, type Spine, type Station } from "./tail-chain";
import { reachOf, roundEnded } from "./tail-end";

interface Tailed {
  front: Spine;
  side: Spine;
  /** From behind, where it isn't the front's mirrored: it starts on the back
   *  itself, so its first stretch lies there, always as it is drawn. */
  behind?: { spine: Spine; still: number; reach?: number };
  /** What is at its tip: fire stands upright whichever way the tail goes, a
   *  bead turns with it. */
  tip: "fire" | "bead";
}
const TAILED: Partial<Record<CharacterId, Tailed>> = {
  cindrake: {
    ...{ front: CINDRAKE_TAIL, side: CINDRAKE_TAIL, tip: "fire" },
    behind: { spine: CINDRAKE_TAIL_BEHIND, still: 0.3, reach: 1.5 },
  },
  voltkit: {
    ...{ front: VOLTKIT_TAIL, side: VOLTKIT_TAIL, tip: "bead" },
    behind: { spine: VOLTKIT_TAIL_BEHIND, still: 0.36 },
  },
  pyranda: {
    ...{ ...PYRANDA_TAIL, tip: "fire" },
    behind: { spine: PYRANDA_TAIL_BEHIND, still: 0.36 },
  },
};
/** Whether it has one that bends. */
export const hasTail = (id: CharacterId) => !!TAILED[id];
export interface TailArt {
  tip: Tailed["tip"];
  /** As it is drawn, about its root. */
  rest: readonly Station[];
  root: { x: number; y: number };
  /** Its root from the joint the rig has for it, in art units. */
  fromJoint: { x: number; y: number };
  /** The share of it that never moves, from the root. */
  still: number;
  /** What joins it to the back it lies on: its shade there, under it, and
   *  over it where its outline runs out, or the cloth over its root. */
  join?: { under: Picture; over: Picture };
  /** Each in the body's own art units, the tail on the right. */
  length: Picture;
  glow: Picture;
  end: Picture;
  /** How far its round end goes past its spine's last point. */
  reach: number;
  /** Fire at its tip, which burns: in place of `end`. (The game draws its
   *  outlines on the right from behind too, and turns the whole tail over.) */
  flame?: FlameArt;
}
/** Pixels an art unit: fine enough for a figure 1100 pixels tall. */
const DENSE = 6;
/** The room round the drawing, in art units. */
const ROOM = { x: 76, y: 70, w: 139, h: 120 } as const;
/** The body's own art units in the finished picture's. */
const UNFRAME = (() => {
  const [x0, y0] = framed(0, 0),
    [x1] = framed(100, 0),
    k = 100 / (x1 - x0);
  return `scale(${k}) translate(${-x0} ${-y0})`;
})();

/** Where the game's rig has a part's joint: picture units from (100, 130), its
 *  own scale 0.5 (animation/assets.ts). */
const JOINT = { x: 100, y: 130, scale: 0.5 } as const;
/** From that joint to a spot of a tail drawn from behind, in art units, the
 *  tail to the right: the game mirrors that view. */
function fromItsJoint(asset: RigAsset, [x, y]: Spine[number]) {
  const [jointX, jointY] = unframed([
    200 - (JOINT.x + asset.x / JOINT.scale),
    JOINT.y + asset.y / JOINT.scale,
  ]);
  return { x: x - jointX, y: y - jointY };
}
/** That drawing with its tail's end round. The game's is cut straight across: its
 *  flame always hides that, and a film's can be small, or out. */
function withRoundEnd(key: string, drawing: string, spine: Spine) {
  const round = roundEnded(spine),
    swaps = [
      [ribbon(spine), ribbon(round)],
      [ribbonEdge(spine, [0, 0]), ribbonEdge(round, [0, 0])],
    ].filter(([was]) => drawing.includes(`"${was}"`));
  if (!swaps.length)
    throw new Error(`${key}: its tail does not follow its spine any more`);
  return swaps.reduce(
    (all, [was, is]) => all.replaceAll(`"${was}"`, `"${is}"`),
    drawing,
  );
}
/** A drawing's pieces, each as a drawing of its own. In a costume the whole
 *  tail is in a clip too (`…-keep`), and the cloth over its root comes last. */
function takenApart(key: string, drawing: string, joins: boolean) {
  const svg = new DOMParser().parseFromString(drawing, "image/svg+xml"),
    cloth = svg.querySelector(".skin-accessory"),
    shade = [...svg.querySelectorAll("g[clip-path]")].find(
      (it) =>
        !cloth?.contains(it) && clipsItsShade(it.getAttribute("clip-path")!),
    ),
    group = shade?.parentElement;
  if (!shade || !group)
    throw new Error(`${key}: its tail is not one shaded shape any more`);
  const all = [...group.children],
    { under, length, over, atTip } = piecesOf(all, all.indexOf(shade), joins),
    isLight = (it: Element) =>
      it.getAttribute("stroke") === "none" &&
      !!it.getAttribute("fill")?.startsWith("url("),
    parts = cloth ? [...all, cloth] : all;
  if (length.some((it) => it !== shade && it.tagName !== "path"))
    throw new Error(`${key}: its fill and outline are not round its shade`);
  const only = (wanted: readonly Element[]) => {
    for (const it of parts)
      it.toggleAttribute("data-out", !wanted.includes(it));
    const copy = svg.documentElement.cloneNode(true) as Element;
    for (const it of copy.querySelectorAll("[data-out]")) it.remove();
    return copy.innerHTML;
  };
  const end = atTip.filter((it) => !isLight(it));
  return {
    length: only(length),
    glow: only(atTip.filter(isLight)),
    end: only(end),
    /** The outlines of the end: its fire, if that is what it bears. */
    flame: () =>
      flameFrom(
        svg.documentElement,
        end
          .flatMap((it) => [it, ...it.querySelectorAll("path")])
          .filter((it) => it.tagName === "path" && !isLight(it)),
      ),
    under: only(under),
    over: only(cloth ? [...over, cloth] : over),
  };
}
async function paintTail(
  id: CharacterId,
  facing: Facing,
  { front, side, behind, tip }: Tailed,
  look?: SkinLook,
): Promise<TailArt> {
  // (To the right is the left's, mirrored by the game.)
  const view = facing === "right" ? "left" : facing,
    key = rigKey(id, view, "tail"),
    asset = partsInLook(id, look).find((it) => it.key === key);
  if (!asset) throw new Error(`${key}: the game has no such tail`);
  const fromBack = view === "up" ? behind : undefined,
    spine = fromBack?.spine ?? (view === "left" ? side : front),
    drawing = drawingOf(asset),
    // (From behind Cindrake's is a drawing of its own, its end round already.)
    ended =
      tip === "fire" && !fromBack ? withRoundEnd(key, drawing, spine) : drawing,
    joins = joinsTheBack(id, view, look),
    parts = takenApart(key, ended, joins),
    rest = chainOf(spine),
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
    rest,
    reach: fromBack?.reach ?? reachOf(spine),
    root: { x: spine[0][0], y: spine[0][1] },
    fromJoint: fromBack ? fromItsJoint(asset, spine[0]) : { x: 0, y: 0 },
    still: fromBack?.still ?? 0,
    join: fromBack && {
      under: await paint("shade on its back", parts.under),
      over: await paint("ends on its back", parts.over),
    },
    length: await paint("length", parts.length),
    glow: await paint("glow", parts.glow),
    end: await paint("tip", parts.end),
    flame:
      tip === "fire"
        ? onItsTail(key, parts.flame(), {
            x: spine[0][0] + rest[rest.length - 1].x,
            y: spine[0][1] + rest[rest.length - 1].y,
          })
        : undefined,
  };
}

/** The tails of those who have one, from every side. */
export async function paintTails(cast: readonly CharacterId[], looks?: Looks) {
  const painted = new Map<string, TailArt>();
  await Promise.all(
    cast.flatMap((id) => {
      const tailed = TAILED[id];
      return tailed
        ? (["down", "left", "right", "up"] as const).map(async (facing) =>
            painted.set(
              `${id} ${facing}`,
              await paintTail(id, facing, tailed, looks?.[id]),
            ),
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
