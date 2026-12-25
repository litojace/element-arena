import { alongSpine, group } from "./kit";

/**
 * Where redesigned Lumoth's antennae grow: its drawing (plush/lumoth.ts) and
 * the skins that hang something on them (skins/antenna-hang.ts) share these.
 */
type Spine = readonly (readonly [number, number, number])[];
/**
 * The stem of the one on the viewer's right: up from the crown, then over and
 * outward. Its third number is how long the comb's teeth are there.
 */
export const STEM: Spine = [
  [113, 61, 9],
  [116, 42, 11],
  [130, 27, 8],
  [153, 21, 2.5],
];

/** How an antenna is turned and moved for the profile, facing left. */
interface Turn {
  move: readonly [number, number];
  scale: number;
  /** Degrees, about PIVOT. */
  turn: number;
}
const PIVOT = [112, 62] as const;
export const FAR: Turn = { move: [-13, 10], scale: 0.86, turn: -13 };
export const NEAR: Turn = { move: [14, 9], scale: 0.86, turn: 6 };

export const turned = (art: string, { move, scale, turn }: Turn) =>
  group(
    art,
    `translate(${move.join(" ")}) scale(${scale}) rotate(${turn} ${PIVOT.join(" ")})`,
  );

/** A place on the stem, `u` from its root (0) to its light (1), as drawn. */
export function onStem(u: number, side?: Turn) {
  const [{ x, y }] = alongSpine(STEM, 1, [u, u]);
  if (!side) return [x, y] as const;
  const angle = (side.turn * Math.PI) / 180,
    dx = x - PIVOT[0],
    dy = y - PIVOT[1];
  return [
    side.move[0] +
      side.scale * (PIVOT[0] + dx * Math.cos(angle) - dy * Math.sin(angle)),
    side.move[1] +
      side.scale * (PIVOT[1] + dx * Math.sin(angle) + dy * Math.cos(angle)),
  ] as const;
}
