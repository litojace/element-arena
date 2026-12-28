/**
 * Prismell's skeleton: where each painted piece hangs in each of the five
 * drawn views. boss-prismell.ts poses any build; today's comes from the art
 * it was measured with, a redesign brings its own (boss-redesign/).
 */
import type { PrismellPose } from "../../boss-prismell";
import { ATT, HR, eyeLayout, mouthLayout } from "../../boss-prismell-paint";
import type { PrismellTemper } from "./temper";

type Pt = { x: number; y: number };
export type Phase = 1 | 2 | 3;
/** A feeler at rest: its root on the head, its lean, and its length seen. */
export interface PrismellFeeler extends Pt {
  z: number;
  rot: number;
  len: number;
}
/** Where things are in a view, from the floor under it. */
export interface PrismellAnchors {
  head: Pt;
  shell: Pt;
  /** The heart, inside the shell. */
  core: Pt;
  /** The shell's top above its middle. */
  shellTop: number;
  /** On the head: its left feeler, then its right. */
  ants: PrismellFeeler[];
  /** Where the shell twinkles, from its middle. */
  glints: Pt[];
  /** Is the head nearer to us than the shell? */
  headFront: boolean;
}
/** A piece on the shell, moving with it. */
export interface ShellPart {
  key: string;
  piece: string;
  alpha: number;
  /** Of its painted size. */
  size?: number;
  /** Before the shell, or behind it. */
  behind?: boolean;
  /** Its own light: Fan Display doesn't color it. */
  own?: boolean;
  /** From the shell's middle, and how it is turned. */
  x?: number;
  y?: number;
  rot?: number;
  /** Before everything, the head too. */
  over?: boolean;
  /** It stays when the shell's light goes. */
  undimmed?: boolean;
}
/** A piece on the head, moving with it: from its middle, `z` before it. */
export interface HeadPart extends Pt {
  key: string;
  piece: string;
  z: number;
  rot: number;
  /** Of its painted size. */
  size?: number;
}
export interface PrismellBuild {
  at: PrismellAnchors[];
  headR: number;
  /** Its head is out of sight behind the shell: an effect needn't keep clear of it. */
  headHidden?(view: number): boolean;
  /** From a feeler's root to the middle of its bead. */
  feeler: number;
  eyes: Pt[][];
  mouth: Pt[];
  shell(view: number, phase: Phase, P: PrismellPose): string;
  /** Its shade on the floor; today the raid's art draws one ellipse. */
  ground?(view: number): string;
  /** Its shut heart has the shield over it in one picture. */
  heartShielded?: boolean;
  /** The ring round its shut shell passes behind its head; today, over all of it. */
  ringBehindHead?: boolean;
  /** That ring, about the shell's middle: half its width and its height. */
  ring?: { y: number; across: number; up: number };
  /** Its beads and its shut heart shine in their own pictures: no glow is laid on them at rest. */
  ownShine?: boolean;
  /** The head with its light gone. */
  headDim(view: number): string;
  /** What else is on the shell; today, nothing. */
  onShell?(view: number, P: PrismellPose, phase: Phase): ShellPart[];
  /** What stands on its head, eyes and all, in place of the two feelers and the painted eyes. */
  onHead?(view: number, P: PrismellPose, phase: Phase): HeadPart[];
  /** What its dizzy stars go round, from its head's middle, by view; today, just over it. */
  stars?: Pt[];
  /** Its gilded one wears gold of its own: no gold light is laid over it. */
  ownGold?: boolean;
  /** How it shows its anger. */
  temper?: PrismellTemper;
}

const FACES = [0, 1, 2];
export const TODAY: PrismellBuild = {
  at: ATT,
  headR: HR,
  feeler: 37,
  eyes: FACES.map((view) => eyeLayout(view).map(({ x, y }) => ({ x, y }))),
  mouth: FACES.map(mouthLayout),
  shell: (view, phase) => `shell_${view}_${phase}`,
  headDim: () => "headD",
};
