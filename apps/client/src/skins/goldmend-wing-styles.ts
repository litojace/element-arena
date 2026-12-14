import { GLAZE } from "./goldmend-look";
import type { Pose } from "./goldmend-wings";

/**
 * Goldmend's angel-wing styles, for the owner to choose one (14 Dec: "Thiết
 * kế vài kiểu cánh thiên thần cho t chọn xem"). Every style is data on the
 * one wing builder (goldmend-wings.ts): a change to each view's pose, how a
 * feather is cut and filled, and how many pairs. So every style roots on
 * the back below the head, has a fledgling Stage II and a grown Stage III,
 * and passes the same fit test (tests/unit/goldmend-wing-fit.test.ts).
 */
export type WingStyleId =
  "A" | "B" | "C" | "D" | "E" | "F" | "CF" | "CF-grown" | "AF" | "AF-grown";

/** How one feather is cut: the classic soft point, a round puff, a long blade. */
export type FeatherCut = "classic" | "round" | "long";

export interface WingStyle {
  id: WingStyleId;
  name: string;
  /** What the style changes in each view's grown pose (before Stage II's fledgling). */
  shape: (p: Pose) => Pose;
  cut: FeatherCut;
  /** The rows' fills: primaries, secondaries, coverts; the far wing's two. */
  fills: [string, string, string];
  dimFills: [string, string];
  /** The feathers' outline: the ink line (thinned by OUTLINE_WEIGHT), or a light line. */
  outline: { color: string; width: number; opacity: number };
  /** The gold rim on each feather's trailing edge (width 0: none). */
  rim: { color: string; width: number };
  /** A gold cap on each feather's tip (the gilded style). */
  goldTip: boolean;
  /** Feathers of light: the fill this see-through, a soft glow baked under each. */
  light: { fillOpacity: number; glow: boolean } | null;
  /** How many pairs at a stage: a second, smaller pair goes under the first. */
  pairsAt: (stage: number) => 1 | 2;
  /** Stage II's wings are a fledgling's (false: Stage II wears the grown pair). */
  youngAtII: boolean;
}

const same = (p: Pose) => p;

/** The six styles first drawn for the owner. */
type BaseStyleId = Exclude<WingStyleId, "CF" | "CF-grown" | "AF" | "AF-grown">;
const BASE_STYLES: Record<BaseStyleId, WingStyle> = {
  // A: the layered white feathers of the drafts so far.
  A: {
    id: "A",
    name: "Layered white",
    shape: same,
    cut: "classic",
    fills: ["#eef0f5", "#f6f7fa", GLAZE.white],
    dimFills: ["#dfe4ee", "#eef0f5"],
    outline: { color: GLAZE.ink, width: 1.05, opacity: 1 },
    rim: { color: GLAZE.gilt, width: 1.2 },
    goldTip: false,
    light: null,
    pairsAt: () => 1,
    youngAtII: true,
  },
  // B: round, puffy cherub wings, chibi-cute: shorter and upright, fewer
  // round feathers in warm white down.
  B: {
    id: "B",
    name: "Cherub",
    shape: (p) => ({
      ...p,
      span: p.span * 0.96,
      arch: [p.arch[0] * 0.8, p.arch[1] * 1.15],
      tip: [p.tip[0] * 0.86, p.tip[1] * 1.1],
      inner: p.inner - 4,
      outer: p.outer - 14,
      primaries: 7,
      featherLen: 1,
      featherWidth: 0.52,
      downy: true,
    }),
    cut: "round",
    fills: ["#fff7ec", "#fffaf3", "#ffffff"],
    dimFills: ["#f3e9da", "#f8f0e4"],
    outline: { color: GLAZE.ink, width: 1.05, opacity: 1 },
    rim: { color: GLAZE.gilt, width: 0.9 },
    goldTip: false,
    light: null,
    pairsAt: () => 1,
    youngAtII: true,
  },
  // C: long, elegant seraph wings, swept up to a point: many narrow blades.
  C: {
    id: "C",
    name: "Seraph",
    shape: (p) => ({
      ...p,
      arch: [p.arch[0] * 0.8, p.arch[1] * 1.3],
      tip: [p.tip[0] * 0.82, p.tip[1] * 1.45],
      inner: p.inner + 6,
      outer: p.outer + 22,
      primaries: 13,
      featherLen: 1.22,
      featherWidth: 0.17,
    }),
    cut: "long",
    fills: ["#eef1f7", "#f5f7fb", GLAZE.white],
    dimFills: ["#dfe4ee", "#eef1f7"],
    outline: { color: GLAZE.ink, width: 1.05, opacity: 1 },
    rim: { color: GLAZE.gilt, width: 1.1 },
    goldTip: false,
    light: null,
    pairsAt: () => 1,
    youngAtII: true,
  },
  // D: gilded feathers matching the armour: ivory glaze, gold-capped tips.
  D: {
    id: "D",
    name: "Gilded",
    shape: same,
    cut: "classic",
    fills: ["#f8efd6", "#fbf4e2", "#fffaf0"],
    dimFills: ["#ece0c2", "#f3e8cf"],
    outline: { color: GLAZE.ink, width: 1.05, opacity: 1 },
    rim: { color: GLAZE.gilt, width: 0 },
    goldTip: true,
    light: null,
    pairsAt: () => 1,
    youngAtII: true,
  },
  // E: wings made of light: soft gold, see-through, a glow baked under each
  // feather (in the picture, so it costs nothing a frame).
  E: {
    id: "E",
    name: "Light",
    shape: (p) => ({ ...p, downy: true }),
    cut: "classic",
    fills: ["#ffe7a0", "#fff0c4", "#fff8e2"],
    dimFills: ["#f5d98c", "#fbe6ae"],
    outline: { color: "#fff6d6", width: 1, opacity: 0.95 },
    rim: { color: "#ffffff", width: 0.9 },
    goldTip: false,
    light: { fillOpacity: 0.5, glow: true },
    pairsAt: () => 1,
    youngAtII: true,
  },
  // F: two small pairs, the lower one tucked under the first.
  F: {
    id: "F",
    name: "Double",
    shape: (p) => ({ ...p, span: p.span * 0.84 }),
    cut: "classic",
    fills: ["#eef0f5", "#f6f7fa", GLAZE.white],
    dimFills: ["#dfe4ee", "#eef0f5"],
    outline: { color: GLAZE.ink, width: 1.05, opacity: 1 },
    rim: { color: GLAZE.gilt, width: 1.2 },
    goldTip: false,
    light: null,
    pairsAt: () => 2,
    youngAtII: true,
  },
};

// The owner's pick (14 Dec: "Kết hợp C và double đc ko, kiểu stage2 sẽ có 1
// cánh và stage3 sẽ có 2 cánh"): Seraph feathers, one pair at Stage II (a
// fledgling's), two grown pairs at Stage III.
const CF: WingStyle = {
  ...BASE_STYLES.C,
  id: "CF",
  name: "Seraph, double at III",
  pairsAt: (stage) => (stage >= 3 ? 2 : 1),
};
// The owner on draft 7 (14 Dec: "Chuyển cánh từ seraph qua A đi ... Stage2
// cánh đừng làm nhỏ quá"): A's layered white feathers with the same pairs,
// one at Stage II (a young pair that still reads at battle size), two at
// Stage III.
const AF: WingStyle = {
  ...BASE_STYLES.A,
  id: "AF",
  name: "Layered white, double at III",
  pairsAt: (stage) => (stage >= 3 ? 2 : 1),
};
export const WING_STYLES: Record<WingStyleId, WingStyle> = {
  ...BASE_STYLES,
  CF,
  AF,
  // Stage II as the grown single A pair, to show how little the young pair
  // differs.
  "AF-grown": {
    ...AF,
    id: "AF-grown",
    name: "Layered white, grown single pair at II",
    youngAtII: false,
  },
  // To confirm "1 cánh" at Stage II: the grown single Seraph pair there.
  "CF-grown": {
    ...CF,
    id: "CF-grown",
    name: "Seraph, grown single pair at II",
    youngAtII: false,
  },
};

export const WING_STYLE_IDS = Object.keys(WING_STYLES) as WingStyleId[];

/** The style every Goldmend draws: the owner's pick (14 Dec, draft 8). */
let selected: WingStyleId = "AF";
/** The style the wings draw in. */
export const wingStyle = (): WingStyle => WING_STYLES[selected];
/**
 * Draw every Goldmend's wings in this style: for the review renders that
 * compare the styles (scripts/mythic-fx-video/mythic-views.spec.ts STYLE,
 * scripts/skins/mythic-wings-all.ts). The owner's pick becomes the default.
 */
export function selectWingStyle(id: WingStyleId) {
  selected = id;
}
