/**
 * What every scene draws with, whatever its place: the canvas, the cast on
 * its rigs, the light, and how a figure, a shadow and the box are put down.
 */
import { layBox, type LaidThing } from "./laid-things";
import { framed } from "../../../apps/client/src/champion-redesign/frame";
import type { CharacterId } from "@arena/shared";
import { paintBox, type Box } from "../props/box";
import { boxPath, footPath, type BoxState } from "../props/box-in-view";
import { drawBoxFrom } from "../props/box-picture";
import { FRONT, MIDDLE, seenBox, type BoxView } from "../props/box-view";
import type { ArmPart, BentArm } from "./arms";
import type { Built } from "./construction";
import type { LaidLimb } from "./limb-layers";
import { asLayer } from "./watched-layers";
import { noteShade, type LaidShade } from "./laid-shades";
import type { SeenEars } from "./ear-roots";
import type { LegLine } from "../props/leg-line";
import type { DrawnLimb, LegPart } from "./limb-roots";
import type { MarkedEnd } from "./hidden-ends";
import { markBox, type MarkedSubject } from "./subjects";
import { FRAME } from "./camera";
import type { FaceTable } from "./faces";
import { CELL, CELL_SCALE, createFigures } from "./figures";
import { createLighting } from "./light";
import { newCanvas } from "./paint";
import type { Placed } from "./stage";
import type { Tails } from "./tails";
import type { Draw } from "./within";
import type { MarkedTip } from "./tip-lights";
import { markStanding } from "./wet-floor";
import { ART_IN_RIG, RIG_TALL } from "./rig-size";

export { ART_IN_RIG, RIG_TALL };
/** Rig units a unit of the body's own art, which the finished picture draws smaller
 *  (champion-redesign/frame.ts). */
export const BODY_ART_IN_RIG =
  (ART_IN_RIG * (framed(200, 0)[0] - framed(100, 0)[0])) / 100;
/** The pale rim round eyes in the dark, in cell pixels. */
const EYE_RIM = 11;

/** How the box stands or flies: `hop` up, tipped, its lid `lid` off the rim.
 *  That is 0 but in the one place the story needs it (check-lid.mts). */
export interface BoxPose {
  hop: number;
  tip: number;
  lid: number;
  /** Turned over in the air, in one piece, about its own middle. */
  turn?: number;
  /** The board of its right-hand side, sprung out: 1 is a good knock. At 0
   *  nothing tells it from the rest. */
  side?: number;
  /** Pressed down on its foot by this share of its height; below 0, stretched. */
  squash?: number;
  /** From where it is seen, what differs from its front (props/box-view.ts).
   *  `tip` and `turn` above turn the picture of that. */
  view?: Partial<BoxView>;
  /** One plank a knock drives out, of its left or its right side. */
  plank?: BoxState["plank"];
}
/** As much wider as it is squashed: its wood goes somewhere. */
const SPREADS = 0.6;

/** Nothing of one who is down behind something shows below its edge. */
export function clipToShown(on: CanvasRenderingContext2D, p: Placed) {
  if (p.hiddenBelow === undefined) return;
  on.beginPath();
  on.rect(p.x - 4000, p.hiddenBelow - 8000, 8000, 8000);
  on.clip();
}

export async function createStudio(
  cast: readonly CharacterId[],
  faces?: FaceTable,
) {
  const figures = await createFigures(cast, faces);
  const lighting = createLighting();
  const { canvas, c } = newCanvas(FRAME.width, FRAME.height);
  const eyeShine = newCanvas(figures.canvas.width, figures.canvas.height);
  const boxes = new Map<number, Promise<Box>>();

  /** Set units a rig unit, for that figure. */
  const sizeOf = (p: Placed) => p.tall / RIG_TALL;
  function drawCell(p: Placed, rise = 0, from = figures.canvas, on = c) {
    const cell = figures.cellOf(p.id),
      s = sizeOf(p) / CELL_SCALE;
    on.save();
    clipToShown(on, p);
    on.translate(p.x, p.y - rise);
    if (p.turn) {
      on.translate(0, -p.tall / 2);
      on.rotate(p.turn);
      on.translate(0, p.tall / 2);
    }
    on.scale(s, s);
    on.drawImage(
      from,
      cell.x,
      cell.y,
      cell.width,
      cell.height,
      -CELL.width / 2,
      -CELL.ground,
      cell.width,
      cell.height,
    );
    on.restore();
  }
  /** While a check asks for them (check-shades.mts). */
  const shades: { laid?: LaidShade[] } = {};
  function contactShadow(x: number, y: number, wide: number, dark: number) {
    markStanding(c, "somebody's shadow");
    noteShade(c, shades.laid, { x, y, wide, dark });
    asLayer(c, { name: "somebody's shade", shade: true }, () => {
      c.save();
      c.translate(x, y);
      c.scale(1, 0.17);
      const g = c.createRadialGradient(0, 0, wide * 0.3, 0, 0, wide);
      g.addColorStop(0, `rgba(24,12,8,${dark})`);
      g.addColorStop(1, "rgba(24,12,8,0)");
      c.fillStyle = g;
      c.fillRect(-wide, -wide, wide * 2, wide * 2);
      c.restore();
    });
  }
  return {
    canvas,
    c,
    figures,
    lighting,
    sizeOf,
    drawCell,
    contactShadow,
    shades,
    /** The time of this frame on its scene's own clock, in seconds: what burns
     *  goes by it. */
    now: 0,
    /** Tails that bend, once a film has asked for them (engine/tails.ts). */
    tails: undefined as Tails | undefined,
    /** Every arm a scene bent in this frame, for check-arms.mts. */
    armsDrawn: [] as (BentArm & { arm: ArmPart })[],
    /** Every pair of goggles a scene laid itself in this frame, for check-bands.mts. */
    goggles: [] as { p: Placed; askew: number }[],
    /** How far the lid is up on each box in this frame, for check-lid.mts. */
    lidsDrawn: [] as number[],
    /** How each arm and leg a scene bent leaves its body, for the same. */
    limbsDrawn: [] as DrawnLimb[],
    /** Whether the shot on now asks for soft legs (episode.ts). */
    softLegs: false,
    /** The line round each soft leg in this frame, for check-leg-lines.mts. */
    legLines: [] as (LegLine & {
      who: string;
      leg: LegPart;
      /** Its body turns round in space (props/round-figure.ts). */
      turns?: boolean;
    })[],
    /** Whoever this frame drew, once somebody asks to see how they are built
     *  (engine/construction.ts). */
    built: undefined as Built[] | undefined,
    /** The one arm a frame is drawn without, to see what of it showed:
     *  for check-roots.mts. */
    leftOut: undefined as { who: string; arm: ArmPart } | undefined,
    /** How each limb a scene bent lies in this frame, and the one that a frame is
     *  drawn with laid another way: for check-layers.mts. */
    limbsLaid: [] as LaidLimb[],
    laidAs: undefined as LaidLimb | undefined,
    /** Every hidden end of this frame, once somebody asks for them
     *  (engine/hidden-ends.ts). */
    ends: undefined as MarkedEnd[] | undefined,
    /** What this frame may be about, marked, once somebody asks
     *  (engine/subjects.ts). */
    subjects: undefined as MarkedSubject[] | undefined,
    /** Where this frame put its things, once somebody asks
     *  (engine/laid-things.ts). */
    laid: undefined as LaidThing[] | undefined,
    /** How far what lies on a head reaches into it in this frame, in rig units,
     *  once somebody asks (props/rests-on.ts): for check-rests.mts. */
    rests: undefined as { who: string; into: number }[] | undefined,
    /** The ears of whoever is drawn from the side in this frame, once somebody
     *  asks (engine/ear-roots.ts): for check-ears.mts. */
    ears: undefined as SeenEars[] | undefined,
    /** What burns at the tails' tips in this frame, for check-lights.mts. */
    tips: [] as MarkedTip[],
    /** What this frame's place put down, from back to front, of those whose
     *  order it works out itself: for check-order.mts. */
    stacked: [] as Stacked[],
    /** The box with that number, painted once. */
    box(number: number) {
      let box = boxes.get(number);
      if (!box) boxes.set(number, (box = paintBox(number)));
      return box;
    },
    /** The box, the middle of its foot's near edge at (x, y). Always drawn at
     *  one size. `over`: what lies on it, drawn in the place's own units. `on`
     *  another sheet it is only a shape, for a mask. */
    drawBox(
      box: Box,
      x: number,
      y: number,
      pose: BoxPose,
      { over, on = c }: { over?: Draw; on?: CanvasRenderingContext2D } = {},
    ) {
      markStanding(on, "the box");
      const place = on.getTransform();
      on.save();
      on.translate(x, y - pose.hop);
      on.translate(0, -MIDDLE);
      on.rotate(pose.turn ?? 0);
      on.translate(0, MIDDLE);
      on.rotate(pose.tip);
      const { squash = 0 } = pose;
      on.scale(1 + SPREADS * squash, 1 - squash);
      const seen = drawBoxFrom(on, box, pose.view, {
        lid: pose.lid,
        side: pose.side,
        plank: pose.plank,
        roll: pose.tip + (pose.turn ?? 0),
      });
      if (on === c) {
        markBox(this, seen);
        layBox(this, seen, pose.lid);
      }
      if (over) {
        on.clip(boxPath(seen));
        on.setTransform(place);
        over(on);
      }
      on.restore();
      if (on === c) this.lidsDrawn.push(pose.lid);
    },
    /** A tight shadow right under the box; under one that is seen from
     *  elsewhere (`view`, as its pose has it), of its own foot's shape. */
    boxShadow(
      x: number,
      y: number,
      dark = 0.34,
      wide = 58,
      view?: BoxPose["view"],
    ) {
      markStanding(c, "a box's or a bag's shadow");
      noteShade(c, shades.laid, { x, y, wide, dark });
      asLayer(c, { name: "a box's or a bag's shade", shade: true }, () => {
        c.save();
        c.fillStyle = `rgba(30,14,6,${dark})`;
        if (view) {
          c.translate(x + 2, y + 1);
          c.fill(footPath(seenBox({ ...FRONT, ...view })));
        } else {
          c.translate(x + 3, y - 1);
          c.scale(1, 0.1);
          c.beginPath();
          c.arc(0, 0, wide, 0, 7);
          c.fill();
        }
        c.restore();
      });
    },
    /**
     * Eyes that show in the dark: the champions' are dark themselves, so each
     * gets a pale rim, as a cartoon's do, and a little more light inside.
     * The cast's canvas holds only eyes from here to the next frame.
     */
    litEyes() {
      figures.drawOnly(["eyes"]);
      const { canvas: rim, c: r } = eyeShine;
      r.globalCompositeOperation = "source-over";
      r.clearRect(0, 0, rim.width, rim.height);
      for (let i = 0; i < 16; i++) {
        const turn = (i / 16) * Math.PI * 2;
        r.drawImage(
          figures.canvas,
          Math.cos(turn) * EYE_RIM,
          Math.sin(turn) * EYE_RIM,
        );
      }
      r.globalCompositeOperation = "source-in";
      r.fillStyle = "#fff4d6";
      r.fillRect(0, 0, rim.width, rim.height);
      r.globalCompositeOperation = "source-over";
      r.drawImage(figures.canvas, 0, 0);
      return rim;
    },
  };
}
/** One figure, or the box, and where in the picture its foot is. */
export interface Stacked {
  who: string;
  x: number;
  /** Half as wide as it is, if that is much; and what it is round. */
  half?: number;
  round?: string;
}
export type Studio = Awaited<ReturnType<typeof createStudio>>;
