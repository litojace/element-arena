/**
 * Out of doors: the cast on its road, before the land painted for the place
 * it is at (woods-land.ts). The light laid over it says which hour it is.
 *
 * Its units are the comic pictures': 900 tall, the eye line at y 504, the
 * road from 666 to 810. The camera is as high as a champion.
 */
import { beadsOf, flamesOf } from "../engine/tip-lights";
import type { CharacterId } from "@arena/shared";
import { cameraAt, FRAME, lookThrough } from "../engine/camera";
import type { FigurePose } from "../engine/figures";
import { castOf, drawArmsOver, drawFigure } from "../engine/figure";
import { withEveryArm } from "../engine/every-arm";
import { asLayer } from "../engine/watched-layers";
import { shadeGround } from "../engine/ground-shade";
import { drawHeld, drawTossed, hugged } from "../engine/holding";
import type { Light, Rgb } from "../engine/light";
import { put } from "../engine/paint";
import type { SceneScript } from "../engine/scene";
import type { Placed, ScenePicture } from "../engine/stage";
import type { BoxPose, Stacked, Studio } from "../engine/studio";
import { LAND_MIDDLE } from "./woods-ground";
import { picturesOf, type Place } from "./woods-land";
import { paintChestnuts } from "../props/chestnuts";
import { paintArms } from "../props/arms";
import { paintSprig, type SprigView } from "../props/sprig";
import type { SprigsWay } from "../props/sprigs-way";
import { drawBoxOnHead } from "../props/box-on-head";
import { drawCurledTail } from "../props/laid-tail";

/** How much more sky there is over the pictures. */
const ABOVE = 300;
/** How far the hills slide for each unit the camera goes. */
const FAR_SLIDES = 0.75;

/** How deep among them all shades lie that anybody or anything there throws on
 *  the ground: over the ground and what grows out of it, under all who stand on
 *  it, whoever is nearer. */
export const SHADES_LIE = 1.5;
/** Nobody, and no box, lies under a shade that is thrown on the ground. */
function mustBeOverShades(scene: string, t: number, who: string, y: number) {
  if (y > SHADES_LIE) return;
  throw new Error(
    `${scene} at ${t.toFixed(2)} s: ${who} is ${y} deep, under the shades (${SHADES_LIE})`,
  );
}
/** Something besides the cast, at its own depth among them. */
export interface Thing {
  y: number;
  /** Who it is and where, if nobody may slip in front of it unseen: for
   *  check-order.mts. */
  is?: Stacked;
  draw: (c: CanvasRenderingContext2D) => void;
}
export interface WoodsStage {
  /** Where on their road it is, if not at the bend. */
  where?(t: number): Place;
  /** How far the sun has gone down there, 0 to 1, where a place has a dusk. */
  duskAt?(t: number): number;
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
    /** It is still on its way there. */
    way?: SprigsWay | false;
  };
}

export async function openWoods(
  studio: Studio,
  script: SceneScript,
  asked: WoodsStage,
): Promise<ScenePicture> {
  const stage = withEveryArm(asked);
  const { c, lighting } = studio;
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
    const green = stage.sprigAt?.(t);
    const worn = green?.who === p.id && green.shown > 0 ? green : undefined;
    const wear = () =>
      worn && sprig.draw(c, t, studio, p, worn.view, worn.shown, worn);
    if (worn && sprig.behind(worn.view)) wear();
    drawFigure(studio, arms, p, hugged(studio, chestnuts, p));
    if (p.curled) drawCurledTail(c, studio, p);
    drawTossed(studio, arms, p);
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
    const { far, skyAbove, dusk, land, alive, nearer } = picturesOf(
        stage.where?.(t) ?? "bend",
      ),
      gone = stage.duskAt?.(t) ?? 0;
    if (gone > 0 && !dusk)
      throw new Error(`${script.name}: no dusk is painted there, at ${t} s`);
    if (gone > 0) dusk?.far(c, gone);
    else put(c, far);
    // Over the painting's own top the sky goes on as it was.
    c.fillStyle = (gone > 0 && dusk?.above(gone)) || skyAbove;
    c.fillRect(far.x, far.y - ABOVE, far.w, ABOVE + 0.5);
    c.restore();
    put(c, land);
    alive?.(c, t, gone);
    const placed = stage.placedAt(t);
    const things: Thing[] = [
      ...placed.flatMap((p) => [
        {
          y: p.depth ?? p.y,
          is: { who: p.id, x: p.x },
          draw: () => asLayer(c, { name: p.id }, () => figure(t, p)),
        },
        { y: SHADES_LIE, draw: () => shadeGround(studio, p, 0.5) },
        {
          y: p.armsAt ?? p.depth ?? p.y,
          draw: () =>
            asLayer(c, { name: p.id }, () => drawArmsOver(studio, arms, p)),
        },
      ]),
      ...(nearer ? [{ y: nearer.y, draw: () => put(c, nearer.picture) }] : []),
      ...(stage.things?.(t) ?? []),
    ];
    const b = stage.boxAt(t);
    if (b) {
      const box = boxes.get(stage.boxNumber(t));
      if (!box)
        throw new Error(`${script.name}: no box ${stage.boxNumber(t)} at ${t}`);
      const on = placed.find((p) => p.crowned);
      things.push({
        y: b.depth ?? b.y,
        is: { who: "the box", x: b.x },
        draw: () =>
          asLayer(c, { name: "the box" }, () =>
            on
              ? drawBoxOnHead(studio, on, (how) =>
                  studio.drawBox(box, b.x, b.y, b, how),
                )
              : studio.drawBox(box, b.x, b.y, b),
          ),
      });
    }
    for (const thing of things.sort((p, q) => p.y - q.y)) {
      if (thing.is) {
        mustBeOverShades(script.name, t, thing.is.who, thing.y);
        studio.stacked.push(thing.is);
      }
      thing.draw(c);
    }
    const { night, lights } = stage.lightAt(t);
    for (const bead of beadsOf(studio)) bead.settle();
    lighting.lay(c, view, night, lights, flamesOf(studio));
    stage.over?.(c, t);
  }
  return { ...castOf(stage), draw };
}
