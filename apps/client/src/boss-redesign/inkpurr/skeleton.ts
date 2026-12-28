/**
 * Inkpurr's skeleton: where each painted piece hangs in each of the five
 * drawn views. boss-inkpurr.ts poses any build; today's comes from the art it
 * was measured with, a redesign brings its own (boss-redesign/).
 */
import {
  ARM_POSES,
  ASIGN,
  ATT,
  AZ,
  B_BOT,
  EYE_LINE,
  EYEP,
  GEMP,
  MOON_JOIN,
  MOON_S,
  MOUTHP,
  PITCH_SCREEN,
  SH,
  TSIGN,
  VIEWS,
  armStates,
  makeView,
  yS,
} from "../../boss-inkpurr-paint";

import type { InkTemper } from "./temper";

type Pt = { x: number; y: number };
export type InkSide = "L" | "R";
export type InkPaw = keyof typeof ARM_POSES;

/** A loose piece (an ear) that twitches and trails the body. */
export interface InkJoint {
  key: string;
  piece(view: number): string | null;
  /** From the body's middle, in each view. */
  at: Pt[];
  /** Drawn before the body in these views, else after it. */
  behind: boolean[];
  sway: number;
  give: number;
  /** Laid back, per view: how far it turns, and how much shorter it looks. */
  laid?: { turn: number; short: number }[];
}
/** Where ink runs off a design, per view. */
export interface InkRuns {
  /** Off his hem, from which chapter: where, and the height it lands at. */
  hem: { from: number; at: Pt; lands: number }[][];
  /** Under his tail, from its root, and under a resting paw, from its middle. */
  tail: Pt[];
  paw: Pt;
  tailLands: number[];
}
/** A pot it lives in, and the pot's lid, which it wears. */
export interface InkVessel {
  piece(view: number, phase: number): string;
  /** The same without its open mouth: what hides the cat on its way in. */
  front(view: number, phase: number): string;
  /** The height of its mouth: the cat squashes and sways about it. */
  rimY: number;
  /** Which way along the floor its tail is out, per view (rad): 0 is screen right, a quarter turn is toward us. */
  tailWay: number[];
  lid: {
    piece(view: number): string;
    /** On its head, and lying on the pot; per view. */
    worn: Pt[];
    shut: Pt[];
    /** How much bigger it lies on the pot than he wears it. */
    shutSize: number;
    /** How far it turns to lie level, per view. */
    level: number[];
    /** Drawn over both ears in these views. */
    overEars: boolean[];
  };
}
/** How strong the dark in its belly is, by chapter. */
export const DEEP_BY_PHASE = [0, 0, 0.42, 0.72];
export interface InkBuild {
  /** Per view. */
  anchors: {
    shL: Pt;
    shR: Pt;
    tail: Pt;
    tailEnd: Pt;
    tailZ: number;
    moonZ: number;
    base: Pt;
    core: Pt;
  }[];
  /** How much a forward tip shows as a turn in each view. */
  pitch: number[];
  /** The height the body squashes down to, and the middle of its head. */
  baseY: number;
  headY: number;
  /** Which way a paw turns to lift, and how near us it is, per view. */
  armSign: Record<string, number>[];
  armDepth: Record<string, number>[];
  armStates(pose: InkPaw): number;
  /** From a paw's shoulder to its tip on screen. */
  reach(view: number, side: InkSide, pose: InkPaw): Pt;
  /** In profile the near paw at rest is tucked behind the body. */
  tuckedPaw: boolean;
  tailSign: number[];
  /** The tail always leaves from behind the body in these views. */
  tailBehind: boolean[];
  /** The crescent: its size, and where the tail joins it. */
  moonScale: number;
  moonJoin: Pt;
  eyeLine: number;
  /** Front, ¾ and side. */
  eyes: Pt[][];
  gem: Pt[];
  mouth: Pt[];
  /** From behind, where what leaves its gem and mouth comes out past it. */
  past?: ({ gem: Pt; mouth: Pt } | undefined)[];
  joints: InkJoint[];
  /** Its body with the chapter's dark already in it: one image, not two. */
  deepened?(view: number, phase: number): string | null;
  /** The ink that runs off it; today's is painted on as still drips. */
  runs?: InkRuns;
  /** How it shows its anger; today's has only its darker belly and longer drips. */
  temper?: InkTemper;
  /** Its ink is one color at every anger: no darker coat over its body. */
  evenInk?: boolean;
  /** Where its curse gathers and leaves it, if not the gem on its brow. */
  castsFrom?: "moon";
  /** How far its pool spreads as it melts, against its size (0.9). */
  spread?: number;
  /** The pot it lives in: hard, so only what rises out of it squashes. */
  vessel?: InkVessel;
}

export const TODAY: InkBuild = {
  anchors: ATT,
  pitch: PITCH_SCREEN,
  baseY: yS(B_BOT),
  headY: yS(40),
  armSign: ASIGN,
  armDepth: AZ,
  armStates,
  reach(view, side, pose) {
    const e = ARM_POSES[pose].s[0][3],
      s0 = SH(side),
      V = makeView(VIEWS[view].yaw);
    const tip = V.P({ x: s0.x + e[0], y: s0.y + e[1], z: s0.z + e[2] }),
      root = V.P(s0);
    return { x: tip.x - root.x, y: tip.y - root.y };
  },
  tuckedPaw: true,
  tailSign: TSIGN,
  tailBehind: [false, false, true, true, false],
  moonScale: MOON_S,
  moonJoin: MOON_JOIN,
  eyeLine: EYE_LINE,
  eyes: EYEP,
  gem: GEMP,
  mouth: MOUTHP,
  joints: [],
};
