/**
 * Out of doors: the Vale's grass, pines and road, painted with the story
 * comic's own brushes (story/comic/scenery/paint), finer, for a tall frame.
 * One piece of land serves the road by day and by night; the light
 * laid over it says which hour it is.
 *
 * Its units are the comic pictures': 900 tall, the eye line at y 504, the
 * road from 666 to 810. The camera is as high as a champion.
 */
import { cloudsOverTheVale } from "./vale-clouds";
import type { CharacterId } from "@arena/shared";
import { FRAME as VALE_FRAME } from "../../../apps/client/src/story/comic/scenery/vale-frame";
import {
  hillRow,
  hillsOf,
  plain,
  road,
  tufts,
  verge,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-ground";
import {
  bush,
  pineShade,
  pineTree,
  rock,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-props";
import { farRange } from "../../../apps/client/src/story/comic/scenery/paint/vale-land";
import { skyDome } from "../../../apps/client/src/story/comic/scenery/paint/vale-sky";
import { cameraAt, FRAME, lookThrough } from "../engine/camera";
import type { FigurePose } from "../engine/figures";
import { castOf, drawArmsOver, drawFigure } from "../engine/figure";
import { withEveryArm } from "../engine/every-arm";
import { shadeGround } from "../engine/ground-shade";
import { drawHeld, hugged } from "../engine/holding";
import type { Light, Rgb } from "../engine/light";
import { newCanvas, put, type Picture } from "../engine/paint";
import type { SceneScript } from "../engine/scene";
import type { Placed, ScenePicture } from "../engine/stage";
import type { BoxPose, Stacked, Studio } from "../engine/studio";
import { EYE_LINE, LAND, LAND_MIDDLE } from "./woods-ground";
import { paintChestnuts } from "../props/chestnuts";
import { paintArms } from "../props/arms";
import { withClaws } from "../props/road-prints";
import { paintSprig, type SprigView } from "../props/sprig";
import { drawCurledTail } from "../props/laid-tail";

const DENSE = 2.7;
/** How far down the grass goes on under the comic pictures' own foot, for a
 *  frame this tall. */
const LOWEST = 1080;
/** How much more sky there is over them. */
const ABOVE = 300;
/** How far the hills slide for each unit the camera goes. */
const FAR_SLIDES = 0.75;

/** Something besides the cast, at its own depth among them. */
export interface Thing {
  y: number;
  /** Who it is and where, if nobody may slip in front of it unseen: for
   *  check-order.mts. */
  is?: Stacked;
  draw: (c: CanvasRenderingContext2D) => void;
}
export interface WoodsStage {
  /** Which stretch of the road it is, if not the bend. */
  where?(t: number): Place;
  boxNumber(t: number): number;
  placedAt(t: number): Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
  boxAt(
    t: number,
  ): (BoxPose & { x: number; y: number; depth?: number }) | undefined;
  things?(t: number): Thing[];
  /** The hour's color over everything, and what shines in it. */
  lightAt(t: number): { night: Rgb; lights: readonly Light[] };
  /** Over the light: what glows by itself, and what is near the lens. */
  over?(c: CanvasRenderingContext2D, t: number): void;
  /** The bit of green on someone's back: how much of it shows, 0 to 1. */
  sprigAt?(t: number): {
    who: CharacterId;
    view: SprigView;
    shown: number;
    /** Leaning that much further just now, radians. */
    quiver?: number;
  };
}

function painting(
  from: number,
  top: number,
  wide: number,
  paint: (c: CanvasRenderingContext2D) => void,
): Picture {
  const h = LOWEST - top;
  const { canvas, c } = newCanvas(wide * DENSE, h * DENSE);
  c.setTransform(DENSE, 0, 0, DENSE, -from * DENSE, -top * DENSE);
  paint(c);
  return { canvas, x: from, y: top, w: wide, h };
}
/** What stands on one stretch of the land, x from its left end. */
interface Stands {
  /** Pines [x, foot, height], furthest first. */
  pines: readonly (readonly [x: number, foot: number, tall: number])[];
  /** Bushes [x, foot, size]. */
  bushes: readonly (readonly [x: number, foot: number, size: number])[];
  /** The stone in the grass before the road, and the one behind it. */
  stones: { near: number; far: number };
}
/** The same road at two places: where the trip begins and the night is spent,
 *  and on the way there, with other trees. */
const PLACES = {
  bend: {
    pines: [
      [90, 560, 250],
      [330, 548, 200],
      [560, 566, 270],
      [720, 545, 190],
      [980, 560, 255],
      [1210, 570, 290],
      [1400, 550, 210],
      [30, 622, 430],
      [470, 610, 380],
      [860, 618, 420],
      [1348, 612, 390],
    ],
    bushes: [
      [260, 640, 24],
      [690, 636, 20],
      [1170, 644, 26],
    ],
    stones: { near: 610, far: 1080 },
  },
  onTheWay: {
    pines: [
      [180, 556, 240],
      [420, 562, 260],
      [668, 552, 215],
      [772, 560, 245],
      [908, 548, 190],
      [1160, 564, 270],
      [300, 614, 400],
      [1052, 612, 372],
      [1430, 620, 410],
    ],
    bushes: [
      [520, 640, 25],
      [936, 638, 23],
    ],
    stones: { near: 992, far: 640 },
  },
} as const satisfies Record<string, Stands>;
export type Place = keyof typeof PLACES;

/** The grass from `y` to the pictures' foot, over and over below it, every
 *  other time upside down so that no seam shows. */
function growGrass(c: CanvasRenderingContext2D, y: number) {
  const strip = VALE_FRAME.h - y;
  const { canvas, c: copy } = newCanvas(LAND.wide * DENSE, strip * DENSE);
  copy.drawImage(c.canvas, 0, -y * DENSE);
  for (let i = 0; VALE_FRAME.h + i * strip < LOWEST; i++) {
    c.save();
    const foot = VALE_FRAME.h + (i + (i % 2 ? 0 : 1)) * strip;
    c.translate(LAND.from, foot);
    c.scale(1, i % 2 ? 1 : -1);
    // A hair taller than its place, so no line of nothing shows between.
    c.drawImage(canvas, 0, -0.6, LAND.wide, strip + 1.2);
    c.restore();
  }
}
/** The comic's rock for a camera that comes this much closer than the comic's:
 *  its stone is painted that much finer, in the same shape and shades. */
const FINER = 3;
function fineRock(
  c: CanvasRenderingContext2D,
  ...[x, y, half, seed]: [x: number, y: number, half: number, seed: number]
) {
  c.save();
  c.scale(1 / FINER, 1 / FINER);
  rock(c, x * FINER, y * FINER, half * FINER, seed);
  c.restore();
}
/** Flowers over all of that grass. */
function sowFlowers(c: CanvasRenderingContext2D) {
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(-i * 137, i * 84);
    verge(c);
    c.restore();
  }
}
function paintLand({ pines, bushes, stones }: Stands) {
  const { from, wide } = LAND;
  return painting(from, 0, wide, (c) => {
    plain(c, EYE_LINE);
    withClaws(c, road);
    growGrass(c, 822);
    pines.forEach(([x, foot, tall], i) => {
      pineShade(c, from + x, foot, tall);
      pineTree(c, from + x, foot, tall, 40 + i, foot < 590 ? 0.24 : 0);
    });
    for (const [x, y, s] of bushes) bush(c, from + x, y, s, x);
    fineRock(c, from + stones.near, 846, 26, 8);
    rock(c, from + stones.far, 650, 18, 5);
    tufts(c, EYE_LINE + 60, 660, 260, 3, 17);
    tufts(c, 812, LOWEST, 1000, 4, 24);
    sowFlowers(c);
  });
}
const paintFar = () =>
  painting(LAND.from, 0, LAND.wide, (c) => {
    skyDome(c);
    cloudsOverTheVale(c);
    farRange(c);
    hillRow(c, EYE_LINE + 6, hillsOf(9, 5, 90), EYE_LINE + 150, 7, 0.42, 7);
    hillRow(c, EYE_LINE + 40, hillsOf(13, 8, 74), EYE_LINE + 190, 9, 0.24, 9);
  });

const kept = new Map<string, Picture>();
const once = (name: string, paint: () => Picture) => {
  let picture = kept.get(name);
  if (!picture) kept.set(name, (picture = paint()));
  return picture;
};

export async function openWoods(
  studio: Studio,
  script: SceneScript,
  asked: WoodsStage,
): Promise<ScenePicture> {
  const stage = withEveryArm(asked);
  const { c, lighting } = studio;
  const far = once("far", paintFar),
    landAt = (place: Place) =>
      once(`land: ${place}`, () => paintLand(PLACES[place]));
  /** The color of the sky at the top of the hills' picture. */
  const [r, g, b] = far.canvas
    .getContext("2d")!
    .getImageData(far.canvas.width >> 1, 1, 1, 1).data;
  const skyAbove = `rgb(${r}, ${g}, ${b})`;
  const numbers = new Set(
    Array.from({ length: Math.ceil(script.seconds * 4) }, (_, i) =>
      stage.boxNumber(i / 4),
    ),
  );
  const boxes = new Map(
    await Promise.all(
      [...numbers].map(async (n) => [n, await studio.box(n)] as const),
    ),
  );
  const [sprig, arms, chestnuts] = await Promise.all([
    paintSprig(),
    paintArms(),
    paintChestnuts(),
  ]);

  function figure(t: number, p: Placed) {
    shadeGround(studio, p, 0.5);
    const green = stage.sprigAt?.(t);
    const worn = green?.who === p.id && green.shown > 0 ? green : undefined;
    const wear = () =>
      worn && sprig.draw(c, t, studio, p, worn.view, worn.shown, worn.quiver);
    if (worn && sprig.behind(worn.view)) wear();
    drawFigure(studio, arms, p, hugged(studio, chestnuts, p));
    if (p.curled) drawCurledTail(c, studio, p);
    drawHeld(studio, chestnuts, p);
    if (worn && !sprig.behind(worn.view)) wear();
  }
  function draw(t: number) {
    const view = cameraAt(t, script.camera);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#1a1714";
    c.fillRect(0, 0, FRAME.width, FRAME.height);
    lookThrough(c, view);
    c.save();
    // The far hills go along with the camera, most of the way.
    c.translate((view.x - LAND_MIDDLE) * FAR_SLIDES, 0);
    put(c, far);
    // Over the painting's own top the sky goes on as it was.
    c.fillStyle = skyAbove;
    c.fillRect(far.x, far.y - ABOVE, far.w, ABOVE + 0.5);
    c.restore();
    put(c, landAt(stage.where?.(t) ?? "bend"));
    const things: Thing[] = [
      ...stage.placedAt(t).flatMap((p) => [
        {
          y: p.depth ?? p.y,
          is: { who: p.id, x: p.x },
          draw: () => figure(t, p),
        },
        {
          y: p.armsAt ?? p.depth ?? p.y,
          draw: () => drawArmsOver(studio, arms, p),
        },
      ]),
      ...(stage.things?.(t) ?? []),
    ];
    const b = stage.boxAt(t);
    if (b) {
      const box = boxes.get(stage.boxNumber(t));
      if (!box)
        throw new Error(`${script.name}: no box ${stage.boxNumber(t)} at ${t}`);
      things.push({
        y: b.depth ?? b.y,
        is: { who: "the box", x: b.x },
        draw: () => studio.drawBox(box, b.x, b.y, b),
      });
    }
    for (const thing of things.sort((p, q) => p.y - q.y)) {
      if (thing.is) studio.stacked.push(thing.is);
      thing.draw(c);
    }
    const { night, lights } = stage.lightAt(t);
    lighting.lay(c, view, night, lights);
    stage.over?.(c, t);
  }
  return { ...castOf(stage), draw };
}
