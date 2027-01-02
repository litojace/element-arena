import type { Foot } from "./gait";
import { place, type Heading } from "./heading";
import { reachTo, type Pt } from "./limb";
import type { AnimalKit, Ctx, Sprite } from "./kit";

/**
 * A four-legged animal seen from the front, from behind and from the two
 * corners between, put together on its joints. Which animal is data: its
 * lengths (`Build`) and its parts (`BodyParts`). From the side each animal
 * has its own drawing (corgi.ts, cat.ts).
 */
export type Turned = Exclude<Heading, "side">;

/** What it is doing with its body, each 0 to 1 unless it says. */
export interface BodyPose {
  sit: number;
  /** 0 standing, 1 walking, and where in the stride (radians). */
  go: number;
  beat: number;
  /** The tail's wag, -1 to 1: it swings the seat along. */
  wag: number;
  breath: number;
  /** The head: tipped to a side (radians), lowered, its mouth open. */
  tip: number;
  low: number;
  open: number;
  /** An ear's flick; the lids, 1 shut. */
  flick: number;
  lid: number;
  /** The time, for what a part moves by itself. */
  at: number;
}

/** A joint: how far forward of the middle, and how high. */
type Joint = [forward: number, up: number];
export interface Build {
  hip: Joint;
  shoulder: Joint;
  head: Joint;
  /** How far each of them moves to sit down. */
  sat: { hip: Joint; shoulder: Joint; head: Joint };
  /** Half the way between the two hind legs, and the two front ones. */
  apart: { hind: number; front: number };
  /** The legs' half widths, from the body down. */
  thick: { hind: number[]; front: number[] };
  /** How far the head comes down to sniff the ground. */
  stoop: number;
  /** The head set lower (+) or higher on the page than the ground's tilt
   *  puts it, so a turn on the spot neither grows nor shrinks it. */
  settle: Record<Turned, number>;
  /** How much the body from a corner tips up to sit, and how much it climbs
   *  the page already as it stands, going away from us (radians). */
  steep: { frontSide: number; backSide: number };
  climb: number;
  /** From the head's middle to where the neck comes out from under it, seen
   *  from behind. */
  nape: number;
}
export interface BodyParts {
  leg: (
    g: Ctx,
    pts: Pt[],
    r: number[],
    far: boolean,
    lean: number,
    foot?: Sprite,
  ) => void;
  /** A paw toward us, or its heel. */
  paw: (heel: boolean) => Sprite;
  neck: () => Sprite;
  /** The neck from behind, from the withers (0, 0) to (0, 10). */
  scruff: (melted: boolean) => Sprite;
  haunch: () => Sprite;
  chest: () => Sprite;
  behind: () => Sprite;
  seat: () => Sprite;
  satBack: () => Sprite;
  frontSide: () => Sprite;
  backSide: () => Sprite;
  tail: (g: Ctx, root: Pt, h: Turned, p: BodyPose) => void;
  head: (g: Ctx, h: Turned, p: BodyPose) => void;
  collar?: (g: Ctx, at: Pt, h: Turned) => void;
}

/** A sprite at a point, turned and stretched about it. */
export function stamp(
  K: AnimalKit,
  g: Ctx,
  s: Sprite,
  [x, y]: Pt,
  rot = 0,
  kx = 1,
  ky = 1,
  alpha = 1,
) {
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  if (kx !== 1 || ky !== 1) g.scale(kx, ky);
  K.blit(g, s, 0, 0, 1, false, alpha);
  g.restore();
}

export function drawTurned(
  K: AnimalKit,
  P: BodyParts,
  B: Build,
  g: Ctx,
  h: Turned,
  feet: Foot[],
  p: BodyPose,
) {
  const { sit } = p,
    away = h === "back" || h === "backSide",
    corner = h === "frontSide" || h === "backSide",
    bob = p.go * (Math.cos(p.beat) * 0.7 - 0.35),
    sway = p.wag * 0.9 + p.go * Math.sin(p.beat / 2) * 0.8,
    at = (s: Sprite, where: Pt, ...rest: number[]) =>
      stamp(K, g, s, where, ...(rest as [number?, number?, number?, number?])),
    moved = (from: Joint, by: Joint): Joint => [
      from[0] + by[0] * sit,
      from[1] + by[1] * sit - bob,
    ];
  const [hipF, hipUp] = moved(B.hip, B.sat.hip),
    [shoF, shoUp] = moved(B.shoulder, B.sat.shoulder),
    [headF, headUp] = moved(B.head, B.sat.head),
    hip = place(h, hipF, 0, hipUp),
    sho = place(h, shoF, 0, shoUp),
    crown = place(h, headF + p.low * 5, 0, headUp),
    skull: Pt = [
      crown[0] + p.tip * 7,
      crown[1] +
        B.settle[h] +
        p.low * B.stoop +
        p.go * Math.sin(p.beat - 0.6) * 0.6,
    ],
    puff = 1 + p.breath * 0.04;
  hip[0] += sway * (corner ? 0.5 : 1);

  const leg = (i: number) => {
    const f = feet[i],
      front = i % 2 === 1,
      l = i < 2 ? -1 : 1,
      root = front
        ? place(h, shoF, l * B.apart.front * (1 - sit * 0.16), shoUp - 4)
        : place(h, hipF, l * B.apart.hind, hipUp - 2),
      foot: Pt = [f.x, f.y - 1.5 - f.up],
      // The elbow hangs in, the hock stands a little out.
      bend = corner ? 0 : front ? -l * 0.3 : l * 0.5,
      mid: Pt = [
        (root[0] + foot[0]) / 2 + bend,
        (root[1] + foot[1]) / 2 - f.up * 0.4,
      ];
    P.leg(
      g,
      [root, mid, [foot[0], foot[1] - 2.6], foot],
      front ? B.thick.front : B.thick.hind,
      corner && i < 2,
      0,
      corner ? undefined : P.paw(away),
    );
  };
  const tail = () => {
    const root = place(h, hipF - 7, 0, hipUp + 6 - sit * 7);
    P.tail(g, [root[0] + sway, root[1]], h, p);
  };
  const neck = (melted = true) =>
    reachTo(g, [sho[0], sho[1] - 4], [skull[0], skull[1] + 4], 10, () =>
      K.blit(g, away ? P.scruff(melted) : P.neck(), 0, 0),
    );
  const collar = () => {
    // From behind it shows under the back of the head, round the neck.
    const k = away
      ? 1 - B.nape / (Math.hypot(sho[0] - skull[0], sho[1] - skull[1]) || 1)
      : 0.5;
    P.collar?.(
      g,
      [
        sho[0] + (skull[0] - sho[0]) * k,
        sho[1] + (skull[1] - sho[1]) * k + (away ? 0 : 3),
      ],
      h,
    );
  };
  const head = () => {
    g.save();
    g.translate(skull[0], skull[1]);
    g.rotate(p.tip + p.low * (corner ? 0.3 : 0));
    P.head(g, h, p);
    g.restore();
  };
  const body = (part: Sprite) =>
    at(
      part,
      [(hip[0] + sho[0]) / 2, (hip[1] + sho[1]) / 2 + sit * 1.6],
      h === "backSide"
        ? -B.climb * (1 - sit) - sit * B.steep.backSide
        : -sit * B.steep.frontSide,
      1 - sit * 0.1,
      1 + p.breath * 0.05,
    );
  /** Sitting, the thigh lies folded along the ground. */
  const thigh = () => {
    if (sit < 0.05) return;
    at(P.haunch(), place(h, hipF + 1, 6, hipUp - 1.6), sit * 0.25, 1, 1, sit);
  };

  // Each from the furthest part to the nearest. 0 far hind, 1 far front,
  // 2 near hind, 3 near front.
  if (h === "front") {
    tail();
    leg(0);
    leg(2);
    at(P.behind(), [hip[0], hip[1] - 1], 0, 1 + sit * 0.12, 1 + sit * 0.06);
    leg(1);
    leg(3);
    at(
      P.chest(),
      [sho[0], sho[1] - 1.6 + sit * 1.6],
      0,
      puff,
      0.8 + sit * 0.38,
    );
    collar();
    head();
  } else if (h === "frontSide") {
    tail();
    leg(0);
    leg(1);
    body(P.frontSide());
    leg(2);
    thigh();
    leg(3);
    neck();
    collar();
    head();
  } else if (h === "backSide") {
    leg(1);
    leg(3);
    leg(0);
    neck(false);
    body(P.backSide());
    // Out of the withers, and the head over its end: that is further off,
    // but higher, and hides nothing of the back.
    neck();
    head();
    collar();
    leg(2);
    tail();
  } else {
    leg(1);
    leg(3);
    if (sit > 0.5) {
      at(P.satBack(), [hip[0], hip[1] - 1], 0, puff, 1.16);
      neck();
      head();
      collar();
    } else {
      at(P.behind(), sho, 0, 0.9, 1);
      neck();
      head();
      collar();
      leg(0);
      leg(2);
      at(P.seat(), hip, sway * 0.04, puff, 1);
    }
    tail();
  }
}
