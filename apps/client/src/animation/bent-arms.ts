/**
 * A rig's arms bent at the elbow (AnimationPose.acting, a story comic's): each
 * is a picture of its own, painted from the drawing the arm has on
 * (arm-strip.ts), while its own is put away. Before the belly the forearm lies
 * over the torso and the upper arm stays under it, so there are two.
 *
 * A picture is painted again only when the arm moves. An arm that holds
 * something (the rig knows, or its drawing reaches past any arm's:
 * ArmStrip.whole), or has no line to bend along (arm-lines.ts), stays as it is.
 */
import { liesOverShoulders } from "../skins/tailored/over-shoulders";
import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { addCanvasTexture } from "../canvas-texture";
import { armsOf, type ActedArm, type Acting, type Arm } from "./acting";
import { bentHeadings, placesOf, type ArmPose } from "./arm-bend";
import { armRun, type ArmRun } from "./arm-lines";
import { ArmStrip, reachOf } from "./arm-strip";
import { artWidths, wornLayers } from "./assets";
import type { Facing } from "./controller";
import type { TwinOrder } from "./twin-order";

type Picture = Phaser.GameObjects.Image;
const ARMS: readonly Arm[] = ["armL", "armR"];

/** A drawing an arm can show, as its rig lays it on the shoulder. */
export interface ArmDrawing {
  key: string;
  flipX: boolean;
  /** Where the shoulder is in it, as shares of it as it is seen. */
  origin: readonly [x: number, y: number];
}
/** What a rig tells of itself this frame. */
export interface ArmsNow {
  id: CharacterId;
  dir: Facing;
  /** What it wears, if not its own look. */
  skin: string | undefined;
  posed: Record<Arm | "body", Picture>;
  /** The torso's own turn, which its arms are carried along with. */
  carried: number;
  /** An arm's shoulder in the art, rig units from its middle. */
  shoulder: (arm: Arm) => { x: number; y: number };
  resting: (arm: Arm) => ArmDrawing;
  raised: (arm: Arm) => ArmDrawing | undefined;
  holds: (arm: Arm) => boolean;
}

/** In front of the body, the forearm is over it once it turns in this far. */
const TURNS_IN = -0.2;
/** Where the part over the torso begins, of the arm: at the elbow, or under a
 *  sleeve near the shoulder, or its cloth would show a cut end. */
const OVER_FROM = { bare: 0.42, sleeved: 0.12 } as const;
/** It comes over the torso as the arm sets off, of its way. */
const OVER_BY = 0.3;
/** Pointing out this far a sleeve is drawn on the raised arm: the resting
 *  one's would be pulled into a wing. From the front it is the forearm that
 *  does, from the side the upper arm. */
const OUTWARD = { front: 0.35, side: 0.6 } as const;
/** A sleeve on a raised arm folds at the elbow by no more than this, radians:
 *  further, its hem is a spike and its top edge open. */
const SLEEVE_FOLDS = 0.28;
/** How far ahead its shoulder goes with the near arm held out side on, rig
 *  units, or its paw would end before its own chest; and with the far one, if
 *  it is stretched. */
const SHOULDER_GOES = 5;
/** Of its way there, the raised drawing takes over. */
const RAISED_BY = 0.3;
/** Art units a rig unit, and the middle of the art. */
const ART = 2;
const MIDDLE = [100, 130] as const;

/** Rigs don't share these textures. */
let made = 0;

/** A raised arm in a sleeve: its paw points as it did, the whole arm is
 *  lifted more. */
export const raisedInSleeve = <Pose extends ArmPose>(pose: Pose): Pose => ({
  ...pose,
  upper: Math.max(pose.upper, pose.fore - SLEEVE_FOLDS),
});

/** One canvas in the rig. */
class PaintedArm {
  readonly picture: Picture;
  private readonly key: string;
  private readonly canvas = document.createElement("canvas");
  constructor(
    private readonly scene: Phaser.Scene,
    order: TwinOrder,
    arm: Arm,
    size: number,
  ) {
    // Named as its arm, or a thing under that arm would lie over it
    // (story/comic/cast/champion.ts, NEAR_ARM).
    this.key = `rig-bent-down-${arm}~${++made}`;
    this.canvas.width = this.canvas.height = size;
    addCanvasTexture(scene.textures, this.key, this.canvas);
    this.picture = scene.add.image(0, 0, this.key);
    order.add(this.picture);
  }
  get size() {
    return this.canvas.width;
  }
  paint(draw: (c: CanvasRenderingContext2D) => void) {
    const c = this.canvas.getContext("2d");
    if (!c)
      throw new Error(`bent-arms: no 2D context for ${this.size} px of an arm`);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.size, this.size);
    draw(c);
  }
  destroy() {
    this.picture.destroy();
    this.scene.textures.remove(this.key);
    this.canvas.width = this.canvas.height = 0;
  }
}

/** A drawing straightened: of which pixels, and px an art unit. */
interface Straightened {
  of: unknown;
  strip: ArmStrip;
  scale: number;
}

/** One arm: its drawings straightened, and its pictures. */
class BentArm {
  /** By the drawing's key: the resting one's, and the raised one's. */
  private readonly strips = new Map<string, Straightened>();
  private under?: PaintedArm;
  private over?: PaintedArm;
  private painted = "";
  /** How far it has left its own drawing, 0 to 1. */
  came = 0;
  /** It is bent out of the raised drawing, over the torso. */
  isRaised = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly order: TwinOrder,
    private readonly arm: Arm,
  ) {}

  get shown() {
    return !!this.under?.picture.visible;
  }

  /** Whether it has a thing in its paw that can't bend with it. */
  carries(now: ArmsNow): boolean {
    const resting = this.straight(now.resting(this.arm), false, now);
    return !!resting && !resting.strip.whole;
  }

  show(acted: ActedArm, now: ArmsNow) {
    const { arm } = this,
      own = now.posed[arm],
      drawing = this.drawingFor(acted, now);
    if (!drawing) return this.hide(own);
    const sleeved = this.sleeved(now),
      bend = sleeved && drawing.isRaised ? raisedInSleeve(acted) : acted,
      { strip, scale } = drawing,
      { line, out } = drawing.run,
      long = line.headings.length - line.jointAt,
      half = reachOf(line),
      size = Math.ceil(half * 2 * scale);
    if (this.under?.size !== size) this.letGo();
    this.under ??= new PaintedArm(this.scene, this.order, arm, size);
    const lies = now.dir === "down" && bend.fore < TURNS_IN;
    if (lies) this.over ??= new PaintedArm(this.scene, this.order, arm, size);
    const pose = [
      drawing.key,
      scale,
      lies,
      ...[bend.upper, bend.fore, bend.came.upper, bend.came.fore].map((n) =>
        n.toFixed(3),
      ),
    ].join();
    if (pose !== this.painted) {
      this.painted = pose;
      const places = placesOf(line, bentHeadings(line, bend), out);
      const lay = (from?: number) => (c: CanvasRenderingContext2D) => {
        const [x, y] = line.joint;
        c.setTransform(
          scale,
          0,
          0,
          scale,
          (half - x) * scale,
          (half - y) * scale,
        );
        strip.draw(c, places, from);
      };
      this.under.paint(lay());
      const from = sleeved ? OVER_FROM.sleeved : OVER_FROM.bare;
      if (lies) this.over?.paint(lay(line.jointAt + Math.round(long * from)));
    }
    // Its picture turns about the very point the arm's own does.
    const at = now.shoulder(arm),
      [x, y] = [MIDDLE[0] + at.x * ART, MIDDLE[1] + at.y * ART],
      origin = [
        (x - line.joint[0] + half) / (half * 2),
        (y - line.joint[1] + half) / (half * 2),
      ] as const;
    this.came = bend.came.upper;
    this.isRaised = drawing.isRaised;
    const along = arm === "armR" ? this.came : (acted.stretched ?? 0),
      goes =
        now.dir !== "down"
          ? out * SHOULDER_GOES * Math.max(0, Math.sin(bend.upper)) * along
          : 0;
    const lay = (picture: Picture, alpha: number) =>
      picture
        .setOrigin(...origin)
        .setPosition(own.x + goes, own.y)
        .setScale(own.scaleX / scale, own.scaleX / scale)
        .setRotation(
          now.carried + (own.rotation - now.carried) * (1 - this.came),
        )
        .setAlpha(alpha)
        .setVisible(own.visible);
    // From the front a raised arm lies over the torso, whose line its open
    // shoulder leaves out, but for a costume's that covers the shoulder
    // (raisedOverTorso).
    if (
      now.dir === "down" &&
      drawing.isRaised &&
      !liesOverShoulders(now.skin, "down")
    )
      this.order.seat(this.under.picture, now.posed.body);
    else this.order.seat(this.under.picture, own);
    lay(this.under.picture, 1);
    if (this.over && lies) {
      this.order.seat(this.over.picture, now.posed.body);
      lay(this.over.picture, Math.min(1, bend.came.fore / OVER_BY));
    } else this.over?.picture.setVisible(false);
    own.setAlpha(0);
  }

  /** Gives the arm back to its own drawing. */
  hide(own: Picture) {
    if (this.shown) own.setAlpha(1);
    this.came = 0;
    this.isRaised = false;
    this.under?.picture.setVisible(false);
    this.over?.picture.setVisible(false);
  }

  /** In a costume's cloth: only the resting drawing is marked as worn. */
  private sleeved(now: ArmsNow) {
    return wornLayers.has(now.resting(this.arm).key);
  }

  private drawingFor(bend: ActedArm, now: ArmsNow) {
    const resting = now.resting(this.arm),
      out =
        now.dir === "down"
          ? bend.fore > OUTWARD.front
          : bend.upper > OUTWARD.side,
      wants = out && (bend.palm || this.sleeved(now)),
      raised =
        wants && bend.came.upper >= RAISED_BY
          ? now.raised(this.arm)
          : undefined,
      up = raised && this.straight(raised, true, now);
    return up?.strip.whole ? up : this.straight(resting, false, now);
  }

  /** A drawing along a straight line, made again if its pixels changed. */
  private straight(drawing: ArmDrawing, isRaised: boolean, now: ArmsNow) {
    const run = armRun(now.id, now.dir, this.arm, isRaised);
    if (!run || !this.scene.textures.exists(drawing.key)) return undefined;
    return {
      key: drawing.key,
      isRaised,
      run,
      ...this.stripOf(drawing, run, now),
    };
  }
  private stripOf(drawing: ArmDrawing, run: ArmRun, now: ArmsNow) {
    const { image, width, height } = this.scene.textures.get(drawing.key)
      .source[0] as unknown as {
      image: CanvasImageSource;
      width: number;
      height: number;
    };
    const known = this.strips.get(drawing.key);
    if (known?.of === image) return known;
    const scale = width / artWidths.get(drawing.key)!,
      at = now.shoulder(this.arm),
      seen = drawing.flipX ? turnedOver(image, width, height) : image;
    const art = {
      image: seen,
      scale,
      left: MIDDLE[0] + at.x * ART - (drawing.origin[0] * width) / scale,
      top: MIDDLE[1] + at.y * ART - (drawing.origin[1] * height) / scale,
    };
    const rest = placesOf(run.line, run.line.headings, run.out),
      made = { of: image, strip: new ArmStrip(art, rest, run.out), scale };
    this.strips.set(drawing.key, made);
    this.painted = "";
    return made;
  }

  private letGo() {
    this.under?.destroy();
    this.over?.destroy();
    this.under = this.over = undefined;
    this.painted = "";
  }
  destroy() {
    this.letGo();
    this.strips.clear();
  }
}

/** A picture left for right. */
function turnedOver(image: CanvasImageSource, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d");
  if (!c)
    throw new Error(`bent-arms: no 2D context for a ${width}×${height} arm`);
  c.translate(width, 0);
  c.scale(-1, 1);
  c.drawImage(image, 0, 0);
  return canvas;
}

export class BentArms {
  private readonly arms: Record<Arm, BentArm>;
  constructor(scene: Phaser.Scene, order: TwinOrder) {
    this.arms = {
      armL: new BentArm(scene, order, "armL"),
      armR: new BentArm(scene, order, "armR"),
    };
  }

  /** Bends the arms that act, or gives them back. */
  show(acting: Acting | undefined, rig: () => ArmsNow) {
    if (!acting && !ARMS.some((arm) => this.arms[arm].shown)) return;
    const now = rig(),
      holds = (arm: Arm) => now.holds(arm) || this.arms[arm].carries(now),
      told = acting && now.dir !== "up" ? armsOf(acting, now.dir, holds) : {};
    for (const arm of ARMS) {
      const bend = told[arm];
      if (bend && bend.came.upper > 0) this.arms[arm].show(bend, now);
      else this.arms[arm].hide(now.posed[arm]);
    }
  }
  /** Whether one of them lies over the torso as a raised arm does, and what
   *  lies on the shoulder over that (champion-redesign/over-clothes.ts). */
  get anyRaised() {
    return ARMS.some((arm) => this.arms[arm].isRaised);
  }
  /** From the front, whether only the paw on the reader's left can act. */
  leadsLeft(now: ArmsNow) {
    const free = (arm: Arm) => !now.holds(arm) && !this.arms[arm].carries(now);
    return !free("armR") && free("armL");
  }
  /** How much a costume's lights on this part still show: they go out as the
   *  arm leaves the drawing they lie on; undefined if it isn't bent. */
  lights(part: string): number | undefined {
    if (part !== "armL" && part !== "armR") return undefined;
    const bent = this.arms[part];
    return bent.shown ? Math.max(0, 1 - bent.came / OVER_BY) : undefined;
  }
  destroy() {
    for (const arm of ARMS) this.arms[arm].destroy();
  }
}
