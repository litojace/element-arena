/**
 * The cast on the roof, in the film's clothes: each is posed and drawn by the
 * studio on a sheet of its own, then stands on the roof as one of its pieces,
 * so that the signs light it, the wet floor mirrors it and things hide it.
 * (Episode 2's kitchen does the same for its own cast: ep2/cast/actors.ts.)
 */
import type { CharacterId } from "@arena/shared";
import type { Part } from "../../../../../apps/client/src/animation/assets";
import { ALL_PARTS } from "../../../engine/parts-shown";
import type { ArmPose } from "../../../engine/arms";
import { isAcross } from "../../../engine/across";
import type { Draw } from "../../../engine/within";
import { everyArm } from "../../../engine/every-arm";
import type { FaceTable } from "../../../engine/faces";
import {
  castOf,
  drawArmsOver,
  drawFarLeg,
  drawFigure,
} from "../../../engine/figure";
import type { FigurePose } from "../../../engine/figures";
import { armsOverFeet } from "../props/arms-over-feet";
import { armsThatEnd } from "./arm-ends";
import { sidesCut } from "./sheet-edge";
import { armsOnLid } from "../props/arms-on-lid";
import { layArm } from "../../../engine/lay-arm";
import { FORMS, type LipShape } from "../../../engine/lip-shapes";
import { inMood } from "../../../engine/mood-mouths";
import { armSpots, measureLines } from "../../../engine/measure-tremble";
import { newCanvas, type Picture } from "../../../engine/paint";
import type { Placed } from "../../../engine/stage";
import { createStudio, type Studio, RIG_TALL } from "../../../engine/studio";
import { drawWithin } from "../../../engine/within";
import { hasTail } from "../../../engine/tail-art";
import type { TailPose } from "../../../engine/tail-chain";
import { createTails } from "../../../engine/tails";
import { mix } from "../../../engine/time";
import { paintArms, type Arms } from "../../../props/arms";
import { drawBoxOnHead } from "../../../props/box-on-head";
import { restsOnHead } from "../../../props/rests-on";
import { isTrailing } from "../props/coil-tail";
import { isWornHat } from "../props/hat-on";
import { paintSprig, type SprigView } from "../../../props/sprig";
import { drawFlames, flameLights } from "../../ep2/cast/flames";
import { firesOf } from "../../ep2/cast/who-burns";
import { lands, type Lens, type Place } from "../../ep2/kitchen/lens";
import { CM, type Lit } from "../../ep2/kitchen/surfaces";
import type { Piece } from "../roof/near";
import { contactNow, touching } from "../roof/contact";
import { onGround } from "../roof/on-ground";
import { upright, type Thing } from "../roof/placed-art";
import { farLegIn, legsBesideTail } from "./far-leg";
import { FIGURE_MIDDLE, FLOOR_UNDER, FOOT, SHEET } from "./figure-sheet";
import { coatFor, type HemLate } from "./coat-shapes";
import { armsClear } from "./clawed";
import { coatOn, filmLooks, hasSoftCoat } from "./film-looks";
import { onTheFloor } from "./on-the-floor";
import { actSeated } from "./sits-down";
import { whatRests } from "./what-rests";
import type { Looks } from "../../../engine/looks";
import { drawBackPiece } from "../props/back-piece";
import { softCoat } from "../props/soft-coat";
import { drawTailSlit } from "../props/tail-slit";
import {
  drawsHeldBox,
  drawsHungBox,
  putOnCrown,
  type BoxOnHead,
  type HeldBox,
  type HungBox,
} from "./the-box";

const SIZE = [SHEET.wide * SHEET.dense, SHEET.high * SHEET.dense] as const;
/** Frames a rig needs to come to rest in a new pose, and how many a second. */
const RUN_UP = 45,
  FPS = 30;
/** Under its feet, in cm. */
const SHADOW = [82, 40] as const;
const shadowOf = ({ shades = 1 }: Actor) =>
  [SHADOW[0] * shades, SHADOW[1] * shades] as const;
/** The number in chalk all through this episode, until the morning. */
export const NUMBER = 8;
/** How much of the night is kept off a figure: faces stay readable. */
const SPARED = { share: 0.6, by: [0.98, 0.9, 1.02] } as const;
/** A flame that has shrunk to a bead is dim, never out. */
const DULL = 0.5;

/** Where the feet are while its lines are measured, in a picture. */
const MEASURED = { x: 540, y: 1400 } as const;

type Pen = CanvasRenderingContext2D;
/** Draws more on somebody's own sheet, in the picture its figure is in. */
export type DrawsOn = (on: {
  c: CanvasRenderingContext2D;
  studio: Studio;
  arms: Arms;
  p: Placed;
}) => void;
export interface Actor
  extends
    Partial<Pick<FigurePose, "mood" | "gaze" | "mouth" | "act">>,
    Pick<Placed, "legs" | "turned" | "tail" | "sits" | "rise"> {
  id: CharacterId;
  facing: FigurePose["facing"];
  at: Place;
  /** In a still: the mouth of its line's loudest vowel, before its mood. */
  says?: LipShape;
  /** The arms it bends; the others are at rest. */
  arms?: readonly ArmPose[];
  box?: HeldBox | HungBox | BoxOnHead;
  /** A box has just left its head: so far, 1 to 0, its ears are still aside
   *  from it. */
  earsAside?: number;
  /** All of it turned about its middle, in degrees, clockwise: in the air. */
  tilt?: number;
  /** Without the parts of its rig that a scene draws itself: Coilemur's tail
   *  (coil-tail.ts), Voltkit's goggles (slipped-goggles.ts), a head that turns
   *  far (raised-head.ts). */
  without?: readonly Part[];
  /** The two leaves in Mossloth's moss: not in the dark scene. */
  leaves?: boolean;
  /** Its eyes don't sparkle. */
  plain?: boolean;
  /** Behind it and before it, on its own sheet, in this order. */
  behind?: readonly DrawsOn[];
  before?: readonly DrawsOn[];
  /** Laid over on the floor itself, not falling or hung: its tail lies there
   *  too. */
  lies?: boolean;
  /** Of one who lies: its tail hangs over an edge, so many rig units further
   *  down than that floor. */
  tailHangs?: number;
  /** Before other things too, up to `layer`: a tail round the box; or all of it
   *  but its tail, which goes round behind them. */
  nearer?: { layer: number; draws?: readonly DrawsOn[]; itself?: boolean };
  layer?: number;
  /** Where what lies over its feet meets the floor (roof/placed-art.ts). */
  foot?: number;
  /** Where its weight is on the floor, in heights to the right of its middle:
   *  of one who lies. */
  aside?: number;
  /** How much of it lies on the floor and shades it, 1 if not told: the rest is
   *  behind a sill yet. */
  shades?: number;
  /** It hangs on a floor's edge, which is so high over its feet: no line of its
   *  body is on that floor, and its mirror begins there. */
  hangsOn?: number;
  /** In the elevator's cab, on its floor (`at.up`), not on the roof. */
  rides?: boolean;
  /** On its way out of there, 0 to 1: so much of it is seen on the roof's side
   *  of the cab's haze already. */
  emerges?: number;
  /** The height of what is under it, if that isn't the roof: a sill it steps
   *  down from. Its shadow lies there. */
  over?: number;
  /** How fast it goes just now, in champion's heights a second to the
   *  picture's right and up: its fire streams back from that. */
  pace?: { right: number; up: number };
  /** How much of its lean, in radians, is its weight that goes from foot to foot
   *  (clips/lives.ts). */
  sways?: number;
  /** Of its far leg only scraps would show past its tail: it isn't drawn. */
  farLegHidden?: boolean;
  /** How late the hem of its coat is (clips/lives.ts). */
  hem?: HemLate;
  /** How bright its flame is, against the game's. */
  glows?: number;
}
const poseOf = ({
  facing,
  gaze,
  mood = "normal",
  mouth = "own",
  says,
  without,
  plain,
  ...it
}: Actor): FigurePose => ({
  ...{ facing, gaze, mood, act: actSeated(it), plain: plain ? 1 : 0 },
  empty: true,
  firm: onTheFloor(it)
    ? { sways: it.sways ?? 0, sits: it.sits ?? 0 }
    : undefined,
  mouth: says ? inMood({ shape: says, form: FORMS[says] }, mood) : mouth,
  ...(without ? { only: ALL_PARTS.filter((it) => !without.includes(it)) } : {}),
});
/** Turned over by more, in degrees, its own sheet's ground is no floor: what
 *  its tail lies on, its pose tells. */
const LAID_OVER = 18,
  NO_FLOOR = 200;
export const isLaidOver = ({ tilt = 0 }: Pick<Actor, "tilt">) =>
  Math.abs(tilt) > LAID_OVER;
/** Its tail, how far its sheet is turned under it, and the floor that one of who
 *  lies there lies on too. */
function tailOf({
  tail: held,
  tilt = 0,
  at,
  lies,
  tailHangs = 0,
}: Actor): TailPose | undefined {
  const tail = held && { ...held, sheetTurns: tilt };
  if (!tail || !lies) return tail;
  const middle = FIGURE_MIDDLE * RIG_TALL,
    down = middle * Math.cos((tilt * Math.PI) / 180);
  return {
    ...tail,
    laidOver: {
      turn: tilt,
      under: at.up * RIG_TALL + middle - down + FLOOR_UNDER + tailHangs,
    },
  };
}
const placed = (it: Actor): Placed => {
  const aside = it.box?.onHead ? 1 : (it.earsAside ?? 0);
  const p: Placed = {
    ...{ id: it.id, ...FOOT, tall: SHEET.dense, arms: armsClear(it) },
    ...{ legs: it.legs, turned: it.turned, tail: tailOf(it) },
    ...{
      sits: it.sits,
      coatOverLegs: hasSoftCoat(it.id),
      rise: isLaidOver(it) ? NO_FLOOR : it.rise,
    },
    crowned: aside > 0 && {
      ...{ by: aside, tip: it.box?.tip ?? 0, turn: it.box?.view?.turn },
    },
  };
  return { ...p, arms: everyArm(p, poseOf(it)) };
};
/** A flame as small as this against the game's is blown no more easily. */
const LEAST_FIRE = 0.4;
/** How its tail goes on its own sheet, in pixels a second, y down. The same air
 *  blows a small flame further over than a large one. */
function streamsBack(
  pace: Actor["pace"],
  { goes, fire = 1 }: TailPose,
): Pick<TailPose, "goes"> {
  if (!pace) return {};
  const dense = SHEET.dense / Math.max(LEAST_FIRE, Math.min(1, fire));
  return {
    goes: {
      own: goes?.own ?? { x: 0, y: 0 },
      body: { x: pace.right * dense, y: -pace.up * dense },
    },
  };
}
/** Where its mirror begins, if not at its own lowest edge. */
const footOf = ({ foot, hangsOn, at }: Actor) =>
  hangsOn === undefined ? foot : at.up + hangsOn;
/** What is on its sheet and stands or lies on the floor by itself, maybe nearer
 *  to us than its feet: its tail, and a box that isn't on its head. */
const trailOf = ({ behind = [], before = [] }: Actor) =>
  [...behind, ...before].filter(isTrailing);
const heldBy = ({ box }: Actor) => (box && !box.onHead ? box : undefined);
const hasMore = (it: Actor) => !!heldBy(it) || trailOf(it).length > 0;
const itselfAlone = ({ behind = [], before = [], ...it }: Actor): Actor => ({
  ...it,
  box: heldBy(it) ? undefined : it.box,
  behind: behind.filter((draw) => !isTrailing(draw)),
  before: before.filter((draw) => !isTrailing(draw)),
});
/** So near the floor, in heights, that lies or stands on it. */
const ON_FLOOR = 0.09;
const SPRIG_VIEWS: Record<Actor["facing"], SprigView> = {
  ...{ down: "front", up: "back", left: "left", right: "right" },
};
/** A whole sheet as a drawing in cm, about the figure's middle. */
const asArt = (canvas: HTMLCanvasElement): Picture => ({
  ...{
    canvas,
    x: (-SHEET.wide / 2) * CM,
    y: (FIGURE_MIDDLE - SHEET.foot) * CM,
  },
  ...{ w: SHEET.wide * CM, h: SHEET.high * CM },
});

export async function createRoofActors(
  cast: readonly CharacterId[],
  faces?: FaceTable,
  number: number = NUMBER,
  /** Without what they wear, to see how a body itself stands. */
  looks: Looks = filmLooks(),
) {
  const studio = await createStudio(cast, faces, looks),
    arms = await paintArms(),
    sprig = cast.includes("mossloth") ? await paintSprig() : undefined,
    box = await studio.box(number),
    { c, canvas, figures } = studio;
  [canvas.width, canvas.height] = SIZE;
  studio.tails = await createTails(cast.filter(hasTail), looks);
  const sheets = new Map(
    cast.map((id) => [
      id,
      {
        figure: newCanvas(...SIZE),
        flame: newCanvas(...SIZE),
        nearer: newCanvas(...SIZE),
        feet: newCanvas(...SIZE),
        more: newCanvas(...SIZE),
      },
    ]),
  );
  /** What the studio draws, kept on `sheet`. */
  function keep(sheet: ReturnType<typeof newCanvas>, draw: () => void) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, ...SIZE);
    draw();
    sheet.c.clearRect(0, 0, ...SIZE);
    sheet.c.drawImage(canvas, 0, 0);
  }
  const posing = (actors: readonly Actor[]) => {
    const { poseAt } = castOf({
      placedAt: () => actors.map(placed),
      poseAt(_, id) {
        const it = actors.find((it) => it.id === id);
        return poseOf(it ?? { id, facing: "down", at: { x: 0, y: 0, up: 0 } });
      },
    });
    return (id: CharacterId) => poseAt(0, id);
  };
  /** Whoever a scene tells nothing of its tail holds it as the game does. */
  const withItsTail = (it: Actor): Actor => {
    if (!hasTail(it.id)) return it;
    const tail: TailPose = it.tail ?? {
      bends: studio.tails!.ownBends(it.id, it.facing),
    };
    return {
      ...it,
      tail: { ...tail, ...streamsBack(it.pace, tail) },
    };
  };

  const drawsBox = (p: Placed, held: HeldBox | HungBox) =>
    "from" in held
      ? drawsHungBox(box, studio, p, held)
      : drawsHeldBox(box, p, held);
  /** Its tail alone, with what goes on it: nearer to us than its far leg. */
  const tailAlone =
    (it: Actor, p: Placed): Draw =>
    (on) => {
      const sheet = { ...studio, c: on };
      if (p.tail) studio.tails!.draw(sheet, p, p.tail);
      else if (!it.without?.includes("tail")) {
        figures.drawOnly(["tail"], { asPosed: true });
        studio.drawCell(p, 0, undefined, on);
        figures.drawAgain();
      }
      for (const draw of it.behind ?? []) draw({ c: on, studio, arms, p });
    };
  const farLegOf = (it: Actor, p: Placed): Placed["farLeg"] => {
    if (!legsBesideTail(it.id) || isAcross(it.facing)) return undefined;
    return it.farLegHidden ? "hidden" : { under: tailAlone(it, p) };
  };
  function drawFigureOf(it: Actor, on: Placed, t: number) {
    const p = { ...on, farLeg: farLegOf(it, on) };
    const view = SPRIG_VIEWS[it.facing],
      leaves = (behind: boolean) => {
        if (it.leaves && sprig?.behind(view) === behind)
          sprig.draw(c, t, studio, p, view, 1);
      },
      held = heldBy(it),
      hugs = held && drawsBox(p, held),
      coat = coatOn(studio, p);
    // (A tail grows between the legs: the far one is behind it.)
    if (p.farLeg && p.farLeg !== "hidden") drawFarLeg(studio, p);
    for (const draw of it.behind ?? []) draw({ c, studio, arms, p });
    leaves(true);
    drawFigure(
      ...([studio, arms, p] as const),
      held?.before ? undefined : hugs,
      coat &&
        ((on) => {
          softCoat(studio, p, coatFor(it, coat.long), coat)(on);
          if (!isAcross(it.facing)) drawBackPiece(studio, p, on);
        }),
    );
    if (hugs && held?.before) {
      hugs(c);
      armsOnLid({ c, studio, arms, p });
    } else armsOverFeet({ c, studio, arms, p });
    if (coat && it.facing === "up" && hasTail(it.id))
      drawTailSlit(studio, p, coatFor(it, coat.long), coat);
    drawArmsOver(studio, arms, p);
    leaves(false);
    if (it.box?.onHead) drawCrowned(p, it.box);
    for (const draw of it.before ?? []) draw({ c, studio, arms, p });
  }
  /** The box between its ears: the near one's shade only on the box. */
  function drawCrowned(p: Placed, held: BoxOnHead) {
    const put = (on: CanvasRenderingContext2D) =>
      putOnCrown(on, studio, box, p, held);
    drawBoxOnHead(studio, p, ({ over, on = c } = {}) => {
      put(on);
      if (over) drawWithin(on, over, put);
    });
  }
  /** Its flame alone, which no lamp makes darker, but not where an arm of its
   *  own is before it. */
  function drawFlameOf(p: Placed) {
    drawFlames(studio, p);
    c.globalCompositeOperation = "destination-out";
    for (const pose of p.arms ?? []) layArm(studio, arms, p, pose);
    c.globalCompositeOperation = "source-over";
  }
  /** Its feet's line and, where its tail or its box is on the floor nearer to
   *  us than they are, the line of that. */
  function linesOf(it: Actor, lifted: number) {
    if (it.lies)
      return {
        contact: contactNow(
          asArt(sheets.get(it.id)!.figure.canvas),
          ...([it.tilt ?? 0, 1] as const),
          it.at.up + FIGURE_MIDDLE + FLOOR_UNDER / RIG_TALL,
        ),
      };
    if (it.hangsOn !== undefined)
      return {
        contact: contactNow(asArt(sheets.get(it.id)!.figure.canvas), 0, 0),
      };
    if (!hasMore(it)) return {};
    const { feet, more } = sheets.get(it.id)!,
      turn = it.tilt ?? 0,
      contact = contactNow(asArt(feet.canvas), turn, touching(lifted)),
      lies = contactNow(asArt(more.canvas), turn, 1),
      up = lifted + FIGURE_MIDDLE - lies.lowest;
    return {
      contact,
      lies:
        lies.lowest > contact.lowest && Math.abs(up) < ON_FLOOR
          ? lies
          : undefined,
    };
  }
  function pieces(it: Actor, lens: Lens): Piece[] {
    const { figure, flame, nearer } = sheets.get(it.id)!,
      middle = { ...it.at, up: it.at.up + FIGURE_MIDDLE },
      burns = firesOf(it.id).length > 0,
      own = mix(DULL, 1, Math.min(1, it.glows ?? 1)),
      floor = it.over ?? (it.rides ? it.at.up : 0),
      placedAs = { at: middle, layer: it.layer, turn: it.tilt, moves: true },
      lifted = Math.max(0, it.at.up - floor),
      { contact, lies } = linesOf(it, lifted);
    const { pieces, foot } = onGround(
        lens,
        asArt(figure.canvas),
        {
          ...{ ...placedAs, who: it.id, foot: footOf(it), spared: SPARED },
          ...{ aside: it.aside },
          ...{ floor, lifted, shadow: shadowOf(it) },
        },
        contact,
      ),
      laid = { ...placedAs, foot };
    return [
      ...(lies
        ? [
            upright(lens, lies.line, {
              ...{ at: middle, layer: (it.layer ?? 0) - 0.5, foot },
              moves: true,
            }),
          ]
        : []),
      ...pieces,
      ...(burns ? [upright(lens, asArt(flame.canvas), { ...laid, own })] : []),
      ...(it.nearer
        ? [
            upright(lens, asArt(nearer.canvas), {
              ...{ ...laid, layer: it.nearer.layer, spared: SPARED },
            }),
          ]
        : []),
    ];
  }
  /** From its root to its tip as the picture has it. */
  function flameSeen(it: Actor, p: Placed) {
    if (!firesOf(it.id).length || !p.tail) return undefined;
    studio.tails!.drawFire(studio, p, p.tail);
    const fire = studio.tails!.fires.get(it.id);
    if (!fire) return undefined;
    const { foot, top } = fire,
      [x, y] = [top.x - foot.x, top.y - foot.y];
    return {
      leans: (Math.atan2(x, -y) * 180) / Math.PI + (it.tilt ?? 0),
      tall: Math.hypot(x, y) / SHEET.dense,
      pace: it.pace ?? { right: 0, up: 0 },
    };
  }
  let clock = 5;
  return {
    studio,
    box,
    /** Bring all to rest in a pose. */
    settle(actors: readonly Actor[]) {
      const pose = posing(actors);
      for (let i = 0; i < RUN_UP; i++) figures.pose((clock += 1 / FPS), pose);
    },
    /** The figure alone as `stand` last drew it: no shadow, no line, no fire. */
    sheetOf(id: Actor["id"]): HTMLCanvasElement {
      const its = sheets.get(id);
      if (!its) throw new Error(`${id} is not among these actors`);
      return its.figure.canvas;
    },
    /** So many seconds have passed for all of them. */
    goesOn(seconds: number) {
      clock += seconds;
    },
    /** Draws them as they are `since` seconds after they settled: what they
     *  are on the roof or in the cab, and the light they carry. */
    stand(
      actors: readonly Actor[],
      since = 0,
    ): { on: Thing; riding: Thing; carried: Lit[] } {
      const t = clock + since,
        all = actors.map(withItsTail);
      studio.now = t;
      studio.armsDrawn.length = 0;
      figures.draw(t, posing(all));
      const carried = all.flatMap((it) => {
        const p = placed(it),
          { figure, flame, nearer, feet, more } = sheets.get(it.id)!;
        keep(figure, () => drawFigureOf(it, p, t));
        if (hasMore(it)) {
          keep(feet, () => drawFigureOf(itselfAlone(it), p, t));
          keep(more, () => {
            const held = heldBy(it);
            if (held) drawsBox(p, held)(c);
            for (const draw of trailOf(it)) draw({ c, studio, arms, p });
          });
        }
        if (it.nearer)
          keep(nearer, () => {
            const { itself, draws = [] } = it.nearer!;
            if (itself) drawFigureOf(itselfAlone(it), p, t);
            for (const draw of draws) draw({ c, studio, arms, p });
          });
        const burns = firesOf(it.id).length > 0;
        if (burns) keep(flame, () => drawFlameOf(p));
        const lights = burns
          ? flameLights(studio, p, it.at, undefined, it.glows, {
              by: it.tilt ?? 0,
              about: FIGURE_MIDDLE,
            })
          : [];
        figures.drawAgain();
        return lights;
      });
      const where =
        (rides: boolean): Thing =>
        (lens) =>
          all
            .filter((it) => !!it.rides === rides)
            .flatMap((it) => pieces(it, lens));
      const emerging: Thing = (lens) =>
        all.flatMap((it) =>
          it.rides && it.emerges
            ? pieces(it, lens).map((piece) => ({
                ...piece,
                opaque: (piece.opaque ?? 1) * it.emerges!,
              }))
            : [],
        );
      return {
        on: (lens) => [...where(false)(lens), ...emerging(lens)],
        riding: where(true),
        carried,
      };
    },
    /** Of those just stood there: one as it is on its own, in cm about its
     *  middle, that `FIGURE_MIDDLE` over its feet: for what throws a shadow. */
    pictureOf: (id: CharacterId) => asArt(sheets.get(id)!.figure.canvas),
    /** Of those just stood there: whose arm ends in sight, away from it. */
    armsThatEnd: (actors: readonly Actor[]) =>
      actors.map(withItsTail).flatMap((it) => {
        const p = placed(it),
          ends = armsThatEnd(studio, p, {
            draw: () => drawFigureOf(it, p, clock),
            alone: () => drawFigureOf({ ...it, box: undefined }, p, clock),
          });
        figures.drawAgain();
        return ends;
      }),
    /** Of those just stood there: whose drawing goes past its own sheet. */
    cutOff: (actors: readonly Actor[]) =>
      actors.flatMap(({ id }) =>
        sidesCut(sheets.get(id)!.figure.canvas).map(
          (side) => `${id}'s drawing is cut off at the ${side} of its sheet`,
        ),
      ),
    /** Only poses them, `since` seconds after they settled, with no picture:
     *  what of each is on the floor (check-breath.mts), and how its flame burns,
     *  in degrees from upright in the picture, clockwise (check-flames.mts). */
    poses(actors: readonly Actor[], since = 0) {
      const all = actors.map(withItsTail);
      studio.now = clock + since;
      figures.pose(studio.now, posing(all));
      return all.map((it) => {
        const p = placed(it);
        return {
          who: it.id,
          rests: whatRests(studio, p, it.lies),
          flame: flameSeen(it, p),
        };
      });
    },
    /** Of those just stood there from the side, with a tail: what shows of the
     *  far leg (check-far-legs.mts). */
    farLegs: (actors: readonly Actor[]) =>
      actors.map(withItsTail).flatMap((it) => {
        const p = placed(it);
        if (!farLegOf(it, p)) return [];
        const seen = (draw: () => void) => {
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.clearRect(0, 0, ...SIZE);
            draw();
            return c.getImageData(0, 0, ...SIZE).data;
          },
          whole = seen(() => drawFigureOf(it, p, clock)),
          without = seen(() =>
            drawFigureOf({ ...it, farLegHidden: true }, p, clock),
          ),
          tail = seen(() => tailAlone(it, p)(c));
        figures.drawAgain();
        return [{ who: it.id, ...farLegIn(whole, without, tail) }];
      }),
    /** Of those just stood there: spots on their outlines and arms, where the
     *  lens has them in the picture (check-trembles.mts). */
    lines: (actors: readonly Actor[], lens: Lens) =>
      actors.flatMap((it) => {
        const p = placed(it),
          foot = lands(lens, it.at),
          size = foot.size / SHEET.dense,
          // (Whole in the picture it is measured in, then put where it is.)
          view = new DOMMatrix([
            ...[size, 0, 0, size],
            ...[MEASURED.x - p.x * size, MEASURED.y - p.y * size],
          ]),
          built = [{ p, view }];
        figures.drawAgain();
        return [...measureLines(studio, built), ...armSpots(built, studio)].map(
          (spot) => ({
            ...spot,
            x: spot.x - MEASURED.x + foot.x,
            y: spot.y - MEASURED.y + foot.y,
          }),
        );
      }),
    /** Of those just stood there: how far the box or the hat on a head reaches
     *  into it, in rig units; below 0 there is air between them. */
    onHeads: (actors: readonly Actor[]) =>
      actors.flatMap((it) => {
        const p = placed(it),
          { box: held } = it;
        figures.drawAgain();
        const worn: { what: "box" | "hat"; draw: (on: Pen) => void }[] = (
          it.before ?? []
        )
          .filter(isWornHat)
          .map((draw) => ({
            what: "hat",
            draw: (on) => draw({ c: on, studio, arms, p }),
          }));
        if (held?.onHead)
          worn.push({
            what: "box",
            draw: (on) => putOnCrown(on, studio, box, p, held),
          });
        return worn.map(({ what, draw }) => ({
          who: it.id,
          what,
          into: restsOnHead(studio, p, draw),
        }));
      }),
  };
}
export type RoofActors = Awaited<ReturnType<typeof createRoofActors>>;
