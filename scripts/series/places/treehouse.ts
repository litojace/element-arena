/**
 * The Treehouse at night: the room, whoever stands behind the table, the
 * table and the box, whoever stands before it, then the light over it all
 * and what shines by itself.
 */
import { asLayer } from "../engine/watched-layers";
import { flamesOf } from "../engine/tip-lights";
import type { CharacterId } from "@arena/shared";
import { cameraAt, FRAME, lookThrough } from "../engine/camera";
import type { Point } from "../engine/arms";
import type { FigurePose } from "../engine/figures";
import {
  castOf,
  drawArmsOver,
  drawArmsRound,
  drawFigure,
} from "../engine/figure";
import { withEveryArm } from "../engine/every-arm";
import { shadeUnderBag } from "../engine/ground-shade";
import { drawHeld, hugged } from "../engine/holding";
import type { Light, Rgb } from "../engine/light";
import { put } from "../engine/paint";
import type { SceneScript } from "../engine/scene";
import { heightAt, paintTreehouse, WINDOW } from "../engine/set-treehouse";
import type { Placed, ScenePicture } from "../engine/stage";
import {
  ART_IN_RIG,
  RIG_TALL,
  type BoxPose,
  type Studio,
} from "../engine/studio";
import { mix } from "../engine/time";
import { LAMP, BOX_AT, paintFurniture, TABLE } from "../props/furniture";
import { curledEmberOf, drawCurledTail } from "../props/laid-tail";
import { drawTailBall, emberOf, paintTailBall } from "../props/tail-ball";
import { drawTailLight, type TailLight } from "../props/tail-lights";
import { paintPostBundle, POST } from "../props/post-bundle";
import { paintSign, SIGN } from "../props/sign";
import { paintChestnuts } from "../props/chestnuts";
import { drawDust } from "../props/dust";
import { paintArms, type NutThere } from "../props/arms";
import { drawStaticFur, drawStaticSnaps } from "../props/static-fur";
import { isOnTable, shadeOnTable, standsOnTop } from "../props/table-top";
import { overTheLid } from "../props/over-the-lid";
import { drawPuffs } from "../props/step-dust";
import { drawOnHangingHead, paintCling } from "../props/cling";
import {
  COLD_ROOM,
  PALES_LAMP,
  drawWindowOnFloor,
  throwShadows,
  throwTablesShadow,
  windowStruck,
} from "../props/cold-light";
import { paintNightWindow } from "../props/night-window";

/** Everything a scene in this room decides, moment by moment. */
export interface TreehouseStage {
  /** The number chalked on the box. */
  boxNumber: number;
  placedAt(t: number): Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
  /** The box, on the table unless it says where; none before it came. */
  boxAt(t: number): (BoxPose & { x?: number; y?: number }) | undefined;
  lampAt(t: number): { power: number; swing: number };
  /** How bright the ember in a wound tail is. */
  emberAt?(t: number): number;
  /** What burns at a tail's tip, where the room's light doesn't tell all of it:
   *  in the dark. */
  tailLightAt?(t: number, id: CharacterId): TailLight | undefined;
  /** How far the one in the tail peeks out: 1 a peek, more a stare. */
  peekAt?(t: number): number;
  /** How bright the static is round whoever hangs from the rafter. */
  staticAt?(t: number): number;
  /** Where bolts of static snap, about whoever is full of it. */
  snapsAt?(t: number): readonly { x: number; y: number }[];
  /** Whether eyes shine in the dark now, and how each pair does. */
  eyesShow?(t: number): boolean;
  eyesAt?(t: number, id: CharacterId): { alpha: number; rise: number };
  /** The sign: how much further off level it hangs, and how many seconds ago
   *  it was shaken. */
  signAt?(t: number): { tilt: number; shaken: number };
  /** A chestnut left on the wood. */
  nutAt?(t: number): NutThere | undefined;
  /** How much lightning there is outside, 0 to 1. */
  flashAt?(t: number): number;
  /** A strike so near that it lights the room: how bright the bolt is, and how
   *  much of its light falls in (props/cold-light.ts), 0 to 1. */
  strikeAt?(t: number): { bolt: number; light: number };
  /** A bundle of letters on the table, to stand on beside the box. */
  postAt?(t: number): Point | undefined;
  /** Dust round the box, as old as each puff is. */
  dustAt?(t: number, foot: Point): Parameters<typeof drawPuffs>[1];
  /** Without the table: the floor's middle is free. */
  noTable?: boolean;
}

const LAMPLIT_NIGHT: Rgb = [0.3, 0.32, 0.5];
const DARK: Rgb = [0.012, 0.014, 0.035];
/** What comes in at the window: the night, and lightning. */
const PALE: Rgb = [0.34, 0.42, 0.72],
  FLASH: Rgb = [0.78, 0.86, 1];
/** The burning tip of a tail, as far as it lights the room. */
const FIRELIGHT = { reach: 430, flat: 0.95, color: [1, 0.7, 0.36] } as const;
const NO_STRIKE = { bolt: 0, light: 0 } as const;
const EMBERLIT: Rgb = [0.2, 0.21, 0.36];
/** The ball its fur makes when it is full of static: round all of it, or,
 *  over the lid, round what shows of it. */
const furBall = ({ x, y, tall, overLid }: Placed) =>
  overLid
    ? {
        x: overLid.neck.x,
        y: overLid.neck.y - tall * 0.12,
        rx: tall * 0.37,
        ry: tall * 0.36,
      }
    : {
        x,
        y: y - tall * 0.43,
        rx: tall * 0.37,
        ry: tall * 0.42,
      };
/** A champion's height with its feet at `y` on this floor. */
export const tallAt = heightAt;

/** The table's near side is as deep in the room as this on the floor, and a bag
 *  there would be drawn at so much of its art. */
const TABLES_NEAR_SIDE = 594.5;
const BAG_ON_TABLE = (tallAt(TABLES_NEAR_SIDE) / RIG_TALL) * ART_IN_RIG;

/** Half as wide as somebody is low down, of his height. */
const HALF_WIDE = 0.29;
/** What hides whoever is down behind the table is the table: past its edge he
 *  would end in a flat cut. */
function mustBeBehindTable({ id, x, tall, hiddenBelow }: Placed) {
  if (hiddenBelow === undefined) return;
  const past = Math.abs(x - TABLE.x) + HALF_WIDE * tall - TABLE.rx;
  if (past > 0)
    throw new Error(
      `${id}, down behind the table at x ${x.toFixed(0)}, is ${past.toFixed(0)} past its edge: he would be cut flat there`,
    );
}

const paintRoom = async () => ({
  room: await paintTreehouse(),
  furniture: await paintFurniture(),
  tailBall: await paintTailBall(),
  sign: await paintSign(),
  chestnuts: await paintChestnuts(),
  post: await paintPostBundle(),
  arms: await paintArms(),
  cling: await paintCling(),
  nightWindow: paintNightWindow(),
});
let painted: ReturnType<typeof paintRoom> | undefined;

export async function openTreehouse(
  studio: Studio,
  script: SceneScript,
  asked: TreehouseStage,
): Promise<ScenePicture> {
  const stage = withEveryArm(asked);
  const { c, lighting } = studio;
  const { room, furniture, tailBall, sign, chestnuts, ...drawn } =
    await (painted ??= paintRoom());
  const { arms, cling, nightWindow, post } = drawn;
  const lid = overTheLid();
  const box = await studio.box(stage.boxNumber);

  /** Whoever is before the table, but up on it: their shade lies on its top,
   *  under all that stands there. */
  const isUpOnTable = (p: Placed) => !!p.before && standsOnTop(p);
  function shadeOf(p: Placed) {
    if (p.shadow)
      shadeOnTable(c, !!(p.before || p.overLid) && standsOnTop(p), () =>
        studio.contactShadow(p.x, p.y, studio.sizeOf(p) * 34, 0.6),
      );
  }
  function figure(p: Placed, t: number) {
    mustBeBehindTable(p);
    if (!isUpOnTable(p)) shadeOf(p);
    asLayer(c, { name: p.id }, () => itself(p, t));
  }
  function itself(p: Placed, t: number) {
    if (p.clings) return cling.draw(studio, p, p.clings, t, furniture.pole);
    if (p.fluff) drawStaticFur(c, t, furBall(p), p.fluff);
    if (p.overLid) return lid.behind(studio, p, p.overLid);
    drawFigure(
      studio,
      arms,
      p,
      p.curled
        ? (c = studio.c) => drawCurledTail(c, studio, p)
        : hugged(studio, chestnuts, p),
    );
    if (!p.wound) return;
    drawTailBall(c, tailBall, t, studio, p, {
      ...{ peek: stage.peekAt?.(t), flame: stage.tailLightAt?.(t, p.id)?.size },
    });
  }
  function shadeOfBag(p: Placed) {
    const at = p.holds?.rests;
    shadeOnTable(c, !!at && isOnTable(at), () => shadeUnderBag(studio, p));
  }
  const heldAndArms = (p: Placed) =>
    asLayer(c, { name: p.id }, () => {
      drawHeld(studio, chestnuts, p);
      drawArmsOver(studio, arms, p);
    });
  function drawPost({ x, y }: Point) {
    shadeOnTable(c, true, () =>
      studio.contactShadow(x + 2, y, POST.half * 2.1, 0.6),
    );
    asLayer(c, { name: "the letters" }, () => {
      c.save();
      c.translate(x, y);
      put(c, post);
      c.restore();
    });
  }
  function drawBox(t: number) {
    const pose = stage.boxAt(t);
    if (!pose) return;
    const { x = BOX_AT.x, y = BOX_AT.y } = pose;
    asLayer(
      c,
      { name: "the box's shade", shade: true, fallsOn: "the table" },
      () => studio.boxShadow(x, y, undefined, undefined, pose.view),
    );
    asLayer(c, { name: "the box" }, () => studio.drawBox(box, x, y, pose));
    const dust = stage.dustAt?.(t, { x, y });
    if (dust) drawPuffs(c, dust);
  }
  function lights(
    t: number,
    placed: readonly Placed[],
    flash: number,
    struck: number,
  ) {
    const lamp = stage.lampAt(t),
      ember = stage.emberAt?.(t) ?? 0;
    const drop = LAMP.bulb - LAMP.hook;
    const bulb: Light = {
      x: LAMP.x - Math.sin(lamp.swing) * drop,
      y: LAMP.hook + Math.cos(lamp.swing) * drop,
      reach: 150,
      color: [1, 0.8, 0.42],
      power: lamp.power,
    };
    const lampPool: Light = {
      x: 596 + (bulb.x - LAMP.x) * 3,
      y: 480,
      reach: 330,
      flat: 0.98,
      color: [1, 0.84, 0.58],
      power: lamp.power * 0.98 * (1 - PALES_LAMP * struck),
    };
    const windowPale: Light = {
      x: WINDOW.x,
      y: WINDOW.y,
      reach: 165,
      color: PALE.map((v, i) => mix(v, FLASH[i], flash)) as unknown as Rgb,
      power: mix(mix(0.55, 0.62, 1 - lamp.power), 1, flash),
    };
    const lit = placed.find((p) => p.wound || p.curled);
    const at = lit && (lit.wound ? emberOf : curledEmberOf)(studio, lit);
    const emberLight: Light | undefined = at && {
      ...at,
      ...FIRELIGHT,
      power: ember * 0.95,
    };
    const hung = placed.find((p) => p.clings);
    const staticLight: Light | undefined = hung && {
      x: hung.x,
      y: hung.y + 67,
      reach: 215,
      color: [0.72, 0.86, 0.95],
      power: (stage.staticAt?.(t) ?? 0) * 0.86,
    };
    return {
      ...{ lamp, ember, bulb, lampPool, windowPale },
      ...{ emberLight, staticLight },
    };
  }

  function draw(t: number) {
    const view = cameraAt(t, script.camera);
    const placed = stage.placedAt(t);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = "#120c0a";
    c.fillRect(0, 0, FRAME.width, FRAME.height);
    c.imageSmoothingQuality = "high";
    lookThrough(c, view);
    put(c, room);
    const strike = stage.strikeAt?.(t) ?? NO_STRIKE,
      flash = Math.max(stage.flashAt?.(t) ?? 0, strike.light);
    nightWindow(c, t, flash, strike.bolt);
    drawWindowOnFloor(c, strike.light);
    put(c, furniture.pole);
    const l = lights(t, placed, flash, strike.light);
    c.save();
    c.translate(LAMP.x, LAMP.hook);
    c.rotate(l.lamp.swing);
    put(c, furniture.lamp);
    c.restore();
    c.save();
    c.translate(SIGN.x, SIGN.hook);
    const shake = stage.signAt?.(t);
    c.rotate(
      SIGN.crooked +
        0.03 * Math.sin(t * 1.15) +
        0.4 * l.lamp.swing +
        (shake?.tilt ?? 0),
    );
    put(c, sign);
    if (shake) drawDust(c, shake.shaken, SIGN.edge);
    c.restore();
    throwShadows(studio, placed, strike.light);
    if (!stage.noTable) throwTablesShadow(c, strike.light);
    for (const p of placed) if (!p.before && !p.overLid) figure(p, t);
    if (!stage.noTable) {
      studio.contactShadow(TABLE.x + 6, TABLE.foot + 3, 160, 0.62);
      asLayer(c, { name: "the table" }, () => put(c, furniture.table));
    }
    for (const p of placed) if (isUpOnTable(p)) shadeOf(p);
    const letters = stage.postAt?.(t);
    if (letters) drawPost(letters);
    // (On the table with the box, behind it.)
    for (const p of placed) if (p.overLid) figure(p, t);
    // (By a bag on the table it lies on that one's shadow, not under it.)
    const nut = stage.nutAt?.(t),
      bagThere =
        nut &&
        placed.find(
          ({ before, holds }) =>
            !before && holds?.rests && isOnTable(holds.rests),
        );
    if (nut && !bagThere) arms.nut(c, nut, BAG_ON_TABLE);
    drawBox(t);
    for (const p of placed) {
      const { id: name, overLid } = p;
      if (overLid) asLayer(c, { name }, () => lid.before(studio, p, overLid));
    }
    for (const p of placed)
      if (!p.before) {
        // (On the table, under the paw that lies there beside the bag.)
        shadeOfBag(p);
        asLayer(c, { name: p.id }, () => drawArmsRound(studio, arms, p));
        if (nut && p === bagThere) arms.nut(c, nut, BAG_ON_TABLE);
        heldAndArms(p);
      }
    for (const p of placed) if (p.before) figure(p, t);
    for (const p of placed)
      if (p.before) {
        shadeOfBag(p);
        heldAndArms(p);
      }

    const unstruck = DARK.map((dark, i) =>
      mix(
        mix(dark, EMBERLIT[i], Math.min(1, l.ember)),
        LAMPLIT_NIGHT[i],
        l.lamp.power,
      ),
    );
    const night = unstruck.map((v, i) =>
      mix(v, COLD_ROOM[i], strike.light),
    ) as unknown as Rgb;
    lighting.lay(
      c,
      view,
      night,
      [
        l.lampPool,
        l.bulb,
        l.windowPale,
        windowStruck(strike.light),
        ...(l.emberLight ? [l.emberLight] : []),
        ...(l.staticLight ? [l.staticLight] : []),
      ],
      flamesOf(studio),
    );
    lighting.glow(c, l.bulb, 0.42);
    if (l.emberLight)
      lighting.glow(c, { ...l.emberLight, reach: 74, flat: 1 }, 0.55);
    for (const p of placed) {
      const light = stage.tailLightAt?.(t, p.id);
      if (light) drawTailLight(studio, p, light);
    }
    const snaps = stage.snapsAt?.(t);
    if (snaps) drawStaticSnaps(c, t, snaps);
    if (stage.eyesAt && stage.eyesShow?.(t)) {
      const shine = studio.litEyes();
      for (const p of placed) {
        const eyes = stage.eyesAt(t, p.id);
        if (eyes.alpha <= 0) continue;
        c.globalAlpha = eyes.alpha;
        if (p.clings) drawOnHangingHead(studio, p, p.clings, shine);
        else studio.drawCell(p, eyes.rise, shine);
        c.globalAlpha = 1;
      }
    }
  }
  return { ...castOf(stage), draw };
}
