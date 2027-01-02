/**
 * The gold light a new player walks to, on the training match's court: a
 * marked ring with a paw print (bare round an orb), and the light that falls
 * on it. Painted once, behind the loading cover; only their own slow motion
 * after.
 */
import type Phaser from "phaser";
import { addCanvasTexture } from "../canvas-texture";
import { reducedMotion } from "../reduced-motion";

interface Spot {
  x: number;
  y: number;
  r: number;
  /** What lies there: the ring round it has no paw print then. */
  orb?: string;
}
const MARK = "training-mark",
  RING_MARK = "training-ring",
  LIGHT = "training-light";
/** The mark's picture: its size, and its ring's radius in it (px). */
const SIZE = 360,
  RING = 130;
/** The ring's width in the mark's picture (px). */
export const MARK_RING = RING * 2;
/** How far the mark's arrows reach, in its ring's radius. */
export const LIGHT_REACH = (RING + 38) / RING;
const BEAM = { w: 260, h: 340 };
/** Over the floor (-10), under every fighter and shadow. */
const DEPTH = -9;
const FADE_MS = 320;

const GOLD = "#ffd65c",
  PALE = "#fff3c4",
  DEEP = "#c98a12",
  INK = "#3a2608";

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d")! };
}
const disc = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  turn = 0,
) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
};

/** One big pad and four toes, pressed into the ground: lit from above. */
function pawPrint(g: CanvasRenderingContext2D) {
  const pads: [number, number, number, number, number][] = [
    [0, 22, 36, 29, 0],
    [-43, -12, 13, 18, -0.45],
    [-16, -36, 14, 20, -0.12],
    [16, -36, 14, 20, 0.12],
    [43, -12, 13, 18, 0.45],
  ];
  for (const [x, y, rx, ry, turn] of pads) {
    g.fillStyle = INK;
    disc(g, x, y, rx + 4, ry + 4, turn);
    g.fill();
    const fill = g.createLinearGradient(0, y - ry, 0, y + ry);
    fill.addColorStop(0, DEEP);
    fill.addColorStop(0.45, GOLD);
    fill.addColorStop(1, PALE);
    g.fillStyle = fill;
    disc(g, x, y, rx, ry, turn);
    g.fill();
  }
}
/** Four arrowheads outside the ring, pointing in. */
function arrows(g: CanvasRenderingContext2D) {
  for (let i = 0; i < 4; i++) {
    g.save();
    g.rotate((i * Math.PI) / 2 + Math.PI / 4);
    g.beginPath();
    g.moveTo(RING + 12, 0);
    g.lineTo(RING + 38, -17);
    g.lineTo(RING + 31, 0);
    g.lineTo(RING + 38, 17);
    g.closePath();
    g.lineJoin = "round";
    g.lineWidth = 9;
    g.strokeStyle = INK;
    g.stroke();
    g.fillStyle = GOLD;
    g.fill();
    g.restore();
  }
}
export function paintMark(print = true) {
  const { c, g } = canvas(SIZE, SIZE);
  g.translate(SIZE / 2, SIZE / 2);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, RING);
  glow.addColorStop(0, "rgba(255, 236, 160, .62)");
  glow.addColorStop(0.7, "rgba(255, 214, 92, .34)");
  glow.addColorStop(1, "rgba(255, 196, 60, .5)");
  g.fillStyle = glow;
  disc(g, 0, 0, RING, RING);
  g.fill();
  for (const [width, color, r] of [
    [20, INK, RING],
    [12, DEEP, RING],
    [8, GOLD, RING - 1],
  ] as const) {
    g.lineWidth = width;
    g.strokeStyle = color;
    disc(g, 0, 0, r, r);
    g.stroke();
  }
  // The light catches the ring's upper edge.
  g.lineWidth = 4;
  g.strokeStyle = PALE;
  g.lineCap = "round";
  g.beginPath();
  g.arc(0, 0, RING - 1, Math.PI * 1.12, Math.PI * 1.88);
  g.stroke();
  if (print) pawPrint(g);
  arrows(g);
  return c;
}
/** A column of light, soft at its sides, gone at its top. */
function paintLight() {
  const { c, g } = canvas(BEAM.w, BEAM.h);
  const up = g.createLinearGradient(0, BEAM.h, 0, 0);
  up.addColorStop(0, "rgba(255, 226, 130, .62)");
  up.addColorStop(0.5, "rgba(255, 226, 130, .26)");
  up.addColorStop(1, "rgba(255, 226, 130, 0)");
  g.fillStyle = up;
  // Its foot is the ring's near edge: round, as the ring is.
  const foot = BEAM.w / 2;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, BEAM.h - foot);
  g.arc(foot, BEAM.h - foot, foot, Math.PI, 0, true);
  g.lineTo(BEAM.w, 0);
  g.closePath();
  g.fill();
  const sides = g.createLinearGradient(0, 0, BEAM.w, 0);
  sides.addColorStop(0, "rgba(0, 0, 0, 0)");
  sides.addColorStop(0.3, "#000");
  sides.addColorStop(0.7, "#000");
  sides.addColorStop(1, "rgba(0, 0, 0, 0)");
  g.globalCompositeOperation = "destination-in";
  g.fillStyle = sides;
  g.fillRect(0, 0, BEAM.w, BEAM.h);
  return c;
}

export class SpotLight {
  private parts: Phaser.GameObjects.Image[] = [];
  private scene?: Phaser.Scene;
  private lit?: { x: number; y: number };

  /** Lit at `spot`, or fading away once it is gone. */
  show(scene: Phaser.Scene | undefined, spot: Spot | undefined) {
    if (scene && scene !== this.scene) this.paint(scene);
    const { lit } = this;
    if (lit && (lit.x !== spot?.x || lit.y !== spot.y)) this.fade();
    if (spot && scene && !this.lit) this.light(scene, spot);
  }
  /** All of them at once, before the fight: nothing is made in it. */
  private paint(scene: Phaser.Scene) {
    this.scene = scene;
    for (const [key, paint] of [
      [MARK, paintMark],
      [RING_MARK, () => paintMark(false)],
      [LIGHT, paintLight],
    ] as const)
      if (!scene.textures.exists(key))
        addCanvasTexture(scene.textures, key, paint());
  }
  private light(scene: Phaser.Scene, { x, y, r, orb }: Spot) {
    this.lit = { x, y };
    const mark = scene.add
        .image(x, y, orb ? RING_MARK : MARK)
        .setScale(r / RING),
      light = scene.add
        .image(x, y + r, LIGHT)
        .setOrigin(0.5, 1)
        .setScale((r * 2) / BEAM.w);
    this.parts = [mark, light];
    for (const part of this.parts) part.setDepth(DEPTH).setAlpha(0);
    scene.tweens.add({ targets: this.parts, alpha: 1, duration: FADE_MS });
    if (reducedMotion()) return;
    // It breathes: wide and easy, well under once a second.
    scene.tweens.add({
      targets: light,
      alpha: { from: 1, to: 0.6 },
      scaleY: light.scaleY * 1.08,
      delay: FADE_MS,
      duration: 950,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });
  }
  /** Reached: the ring opens as it goes. */
  private fade() {
    const parts = this.parts,
      [mark] = parts,
      tweens = this.scene!.tweens;
    this.parts = [];
    this.lit = undefined;
    tweens.killTweensOf(parts);
    if (!reducedMotion())
      tweens.add({ targets: mark, scale: mark.scale * 1.3, duration: FADE_MS });
    tweens.add({
      targets: parts,
      alpha: 0,
      duration: FADE_MS,
      onComplete: () => parts.forEach((part) => part.destroy()),
    });
  }
  remove() {
    this.scene?.tweens.killTweensOf(this.parts);
    this.parts.forEach((part) => part.destroy());
    this.parts = [];
    this.lit = undefined;
  }
}
