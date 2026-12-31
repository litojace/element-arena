/**
 * Where Voltkit's ears are while the box is on its head: moved out to both
 * sides of it and a little down, along the skull, so that the box stands between
 * them. The numbers only, for tests; props/ears-by-box.ts draws them.
 *
 * All from the middle of the skull, in rig units: `x` to the picture's right,
 * `up` upward. box-3d/render_worn.py shows the same in Blender.
 */
import { mix } from "../engine/time";
import { FROM_THE_SIDE, HEAD_TURNS, type Facing } from "./on-crown";

/** The skull's outline from the front, half its width and height, and how high
 *  its middle is over the feet. */
export const SKULL = { wide: 25.7, high: 20.6, up: 44.6 } as const;

/** The box is on a head. */
export interface Crowned {
  /** So far have its ears given way, 0 to 1. */
  by: number;
  /** So far is the box turned (props/box-view.ts), in degrees, if not as the
   *  head's drawing is. */
  turn?: number;
  /** So far it rocks on that head just now, in degrees, clockwise, besides what
   *  it leans with that head: the ear on that side goes down before it. Unsaid,
   *  both are as low as for ROCKS. */
  tip?: number;
}
export interface EarPlace {
  x: number;
  up: number;
}
export interface MovedEar {
  /** Where the game draws it, and how large, its line too. */
  drawn: EarPlace & { rx: number; ry: number };
  /** Where it is now. */
  at: EarPlace;
  /** It leans out by so much, in radians, clockwise. */
  lean: number;
  /** It is on our side of the box, so it is before that. */
  isNear: boolean;
}
/** As the game draws them: `out` from the middle, or toward the back. */
const DRAWN = {
  front: { out: 23.2, up: 18, rx: 12.3, ry: 11.95 },
  near: { out: 13.6, up: 21.8, rx: 12.3, ry: 11.95 },
  far: { out: -5.6, up: 21.8, rx: 10.4, ry: 10.1 },
} as const;
/** As far as the box rocks where nobody says, in degrees. */
const ROCKS = 7;
/** Beside the box: so far out to either side of the skull, and toward its back;
 *  and so much farther for each degree that the box comes down on that side. */
const BESIDE = { out: 33.3, back: 5, rocked: 0.13 } as const;
/** How high they are there, from the front: as high as the head still holds them
 *  and the box doesn't touch them, so lower for each degree it comes down. From
 *  the side the near one is higher, for it grows from behind the skull, whose
 *  line runs on before it. */
const HIGH = { front: 8, rocked: -0.29, near: 11, far: 4.8 } as const;
/** And from the side the near one is so much further back than a solid head has
 *  it: no bit of the crown is left between it and the box. */
const FURTHER_BACK = 3.6;
/** So far from its place in the drawing an ear leans out, in radians. */
const LEANS = { front: 0.25, side: 0.2 } as const;
/** A box turned by less has no near side yet, in degrees. */
const SQUARE = 5;
const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** From its place in the drawing to the other, round the skull, not through. */
function slides(from: EarPlace, to: EarPlace, k: number): EarPlace {
  const angle = ({ x, up }: EarPlace) => Math.atan2(x, up),
    a = mix(angle(from), angle(to), k),
    far = mix(Math.hypot(from.x, from.up), Math.hypot(to.x, to.up), k);
  return { x: far * Math.sin(a), up: far * Math.cos(a) };
}
/** Both ears of one that faces so, with the box on its head. */
export function earPlaces(
  facing: Facing,
  { by, turn = HEAD_TURNS[facing], tip }: Crowned,
  /** Its head turns round in space (engine/turn-round.ts): it is told as from
   *  the front, and its ears go over into those from the side. */
  goesRound = false,
): readonly MovedEar[] {
  // From behind it is all as from the front, the other way round.
  const seen = facing === "up" ? turn - 180 : turn,
    a = rad(seen),
    aside = Math.min(1, Math.abs(seen) / FROM_THE_SIDE),
    back = facing === "up" ? -1 : 1,
    fromTheSide = facing === "left" || facing === "right";
  return ([1, -1] as const).map((side) => {
    const isNear = Math.abs(seen) > SQUARE && side === Math.sign(seen),
      { out, up, ...size } = fromTheSide
        ? DRAWN[isNear ? "near" : "far"]
        : DRAWN.front,
      // (Both of a drawing from the side lie toward the same side of it.)
      own = { x: out * (fromTheSide ? Math.sign(seen) : side), up },
      ends = DRAWN[side === Math.sign(seen) ? "near" : "far"],
      drawn = goesRound
        ? slides(own, { x: ends.out * Math.sign(seen), up: ends.up }, aside)
        : own,
      // (From the side the near ear is before the box, the far one behind it.)
      down = Math.max(0, tip === undefined ? ROCKS : side * tip) * (1 - aside),
      beside = {
        x:
          side * (BESIDE.out + BESIDE.rocked * down) * Math.cos(a) +
          back * BESIDE.back * Math.sin(a) +
          (isNear ? side * FURTHER_BACK * aside : 0),
        up: mix(
          HIGH.front + HIGH.rocked * down,
          HIGH[isNear ? "near" : "far"],
          aside,
        ),
      };
    return {
      drawn: { ...drawn, ...size },
      at: slides(drawn, beside, by),
      lean:
        side *
        by *
        (goesRound
          ? mix(LEANS.front, LEANS.side, aside)
          : fromTheSide
            ? LEANS.side
            : LEANS.front),
      isNear,
    };
  });
}
