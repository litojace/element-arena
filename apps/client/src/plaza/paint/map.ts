/**
 * Make the Plaza map's pictures (the board by the square, the map dialog):
 * the real Plaza, small. The modeled ground, and on it everything that stands
 * there, from its own pictures, so the map can't show another house or tree
 * than the one you walk to. Build time only: scripts/plaza-map runs it in the
 * visual harness's page, with the Plaza open and its pictures loaded.
 */
import {
  PLAZA_BENCHES,
  PLAZA_BOARD,
  PLAZA_BUSHES,
  PLAZA_CAFE,
  PLAZA_DECOR,
  PLAZA_FLOODLIGHTS,
  PLAZA_FOUNTAIN,
  PLAZA_GATE,
  PLAZA_HOUSES,
  PLAZA_HURDLE_SEGMENTS,
  PLAZA_LAMPS,
  PLAZA_LEADER,
  PLAZA_LED,
  PLAZA_PHOTO,
  PLAZA_PHOTO_CAMERA,
  PLAZA_PITCH,
  PLAZA_POND,
  PLAZA_ROCKS,
  PLAZA_STAGE,
  PLAZA_TRACK,
  PLAZA_TREES,
} from "../../../../../packages/shared/src/plaza";
import { canvas2d } from "../../app/canvas2d";
import { pictureReady } from "../../art/picture-ready";
import { GFX, type Sprite } from "../../hub-art/gfx";
import { GOAL_SLICES, drawGoalSlice } from "../plaza-goal-art";
import { fountainBasin, fountainTiers } from "../plaza-fountain-art";
import { MAP_WIDTHS, paintPlazaMap } from "../plaza-map";
import { photoCamera } from "../plaza-photo-camera";
import { floodMast, scoreboardArt } from "../plaza-pitch-art";
import { pondWater } from "../plaza-pond-art";
import { flowerArch } from "../plaza-props-art";
import { GH, GM, GW } from "../plaza-scene-layout";
import { gantryFrame, leaderboardFrame } from "../plaza-sign-frames";
import { PLAZA_SCALE } from "../plaza-surround";
import { ledRig } from "../plaza-stage-art";

type Pen = CanvasRenderingContext2D;
/** One standing thing: the line its feet are on, and how it is drawn. */
type Standing = { y: number; draw: (g: Pen) => void };

const DECOR: Record<
  (typeof PLAZA_DECOR)[number]["kind"],
  (seed: number) => Sprite
> = {
  rodrack: GFX.rodRack,
  bucket: GFX.bucket,
  tackle: GFX.tackleBox,
  rowboat: GFX.rowboat,
  reeds: GFX.reeds,
  chalkboard: GFX.chalkboard,
  parasol: GFX.parasol,
  pot: GFX.flowerPot,
};

/** The stage's screen, in its own resting colors. */
function screen(g: Pen) {
  const { x0, x1, y0, y1 } = PLAZA_LED;
  GFX.blit(g, ledRig(x0, y0, x1, y1, PLAZA_STAGE.y0), x0, y0);
  const lit = g.createLinearGradient(x0, 0, x1, 0);
  lit.addColorStop(0, "#8a3ad0");
  lit.addColorStop(1, "#3a5ad0");
  g.fillStyle = lit;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
}

/** Everything that stands on the Plaza, where the scene stands it. */
function everything(): Standing[] {
  const all: Standing[] = [];
  const stand = (pic: Sprite, x: number, y: number, k = 1, foot = y) =>
    all.push({ y: foot, draw: (g) => GFX.blit(g, pic, x, y, k) });
  PLAZA_TREES.forEach((t, i) => {
    const size = t.kind === "pine" ? 1 : 0.9 + (i % 3) * 0.08,
      tree = GFX.tree(t.kind, 11 + i, size);
    all.push({
      y: t.y,
      draw: (g) => GFX.drawTree(g, tree, t.x, t.y, 0, 0, 0),
    });
  });
  for (const h of PLAZA_HOUSES) {
    const { houseWall: hgt, houseDoor: doorH, house } = PLAZA_SCALE;
    stand(GFX.house({ ...h.o, hgt, doorH }), h.x, h.y, house);
  }
  for (const b of PLAZA_BUSHES)
    stand(GFX.bush(b.kind, b.seed, b.size), b.x, b.y + 4);
  for (const r of PLAZA_ROCKS) stand(GFX.rock(r.seed, r.size), r.x, r.y + 4);
  for (const l of PLAZA_LAMPS)
    stand(GFX.lamp(), l.x, l.y + 4, PLAZA_SCALE.lamp);
  for (const b of PLAZA_BENCHES) stand(GFX.bench(), b.x, b.y + 4);
  for (const d of PLAZA_DECOR)
    stand(DECOR[d.kind](d.seed as number), d.x, d.y + 4);
  for (const f of PLAZA_FLOODLIGHTS) stand(floodMast(false), f.x, f.y);
  PLAZA_HURDLE_SEGMENTS.forEach(([a, b], i) => {
    const pic = GFX.paintedSprite(`hurdle:${i}`);
    if (!pic) throw new Error(`the Plaza's map: no picture of hurdle ${i}`);
    stand(pic, a.x, a.y, 1, Math.max(a.y, b.y));
  });
  const board = GFX.paintedSprite("map-board");
  if (!board) throw new Error("the Plaza's map: no picture of its own board");
  stand(board, PLAZA_BOARD.x, PLAZA_BOARD.y + 4);
  stand(leaderboardFrame(), PLAZA_LEADER.x, PLAZA_LEADER.y);
  stand(GFX.foodTruck(), PLAZA_CAFE.x, PLAZA_CAFE.y + 4);
  stand(flowerArch(70, 112), PLAZA_GATE.x, PLAZA_GATE.y);
  stand(flowerArch(80, 150, true), PLAZA_PHOTO.x, PLAZA_PHOTO.y);
  stand(photoCamera(), PLAZA_PHOTO_CAMERA.x, PLAZA_PHOTO_CAMERA.y);
  const { x, y } = PLAZA_FOUNTAIN;
  stand(fountainBasin(PLAZA_FOUNTAIN), x, y);
  stand(fountainTiers(), x, y, 1, y + 1);
  const pitch = PLAZA_PITCH;
  stand(scoreboardArt(0, 0), (pitch.x0 + pitch.x1) / 2, pitch.y0 - 10);
  const slice = (pitch.gy1 - pitch.gy0) / GOAL_SLICES;
  for (const left of [true, false])
    for (let i = 0; i < GOAL_SLICES; i++) {
      const ya = pitch.gy0 + i * slice,
        yb = ya + slice;
      all.push({ y: yb, draw: (g) => drawGoalSlice(g, left, i, ya, yb) });
    }
  const far = PLAZA_TRACK.cy - PLAZA_TRACK.ro[1] - 4,
    near = PLAZA_TRACK.cy - PLAZA_TRACK.ri[1] + 4;
  stand(gantryFrame(near - far), PLAZA_TRACK.cx, far);
  all.push({ y: PLAZA_STAGE.y0 - 1, draw: screen });
  return all.sort((a, b) => a.y - b.y);
}

/** Each map's picture as base64 WebP, by its width. */
export async function paintMaps(groundUrl: string) {
  const img = new Image();
  img.src = groundUrl;
  await pictureReady(img);
  const whole = document.createElement("canvas");
  whole.width = GW;
  whole.height = GH;
  const g = canvas2d(whole, "the whole Plaza the map is made from");
  g.drawImage(img, 0, 0);
  g.translate(GM, GM);
  GFX.blit(
    g,
    pondWater(PLAZA_POND.rx, PLAZA_POND.ry),
    PLAZA_POND.x,
    PLAZA_POND.y,
  );
  for (const thing of everything()) thing.draw(g);
  return Object.fromEntries(
    MAP_WIDTHS.map((width) => [
      width,
      paintPlazaMap(whole, GM, width)
        .toDataURL("image/webp", 0.9)
        .split(",")[1],
    ]),
  ) as Record<string, string>;
}
