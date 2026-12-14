import { GLAZE } from "./goldmend-look";
import type { Pose } from "./goldmend-wings";

/**
 * Goldmend's two kinds of wings, as data on the one wing builder
 * (goldmend-wings.ts): a change to each view's pose, how a feather is
 * filled, and how many pairs. Both root on the back below the head, have a
 * young Stage II and a grown Stage III, and pass the same fit test
 * (tests/unit/goldmend-wing-fit.test.ts).
 *
 *  - `angel`, the owner's pick (14 Dec, draft 8: "Chuyển cánh từ seraph qua
 *    A đi ... Stage2 cánh đừng làm nhỏ quá"; with "stage2 sẽ có 1 cánh và
 *    stage3 sẽ có 2 cánh"): layered white feathers, one young pair at
 *    Stage II that still reads at battle size, two grown pairs at Stage III.
 *  - `light`: wings made of light, see-through gold, a glow baked under each
 *    feather (in the picture, so it costs nothing a frame), floating behind a
 *    champion whose back is a shell (goldmend-backs.ts).
 */
export type WingStyleId = "angel" | "light";

export interface WingStyle {
  id: WingStyleId;
  /** What the style changes in each view's grown pose (before Stage II's young one). */
  shape: (p: Pose) => Pose;
  /** The rows' fills: primaries, secondaries, coverts; the far wing's two. */
  fills: [string, string, string];
  dimFills: [string, string];
  /** The feathers' outline: the ink line (thinned by OUTLINE_WEIGHT), or a light line. */
  outline: { color: string; width: number; opacity: number };
  /** The gold rim on each feather's trailing edge (width 0: none). */
  rim: { color: string; width: number };
  /** A gold cap on each feather's tip at every stage (else only once grown). */
  goldTip: boolean;
  /** Feathers of light: the fill this see-through, a soft glow baked under each. */
  light: { fillOpacity: number; glow: boolean } | null;
  /** How many pairs at a stage: a second, smaller pair goes under the first. */
  pairsAt: (stage: number) => 1 | 2;
  /** Stage II's wings are young (false: Stage II wears the grown pair). */
  youngAtII: boolean;
}

export const WING_STYLES: Record<WingStyleId, WingStyle> = {
  angel: {
    id: "angel",
    shape: (p) => p,
    fills: ["#eef0f5", "#f6f7fa", GLAZE.white],
    dimFills: ["#dfe4ee", "#eef0f5"],
    outline: { color: GLAZE.ink, width: 1.05, opacity: 1 },
    rim: { color: GLAZE.gilt, width: 1.2 },
    goldTip: false,
    light: null,
    pairsAt: (stage) => (stage >= 3 ? 2 : 1),
    youngAtII: true,
  },
  light: {
    id: "light",
    shape: (p) => ({ ...p, downy: true }),
    fills: ["#ffe7a0", "#fff0c4", "#fff8e2"],
    dimFills: ["#f5d98c", "#fbe6ae"],
    outline: { color: "#fff6d6", width: 1, opacity: 0.95 },
    rim: { color: "#ffffff", width: 0.9 },
    goldTip: false,
    light: { fillOpacity: 0.5, glow: true },
    pairsAt: () => 1,
    youngAtII: true,
  },
};

export const WING_STYLE_IDS = Object.keys(WING_STYLES) as WingStyleId[];

/** The wings every Goldmend grows (a shell's light wings aside). */
export const wingStyle = (): WingStyle => WING_STYLES.angel;
