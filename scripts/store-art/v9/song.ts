/**
 * The three singers' mouths, opened in song on their 2.0 faces: the mouth the
 * face is drawn with (champion-redesign/plush/) gives way to an open one in
 * the same place, on the head's layer, so it turns with the head.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { proportioned } from "../../../apps/client/src/creature-design";
import { rigAnchors } from "../../../apps/client/src/animation/assets";
import type { Point } from "../v8/cast";

type Singer = Extract<CharacterId, "tidefin" | "voltkit" | "cindrake">;
/** Each face's own mouth, and how it opens: half as wide, how deep. */
const MOUTHS: Record<Singer, { shut: RegExp; half: number; deep: number }> = {
  tidefin: {
    shut: /<path d="M90 106Q100 115\.6 110 106"[^>]*\/>/,
    half: 6.6,
    deep: 11.5,
  },
  voltkit: {
    shut: /<path d="M93\.6 107\.6Q100 109\.[^>]*\/><ellipse cx="100" cy="114\.4"[^>]*\/>/,
    half: 7.8,
    deep: 13,
  },
  cindrake: {
    shut: /<path d="M95\.6 109\.4L97\.2 114L99\.4 109\.8Z"[^>]*\/><path d="M92 107\.6Q100 112\.8 108 106\.4"[^>]*\/>/,
    half: 8.6,
    deep: 14,
  },
};
/** Where an open mouth starts, under the nose. */
const TOP = 106;
/** The game's own: Voltkit's laugh (plush/voltkit.ts). */
const INSIDE = "#4a1b1f";
const TONGUE = "#ff7d9c";

function open(id: Singer) {
  const { half, deep } = MOUTHS[id];
  const l = 100 - half;
  const r = 100 + half;
  const low = TOP + deep;
  const shape = `M${l + 1.4} ${TOP + 1}Q100 ${TOP - 1.6} ${r - 1.4} ${TOP + 1}Q${r + 1} ${TOP + 3} ${r} ${TOP + deep * 0.5}Q${r - 1.4} ${low} 100 ${low}Q${l + 1.4} ${low} ${l} ${TOP + deep * 0.5}Q${l - 1} ${TOP + 3} ${l + 1.4} ${TOP + 1}Z`;
  const fang =
    id === "cindrake"
      ? `<path d="M${l + 2.6} ${TOP + 0.4}L${l + 4.6} ${TOP + 5}L${l + 7} ${TOP - 0.2}Z" fill="#fff" stroke-width="1"/>`
      : "";
  return (
    `<clipPath id="mouth-${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${INSIDE}" stroke="none"/>` +
    `<g clip-path="url(#mouth-${id})" stroke="none"><ellipse cx="100" cy="${low}" rx="${half * 0.8}" ry="${deep * 0.42}" fill="${TONGUE}"/><path d="M100 ${low - deep * 0.32}V${low}" stroke="#d9527a" stroke-width="1.2" stroke-linecap="round"/></g>` +
    `${fang}<path d="${shape}" fill="none" stroke-width="1.7"/>`
  );
}

/** The drawing with its mouth open in song. */
export const singing = (id: Singer) => (svg: string) => {
  const { shut } = MOUTHS[id];
  if (!shut.test(svg))
    throw new Error(
      `store art v9: no mouth found to open on ${id} (champion-redesign/plush/${id}.ts changed?)`,
    );
  return svg.replace(shut, open(id));
};

/** The bottom middle of an open mouth, in the picture's units, once the head is turned. */
export function lipOf(id: Singer, turn: number): Point {
  const [x, y] = proportioned("head", 100, TOP + MOUTHS[id].deep);
  const neck = { x: 100, y: rigAnchors.headY * 2 + 130 };
  const a = (turn * Math.PI) / 180;
  return {
    x: neck.x + (x - neck.x) * Math.cos(a) - (y - neck.y) * Math.sin(a),
    y: neck.y + (x - neck.x) * Math.sin(a) + (y - neck.y) * Math.cos(a),
  };
}
