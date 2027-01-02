import type { CatTurned } from "./cat-turned";
import type { Foot } from "./gait";
import type { AnimalKit, Ctx, Sprite } from "./kit";
import type { Pt } from "./limb";
import {
  drawTurned,
  stamp,
  type BodyParts,
  type BodyPose,
  type Build,
  type Turned,
} from "./turned-body";

/** Where the cat's feet stand, along it and across it: far hind, far
 *  front, near hind, near front. */
export const CAT_FEET = [
  [-10.5, -3.8],
  [9.6, -3.2],
  [-10.5, 3.8],
  [9.6, 3.2],
] as const;
export const CAT_SAT = [
  [0, -6.4],
  [8.6, -2.8],
  [0, 6.4],
  [8.6, 2.8],
] as const;

const BUILD: Build = {
  hip: [-10.5, 15],
  shoulder: [9.5, 15],
  head: [17.5, 26],
  sat: { hip: [4, -6], shoulder: [-3, 5], head: [-6, 5.4] },
  apart: { hind: 3.9, front: 3.3 },
  thick: { hind: [3.9, 2.8, 1.9, 1.8], front: [3.4, 2.5, 1.8, 1.8] },
  settle: { front: -1, frontSide: 0, backSide: 0.6, back: 0.6 },
  stoop: 11,
  steep: { frontSide: 0.74, backSide: 0.68 },
  climb: 0.12,
  nape: 9.4,
};

/** What cat.ts lends: the parts that look the same from every side. */
export interface CatParts extends Pick<BodyParts, "leg" | "neck" | "haunch"> {
  ear: (far: boolean) => Sprite;
  yawnMouth: () => Sprite;
  cornerHead: (g: Ctx, p: BodyPose) => void;
  /** Told where the eyes are, and their lids. */
  eyesAt: (g: Ctx, xs: readonly number[], y: number, lid: number) => void;
  /** The tail as a rope through four points. */
  rope: (g: Ctx, p: Pt[]) => void;
}

/** The cat from the front, from behind and from the corners between. */
export function makeCatViews(K: AnimalKit, T: CatTurned, P: CatParts) {
  function head(g: Ctx, h: Turned, p: BodyPose) {
    if (h === "frontSide") return P.cornerHead(g, p);
    if (h === "front") {
      stamp(K, g, P.ear(false), [-5.6, -5.6], -0.28 - p.flick);
      stamp(K, g, P.ear(false), [5.6, -5.6], 0.28, -1);
      stamp(K, g, T.face(), [0, 0]);
      if (p.open > 0.04)
        stamp(
          K,
          g,
          P.yawnMouth(),
          [0, 3.8],
          0,
          0.7 + p.open * 0.5,
          p.open * 0.72,
        );
      stamp(K, g, T.snout(), [0, 2 - p.open * 0.5]);
      P.eyesAt(g, [-4.3, 4.3], -1.4, p.lid);
      if (p.lid > 0.72) stamp(K, g, T.eyes(false), [0, -1.2]);
      else stamp(K, g, T.eyes(true), [0, -1.4 + p.lid * 1.1], 0, 1, 1 - p.lid);
      return;
    }
    const side = h === "backSide";
    stamp(K, g, T.earBack(), [side ? 4.8 : 5.6, -5.8], 0.28, -1);
    stamp(K, g, T.earBack(), [side ? -5.4 : -5.6, -5.8], -0.28 - p.flick);
    stamp(K, g, side ? T.napeSide() : T.nape(), [0, 0]);
  }
  /** Up when it stands or walks; sitting, round its feet on its left, the
   *  far side from the side view. */
  function tail(g: Ctx, [x, base]: Pt, h: Turned, p: BodyPose) {
    // From behind it grows out of the top of the seat.
    const y = base - (h === "back" || h === "backSide" ? 3.4 * (1 - p.sit) : 0);
    const sway = p.wag * 2.4,
      s = h === "backSide" || h === "frontSide" ? -1 : 1,
      up: Pt[] = [
        [x, y + 2],
        [x + s * 4.4, y - 3.6],
        [x - s * 0.6 + sway * 0.5, y - 10.4],
        [x + s * 2.4 + sway, y - 16.4],
      ],
      low: Pt[] =
        h === "back"
          ? [
              [x, y + 3],
              [x - 3, 2.6],
              [x - 11, 1.8],
              [x - 11.6, -3.4 + sway * 0.3],
            ]
          : h === "front"
            ? [
                [x + 6, -3],
                [x + 12, -2.6],
                [x + 12.6, 1.4],
                [x + 4, 0.4 + sway * 0.3],
              ]
            : h === "frontSide"
              ? [
                  [x, y + 2],
                  [x - 9, y + 7],
                  [x - 5, -1],
                  [x + 8, -2 + sway * 0.2],
                ]
              : [
                  [x, y + 2],
                  [x - 3, 2.4],
                  [x - 8.6, 1],
                  [x - 7.4, -4.4 + sway * 0.3],
                ];
    P.rope(
      g,
      up.map(([ux, uy], i): Pt => [
        ux + (low[i][0] - ux) * p.sit,
        uy + (low[i][1] - uy) * p.sit,
      ]),
    );
  }
  const parts: BodyParts = {
    ...T,
    leg: P.leg,
    neck: P.neck,
    haunch: P.haunch,
    head,
    tail,
  };
  const draw = (g: Ctx, h: Turned, feet: Foot[], p: BodyPose) =>
    drawTurned(K, parts, BUILD, g, h, feet, p);
  function warm() {
    const { eyes, paw, scruff, ...rest } = T;
    for (const part of Object.values(rest)) part();
    for (const v of [true, false]) {
      eyes(v);
      scruff(v);
      paw(v);
    }
  }
  return { draw, warm };
}
