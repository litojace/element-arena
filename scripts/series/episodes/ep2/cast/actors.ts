/**
 * The cast in the kitchen: each is posed and drawn by the film's own studio on
 * a sheet of its own, then stands in the room as one of its surfaces, so the
 * room's lamps light it and the room's things hide it like anything else.
 */
import { SHEET } from "./sheet";
import { mix } from "../../../engine/time";
import type { CharacterId } from "@arena/shared";
import { paintsAlone } from "../../../engine/alone";
import { chinFault, raisedArmFault } from "../../../engine/build-rules";
import { armOverScarf, scarfOverChin } from "../../../engine/measure-scarf";
import { everyArm, holdsItsNut } from "../../../engine/every-arm";
import { bendArm, type ArmPart, type ArmPose } from "../../../engine/arms";
import type { FaceTable } from "../../../engine/faces";
import { castOf, drawArmsOver, drawFigure } from "../../../engine/figure";
import { HUGGED, hugged } from "../../../engine/holding";
import { layArm } from "../../../engine/lay-arm";
import type { FigurePose } from "../../../engine/figures";
import type { Mouth } from "../../../engine/talking-heads";
import { newCanvas } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import { createStudio } from "../../../engine/studio";
import type { BoxView } from "../../../props/box-view";
import { movedTail } from "../../../engine/tail-moves";
import { createTails } from "../../../engine/tails";
import { drawWithin } from "../../../engine/within";
import { paintArms } from "../../../props/arms";
import { paintChestnuts } from "../../../props/chestnuts";
import { paintSprig, type SprigView } from "../../../props/sprig";
import type { Burning } from "./burning-nut";
import { drawDullBead, drawFlames, flameLights } from "./flames";
import { firesOf, inPartsAlone } from "./who-burns";
import { drawCrumbs } from "./crumbs";
import { dust, flour } from "./floured";
import { paintBurningNut } from "./burning-nut";
import { NUTS_FOR } from "./held-nut";
import { pawInFire } from "./paw-in-fire";
import { drawHardToPat, KEEPS_ITS_FLOUR } from "./hard-to-pat";
import { nearestInWhite, whiteOverAll } from "./in-the-white";
import { softenBrows } from "./brows-in-the-dark";
import { rimLit, type Rim } from "./rim";
import {
  type BoxOnHead,
  CHALKED,
  boxOnItsHead,
  drawsHeldBox,
  drawsScrape,
  type HeldBox,
  type ChalkNumber,
} from "./held-box";
import { holdingFaults } from "./holding-check";
import { armSpots, measureLines } from "../../../engine/measure-tremble";
import { onHeadFaults } from "./on-the-head-check";
import { holdSpoon, type HeldSpoon } from "./spoon";
import { createWallShadow, type ThrownShadow } from "./wall-shadow";
import { shadowOfBox } from "./box-shadow";
import { createTailShadows } from "./tail-shadow";
import { seatRows } from "../../../engine/on-its-seat";
import { seatFaults } from "../../../engine/seat-rules";
import { boxViewOf } from "./box-where";
import { airShadow } from "../kitchen/air-shadow";
import { underItsSoles } from "../kitchen/under-the-soles";
import type { SeenShadow } from "../kitchen/shadows-seen";
import { overTheEdge, raisedOntoMarble } from "./box-on-marble";
import { shadowBefore, type Footing } from "./footing";
import { standsOn, type GoesOver } from "../kitchen/ground-under";
import { lands, type Lens, type Place } from "../kitchen/lens";
import type { InRoom } from "../kitchen/room";
import { CM, ON_THE_BENCH, standing } from "../kitchen/surfaces";
import { FLOUR_ON_FUR } from "../kitchen/flour";

export { SHEET };
const FOOT = {
  x: (SHEET.wide / 2) * SHEET.dense,
  y: SHEET.foot * SHEET.dense,
} as const;
/** Frames a rig needs to come to rest in a new pose, and how many a second. */
const RUN_UP = 45,
  FPS = 30;
/** A part's own scale on the game's rigs. */
const RIG_SCALE = 0.5;
/** How thick the flour lies on somebody, in the sheet's pixels. */
const DUST_DEEP = 74;
/** Under its feet, in cm. */
const SHADOW = [66, 38] as const;
/** A flame's own light: no lamp makes it darker than this. */
const FLAME_SHINES = 1,
  /** And of one that has ducked down to a bead. */
  DULL = 0.5;

export interface Actor
  extends
    Partial<
      Pick<
        FigurePose,
        "mood" | "gaze" | "plain" | "afraid" | "mouth" | "only" | "act"
      >
    >,
    Pick<Placed, "legs" | "turned" | "tail" | "sits"> {
  id: CharacterId;
  facing: FigurePose["facing"];
  at: Place;
  /** The arms it bends; the others are at rest. */
  arms?: readonly ArmPose[];
  spoon?: HeldSpoon;
  /** A chestnut on fire, on that arm's paw. */
  fire?: Burning & {
    arm: ArmPart;
    /** How much of that arm the fire leaves bare, 0 (its paw) to 1. */
    bare?: number;
  };
  /** Its bag of chestnuts, before its body: the arms it isn't told to bend are
   *  round it. */
  bag?: boolean;
  /** The box, at its paws or on its head. */
  box?: HeldBox | BoxOnHead;
  /** Off the ground by so much: its shadow stays at `at`. */
  lifted?: number;
  /** From where to where, about the bench's edge, its shadow goes over from the
   *  bench to the floor: longer for one so fast that it would be at once. */
  shadowGoesOver?: GoesOver;
  /** It is in something as far as this, in units over the ground: lower than
   *  that nothing of it shows. */
  within?: number;
  /** Where the middle of its shadow is, from its foot's line, in units: under
   *  the seat of one who sits, seen from aslant. */
  shadowOff?: { x: number; y: number };
  /** From the side, the bag so much nearer its body than usual, in rig units:
   *  its far paw is seen past it. */
  bagCloser?: number;
  /** And so much lower: its nuts end behind the near arm. */
  bagLower?: number;
  /** Its arms leave it: at 1 nothing squeezes it any more, past 1 it is a
   *  little wider, as near to us as where it is put down. */
  bagLoose?: number;
  /** How much of it is under flour, 0 to 1. */
  floured?: number;
  /** The whole picture is white but for its eyes, so far, 0 to 1. */
  inWhite?: number;
  /** What came down on it from the cloud, 0 to 1: on its head, its shoulders
   *  and its back. */
  dusted?: number;
  /** Its tail's tip goes so many degrees up, at each second of its clip: it
   *  moves a little whatever it does. */
  sways?: { t: number; by: (t: number) => number };
  /** Its mouth between its own words; shut, if it says nothing. */
  whenQuiet?: Mouth;
  /** It is too startled to blink, or its eyes are shut already. */
  stares?: boolean;
  /** Something near and bright lights its edge on that side. */
  rim?: Rim;
  /** Its crest's height, against the game's. */
  flame?: number;
  /** Its far ear or horn from the side, against the game's. */
  farEar?: number;
  /** How bright its flames are, against the game's: a dull bead, 0,
   *  lights nothing. */
  glows?: number;
  /** How far its eyes shine in the dark, 0 to 1. */
  eyesShine?: number;
  /** Only its shadow is seen, thrown on the back wall. */
  onWall?: ThrownShadow;
  /** Its arms as the game draws them, none bent: to compare with. */
  asInGame?: boolean;
}
/** Nothing is left on a sheet lower than `up`, in units over its foot. */
function cutUnder({ canvas, c }: ReturnType<typeof newCanvas>, up: number) {
  const from = Math.max(0, (SHEET.foot - up) * SHEET.dense);
  c.clearRect(0, from, canvas.width, canvas.height - from);
}
const poseOf = ({
  arms,
  bag,
  facing,
  gaze,
  plain,
  afraid,
  only,
  mood = "normal",
  mouth = "own",
  act = () => {},
  flame = 1,
  farEar,
}: Actor): FigurePose => ({
  empty: bag || !holdsItsNut({ arms }),
  ...{ facing, gaze, plain, afraid, only, mood, mouth, farEar },
  act(stage) {
    act(stage);
    // (A low one is narrower too, and a ducked one no more than a dot.)
    if (flame !== 1)
      stage.p.flame.setScale(
        RIG_SCALE * Math.min(1, Math.sqrt(flame), 1.55 * flame),
        RIG_SCALE * flame,
      );
  },
});
/** Where its feet are, off the ground too. */
const footOf = (at: Place, { lifted = 0 }: Actor): Place => ({
  ...at,
  up: at.up + lifted,
});
const shadowOf = ({ at, shadowOff }: Actor): Place =>
  shadowOff ? { ...at, x: at.x + shadowOff.x, y: at.y + shadowOff.y } : at;
/** Clears what the other picture covers, pixel on pixel. */
function cutOut(c: CanvasRenderingContext2D, by: HTMLCanvasElement) {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "destination-out";
  c.drawImage(by, 0, 0);
  c.restore();
}
/** Whether flames of its own are laid over it: not as the game draws it. */
const shines = (it: Actor) =>
  !it.asInGame && !inPartsAlone(it) && firesOf(it.id).length > 0;
const withNutToScale = ({ nut, ...pose }: ArmPose): ArmPose => {
  if (!nut) return pose;
  const k = SHEET.dense / NUTS_FOR;
  return {
    ...pose,
    nut: { ...nut, big: nut.big * k, out: (nut.out ?? 0) * k },
  };
};
const bagOf = ({
  facing,
  bagCloser = 0,
  bagLower = 0,
  bagLoose = 0,
}: Actor): Placed["holds"] => {
  const at = facing === "down" ? HUGGED.front : HUGGED.side;
  return {
    ...{ what: "chestnuts", squeezed: 0.05 * (1 - bagLoose), hugged: true },
    ...{ x: at.x - bagCloser, y: at.y + bagLower },
  };
};
const placed = (it: Actor): Placed => {
  const p: Placed = {
    ...{ id: it.id, ...FOOT, tall: SHEET.dense },
    ...{ arms: it.arms?.map(withNutToScale), legs: it.legs, turned: it.turned },
    ...{ tail: it.tail, sits: it.sits, holds: it.bag ? bagOf(it) : undefined },
    crowned: it.box?.onHead && { by: 1, tip: it.box.tip ?? 0 },
  };
  return it.asInGame ? p : { ...p, arms: everyArm(p, poseOf(it)) };
};

const SPRIG_VIEWS: Record<Actor["facing"], SprigView> = {
  ...{ down: "front", up: "back" },
  ...{ left: "left", right: "right" },
};
/** So much higher than the paw's middle a nut lies on it, in cm. */
const ON_THE_PAW = 5;
/** How much of the floor's shade a figure is spared. */
export const SPARED = { share: 0.5, by: ON_THE_BENCH };

export async function createActors(
  cast: readonly CharacterId[],
  faces?: FaceTable,
) {
  const studio = await createStudio(cast, faces),
    arms = await paintArms(),
    sprig = await paintSprig(),
    chestnuts = await paintChestnuts(),
    burningNut = await paintBurningNut(),
    boxes = new Map(
      await Promise.all(
        CHALKED.map(async (n) => [n, await studio.box(n)] as const),
      ),
    ),
    { c, canvas, figures } = studio,
    tailed: readonly CharacterId[] = cast.filter((id) => id !== "mossloth"),
    size = {
      width: SHEET.wide * SHEET.dense,
      height: SHEET.high * SHEET.dense,
    };
  Object.assign(canvas, size);
  studio.tails = await createTails(tailed);
  const sheetsOf = new Map(
    cast.map((id) => [
      id,
      {
        figure: newCanvas(size.width, size.height),
        flame: newCanvas(size.width, size.height),
        eyes: newCanvas(size.width, size.height),
      },
    ]),
  );
  /** What flour doesn't cover on whoever is under it. */
  const clean = newCanvas(size.width, size.height),
    /** Its arms and what they hold: before its flames. */
    before = newCanvas(size.width, size.height),
    /** The lumps of it on somebody's shoulders. */
    crumbs = newCanvas(size.width, size.height),
    /** Where flour is hard to pat off. */
    hard = newCanvas(size.width, size.height),
    /** The arm that holds fire. */
    armAlone = newCanvas(size.width, size.height);
  const wallShadow = createWallShadow(SHEET);
  const tailShadows = createTailShadows(studio);
  /** How the last `stand` saw each one's box. */
  const boxViews = new Map<CharacterId, BoxView>(),
    /** So much higher than its foot's line the last `stand` drew each. */
    raisedBy = new Map<CharacterId, number>();
  const absent = (id: CharacterId): Actor => ({
    ...{ id, facing: "down", at: { x: 0, y: 0, up: 0 } },
  });
  /** What the studio draws, kept on `sheet`. */
  function keep(sheet: ReturnType<typeof newCanvas>, draw: () => void) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, size.width, size.height);
    draw();
    sheet.c.clearRect(0, 0, size.width, size.height);
    sheet.c.drawImage(canvas, 0, 0);
  }
  const posing = (actors: readonly Actor[]) => {
    const of = (id: CharacterId) =>
        actors.find((it) => it.id === id) ?? absent(id),
      { poseAt } = castOf({
        placedAt: () => actors.map(placed),
        poseAt: (_, id) => poseOf(of(id)),
      });
    return (id: CharacterId) => poseAt(0, id);
  };
  /** Whoever a scene tells nothing of its tail holds it as the game does; one
   *  of whom only some parts are drawn has none. */
  const withItsTail = (it: Actor): Actor => {
    if (!tailed.includes(it.id) || it.asInGame) return it;
    if (inPartsAlone(it)) return it;
    const { sways } = it,
      pose = it.tail ?? { bends: studio.tails!.ownBends(it.id, it.facing) },
      tail = sways
        ? movedTail([{ at: -1, pose }], sways.t, { sway: sways.by })
        : pose;
    return { ...it, tail };
  };
  /** On its paw, wherever its body has taken that. */
  const fireOn = (
    p: Placed,
    { arm, bare, ...burns }: NonNullable<Actor["fire"]>,
    at: Place,
  ) => {
    const pose = p.arms?.find((it) => it.arm === arm);
    if (!pose) throw new Error(`${p.id}: no ${arm} to hold the fire`);
    const { paw, from: shoulder } = bendArm(studio, p, pose),
      dots = SHEET.dense / CM,
      nut = { x: paw.x, y: paw.y - ON_THE_PAW * dots };
    keep(armAlone, () => {
      layArm(studio, arms, p, pose, { only: bare ? undefined : "forearm" });
    });
    const heldBy = pawInFire(
      ...([armAlone.canvas, nut, dots] as const),
      bare ? { bare, shoulder } : undefined,
    );
    return burningNut(
      at,
      { ...burns, heldBy },
      {
        x: (paw.x / SHEET.dense - SHEET.wide / 2) * CM,
        up: (SHEET.foot - paw.y / SHEET.dense) * CM + ON_THE_PAW,
      },
    );
  };
  let clock = 5;
  /** From its sheet, in the lens's picture. */
  const viewOf = (it: Actor, lens: Lens) => {
    const { x, y, size } = lands(lens, {
      ...it.at,
      up: it.at.up + (it.lifted ?? 0),
    });
    return new DOMMatrix()
      .translate(x, y)
      .scale(size / SHEET.dense)
      .translate(-FOOT.x, -FOOT.y);
  };
  return {
    studio,
    /** Where the lines of all of them are in the picture, as the last `stand`
     *  drew them: for check-trembles.mts. */
    linesOf(actors: readonly Actor[], lens: Lens) {
      const built = actors
        .map(withItsTail)
        .map((it) => ({ p: placed(it), view: viewOf(it, lens) }));
      return [...measureLines(studio, built), ...armSpots(built, studio)];
    },
    /** How they stand on what is under them, as the last `stand` drew them. */
    footing: (
      actors: readonly Actor[],
      lens: Lens,
      shadows: readonly SeenShadow[],
    ): Footing[] =>
      actors
        .filter((it) => !it.onWall)
        .map((it) => {
          const foot = footOf(it.at, it),
            raised = raisedBy.get(it.id) ?? 0,
            own = shadows.filter(({ whose }) => whose === it.id),
            stands =
              standsOn(foot) && !it.shadowOff && !it.sits && own.length === 1,
            held = it.box && !it.box.onHead ? it.box : undefined;
          return {
            who: it.id,
            shadowBefore: stands
              ? shadowBefore(lens, { ...foot, up: foot.up + raised }, own[0])
              : undefined,
            boxOver: held
              ? Math.max(
                  -99,
                  overTheEdge(
                    ...([lens, placed(it), foot, held] as const),
                    boxViews.get(it.id)!,
                  ) -
                    raised * CM,
                )
              : undefined,
          };
        }),
    /** Its picture, drawn by the last `stand`. */
    pictureOf: (id: CharacterId) => sheetsOf.get(id)!.figure.canvas,
    /** It and its flames, as the last `stand` drew them. */
    layersOf(id: CharacterId) {
      const { figure, flame } = sheetsOf.get(id)!;
      return [figure.canvas, flame.canvas];
    },
    /** Whose paws are to hold the box and don't, as the last `stand` drew
     *  them. */
    lostHolds: (actors: readonly Actor[]) =>
      actors.flatMap((it) =>
        it.box && !it.box.onHead
          ? holdingFaults(
              ...([placed(it), it.box] as const),
              ...([boxViews.get(it.id)!, studio.armsDrawn] as const),
            )
          : [],
      ),
    /** Whose box would tip off its head, posed as the last `stand` drew it. */
    tippingBoxes: (actors: readonly Actor[]) =>
      actors.map(withItsTail).flatMap((it) => {
        if (!it.box?.onHead) return [];
        figures.draw(clock, posing([it]));
        return onHeadFaults(studio, placed(it), it.box, boxViews.get(it.id)!);
      }),
    /** Who sits and isn't on the ground with all it has, posed as the last
     *  `stand` drew it. */
    offTheirSeats: (actors: readonly Actor[]) =>
      actors.map(withItsTail).flatMap((it) => {
        if ((it.sits ?? 0) < 1 || it.facing !== "down") return [];
        figures.draw(clock, posing([it]));
        return seatFaults(seatRows(studio, placed(it))).map(
          (fault) => `${it.id}: ${fault}`,
        );
      }),
    /** Whose scarf lies over its chin, or under a raised arm, posed as the last `stand` drew them. */
    scarvesWrong: (actors: readonly Actor[]) =>
      actors.map(withItsTail).flatMap((it) => {
        figures.draw(clock, posing([it]));
        const p = placed(it),
          alone = paintsAlone(studio),
          whole = alone(p, () => drawFigure(studio, arms, p));
        return [
          chinFault(scarfOverChin(studio, p, whole)),
          ...(p.arms ?? []).map((pose) =>
            raisedArmFault(
              armOverScarf(studio, p, {
                ...{ pose, whole },
                alone: alone(p, () => layArm(studio, arms, p, pose)),
              }),
            ),
          ),
        ].filter((fault) => fault !== undefined);
      }),
    /** Bring all to rest in a pose, for a still; `more` seconds of it, where
     *  their flames go on from a shot before. */
    settle(actors: readonly Actor[], more = 0) {
      const pose = posing(actors),
        frames = RUN_UP + Math.round(more * FPS);
      tailShadows.forget();
      for (let i = 0; i < frames; i++) figures.pose((clock += 1 / FPS), pose);
    },
    /** So many seconds have passed for all of them. */
    goesOn(seconds: number) {
      clock += seconds;
    },
    /** The box with that number, painted once. */
    boxOf: (number: ChalkNumber) => boxes.get(number)!,
    /** Draw them as they are `since` seconds after they settled, ready to
     *  stand in the room, as `from` sees them; none in the street. */
    stand(actors: readonly Actor[], since = 0, from?: Lens): InRoom[] {
      const t = clock + since;
      actors = actors.map(withItsTail);
      studio.armsDrawn.length = 0;
      figures.draw(t, posing(actors));
      const whitest = nearestInWhite(actors);
      return actors.flatMap((it) => {
        const p = placed(it),
          { figure, flame, eyes } = sheetsOf.get(it.id)!;
        const { box } = it,
          view = box && boxViewOf(it, box, from),
          painted = boxes.get(box?.number ?? 9)!,
          hugs =
            box && view && !box.onHead
              ? drawsHeldBox(studio, painted, p, box, view)
              : hugged(studio, chestnuts, p);
        if (view) boxViews.set(it.id, view);
        const side = SPRIG_VIEWS[it.facing],
          drawsSprig = (behind: boolean) => {
            if (it.id === "mossloth" && !it.asInGame)
              if (sprig.behind(side) === behind)
                sprig.draw(c, t, studio, p, side, 1);
          };
        keep(figure, () => {
          // (Behind the box: over it, it bleached its lower edge.)
          if (box && !box.onHead && box.on === "far") drawsScrape(p, box)(c);
          drawsSprig(true);
          drawFigure(
            studio,
            arms,
            p,
            box && !box.onHead && box.before ? undefined : hugs,
          );
          if (hugs && box && !box.onHead && box.before) {
            hugs(c);
            // (Off the box they are seen already, whole and under the torso.)
            for (const pose of p.arms ?? [])
              drawWithin(
                c,
                (on) => layArm(studio, arms, p, pose, { on, only: "forearm" }),
                hugs,
              );
          }
          drawArmsOver(studio, arms, p);
          drawsSprig(false);
          if (view && box.onHead) boxOnItsHead(studio, painted, p, box, view);
          if (it.spoon) holdSpoon(studio, arms, p, it.spoon);
        });
        if (it.floured || it.dusted) {
          const hasCrumbs = it.floured === 1;
          if (hasCrumbs)
            keep(crumbs, () => {
              drawCrumbs(studio, p);
              // (They lie on its shoulders, under its chin.)
              figures.drawOnly(["head"], { asPosed: true });
              c.globalCompositeOperation = "destination-out";
              studio.drawCell(p);
              c.globalCompositeOperation = "source-over";
              figures.drawAgain();
            });
          keep(clean, () => {
            // (Its two leaves are as green as ever.)
            drawsSprig(true);
            drawsSprig(false);
            figures.drawOnly(["eyes"], { asPosed: true });
            studio.drawCell(p);
            hugs?.(c);
          });
          const keeps =
            it.floured && it.floured < 1 && KEEPS_ITS_FLOUR.includes(it.id);
          if (keeps)
            keep(hard, () =>
              drawHardToPat(studio, p, figure.canvas, it.facing),
            );
          if (it.floured)
            flour(figure.c, it.floured, clean.c, keeps ? hard.c : undefined);
          if (it.dusted)
            dust(figure.c, { deep: DUST_DEEP, much: it.dusted }, clean.c);
          if (hasCrumbs) figure.c.drawImage(crumbs.canvas, 0, 0);
          figures.drawAgain();
        }
        if (it.rim) rimLit(figure, it.rim);
        if (shines(it))
          keep(before, () => {
            for (const pose of p.arms ?? []) layArm(studio, arms, p, pose);
            if (it.spoon) holdSpoon(studio, arms, p, it.spoon);
          });
        keep(flame, () => {
          if (it.id === "voltkit" && it.eyesShine)
            return drawDullBead(studio, p);
          if (!shines(it)) return;
          drawFlames(studio, p);
          // (Cut out as one picture: drawn here, the paw would stay, and shine.)
          cutOut(c, before.canvas);
        });
        const raised =
            box && !box.onHead && view && from
              ? raisedOntoMarble(from, p, footOf(it.at, it), box, view)
              : 0,
          // (Under who sits it is told where; nobody sees those soles.)
          soled = (lens: Lens, at: Place) =>
            it.shadowOff || it.sits
              ? at
              : underItsSoles(lens, at, SHADOW[1], raised),
          flies = airShadow(
            footOf(shadowOf(it), it),
            SHADOW,
            soled,
            it.shadowGoesOver,
          ),
          lying = it.shadowOff
            ? []
            : tailShadows.under(p, footOf(it.at, it), t);
        if (it.inWhite)
          keep(eyes, () => {
            figures.drawOnly(["eyes"], { asPosed: true });
            studio.drawCell(p);
          });
        if (it.eyesShine) {
          const shine = studio.litEyes(),
            { eyesShine } = it;
          keep(eyes, () => {
            c.globalAlpha = eyesShine;
            studio.drawCell(p, 0, shine);
            c.globalAlpha = 1;
          });
          softenBrows(eyes);
        }
        figures.drawAgain();
        if (it.within !== undefined)
          for (const sheet of [figure, flame, eyes])
            cutUnder(sheet, it.within - (it.lifted ?? 0));
        const art = (canvas: HTMLCanvasElement) => ({
          ...{ canvas, x: (-SHEET.wide / 2) * CM, y: -SHEET.foot * CM },
          ...{ w: SHEET.wide * CM, h: SHEET.high * CM },
        });
        if (it.onWall)
          return [wallShadow([figure.canvas, flame.canvas], it.at, it.onWall)];
        raisedBy.set(it.id, raised);
        const foot = footOf(it.at, it),
          up = { ...foot, up: foot.up + raised };
        const eyesOf = (lens: Lens) => ({
          ...standing(lens, art(eyes.canvas), up),
          ...{ own: 1, moves: true },
        });
        const figureInRoom: InRoom = {
          whose: it.id,
          ...{ at: shadowOf(it), shadow: SHADOW },
          shadowAt: (lens) => soled(lens, shadowOf(it)),
          throws: flies,
          lights: shines(it)
            ? flameLights(studio, p, up, it.flame, it.glows)
            : [],
          surfaces: (lens) => [
            {
              ...standing(lens, art(figure.canvas), up),
              ...{ moves: true, spared: it.floured ? FLOUR_ON_FUR : SPARED },
            },
            {
              ...standing(lens, art(flame.canvas), up),
              ...{
                own: FLAME_SHINES * mix(DULL, 1, Math.min(1, it.glows ?? 1)),
                moves: true,
              },
            },
            ...(it.inWhite && it === whitest
              ? [whiteOverAll(lens, up, it.inWhite)]
              : []),
            ...(it.eyesShine || (it.inWhite && it === whitest)
              ? [eyesOf(lens)]
              : []),
          ],
        };
        return [
          ...(box && !box.onHead
            ? [
                {
                  ...shadowOfBox(footOf(it.at, it), box),
                  whose: `${it.id}'s box`,
                },
              ]
            : []),
          ...lying,
          figureInRoom,
          // (Farther off than who lays the white: its eyes are before that.)
          ...(whitest && it.inWhite && it !== whitest
            ? [
                {
                  at: { ...whitest.at, y: whitest.at.y + 0.001 },
                  ...{ shadow: [0, 0] as const, lights: [] },
                  surfaces: (lens: Lens) => [eyesOf(lens)],
                },
              ]
            : []),
          ...(it.fire ? [fireOn(p, it.fire, up)] : []),
        ];
      });
    },
  };
}
