/**
 * Snoozaku's skeleton: where each painted piece hangs in each of the five
 * drawn views. boss-snoozaku.ts poses any build; today's comes from the art
 * it was measured with, a redesign brings its own (boss-redesign/).
 */
import {
  ATT,
  CAPP,
  EYEP,
  HEAD_Y,
  TRUNK_AT,
  TRUNK_TIP,
} from "../../boss-snoozaku-art";
import type { Phase, SnoozakuPose, SnoozakuTrunk } from "../../boss-snoozaku";
import type { Grows } from "../../boss-lent-parts";
import { scaled, type Affine } from "../kit/affine";
import type { SnoozakuTemper } from "./temper";

type Pt = { x: number; y: number };
type Deep = Pt & { z: number };
export type LegName = "FL" | "FR" | "BL" | "BR";
/** A piece on the part it hangs from: the body, or the head. */
export interface SnoozakuPart {
  key: string;
  piece: string;
  m: Affine;
  alpha?: number;
}
/** The nightcap in a view, on the head. */
export interface SnoozakuCap {
  piece: string;
  /** What it turns about, and the middle of its pompom. */
  pivot: Pt;
  pom: Pt;
  /** The pompom as a piece of its own, hanging from the cap's tip. */
  hangs?: { piece: string; at: Pt };
}
/** A small cloud, or what shows in it. */
export interface SnoozakuCloud {
  piece: string;
  alpha: number;
}
export interface SnoozakuBuild {
  /** Hips, the head's joint, the body's middle and the star-heart, per view. */
  at: Record<LegName | "head" | "body" | "heart", Deep>[];
  /** All four legs in one picture while it stands, if there is one. */
  standing?(view: number): string;
  /** One leg, and whether it lies over the body. */
  leg(
    view: number,
    leg: LegName,
    far: boolean,
  ): { piece: string; over: boolean };
  /** What is on the body, behind it and over it, but for the legs and the heart. */
  behind(view: number, P: SnoozakuPose, phase: Phase): SnoozakuPart[];
  over(view: number, P: SnoozakuPose, phase: Phase): SnoozakuPart[];
  /** What is on the head, back to front, the head itself among it. */
  face(view: number, P: SnoozakuPose): SnoozakuPart[];
  cap: SnoozakuCap[];
  /** Where the trunk grows out of the face, on the head: an attack draws one. */
  trunkAt: Pt[];
  /** What that trunk is like on this body; unset, as on today's. */
  trunkGrows?: Grows;
  /** The trunk's tip and the eyes, on the head (none from behind; a redesign's tip is where its breath comes out past the head). */
  tip(view: number, trunk: SnoozakuTrunk): Pt | null;
  /** From behind, its notes and bubbles pass behind it. */
  breathBehind?: boolean;
  eyes: Pt[][];
  /** How far the body sinks to the floor when it falls asleep. */
  sinks: number;
  /** One of the dream clouds round it, `turned` of the way into a chapter. */
  clouds(i: number, phase: Phase, turned: number): SnoozakuCloud[];
  /** How it shows its anger; today's lights stars on its coat. */
  temper?: SnoozakuTemper;
  /** Its page has its shade on the floor: today's oval is left out. */
  shade?: boolean;
  /** Its gilded one wears gold of its own: no gold light is laid over it. */
  ownGold?: boolean;
  /** The piece a gilded one wears in this one's place. */
  gilded?(piece: string): string;
  /** Its ring of dizzy stars: how far over the head's middle, how wide. */
  dizzy: { up: number; wide: number };
}

const NONE = scaled(1);
const part = (key: string, piece: string, alpha?: number): SnoozakuPart => ({
  key,
  piece,
  m: NONE,
  alpha,
});

export const TODAY: SnoozakuBuild = {
  dizzy: { up: 14, wide: 66 },
  at: ATT.map((a) => ({ ...a, head: { ...a.head, y: HEAD_Y } })) as never,
  standing: (view) => `legs4_${view}`,
  leg: (view, _leg, far) => ({
    piece: `leg_${view}_${far ? 1 : 0}`,
    over: false,
  }),
  behind: () => [],
  over: (view, P, phase) =>
    phase < 2 ? [] : [part("over", `over_${view}_${phase}`, 1 - P.dim * 0.7)],
  face(view, P) {
    const head = part("head", `head_${view}`),
      trunk = part("trunk", `trunk_${view}_${P.trunk}`);
    if (view === 4) return [head];
    if (view === 3) return [trunk, head];
    return [
      head,
      part("mouth", `mouth_${view}_${P.mouth}`),
      trunk,
      part("eyes", `eyes_${view}_${P.expr}`),
    ];
  },
  cap: CAPP.map((cap, view) => ({ piece: `cap_${view}`, ...cap })),
  trunkAt: TRUNK_AT,
  tip: (view, trunk) => (view < 4 ? TRUNK_TIP[view][trunk] : null),
  eyes: [0, 1, 2, 3, 4].map((view) => EYEP[view] ?? []),
  sinks: 7,
  clouds: (i) => [{ piece: `wisp_${i % 2}`, alpha: 1 }],
};
