/**
 * The one map of episode 3's roof: every place and size, for the plan, the
 * set and the cast. One unit is a champion's height.
 *   x: along the roof, to the right · y: toward us · up: over the roof
 * The camera stands at y 12 and looks at the parapet, or stands past the
 * right end and looks along the roof to the elevator.
 */
export interface Spot {
  x: number;
  y: number;
}
/** Something with a footprint: from `x0` to `x1`, `back` to `front`. */
export interface Block {
  x0: number;
  x1: number;
  back: number;
  front: number;
  tall: number;
}

/** The ground a round thing takes, as a block's. */
export const footprint = ({
  x,
  y,
  radius,
}: Spot & { radius: number }): Omit<Block, "tall"> => ({
  ...{ x0: x - radius, x1: x + radius },
  ...{ back: y - radius, front: y + radius },
});

/** The roof itself. Its left edge is open: the elevator sinks past it. It goes
 *  on toward us as far as any picture sees; the play is on OPEN_FLOOR. */
export const ROOF = { x0: -8, x1: 10.4, back: -4, front: 9 } as const;
export const PARAPET = { y: ROOF.back, thick: 0.3, tall: 0.95 } as const;

/** The stairs come up in a small house; its door faces us. */
export const STAIRS: Block = {
  ...{ x0: -5.9, x1: -4.1, back: -3.7, front: -2.3, tall: 2.35 },
};
export const STAIRS_DOOR = { x0: -5.45, x1: -4.55, tall: 1.6 } as const;
/** Glass all round, outside the left edge; its doors face the roof. As wide as
 *  three heads side by side, ears and all. */
export const ELEVATOR: Block = {
  ...{ x0: -9.3, x1: -8.05, back: -1.2, front: 0.6, tall: 2.1 },
};
/** Coilemur's brick house: its front carries the five shadows. */
export const HOUSE: Block = {
  ...{ x0: 3.3, x1: 9.7, back: -3.7, front: -1.7, tall: 3.1 },
};
export const HOUSE_DOOR = { x0: 8.2, x1: 9.3, tall: 1.75 } as const;
export const DOORBELL = { x: 7.98, up: 0.8 } as const;

/** The water tank on its legs, in the middle of the roof. */
export const TANK = {
  ...{ x: 1.6, y: -1, radius: 0.85 },
  ...{ legs: 0.5, drum: 1.75, top: 2.15 },
} as const;
/** An iron vent pipe before the tank's right side, no wider than Shadopus can
 *  hug: all eight arms end up round it. Never in the picture of the shadows. */
export const VENT_PIPE = {
  ...{ x: 2.65, y: -0.5, radius: 0.19, tall: 1.14 },
} as const;
/** Between tank and parapet; the runner crosses it under the cat. */
export const RAIL = { x0: -3.2, x1: 2.4, y: -3.1, wide: 0.2 } as const;
/** Behind the tank, before the parapet. */
export const WASHING = { x0: -0.05, x1: 3.1, y: -2.35, up: 1.7 } as const;

export const AIR_CONDITIONERS = {
  left: { x0: -2.55, x1: -1.5, back: -1.75, front: -1, tall: 0.8 },
  far: { x0: -3.75, x1: -2.55, back: -3.85, front: -3.3, tall: 0.62 },
  /** The fifth shadow's: before the bricks, left of the four. */
  house: { x0: 3.65, x1: 4.6, back: -1.55, front: -0.85, tall: 0.88 },
} satisfies Record<string, Block>;

/** The signs behind the parapet: middle, foot and size. */
export const SIGNS = {
  ramen: { x: -3.75, up: 2.6, wide: 2.75, tall: 0.78 },
  cat: { x: -0.95, up: 2.05, wide: 2.25, tall: 2.25 },
  open: { x: 1.95, up: 2.55, wide: 2.9, tall: 0.74 },
} as const;
export const SIGNS_Y = -4.8;

/** Where the camera stands to look at the parapet. */
export const FACING_EYE = { y: 12, up: 1.75 } as const;
/** Past the right end, looking along the roof to the elevator. */
export const ALONG_EYE = { x: 15, y: 1.5, up: 1.85 } as const;

/** Where the open floor is: nobody's feet go anywhere else. */
export const OPEN_FLOOR = {
  x0: -7.7,
  x1: 10,
  back: -3.85,
  front: 2.6,
} as const;

/** The little flame at the end of Pyranda's tail, in the dark. */
export const FLAME = { x: 6.15, y: 0.85, up: 0.42 } as const;
/** Who throws which shadow, by the flame, from the left. Mossloth stands. They
 *  are close to the bricks: further off, their shadows melt into one lump.
 *  Only for the shot of the wall alone: from here Pyranda's own tail could not
 *  reach the flame, so the huddle itself is staged closer round it. */
export const HUDDLE = {
  mossloth: { x: 4.97, y: -1.33 },
  voltkit: { x: 5.77, y: -1.33 },
  coilemur: { x: 6.62, y: -1.33 },
  pyranda: { x: 7.38, y: -1.33 },
} satisfies Record<string, Spot>;
/** Never in the picture: only its shadow is. */
export const FIFTH = { x: 4.25, y: -1.15, up: AIR_CONDITIONERS.house.tall };

/** As the flame gets low (1), its shadows on the bricks are so much taller, and
 *  lean away from it by so many units at their top: whoever is nearest to it
 *  most, `REACHES` units off half as much. */
const LOW = { taller: 0.1, leans: 0.14, reaches: 1.3 } as const;
export function shadowGrows(x: number, low: number) {
  const off = x - FLAME.x,
    much = low / (1 + Math.abs(off) / LOW.reaches);
  return {
    taller: 1 + LOW.taller * much,
    leans: LOW.leans * much * Math.sign(off),
  };
}

/** Where the flame throws a point on the bricks, and how much bigger; with the
 *  flame's middle so far off its place, if it leans. */
export function shadowOnBricks(
  { x, y, up }: Spot & { up: number },
  leans = { right: 0, up: 0 },
) {
  const times = (FLAME.y - HOUSE.front) / (FLAME.y - y),
    from = { x: FLAME.x + leans.right, up: FLAME.up + leans.up };
  return {
    times,
    x: from.x + (x - from.x) * times,
    up: from.up + (up - from.up) * times,
  };
}
