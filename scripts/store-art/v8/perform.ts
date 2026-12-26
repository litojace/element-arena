/**
 * Performers for the v8 store art: a champion's own drawing with its mouth
 * opened in song, a prop put in its paw (the paw drawn over the prop, so the
 * prop comes out of the hand), and the drawing without the flat shadow the
 * menu art stands on (the scene casts its own: shadows.ts).
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { partLayout } from "../../../apps/client/src/animation/assets";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import { INK, type Fig } from "../v7/kit";

/** The menu art's own ground ellipse: out, where the scene casts real shadows. */
export const noGroundShadow = (svg: string) =>
  svg.replace(/<ellipse class="fighter-shadow"[^>]*\/>/g, "");

/** The game's tongue pink (creature-design.ts, Voltkit's grin). */
const TONGUE = "#ff7d9c";
/** How wide a mouth opens: a round "ooh", a full note, a belt. */
export type Note = "ooh" | "aah" | "belt";
const OPEN: Record<Note, [number, number]> = {
  ooh: [4.6, 5.6],
  aah: [6.4, 6.6],
  belt: [8, 8.6],
};
/** Each champion's mouth as creature-design.ts draws it, found by where its path starts. */
const MOUTH: Partial<Record<CharacterId, RegExp>> = {
  voltkit:
    /<path d="M93\.5 106\.5Q100 104\.5[^>]*\/><ellipse cx="100" cy="112\.3"[^>]*\/>/,
  tidefin: /<path d="M88 107Q100 117 112 107"[^>]*\/>/,
  cindrake:
    /<path d="M93 108\.5Q99 112\.5 107 106\.5"[^>]*\/><path d="M96\.4 109\.6L97\.8 113\.4L99\.4 110\.4Z"[^>]*\/>/,
};
const PLAIN_MOUTH =
  /<path d="M95\.5 109Q97\.8 112 100 109\.6Q102\.2 112 104\.5 109"[^>]*\/>/;

/** The drawing with its mouth open in song (in the head's layer, so it turns with the head). */
export function singing(id: CharacterId, note: Note) {
  const [rx, ry] = OPEN[note];
  const cy = 108.5 + ry * 0.45;
  const open =
    `<ellipse cx="100" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" stroke="none"/>` +
    `<ellipse cx="100" cy="${cy + ry * 0.52}" rx="${rx * 0.62}" ry="${ry * 0.36}" fill="${TONGUE}" stroke="none"/>` +
    // Cindrake keeps its fang.
    (id === "cindrake"
      ? `<path d="M${96 - rx * 0.3} ${cy - ry * 0.86}L${97.4 - rx * 0.3} ${cy - ry * 0.4}L${99 - rx * 0.3} ${cy - ry * 0.9}Z" fill="#ffffff" stroke="none"/>`
      : "");
  const mouth = MOUTH[id] ?? PLAIN_MOUTH;
  return (svg: string) => {
    if (!mouth.test(svg))
      throw new Error(
        `store art v8: no mouth found to open on ${id} (creature-design.ts changed?)`,
      );
    return noGroundShadow(svg.replace(mouth, open));
  };
}

/** A point in a champion's art (its 200 x 202 box) as px in the scene, for a figure placed by fig(). */
export function artPoint(
  o: Pick<Fig, "x" | "y" | "h" | "rot" | "edge">,
  ax: number,
  ay: number,
) {
  const u = o.h / 202;
  const pad = o.edge === "rim" ? 34 : o.edge === "sticker" ? 14 : 8;
  const px = o.x - o.h * 0.5 + ax * u;
  const py = o.y - o.h * 0.97 + (ay + 12) * u;
  // fig() turns the picture round 50% 80% of its padded box.
  const ox = o.x - o.h * 0.5 + 100 * u;
  const oy = o.y - o.h * 0.97 + (161.6 + 0.6 * pad) * u;
  const a = ((o.rot ?? 0) * Math.PI) / 180;
  return {
    x: ox + (px - ox) * Math.cos(a) - (py - oy) * Math.sin(a),
    y: oy + (px - ox) * Math.sin(a) + (py - oy) * Math.cos(a),
  };
}

/** Shoulder to paw, in art units. */
const ARM_LENGTH = 19;
type Arm = "armL" | "armR";
type View = "down" | "up";
type Point = { x: number; y: number };

/** Where a paw is, in art units, once its arm is turned `turn` degrees round its shoulder. */
function pawAt(
  id: CharacterId,
  arm: Arm,
  view: View,
  turn: number,
  look: SkinLook | null,
) {
  const l = partLayout(id, arm as never, view, look);
  const joint = { x: l.x * 2 + 100, y: l.y * 2 + 130 };
  // At rest the paw hangs straight under the shoulder (measured on a
  // render: the arm's box spans both arms, so it can't say where one ends).
  const rest = { x: joint.x, y: joint.y + ARM_LENGTH };
  const a = (turn * Math.PI) / 180;
  const dx = rest.x - joint.x;
  const dy = rest.y - joint.y;
  return {
    x: joint.x + dx * Math.cos(a) - dy * Math.sin(a),
    y: joint.y + dx * Math.sin(a) + dy * Math.cos(a),
  };
}

/** The turn of an arm that brings its paw nearest a point of the art, and where the paw then is. */
export function reach(
  id: CharacterId,
  arm: Arm,
  view: View,
  to: Point,
  look: SkinLook | null = null,
) {
  let best = { turn: 0, paw: pawAt(id, arm, view, 0, look), miss: Infinity };
  for (let turn = -180; turn < 180; turn += 2) {
    const paw = pawAt(id, arm, view, turn, look);
    const miss = Math.hypot(paw.x - to.x, paw.y - to.y);
    if (miss < best.miss) best = { turn, paw, miss };
  }
  return best;
}

/** Where a group of the drawing starts and ends: `<g class="name" ...>` to its own `</g>`. */
export function groupSpan(svg: string, name: string) {
  const start = svg.indexOf(`<g class="${name}"`);
  if (start < 0)
    throw new Error(
      `store art v8: no "${name}" group in the drawing (creature-design.ts changed?)`,
    );
  const tag = /<g[\s>]|<\/g>/g;
  tag.lastIndex = start;
  let depth = 0;
  for (let m = tag.exec(svg); m; m = tag.exec(svg)) {
    depth += m[0] === "</g>" ? -1 : 1;
    if (depth === 0) return { start, end: m.index + 4 };
  }
  throw new Error(`store art v8: the "${name}" group never closes`);
}

/**
 * The drawing with a prop in a paw: the prop (SVG in art units) goes on top
 * of the figure and the arm on top of the prop, so the paw grips it.
 */
export function inPaw(arm: Arm, prop: string) {
  return (svg: string) => {
    const limb = groupSpan(svg, `fighter-${arm}`);
    const group = svg.slice(limb.start, limb.end);
    const rest = svg.slice(0, limb.start) + svg.slice(limb.end);
    const body = groupSpan(rest, "fighter-character");
    const close = body.end - 4;
    return rest.slice(0, close) + prop + group + rest.slice(close);
  };
}

/** One change after another to a drawing. */
export const both =
  (...tweaks: ((svg: string) => string)[]) =>
  (svg: string) =>
    tweaks.reduce((s, t) => t(s), svg);

/**
 * A champion's arm is drawn out from its side, so turned up at the rig's
 * joint it would hang in the air beside the body. This brings a raised arm
 * back onto its shoulder: art units towards the body and down, measured on
 * renders of the three singers.
 */
const ONTO_SHOULDER = { dx: 11, dy: 5 };
/** A raised arm's pose: its turn, and the nudge onto the shoulder (mirrored for the arm on our right). */
export const raised = (arm: "armL" | "armR", turn: number) => ({
  r: turn,
  dx: arm === "armL" ? ONTO_SHOULDER.dx : -ONTO_SHOULDER.dx,
  dy: ONTO_SHOULDER.dy,
});
