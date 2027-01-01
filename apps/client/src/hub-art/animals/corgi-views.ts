import type { Foot } from "./gait";
import { place, type Heading } from "./heading";
import { reachTo, type Pt } from "./limb";
import type { CorgiTurned } from "./corgi-turned";
import type { AnimalKit, Ctx, Sprite } from "./kit";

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

/** What the corgi is doing with its body, each 0 to 1 unless it says. */
export interface CorgiPose {
  sit: number;
  /** 0 standing, 1 walking, and where in the stride (radians). */
  go: number;
  beat: number;
  /** The tail's wag, -1 to 1, and how far it swings the seat. */
  wag: number;
  breath: number;
  /** The head: tipped to a side (radians), lowered, its mouth open. */
  tip: number;
  low: number;
  open: number;
  /** An ear's flick, a blink. */
  flick: number;
  blink: number;
}
/** What corgi.ts lends: the parts that look the same from every side. */
export interface CorgiParts {
  leg: (
    g: Ctx,
    pts: Pt[],
    r: number[],
    far: boolean,
    lean: number,
    foot?: Sprite,
  ) => void;
  neck: () => Sprite;
  haunch: () => Sprite;
  tail: () => Sprite;
  ear: (far: boolean) => Sprite;
  jaw: () => Sprite;
  /** The head it has from the side, turned a little toward us. */
  cornerHead: (g: Ctx, p: CorgiPose) => void;
  collar: (g: Ctx, at: Pt, wide: number, bell: boolean) => void;
}

/** The corgi from the front, from behind and from the corners between. */
export function makeCorgiViews(K: AnimalKit, T: CorgiTurned, P: CorgiParts) {
  const { blit } = K;
  const at = (
    g: Ctx,
    s: Sprite,
    [x, y]: Pt,
    rot = 0,
    kx = 1,
    ky = 1,
    alpha = 1,
  ) => {
    g.save();
    g.translate(x, y);
    if (rot) g.rotate(rot);
    if (kx !== 1 || ky !== 1) g.scale(kx, ky);
    blit(g, s, 0, 0, 1, false, alpha);
    g.restore();
  };

  /** The face or the back of the head, about its middle. */
  function head(g: Ctx, h: Heading, p: CorgiPose) {
    if (h === "frontSide") return P.cornerHead(g, p);
    const flop = p.go * Math.sin(p.beat - 1.2) * 0.07 + p.low * 0.2;
    if (h === "front") {
      at(g, P.ear(false), [6.6, -7], 0.3 + flop, -1);
      at(g, P.ear(false), [-6.6, -7], -0.3 - flop - p.flick);
      at(g, T.face(), [0, 0]);
      if (p.open > 0.04)
        at(g, P.jaw(), [-0.4, 6.6], 0, 0.62 + p.open * 0.2, p.open * 0.8);
      at(g, T.snout(), [0, 4.2]);
      const lid = p.blink;
      if (lid > 0.72) at(g, T.eyes(false), [0, -1.4]);
      else at(g, T.eyes(true), [0, -1.4 + lid * 1.2], 0, 1, 1 - lid);
      return;
    }
    const side = h === "backSide";
    at(g, T.earBack(), [side ? 5.4 : 6.6, -7], 0.3 + flop, -1);
    at(g, T.earBack(), [side ? -6 : -6.6, -7], -0.3 - flop - p.flick);
    at(g, side ? T.napeSide() : T.nape(), [0, 0]);
  }

  function draw(g: Ctx, h: Heading, feet: Foot[], p: CorgiPose) {
    const { sit } = p,
      away = h === "back" || h === "backSide",
      corner = h === "frontSide" || h === "backSide",
      bob = p.go * (Math.cos(p.beat) * 0.7 - 0.35),
      sway = p.wag * 0.9 + p.go * Math.sin(p.beat / 2) * 0.8;
    // The joints: sitting drops the hips and lifts the shoulders.
    const hipF = -13 + sit * 4,
      hipUp = 16.5 - sit * 6 - bob,
      shoF = 12 - sit * 2.4,
      shoUp = 16.5 + sit * 6.5 - bob,
      hip = place(h, hipF, 0, hipUp),
      sho = place(h, shoF, 0, shoUp),
      crown = place(h, 22 - sit * 4 + p.low * 5, 0, 33 + sit * 5.5 - bob),
      skull: Pt = [
        crown[0] + p.tip * 7,
        crown[1] + p.low * 13 + p.go * Math.sin(p.beat - 0.6) * 0.6,
      ];
    hip[0] += sway * (corner ? 0.5 : 1);

    const leg = (i: number, front: boolean) => {
        const f = feet[i],
          l = i < 2 ? -1 : 1,
          root = front
            ? place(h, shoF, l * (4.8 - sit * 0.8), shoUp - 4)
            : place(h, hipF, l * 5.6, hipUp - 2),
          foot: Pt = [f.x, f.y - 1.5 - f.up],
          out = (foot[0] - root[0]) * 0.5,
          // The elbow hangs in, the hock stands a little out.
          mid: Pt = [
            root[0] + out + (front ? -l * 0.3 : l * 0.5) * (corner ? 0 : 1),
            (root[1] + foot[1]) / 2 - f.up * 0.4,
          ],
          far = corner && i < 2;
        P.leg(
          g,
          [root, mid, [foot[0], foot[1] - 2.6], foot],
          front ? [4.2, 3.2, 2.4, 2.4] : [4.8, 3.4, 2.5, 2.4],
          far,
          0,
          corner ? undefined : T.paw(away),
        );
      },
      tail = () => {
        const root = place(h, hipF - 7, 0, hipUp + 6 - sit * 7);
        at(
          g,
          P.tail(),
          [root[0] + sway, root[1]],
          (corner ? -0.35 : 0.1) + p.wag * 0.42,
        );
      },
      neck = () =>
        reachTo(
          g,
          [sho[0] - (away ? 2 : 0), sho[1] - 4],
          [skull[0], skull[1] + 4],
          10,
          () => blit(g, P.neck(), 0, 0),
        ),
      collar = () =>
        P.collar(
          g,
          [(sho[0] + skull[0]) / 2, (sho[1] + skull[1]) / 2 + (away ? 1 : 3)],
          corner ? 6.6 : 7.4,
          !away,
        ),
      skullAt = () => {
        g.save();
        g.translate(skull[0], skull[1]);
        g.rotate(p.tip + p.low * (corner ? 0.3 : 0));
        head(g, h, p);
        g.restore();
      },
      body = () => {
        const mid: Pt = [(hip[0] + sho[0]) / 2, (hip[1] + sho[1]) / 2],
          part = h === "frontSide" ? T.frontSide() : T.backSide();
        at(
          g,
          part,
          [mid[0], mid[1] + sit * 1.6],
          -sit * 0.5,
          1 - sit * 0.1,
          1 + p.breath * 0.05,
        );
      },
      /** Sitting, the thigh lies folded along the ground. */
      thigh = () => {
        if (sit < 0.05) return;
        const [x, y] = place(h, hipF + 1, 6, hipUp - 1.6);
        at(g, P.haunch(), [x, y], sit * 0.25, 1, 1, sit);
      },
      puff = 1 + p.breath * 0.04;

    if (h === "front") {
      /* The tail is behind the head: its wag shows in the seat. */ leg(
        0,
        false,
      );
      leg(2, false);
      at(
        g,
        T.behind(),
        [hip[0], hip[1] - 1],
        0,
        1 + sit * 0.12,
        1 + sit * 0.06,
      );
      leg(1, true);
      leg(3, true);
      at(
        g,
        T.chest(),
        [sho[0], sho[1] - 1.6 + sit * 1.6],
        0,
        puff,
        0.8 + sit * 0.38,
      );
      collar();
      skullAt();
    } else if (h === "frontSide") {
      tail();
      leg(0, false);
      leg(1, true);
      body();
      leg(2, false);
      thigh();
      leg(3, true);
      neck();
      collar();
      skullAt();
    } else if (h === "backSide") {
      leg(1, true);
      neck();
      skullAt();
      collar();
      leg(3, true);
      leg(0, false);
      body();
      leg(2, false);
      tail();
    } else {
      leg(1, true);
      leg(3, true);
      skullAt();
      collar();
      if (sit > 0.5) at(g, T.satBack(), [hip[0], hip[1] - 1], 0, puff, 1.16);
      else {
        at(g, T.behind(), [sho[0], sho[1]], 0, 0.9, 1);
        leg(0, false);
        leg(2, false);
        at(g, T.seat(), hip, sway * 0.04, puff, 1);
      }
      tail();
    }
  }

  function warm() {
    const { eyes, paw, ...rest } = T;
    for (const part of Object.values(rest)) part();
    for (const v of [true, false]) {
      eyes(v);
      paw(v);
    }
  }
  return { draw, warm };
}
