/**
 * The premiere's sheep in the comic's rig game: its pieces (sheep-art.ts)
 * painted once to pixels, its head posed by sheep-pose.ts.
 */
import { pictureReady } from "../../../art/picture-ready";
import type Phaser from "phaser";
import { gazeShift } from "../../../art/story-faces";
import { addCanvasTexture } from "../../../canvas-texture";
import { drawAtShare } from "../../../animation/shrunk-texture";
import { canvasOf } from "../scenery/picture-canvas";
import type { ComicRig, RigFrame, RigMaker, RigPart } from "./guest";
import {
  HEAD_VIEWS,
  OPEN,
  PUPIL_REACH,
  SHEEP_FACES,
  pieceSvg,
  sheepPieces,
  type HeadView,
  type PieceName,
  type SheepPiece,
} from "./sheep-art";
import { isOpen } from "./sheep/eyes";
import {
  bellAt,
  cordBehind,
  faceFor,
  headFor,
  towards,
  type HeadPose,
} from "./sheep-pose";
import { TriggeredMove } from "./triggered-move";

/** Px a unit it is painted at, unless its comic asks for more (sharpness.ts):
 *  near us it is about a third of the panel. */
const PAINT = 4;
/** How far its wool swells as it breathes, and how long a breath is. */
const BREATH = { by: 0.012, ms: 3400 };
/** How its jaw and head go as it chews, and as it sings. */
const CHEW = { by: 1.1, ms: 620 },
  SWAY = { by: 4, ms: 900 };
/** How high it starts (a "hurt" or "jump" trigger), units. */
const START = 5;

interface Painted {
  /** Px a unit. */
  res: number;
  pieces: Record<PieceName, { piece: SheepPiece; canvas: HTMLCanvasElement }>;
}

async function paint(name: PieceName, piece: SheepPiece, res: number) {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(pieceSvg(piece, res))}`;
  try {
    await pictureReady(image);
  } catch (cause) {
    throw new Error(`sheep-rig: its ${name} didn't paint`, { cause });
  }
  return { piece, canvas: canvasOf(image) };
}
let painting: { res: number; done: Promise<Painted> } | undefined;
/** (Both sheep are one drawing: painted once.) */
function paintAll(res: number) {
  if (painting?.res !== res) painting = { res, done: paintPieces(res) };
  return painting.done;
}
async function paintPieces(res: number): Promise<Painted> {
  const pieces = await Promise.all(
    Object.entries(sheepPieces()).map(
      async ([name, piece]) =>
        [name, await paint(name as PieceName, piece, res)] as const,
    ),
  );
  return { res, pieces: Object.fromEntries(pieces) as Painted["pieces"] };
}

class SheepRig implements ComicRig {
  readonly parts: RigPart[] = [];
  lift = 0;
  private readonly root: Phaser.GameObjects.Container;
  private readonly head: Phaser.GameObjects.Container;
  private readonly images = {} as Record<PieceName, Phaser.GameObjects.Image>;
  private readonly move = new TriggeredMove();
  private pose?: HeadPose;
  private last = 0;
  /** So that no two of a panel blink at once, ms. */
  private readonly phase: number;

  constructor(
    scene: Phaser.Scene,
    depth: number,
    private readonly chest: "left" | "right",
    private readonly painted: Painted,
  ) {
    const { res, pieces } = painted;
    this.root = scene.add.container(0, 0).setDepth(depth);
    this.phase = depth * 97;
    this.head = scene.add.container(0, 0);
    const image = (name: PieceName) => {
      const { piece, canvas } = pieces[name];
      const key = `comic-sheep-${name}@${res}`;
      if (!scene.textures.exists(key))
        addCanvasTexture(scene.textures, key, canvas);
      this.parts.push({
        key,
        painted: res,
        setShare: (share) =>
          drawAtShare(
            scene.textures.get(key),
            { image: canvas, width: canvas.width, height: canvas.height },
            share,
          ),
      });
      return (this.images[name] = scene.add
        .image(piece.x, piece.y, key)
        .setOrigin(0, 0)
        .setScale(1 / res));
    };
    this.root.add([
      image("legs"),
      image("neck"),
      image("body"),
      image("bell"),
      image("cord-lock"),
      this.head,
    ]);
    for (const view of HEAD_VIEWS) {
      for (const face of SHEEP_FACES) this.head.add(image(`${view}-${face}`));
      this.head.add(image(`${view}-irises`));
      for (const face of OPEN) this.head.add(image(`${view}-${face}-lids`));
    }
  }
  trigger(...[move, now, ms]: Parameters<ComicRig["trigger"]>) {
    this.move.play(move, now, ms);
  }
  render(
    { order, held, mood, gaze, ms, asleep = false }: RigFrame,
    x: number,
    y: number,
    now: number,
    scale: number,
    alpha: number,
  ) {
    const side = this.chest === "right" ? 1 : -1;
    const to = headFor(held, order.facing, this.chest);
    // A still, and its first frame, hold the pose; then it moves into it.
    const still = ms === undefined || !this.pose;
    this.pose = still ? to : towards(this.pose!, to, now - this.last);
    this.last = now;
    const { move, k } = this.move.at(now, held);
    const starts = move === "hurt" || move === "jump";
    this.lift = starts ? START * Math.sin(Math.PI * k) : 0;
    this.placeHead(this.pose, held, still ? 0 : now);
    const breath = Math.sin((now / BREATH.ms) * Math.PI * 2) * BREATH.by;
    const { body } = this.images;
    body.setScale(
      (1 - breath / 2) / this.painted.res,
      (1 + breath) / this.painted.res,
    );
    const face = faceFor(held, mood, asleep, now + this.phase);
    this.showFace(face, gazeShift(gaze), side);
    this.root
      .setPosition(x, y - this.lift * scale)
      .setScale(scale * side, scale)
      .setAlpha(alpha);
  }
  private placeHead(pose: HeadPose, held: RigFrame["held"], now: number) {
    const wave = ({ by, ms }: { by: number; ms: number }) =>
      by * Math.sin((now / ms) * Math.PI * 2);
    const bob = held === "sit" ? wave(CHEW) : 0,
      sway = held === "victory" ? wave(SWAY) : 0;
    // Narrower as it goes by the middle of a turn.
    const mid = 1 - 2 * Math.abs(Math.abs(pose.turn) - 0.5);
    this.head
      .setPosition(pose.x, pose.y + bob)
      .setAngle(pose.tilt + sway)
      .setScale((pose.turn < -0.5 ? -1 : 1) * (1 - 0.16 * mid), 1);
    // Its neck reaches from its chest to its head.
    const { neck, bell } = this.images;
    const nx = (16 + pose.x - 3) / 2,
      ny = (-38 + pose.y + bob + 3) / 2;
    neck.setPosition(nx - neck.displayWidth / 2, ny - neck.displayHeight / 2);
    const hangs = bellAt(pose);
    bell.setPosition(hangs.x + BELL.x, hangs.y + bob + BELL.y);
    // Head down, its cord comes round its neck from behind its chest.
    const behind = cordBehind(pose);
    if (behind) this.root.moveBelow(bell, this.images.body);
    else this.root.moveAbove(bell, this.images.body);
    this.images["cord-lock"]
      .setVisible(!behind)
      .setPosition(hangs.x + CORD_LOCK.x, hangs.y + bob + CORD_LOCK.y);
  }
  private get view(): HeadView {
    return Math.abs(this.pose!.turn) > 0.5 ? "side" : "front";
  }
  private showFace(
    face: (typeof SHEEP_FACES)[number],
    look: { x: number; y: number } | undefined,
    side: number,
  ) {
    const open = isOpen(face);
    for (const view of HEAD_VIEWS) {
      const shown = view === this.view;
      for (const f of SHEEP_FACES)
        this.images[`${view}-${f}`].setVisible(shown && f === face);
      for (const f of OPEN)
        this.images[`${view}-${f}-lids`].setVisible(shown && f === face);
      const irises = this.images[`${view}-irises`].setVisible(shown && open);
      // (As the reader sees it, whichever way body and head are turned.)
      const flip = side * Math.sign(this.head.scaleX);
      const { x, y } = look ?? { x: 0, y: 0 };
      irises.setPosition(
        IRISES_AT.x + clampShare(x) * PUPIL_REACH.x * flip,
        IRISES_AT.y + clampShare(y) * PUPIL_REACH.y,
      );
    }
  }
  destroy() {
    this.root.destroy(true);
  }
}
/** Where the irises lie round the head's joint, looking ahead. */
const IRISES_AT = (({ x, y }) => ({ x, y }))(sheepPieces()["side-irises"]);
const { bell: BELL, "cord-lock": CORD_LOCK } = sheepPieces();

/** A champion's look (about a quarter of its eye) as all the way of ours. */
const clampShare = (v: number) => Math.max(-1, Math.min(1, v / 0.24));

export async function prepareSheep(
  chest: "left" | "right",
  sharp = PAINT,
): Promise<RigMaker> {
  const painted = await paintAll(Math.max(PAINT, sharp));
  return (scene, depth) => new SheepRig(scene, depth, chest, painted);
}
