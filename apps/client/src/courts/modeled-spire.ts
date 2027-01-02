/**
 * The Spire's zones, each modeled in Blender (scripts/court-blender,
 * `spire-zone-<n>`; docs/modeled-courts.md): their pictures made into the
 * textures the Spire's rig places (spire-court-rig.ts).
 *
 * One platform, one sky and every stone of the zone's five sets of cover, made
 * once behind the loading screen for the whole climb: going up a floor paints
 * only its number. The dusk that falls with the height is a tint on all of
 * them, as it is on the platform.
 */
import { RULES, type Rect, type Vec } from "@arena/shared";
import type { SpireCourtView } from "../spire-court-rig";
import type { SpirePiece } from "../spire-court-art";
import { MODELED_SPIRE_RECT } from "../spire-court-frame";
import { spireModelId } from "./model-ids";
import type { SkyBolt } from "./modeled-bolts";
import { strung, type SkyLamp } from "./modeled-lamps";
import {
  PIECE_DENSITY,
  coverPieces,
  frameSheet,
  paintedFromPictures,
  shadePieces,
  type ModeledPieces,
  type PieceSheet,
} from "./modeled-pieces";
import { modeledPictures } from "./modeled-pictures";
import coverOf1 from "./painted/spire-zone-1-cover.json";
import nearOf1 from "./painted/spire-zone-1-near.json";
import coverOf2 from "./painted/spire-zone-2-cover.json";
import nearOf2 from "./painted/spire-zone-2-near.json";
import coverOf3 from "./painted/spire-zone-3-cover.json";
import nearOf3 from "./painted/spire-zone-3-near.json";
import coverOf4 from "./painted/spire-zone-4-cover.json";
import nearOf4 from "./painted/spire-zone-4-near.json";
import coverOf5 from "./painted/spire-zone-5-cover.json";
import nearOf5 from "./painted/spire-zone-5-near.json";
import coverOf6 from "./painted/spire-zone-6-cover.json";
import nearOf6 from "./painted/spire-zone-6-near.json";
import coverOf7 from "./painted/spire-zone-7-cover.json";
import nearOf7 from "./painted/spire-zone-7-near.json";

type Ctx = CanvasRenderingContext2D;

export interface ModeledZone extends ModeledPieces {
  /** Where the lit stairs glow (world px). */
  glow: Vec;
  /** What stands close by in the sky, sharper than the clouds round it: where
   * in the world, and where in the zone's picture of them. */
  near: readonly { at: Rect; from: Rect }[];
  /** What lies round the platform, as the climb goes on. */
  sky: {
    /** Its light halfway up the zone and at its top (0–255): a tint, none on
     * the first floor. */
    lights: readonly (readonly [number, number, number])[];
    /** Where stars glint once it is dark (world px): in what the clouds leave
     * open. */
    stars: readonly Vec[];
    /** How many of them glint from the first floor on: for a zone that is
     * night all the way up. None by default. */
    starsAtFirst?: number;
    /** Lanterns and lit windows, which the dusk would put out. */
    lamps?: readonly SkyLamp[];
    /** Far lightning, for a storm: where each bolt strikes. */
    bolts?: readonly SkyBolt[];
  };
}

export const MODELED_ZONES: Record<number, ModeledZone> = {
  1: {
    name: spireModelId(1),
    cover: coverOf1,
    near: nearOf1,
    plain: {
      ground: "#a98c6b",
      wall: "#e4dce2",
      cover: "#b48a5c",
      coverEdge: "#5a3b2c",
    },
    glow: { x: 52, y: 415 },
    // Clouds seen from above: morning, late afternoon, night. At night a cloud
    // is dark, near the sky's own color, and never white (owner, 31 Dec).
    sky: {
      lights: [
        [214, 160, 158],
        [70, 86, 156],
      ],
      stars: [
        { x: -58, y: 222 },
        { x: 1822, y: 268 },
        { x: 72, y: -58 },
        { x: -352, y: 428 },
        { x: 1658, y: 664 },
        { x: 1250, y: -44 },
        { x: -198, y: 20 },
        { x: 1936, y: 812 },
        { x: 298, y: -100 },
        { x: -64, y: 444 },
        { x: 2092, y: 722 },
        { x: -426, y: 778 },
      ],
    },
  },
  2: {
    name: spireModelId(2),
    cover: coverOf2,
    near: nearOf2,
    plain: {
      ground: "#93aca7",
      wall: "#3a97b0",
      cover: "#c9d6d0",
      coverEdge: "#2f5560",
    },
    glow: { x: 52, y: 415 },
    // The sea: day, a rosy evening, night. All of it is water from up here, and
    // stars belong in a sky: none.
    sky: {
      lights: [
        [236, 176, 208],
        [58, 84, 150],
      ],
      stars: [],
    },
  },
  3: {
    name: spireModelId(3),
    cover: coverOf3,
    near: nearOf3,
    plain: {
      ground: "#454b54",
      wall: "#2b2c44",
      cover: "#6a6880",
      coverEdge: "#1a1826",
    },
    glow: { x: 52, y: 415 },
    // Night from the first floor on, and deeper: a few faint stars between the
    // clouds already there.
    sky: {
      lights: [
        [196, 184, 214],
        [84, 84, 128],
      ],
      // The lanterns on their posts; the two halls' windows and lanterns; the
      // pagoda's highest windows.
      lamps: [
        ...[98, 420, 1180, 1502].map((x) => ({ x, y: -46, r: 11 })),
        ...[-300, -286, -261].map((x) => ({ x, y: 167, r: 6 })),
        ...[-210, -195, -169, -143, -117, -101].map((x) => ({
          x,
          y: 632,
          r: 7,
        })),
        ...[1802, 1826, 1850].map((x) => ({ x, y: 30, r: 5 })),
      ],
      stars: [
        { x: 298, y: -101 },
        { x: 588, y: -97 },
        { x: 1282, y: -95 },
        { x: -62, y: 140 },
        { x: -205, y: 425 },
        { x: 1672, y: 560 },
        { x: 90, y: -245 },
        { x: -160, y: -53 },
        { x: 861, y: -95 },
        { x: 1168, y: -258 },
        { x: 1700, y: 430 },
        { x: 639, y: -279 },
      ],
      starsAtFirst: 4,
    },
  },
  4: {
    name: spireModelId(4),
    cover: coverOf4,
    near: nearOf4,
    plain: {
      ground: "#9ca0b0",
      wall: "#b9a9d6",
      cover: "#e6dcec",
      coverEdge: "#5b4f86",
    },
    glow: { x: 52, y: 415 },
    // A pink dusk that turns to a night of stars (floor 39 is the Stair of Stars).
    sky: {
      lights: [
        [226, 200, 240],
        [62, 60, 122],
      ],
      stars: [
        { x: -58, y: 200 },
        { x: 1707, y: 313 },
        { x: 300, y: -103 },
        { x: -77, y: 500 },
        { x: 1655, y: 480 },
        { x: 92, y: -243 },
        { x: -247, y: 496 },
        { x: 1807, y: 460 },
        { x: 1176, y: -256 },
        { x: 640, y: -279 },
        { x: 1547, y: -240 },
        { x: 873, y: -277 },
      ],
    },
  },
  5: {
    name: spireModelId(5),
    cover: coverOf5,
    near: nearOf5,
    plain: {
      ground: "#b79b80",
      wall: "#e2bccb",
      cover: "#dccaaf",
      coverEdge: "#5c4025",
    },
    glow: { x: 52, y: 415 },
    // Dawn, which turns to a rose evening: too light for stars.
    sky: {
      lights: [
        [250, 222, 206],
        [214, 160, 172],
      ],
      stars: [],
    },
  },
  6: {
    name: spireModelId(6),
    cover: coverOf6,
    near: nearOf6,
    plain: {
      ground: "#5f4438",
      wall: "#633a47",
      cover: "#5b4a4c",
      coverEdge: "#1f1418",
    },
    glow: { x: 52, y: 415 },
    // A sunset over embers, deeper and deeper; a few stars where the smoke is thin.
    sky: {
      lights: [
        [246, 196, 170],
        [120, 72, 92],
      ],
      // The lanterns on their posts, on the strings between the crags' posts, and
      // the ones let go into the sky.
      lamps: [
        ...[98, 420, 1180, 1502].map((x) => ({ x, y: -46, r: 11 })),
        ...strung(-340, 67, 28.4, 5),
        ...strung(-160, 530, 23.4, 3),
        ...strung(1822, 16, 25, 5),
        ...[
          { x: -196, y: 34 },
          { x: -262, y: 92 },
          { x: -34, y: -168 },
          { x: -58, y: 318 },
          { x: -240, y: 388 },
          { x: 212, y: -214 },
          { x: 268, y: -176 },
          { x: 640, y: -262 },
          { x: 1016, y: -196 },
          { x: 1078, y: -236 },
          { x: 1392, y: -182 },
          { x: 1712, y: 122 },
          { x: 1858, y: 246 },
          { x: 1776, y: 330 },
          { x: 1690, y: 640 },
        ].map((at) => ({ ...at, r: 5 })),
      ],
      stars: [
        { x: 871, y: -276 },
        { x: 1701, y: 320 },
        { x: 1188, y: -196 },
        { x: 545, y: -245 },
        { x: 1793, y: 472 },
        { x: 1564, y: -240 },
        { x: 298, y: -101 },
      ],
    },
  },
  7: {
    name: spireModelId(7),
    cover: coverOf7,
    near: nearOf7,
    plain: {
      ground: "#464e59",
      wall: "#4f5b75",
      cover: "#8994a0",
      coverEdge: "#1a1e26",
    },
    glow: { x: 52, y: 415 },
    // A storm's dusk; the stars glint where its clouds are thin.
    sky: {
      lights: [
        [190, 196, 214],
        [92, 100, 140],
      ],
      // Close by the court (a computer shows little more beside it), never over
      // the floor nor behind the fight's words. A climb begins on the left, so the
      // first, which Low and Reduce motion keep, is there; then the sides take turns.
      bolts: [
        { x: -51, y: -92, long: 236, shape: 1 },
        { x: 1651, y: 0, long: 236, shape: 0 },
        { x: -46, y: -70, long: 200, shape: 0 },
        { x: 1962, y: -90, long: 190, shape: 1, turned: true },
      ],
      stars: [
        { x: 1541, y: -241 },
        { x: -207, y: -37 },
        { x: 916, y: -250 },
        { x: 1282, y: -96 },
        { x: -45, y: 506 },
        { x: 153, y: -239 },
        { x: 1737, y: 330 },
        { x: 582, y: -236 },
        { x: -143, y: -236 },
      ],
    },
  },
};

/** The textures a zone is made into: its stones, their shade, its sky in two,
 * so that none is spent on the part under the platform, and what stands close
 * by in that sky. */
const SKY_SHEETS = ["rows", "sides", "near"] as const;
const SHEETS = ["cover", "shade", ...SKY_SHEETS] as const;
type SheetId = (typeof SHEETS)[number];
/** Texture px per world px: together within what a phone can spare
 * (tests/unit/modeled-spire.test.ts). */
const DENSITY: Record<SheetId, number> = {
  ...PIECE_DENSITY,
  // Any less and its two strips lie side by side in the sheet, half of one empty.
  rows: 0.285,
  sides: 0.285,
  near: 0.8,
};
/** The pictures (`<name>-…`) each sheet is made from. */
const PICTURE: Record<SheetId, string> = {
  cover: "cover",
  shade: "shade",
  rows: "around",
  sides: "around",
  near: "near",
};

/** One of those textures, still to paint (court-paint/jobs.ts). */
export interface SpireSheetJob {
  kind: "spire-sheet";
  zone: number;
  sheet: SheetId;
}
type View = Pick<SpireCourtView, "zone" | "kind" | "look">;

/** A zone's model; a zone this app doesn't know yet takes the first one's (the
 * climb's cover is the same in every zone). */
export const modeledZone = (zone: number): ModeledZone =>
  MODELED_ZONES[zone] ?? MODELED_ZONES[1];

const FLOOR = { x: 0, y: 0, w: RULES.width, h: RULES.height };
/** How far the sky's pictures reach in under the platform: no seam. */
const UNDER = 4;
const nearPieces = ({ name, near }: ModeledZone): SpirePiece[] =>
  near.map(({ at, from }, i) => ({
    name: `near-${i}`,
    ...at,
    paint: (c) => void modeledPictures.draw(c, `${name}-near`, at, { from }),
  }));
function skyPieces(sheet: "rows" | "sides"): (Rect & { name: string })[] {
  const { x, y, w, h } = MODELED_SPIRE_RECT,
    top = UNDER,
    bottom = RULES.height - UNDER,
    right = RULES.width - UNDER;
  return sheet === "rows"
    ? [
        { name: "top", x, y, w, h: top - y },
        { name: "bottom", x, y: bottom, w, h: y + h - bottom },
      ]
    : [
        { name: "left", x, y: top, w: UNDER - x, h: bottom - top },
        { name: "right", x: right, y: top, w: x + w - right, h: bottom - top },
      ];
}
/** The sky's pieces, in the order they are laid: the sharp ones on top. */
export const skyNames = ({ near }: ModeledZone) => [
  ...["top", "bottom", "left", "right"],
  ...near.map((_, i) => `near-${i}`),
];

function piecesOf(zone: ModeledZone, sheet: SheetId): SpirePiece[] {
  if (sheet === "cover") return coverPieces(zone);
  if (sheet === "shade") return shadePieces(zone);
  if (sheet === "near") return nearPieces(zone);
  return skyPieces(sheet).map((at) => ({
    ...at,
    paint: (c) => paintModeledSky(c, zone),
  }));
}
export const spireSheet = ({ zone, sheet }: SpireSheetJob): PieceSheet => ({
  key: `${spireModelId(zone)}-${sheet}`,
  k: DENSITY[sheet],
  pieces: piecesOf(modeledZone(zone), sheet),
  tuck: sheet === "near",
});

/** The platform and the world round it, in world px (the results' stage too). */
export const paintModeledFloor = (c: Ctx, { name, plain }: ModeledZone) =>
  void modeledPictures.draw(c, `${name}-floor`, FLOOR, { plain: plain.ground });
export const paintModeledSky = (c: Ctx, { name, plain }: ModeledZone) =>
  void modeledPictures.draw(c, `${name}-around`, MODELED_SPIRE_RECT, {
    plain: plain.wall,
  });

/** What a view needs painted: a boss floor keeps its raid's court, and shows
 * the zone's sky alone; a story court brings its own (story/court/). */
export function spireSheetJobs(v: View | undefined): SpireSheetJob[] {
  if (!v || v.look) return [];
  const sheets = v.kind === "boss" ? SKY_SHEETS : SHEETS;
  return sheets.map((sheet) => ({ kind: "spire-sheet", zone: v.zone, sheet }));
}
/** The pictures a view is painted from. */
const picturesFor = (v: View) => {
  const { name } = modeledZone(v.zone);
  return [
    ...new Set([
      ...(v.kind === "boss" ? [] : [`${name}-floor`]),
      ...spireSheetJobs(v).map(({ sheet }) => `${name}-${PICTURE[sheet]}`),
    ]),
  ];
};
/** They are loaded first and let go once painted (GroundTextures.ready);
 * undefined where the view needs none. */
export function spirePaintedFrom(v: View | undefined, owner: string) {
  if (!v || v.look) return undefined;
  const { name } = modeledZone(v.zone);
  return paintedFromPictures(picturesFor(v), `${owner} "${name}"`);
}

/** What the results' stage is painted from: the zone itself, without its cover. */
export const spireStageFrom = ({ name }: ModeledZone, owner: string) =>
  paintedFromPictures(
    [`${name}-floor`, `${name}-around`],
    `${owner} "${name}"`,
  );

/** A view's sheets, each texture cut into its pieces' frames, for the rig. */
export function framedSheets(
  textures: Phaser.Textures.TextureManager,
  v: View,
): PieceSheet[] {
  const sheets = spireSheetJobs(v).map(spireSheet);
  for (const sheet of sheets) frameSheet(textures, sheet);
  return sheets;
}

/** What stands on this foot, by its frames' names; a foot with none is a mistake. */
export function standingOn({ name, cover }: ModeledZone, foot: Rect) {
  const i = cover.findIndex(
    ({ foot: f }) =>
      f.x === foot.x && f.y === foot.y && f.w === foot.w && f.h === foot.h,
  );
  if (i < 0)
    throw new Error(
      `${name}: nothing modeled for the cover at ${foot.x},${foot.y} (${foot.w}x${foot.h})`,
    );
  return {
    stone: `cover-${i}`,
    shadow: `shade-${i}`,
    lit: cover[i].lit ? `lit-${i}` : `cover-${i}`,
  };
}
