import type { Foot } from "./gait";
import type { CorgiTurned } from "./corgi-turned";
import type { AnimalKit, Ctx, Sprite } from "./kit";
import {
  drawTurned,
  stamp,
  type BodyParts,
  type BodyPose,
  type Build,
  type Turned,
} from "./turned-body";

/** Where the corgi's feet stand, along it and across it: far hind, far
 *  front, near hind, near front. */
export const CORGI_FEET = [
  [-13.5, -5.2],
  [12, -4.8],
  [-13.5, 5.2],
  [12, 4.8],
] as const;
/** Sitting, the hind feet come under it, out to the sides. */
export const CORGI_SAT = [
  [-3, -8.4],
  [12, -4],
  [-3, 8.4],
  [12, 4],
] as const;

const BUILD: Build = {
  hip: [-13, 16.5],
  shoulder: [12, 16.5],
  head: [22, 33],
  sat: { hip: [4, -6], shoulder: [-2.4, 6.5], head: [-4, 5.5] },
  apart: { hind: 5.6, front: 4.8 },
  thick: { hind: [4.8, 3.4, 2.5, 2.4], front: [4.2, 3.2, 2.4, 2.4] },
  stoop: 13,
  settle: { front: -2.4, frontSide: 0, backSide: 1, back: 1 },
  steep: { frontSide: 0.72, backSide: 0.62 },
  climb: 0.12,
  nape: 11.4,
};

/** What corgi.ts lends: the parts that look the same from every side. */
export interface CorgiParts extends Pick<BodyParts, "leg" | "neck" | "haunch"> {
  tail: () => Sprite;
  ear: (far: boolean) => Sprite;
  jaw: () => Sprite;
  /** The head it has from the side, turned a little toward us. */
  cornerHead: (g: Ctx, p: BodyPose) => void;
  collar: (
    g: Ctx,
    at: [number, number],
    wide: number,
    tag: boolean,
    color: string,
  ) => void;
}

/** The corgi from the front, from behind and from the corners between. */
export function makeCorgiViews(K: AnimalKit, T: CorgiTurned, P: CorgiParts) {
  /** The face or the back of the head, about its middle. */
  function head(g: Ctx, h: Turned, p: BodyPose) {
    if (h === "frontSide") return P.cornerHead(g, p);
    const flop = p.go * Math.sin(p.beat - 1.2) * 0.07 + p.low * 0.2,
      right = 0.3 + flop,
      left = -0.3 - flop - p.flick;
    if (h === "front") {
      stamp(K, g, P.ear(false), [6.6, -7], right, -1);
      stamp(K, g, P.ear(false), [-6.6, -7], left);
      stamp(K, g, T.face(), [0, 0]);
      if (p.open > 0.04)
        stamp(K, g, P.jaw(), [-0.4, 6.6], 0, 0.62 + p.open * 0.2, p.open * 0.8);
      stamp(K, g, T.snout(), [0, 4.2]);
      if (p.lid > 0.72) stamp(K, g, T.eyes(false), [0, -1.4]);
      else stamp(K, g, T.eyes(true), [0, -1.4 + p.lid * 1.2], 0, 1, 1 - p.lid);
      return;
    }
    const side = h === "backSide";
    stamp(K, g, T.earBack(), [side ? 5.4 : 6.6, -7], right, -1);
    stamp(K, g, T.earBack(), [side ? -6 : -6.6, -7], left);
    stamp(K, g, side ? T.napeSide() : T.nape(), [0, 0]);
  }
  const parts: BodyParts = {
    ...T,
    leg: P.leg,
    neck: P.neck,
    haunch: P.haunch,
    head,
    tail(g, root, h, p) {
      // From the front it is behind the head: its wag shows in the seat.
      if (h === "front") return;
      const lean = h === "back" ? 0.1 : -0.35;
      stamp(K, g, P.tail(), root, lean + p.wag * 0.42);
    },
  };
  const draw = (g: Ctx, h: Turned, feet: Foot[], p: BodyPose, color: string) =>
    drawTurned(
      K,
      {
        ...parts,
        collar: (gg, at, hh) =>
          P.collar(
            gg,
            at,
            hh === "front" ? 7.4 : hh === "back" ? 7 : 6.6,
            hh === "front" || hh === "frontSide",
            color,
          ),
      },
      BUILD,
      g,
      h,
      feet,
      p,
    );
  function warm() {
    const { eyes, paw, scruff, ...rest } = T;
    for (const part of Object.values(rest)) part();
    for (const v of [true, false]) {
      eyes(v);
      scruff(v);
      paw(v);
    }
  }
  return { draw, head, warm };
}
