/**
 * The court a match was fought on, seen from its front: its far wall upright
 * behind, its floor running to the fighters' feet. Painted by the game's own
 * painters, a part at a time, before the match ends (stage.ts).
 */
import { ARENAS, RULES, type Snapshot } from "@arena/shared";
import {
  COURT_BEYOND,
  STANDS,
  isCourt,
  paintCourtBeyond,
  paintCourtFloor,
  paintCourtStands,
  dropCourtPictures,
  whenCourtPicturesReady,
  type CourtId,
} from "../../arena-courts";
import {
  RAID_BOSS_ARENA,
  isIllustratedRaidFloor,
  paintIllustratedRaidFloor,
  paintIllustratedRaidWorld,
  raidWorldRect,
  type IllustratedRaidFloor,
} from "../../raid-arena-art";
import {
  SPIRE_PARAPET_RISE,
  paintSpireFloor,
  paintSpireParapet,
  paintSpireSky,
  spireCloudTop,
  spireZoneTheme,
} from "../../spire-court-art";
import { lowGraphics } from "../../graphics-quality";
import { MODELED_SPIRE_RECT, SPIRE_SKY } from "../../spire-court-frame";
import { spireCourtView } from "../../spire-court-rig";
import { raidPaintedFrom } from "../../courts/modeled-raid";
import {
  MODELED_ZONES,
  paintModeledFloor,
  paintModeledSky,
  spireStageFrom,
  type ModeledZone,
} from "../../courts/modeled-spire";
import { viewportSize } from "../../viewport-size";
import { farTowers } from "./towers/far-towers";
import { HAZE_BOX, paintHaze } from "./towers/haze";
import { TOWERS_BOX } from "./towers/plan";

type Ctx = CanvasRenderingContext2D;
type Paint = (c: Ctx) => void;
/** One layer: its box in the world, and what paints it there. */
interface Layer {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Paints in world coordinates; a promise is of what paints, once loaded. */
  paint: Paint | Promise<Paint>;
}
interface Ground {
  /** The world x under the middle of the picture. */
  x: number;
  /** Where the wall meets the floor, from the top (0 to 1). */
  foot: number;
  layers: Layer[];
}

const FLOOR = { x: 0, y: 0, width: RULES.width, height: RULES.height };
const MIDDLE = RULES.width / 2;

function court(id: CourtId): Ground {
  // Its blocks stay home, and so do the shadows they throw on the floor.
  const bare = {
    ...ARENAS[id],
    obstacles: [],
    hazards: [],
    shifting: undefined,
  };
  // A court modeled in Blender is painted from pictures, loaded here behind
  // the loading screen and let go with the last layer.
  const loaded = (paint: Paint) =>
    whenCourtPicturesReady(id, "results court").then(() => paint);
  return {
    x: MIDDLE,
    foot: 0.5,
    layers: [
      {
        ...FLOOR,
        y: -STANDS - COURT_BEYOND,
        height: COURT_BEYOND,
        paint: loaded((c) => {
          c.translate(0, -STANDS - COURT_BEYOND);
          paintCourtBeyond(c, id);
        }),
      },
      {
        ...FLOOR,
        y: -STANDS,
        height: STANDS,
        paint: loaded((c) => {
          c.translate(0, -STANDS);
          paintCourtStands(c, id);
        }),
      },
      {
        ...FLOOR,
        paint: loaded((c) => {
          paintCourtFloor(c, id, bare);
          dropCourtPictures(id, "results court");
        }),
      },
    ],
  };
}
function raid(id: IllustratedRaidFloor): Ground {
  // An arena modeled in Blender is painted from pictures, as a court is.
  const from = raidPaintedFrom(
    id,
    { world: true, pillars: false },
    "results raid",
  );
  const loaded = (paint: Paint) =>
    from ? from.whenHere().then(() => paint) : paint;
  const { x, y, w, h } = raidWorldRect(id);
  return {
    // Between two banners of the Coliseum's wall.
    x: 620,
    foot: 0.5,
    layers: [
      {
        ...{ x, y, width: w, height: h },
        paint: loaded((c) => paintIllustratedRaidWorld(c, id)),
      },
      {
        ...FLOOR,
        paint: loaded((c) => {
          paintIllustratedRaidFloor(c, id);
          from?.drop();
        }),
      },
    ],
  };
}
/**
 * From the platform you look out over the cloud sea, not down on it: it is
 * raised to lie behind the parapet. The highest floors leave it below (past
 * `RAISED_MOST` the tower's own face would show).
 */
const CLOUDS_AT = -110,
  RAISED_MOST = 880;
function spire(zone: number, floor: number): Ground {
  const modeled = MODELED_ZONES[zone];
  if (modeled) return modeledSpire(modeled);
  const theme = spireZoneTheme(zone),
    { x, y, w, h } = SPIRE_SKY,
    raised = Math.min(RAISED_MOST, spireCloudTop(theme, floor) - CLOUDS_AT);
  return {
    x: MIDDLE,
    foot: 0.55,
    layers: [
      {
        x,
        y: y - raised,
        width: w,
        height: h,
        paint: (c) => {
          c.translate(0, -raised);
          paintSpireSky(c, theme, floor);
        },
      },
      {
        x: MIDDLE + TOWERS_BOX.x,
        y: TOWERS_BOX.y,
        width: TOWERS_BOX.w,
        height: TOWERS_BOX.h,
        paint: farTowers(theme, floor).then((draw) => (c) => {
          c.translate(MIDDLE, 0);
          draw(c);
        }),
      },
      {
        x: MIDDLE + HAZE_BOX.x,
        y: HAZE_BOX.y,
        width: HAZE_BOX.w,
        height: HAZE_BOX.h,
        paint: (c) => {
          c.translate(MIDDLE, 0);
          paintHaze(c, theme, floor);
        },
      },
      // The rune ring is nearer than the picture reaches: what runs out from
      // it (a channel's end, a trace's) would lie there cut from it.
      {
        ...FLOOR,
        paint: (c) => paintSpireFloor(c, theme, { runeRing: false }),
      },
      {
        ...FLOOR,
        y: -SPIRE_PARAPET_RISE,
        height: SPIRE_PARAPET_RISE + 20,
        paint: (c) => paintSpireParapet(c, theme, floor),
      },
    ],
  };
}

/** A zone modeled in Blender: its pictures are loaded here behind the loading
 * screen and let go with the last layer, as a modeled court's are. */
function modeledSpire(zone: ModeledZone): Ground {
  const from = spireStageFrom(zone, "results");
  const loaded = (paint: Paint) => from.whenHere().then(() => paint);
  const { x, y, w, h } = MODELED_SPIRE_RECT;
  return {
    x: MIDDLE,
    foot: 0.55,
    layers: [
      {
        ...{ x, y, width: w, height: h },
        paint: loaded((c) => paintModeledSky(c, zone)),
      },
      {
        ...FLOOR,
        paint: loaded((c) => {
          paintModeledFloor(c, zone);
          from.drop();
        }),
      },
    ],
  };
}

/**
 * Where `s` is fought. A climb's boss floor is its raid's own court, and so
 * is the weekly arcade's or a story stage's match on a raid's arena.
 */
export function groundOf(s: Pick<Snapshot, "arena" | "raid">): Ground {
  const climb = spireCourtView(s.raid);
  if (climb && climb.kind !== "boss") return spire(climb.zone, climb.floor);
  if (s.raid) return raid(RAID_BOSS_ARENA[s.raid.boss]);
  const id = s.arena ?? "classic";
  if (isIllustratedRaidFloor(id)) return raid(id);
  if (!isCourt(id)) throw new Error(`results: no court picture for "${id}"`);
  return court(id);
}

/** The picture's size, in CSS px, and its canvas pixels per CSS px. */
export interface PictureSize {
  width: number;
  height: number;
  density: number;
}
/** Canvas pixels per CSS px for the ground: soft paint gains nothing past 2. */
const MOST_DENSITY = 2;
const groundDensity = () =>
  lowGraphics() ? 1 : Math.min(MOST_DENSITY, devicePixelRatio || 1);
/** The ground's size on this screen: all of it. */
export const groundSize = (): PictureSize => ({
  ...viewportSize(),
  density: groundDensity(),
});
/**
 * Screen px per world px, on a phone: the wall as tall as the room over its
 * foot. A larger screen shows the same view, larger.
 */
const SCALE = 0.72,
  PHONE = { width: 852, height: 393 };
const scaleFor = ({ width, height }: PictureSize) =>
  SCALE * Math.max(1, width / PHONE.width, height / PHONE.height);

/**
 * The part of a layer the picture shows, on a canvas of its own (a painter
 * may clear, clip or shade over its whole layer), drawn where it belongs.
 */
function drawLayer(c: Ctx, layer: Layer, paint: Paint) {
  const at = c.getTransform(),
    seen = (from: number, size: number, start: number, end: number) => {
      const a = Math.max(from, start),
        b = Math.min(from + size, end);
      return [a, b - a] as const;
    },
    [x, width] = seen(
      layer.x,
      layer.width,
      -at.e / at.a,
      (c.canvas.width - at.e) / at.a,
    ),
    [y, height] = seen(
      layer.y,
      layer.height,
      -at.f / at.d,
      (c.canvas.height - at.f) / at.d,
    );
  if (width <= 0 || height <= 0) return;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * at.a);
  canvas.height = Math.ceil(height * at.d);
  const own = canvas.getContext("2d")!;
  own.scale(at.a, at.d);
  own.translate(-x, -y);
  paint(own);
  c.drawImage(canvas, x, y, canvas.width / at.a, canvas.height / at.d);
  // Its memory goes back now, not when it is collected.
  canvas.width = canvas.height = 0;
}

/**
 * Which ground that is, by name: another is made only when it changes. A
 * modeled zone has one for its whole climb, and its pictures never load twice.
 */
export function groundKey(s: Pick<Snapshot, "arena" | "raid">) {
  const climb = s.raid?.spire;
  if (!climb) return s.raid ? `raid ${s.raid.boss}` : `court ${s.arena ?? ""}`;
  const { zone, floor, kind } = climb;
  return zone && kind !== "boss" && MODELED_ZONES[zone]
    ? `spire ${zone}`
    : `spire ${zone ?? ""} ${floor} ${kind}`;
}

/** The ground's canvas, nothing on it yet. */
export function groundCanvas({ width, height, density }: PictureSize) {
  const canvas = document.createElement("canvas");
  canvas.className = "rx-ground";
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  return canvas;
}
/** The ground as a picture; `steps` paints it, a part at a time, in order. */
export function groundPicture(s: Snapshot, size: PictureSize) {
  const ground = groundOf(s),
    canvas = groundCanvas(size),
    { width, height, density } = size;
  const c = canvas.getContext("2d")!,
    scale = scaleFor(size);
  c.scale(density, density);
  c.translate(width / 2, height * ground.foot);
  c.scale(scale, scale);
  c.translate(-ground.x, 0);
  return {
    canvas,
    steps: ground.layers.map(
      (layer) => async () => drawLayer(c, layer, await layer.paint),
    ),
  };
}
