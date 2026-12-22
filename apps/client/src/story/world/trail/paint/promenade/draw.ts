/**
 * How each of Prism Promenade's kinds (shapes.ts) is drawn: the comic's own
 * town where it has them, at the comic's size and drawn down; the arch over
 * the road and the planters are the trail's (gate.ts, built.ts).
 */
import {
  css,
  tone,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { glasshouse } from "../../../../comic/scenery/paint/promenade-glass";
import {
  ionicColumn,
  marbleBlock,
} from "../../../../comic/scenery/paint/promenade-marble";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import {
  cypress,
  flowerHeap,
} from "../../../../comic/scenery/paint/promenade-planting";
import {
  crystalStatue,
  fountain,
  lampPost,
  photoFrame,
} from "../../../../comic/scenery/paint/promenade-props";
import { stall } from "../../../../comic/scenery/paint/promenade-stall";
import {
  EYE,
  NEAR,
  type View,
} from "../../../../comic/scenery/paint/promenade-view";
import {
  gardenMirror,
  topiary,
} from "../../../../comic/scenery/paint/mirror-garden-parts";
import { drawComic } from "../comic-prop";
import type { Stand } from "../stand";
import { lancersCourt } from "./court";
import { westGate } from "./gate";
import { hallFront } from "./hall";
import { trailPalm } from "./palm";
import {
  ART_BOXES,
  COLONNADE,
  PROMENADE_SHAPES,
  type ArtKind,
  type PromenadeKind,
} from "./shapes";

const clear = (col: RGB) => col;
/** The air over the town: the Glare's. */
const AIR = PROM.glareHaze;

/**
 * A glasshouse by itself: its curtained gable to the road, its long side
 * running back toward the west. The view's ground at `NEAR` is the box's
 * foot, and its eye stands to the west, so that side shows.
 */
const house = (curtain: RGB, seed: number) => (c: Ctx, s: Stand) => {
  const x = 620,
    deep = 760;
  const v: View = {
    vx: -330,
    horizon: -EYE,
    air: { haze: AIR, half: 9000, glare: true },
  };
  if (s.flip) {
    c.translate(ART_BOXES.peachGlasshouse.w, 0);
    c.scale(-1, 1);
  }
  glasshouse(c, v, {
    side: 1,
    x,
    deep,
    near: NEAR,
    far: NEAR * 1.75,
    wall: 400,
    roof: 190,
    curtain,
    seed,
    open: false,
  });
};

/** A stretch of the long colonnade: columns, the beam and its gilt. */
function colonnade(c: Ctx, s: Stand) {
  const tall = 860,
    { w } = ART_BOXES.colonnade;
  const { columns, gap, r } = COLONNADE;
  for (let i = 0; i < columns; i++) {
    c.save();
    c.translate((i - (columns - 1) / 2) * gap, 0);
    ionicColumn(c, 1, clear, { h: tall, r, side: 1, seed: s.seed + i });
    c.restore();
  }
  marbleBlock(c, 1, clear, {
    x: 0,
    y: -tall,
    w: w - 20,
    h: 92,
    top: 0,
    seed: s.seed + 9,
  });
  c.fillStyle = css(tone(PROM.marbleShade, -0.08));
  for (let x = -w / 2 + 26; x < w / 2 - 40; x += 46)
    c.fillRect(x, -tall - 84, 24, 22);
  c.fillStyle = css(PROM.gold);
  c.fillRect(-w / 2 + 4, -tall - 112, w - 8, 20);
  marbleBlock(c, 1, clear, {
    x: 0,
    y: -tall - 112,
    w: w - 8,
    h: 30,
    top: 16,
    seed: s.seed + 10,
  });
}

/** Each borrowed prop, painted where its box (ART_BOXES) says it lies. */
const ART: Readonly<Record<ArtKind, (c: Ctx, s: Stand) => void>> = {
  peachGlasshouse: house(PROM.curtains[0], 1),
  butterGlasshouse: house(PROM.curtains[1], 5),
  lilacGlasshouse: house(PROM.curtains[3], 3),
  giltLamp: (c, s) =>
    lampPost(c, 1, clear, { side: 1, on: true, seed: s.seed }),
  palm: (c, s) => trailPalm(c, { side: s.flip ? -1 : 1, seed: s.seed }),
  cypress: (c, s) =>
    cypress(c, 1, clear, { h: 630, side: 1, tan: true, seed: s.seed }),
  sunStall: (c) => stall(c, 1),
  fountain: (c, s) => fountain(c, 1, clear, { side: 1, seed: s.seed }),
  crystalBird: (c, s) =>
    crystalStatue(c, 1, clear, {
      side: s.flip ? 1 : -1,
      seed: s.seed,
      tint: s.seed % PROM.prism.length,
    }),
  photoSpot: (c) => photoFrame(c, 1, clear),
  colonnade,
  mirror: (c, s) =>
    gardenMirror(c, 1, clear, { turn: s.flip ? -1 : 1, seed: s.seed }),
  topiary: (c, s) =>
    topiary(c, 1, clear, { shape: "balls", h: 400, side: 1, seed: s.seed }),
  lancersCourt: (c) => lancersCourt(c),
  sunAtrium: (c) => hallFront(c),
};

/** Lamps whose light reaches past the room comic-prop.ts leaves. */
const PADS: Partial<Record<ArtKind, number>> = { giltLamp: 60 };

const borrowed = (kind: ArtKind) => (c: Ctx, s: Stand) =>
  drawComic(
    c,
    {
      box: ART_BOXES[kind],
      pad: PADS[kind],
      paint: (own) => ART[kind](own, s),
    },
    s,
    PROMENADE_SHAPES[kind].w * s.k,
    AIR,
  );
const BORROWED = Object.fromEntries(
  (Object.keys(ART) as ArtKind[]).map((kind) => [kind, borrowed(kind)]),
) as Record<ArtKind, (c: Ctx, s: Stand) => void>;

/** A low marble trough of flowers. */
function planter(c: Ctx, s: Stand) {
  drawComic(
    c,
    {
      box: { x: -130, y: -140, w: 260, h: 143 },
      paint: (own) => {
        flowerHeap(own, 1, clear, {
          x: 0,
          y: -58,
          w: 226,
          h: 82,
          n: 46,
          seed: s.seed,
        });
        marbleBlock(own, 1, clear, {
          x: 0,
          y: 0,
          w: 236,
          h: 58,
          top: 8,
          seed: s.seed,
        });
        own.fillStyle = css(PROM.gold);
        own.fillRect(-124, -66, 248, 9);
      },
    },
    s,
    PROMENADE_SHAPES.planter.w * s.k,
    AIR,
  );
}

export const PROMENADE_DRAW: Readonly<
  Record<PromenadeKind, (c: Ctx, s: Stand) => void>
> = { ...BORROWED, westGate, planter };
