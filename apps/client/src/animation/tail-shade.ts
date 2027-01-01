/**
 * How far the one shadow at a figure's feet goes on under its tail, on the
 * menus' stages (the Lobby, the results): past the tail's end, pale there. It
 * belongs to the shadow alone; the aura keeps the ground's ellipse
 * (ground.ts). themes/poster/stage-shade.css draws it.
 *
 * The comics' shadow does the same from a painted picture
 * (story/comic/figure-shade.ts PAST_TAIL, figure-box.ts LIES), in shares of
 * the figure's height: 0.12, and 0.05 to 0.18. A fighter is about 85 to 95
 * units tall, so these are theirs within 3 units. Change them together.
 */
import type { CharacterId } from "@arena/shared";
import { HOVERING, type SkinLook } from "../creature-design";
import { partLayout, skinSuffix } from "./assets";
import { SOLES, undersideOf, type Picture } from "./on-ground";

/** So far past the tail's end the shadow is gone (rig units). */
const PAST = 12;
/** A spot of it so high over the floor darkens the floor as one that lies
 *  there, and from so high on not at all (rig units). */
const NEAR = { lies: 5, none: 18 } as const;
/** Its figure so far up in a hop, the shadow is round (rig units). */
const IN_THE_AIR = 12;

/** Where a tail's joint is, its turn, and the floor under it, all in the body's
 *  own units. */
export interface TailPlace {
  id: CharacterId;
  suffix: string;
  tail: Pick<Picture, "x" | "y" | "rotation">;
  floor: number;
  /** The body's own turn. */
  turn: number;
  /** How much its ground counts: 0 for one in the air or fallen over. */
  stands: number;
}

/** 1 at `from` and under it, 0 at `to` and over it, soft between them. */
const falls = (value: number, from: number, to: number) => {
  const k = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return 1 - k * k * (3 - 2 * k);
};

/** How far past its rim, `rim` from its middle, the shadow goes on the tail's
 *  side, seen from the front (rig units): 0 where no tail is near the floor. */
export function tailShade(place: TailPlace, rim: number): number {
  const { id, suffix, tail, floor, turn, stands } = place;
  if (!stands || HOVERING.includes(id)) return 0;
  const c = Math.cos(tail.rotation),
    s = Math.sin(tail.rotation),
    rc = Math.cos(turn),
    rs = Math.sin(turn);
  let most = 0;
  for (const [px, py] of undersideOf(id, suffix, "down")) {
    const x = tail.x + px * c - py * s,
      y = tail.y + px * s + py * c,
      gap = floor * rc - (x * rs + y * rc),
      out = x * rc - y * rs + PAST - rim;
    most = Math.max(most, out * falls(gap, NEAR.lies, NEAR.none));
  }
  return most * stands * falls(floor - SOLES, 0, IN_THE_AIR);
}

/** The same for a still of `id`, which stands at rest. */
export function stillTailShade(
  id: CharacterId,
  look: SkinLook | null | undefined,
  rim: number,
): number {
  const { x, y } = partLayout(id, "tail", "down", look ?? null),
    tail = { x, y, rotation: 0 },
    suffix = skinSuffix(id, look ?? null);
  return tailShade({ id, suffix, tail, floor: SOLES, turn: 0, stands: 1 }, rim);
}
