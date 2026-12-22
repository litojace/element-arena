/**
 * How each of Dozy Heights' kinds (shapes.ts) is drawn: the comic's own
 * town where it has them, at the comic's size and drawn down; the rest in
 * the same dusk (built.ts, nest.ts).
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import { barrel, coil } from "../../../../comic/scenery/paint/heights-cargo";
import { perch } from "../../../../comic/scenery/paint/heights-dock";
import { observatory } from "../../../../comic/scenery/paint/heights-dome";
import { sheepCloud } from "../../../../comic/scenery/paint/heights-field";
import { DUSK } from "../../../../comic/scenery/paint/heights-light";
import {
  crook,
  dreamtPond,
} from "../../../../comic/scenery/paint/heights-pasture";
import {
  house,
  puffTree,
  streetLamp,
  type House,
} from "../../../../comic/scenery/paint/heights-town";
import { airship } from "../../../../../world-art/cloud-deck-parts";
import { drawComic } from "../comic-prop";
import type { Stand } from "../stand";
import {
  bollard,
  crystals,
  mortar,
  pasture,
  pillows,
  starGlobe,
} from "./built";
import { lostDreams } from "./lost-dreams";
import { nest } from "./nest";
import {
  ART_BOXES,
  HEIGHTS_SHAPES,
  type ArtKind,
  type HeightsKind,
} from "./shapes";

const home =
  (look: Pick<House, "roof" | "pattern" | "chimney">) =>
  (c: Ctx, { seed }: Stand) =>
    house(c, { x: 0, y: 0, s: 138, seed, ...look }, DUSK);

/** How much rounder the dreamt pond lies under the trail's higher camera. */
const POND_ROUNDER = 1.7;
/** Lamps whose light reaches past the room comic-prop.ts leaves. */
const PADS: Partial<Record<ArtKind, number>> = { streetLamp: 96, airship: 60 };

/** Each borrowed prop, painted where its box (ART_BOXES) says it lies. */
const ART: Readonly<Record<ArtKind, (c: Ctx, s: Stand) => void>> = {
  roseHouse: home({ roof: "rose", pattern: "stripes", chimney: "nightcap" }),
  mintHouse: home({ roof: "mint", pattern: "dots" }),
  butterHouse: home({ roof: "butter", pattern: "quilt", chimney: "bare" }),
  lilacHouse: home({ roof: "lilac", pattern: "quilt" }),
  // Its lamp hangs over the road, whichever side of its stop it stands.
  streetLamp: (c, s) => {
    if (s.flip) c.translate(42, 0);
    streetLamp(c, 0, 0, 148, DUSK, s.flip ? -1 : 1);
  },
  puffTree: (c, s) => puffTree(c, 0, 0, 168, s.seed, DUSK),
  cloudSheep: (c, s) =>
    sheepCloud(c, 0, -4, 150, s.seed, DUSK, s.flip ? -1 : 1),
  observatory: (c) => observatory(c, 0, 0, 190, DUSK),
  perch: (c) => perch(c, DUSK),
  barrel: (c) => barrel(c, 0, 0, 104, DUSK),
  coil: (c) => coil(c, 0, 0, 116, DUSK),
  airship: (c) => airship(c, 0, 0, 300),
  // Leaning just so far that its hook hangs over its own foot.
  crook: (c) => crook(c, 0, 0, 236, 28, DUSK),
  // Seen from higher up than in the comic, so rounder; and laid on twice,
  // as its rings are faint for a thing drawn this small.
  dreamtPond: (c) => {
    c.scale(1, POND_ROUNDER);
    dreamtPond(c, DUSK);
    dreamtPond(c, DUSK);
  },
  lostDreams: (c) => lostDreams(c, DUSK),
};

const borrowed = (kind: ArtKind) => (c: Ctx, s: Stand) =>
  drawComic(
    c,
    {
      box: ART_BOXES[kind],
      pad: PADS[kind],
      paint: (own) => ART[kind](own, s),
    },
    s,
    HEIGHTS_SHAPES[kind].w * s.k,
    DUSK.haze,
  );
const BORROWED = Object.fromEntries(
  (Object.keys(ART) as ArtKind[]).map((kind) => [kind, borrowed(kind)]),
) as Record<ArtKind, (c: Ctx, s: Stand) => void>;

export const HEIGHTS_DRAW: Readonly<
  Record<HeightsKind, (c: Ctx, s: Stand) => void>
> = {
  ...BORROWED,
  pasture,
  bollard,
  crystals,
  starGlobe,
  mortar,
  pillows,
  nest,
};
