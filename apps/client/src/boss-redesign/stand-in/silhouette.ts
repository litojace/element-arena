// While a boss's picture is on its way, its shadow and a plain shape show
// where it is and how large; once the picture is there, the boss fades in over
// them and they fade out.
import type Phaser from "phaser";
import { pageReady } from "../kit/page";
import type { BossDesigns } from "../registry";
import { redesignOutline, type Outline } from "./outline";

/** The body the shape stands in for, this frame. */
export interface StandInBody {
  boss: keyof BossDesigns;
  /** Which of its bodies (the twins). */
  body?: number;
  /** Its place on the floor, in the rig's root. */
  x: number;
  y: number;
  core: { y: number };
  /** 0 the camera, then an eighth of a turn each to its right. */
  facing: number;
  /** Its shade on the floor, if the battle says; else as wide as its shape. */
  shade?: { y: number; w: number; h: number; alpha: number };
  /** How much of the body shows (0–1). */
  alpha?: number;
}
interface StandIn {
  shade: Phaser.GameObjects.Graphics;
  shape: Phaser.GameObjects.Graphics;
  outline: Outline;
  /** The scene's clock when the picture landed. */
  landed?: number;
}
const INK = 0x1b2745,
  RIM = 0xe9f1ff,
  /** How long the boss takes to come in, and how much later its shape is gone. */
  FADE_MS = 300,
  LINGER_MS = 200;
const shown = new WeakMap<Phaser.GameObjects.Container, StandIn>();
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Call each frame a redesigned rig is drawn, after its images are placed. */
export function standIn(
  root: Phaser.GameObjects.Container,
  pageKey: string,
  body: StandInBody,
) {
  let it = shown.get(root);
  const ready = pageReady(root.scene, pageKey);
  if (!it) {
    if (ready) return;
    it = createStandIn(root, body);
    if (!it) return;
  }
  const now = root.scene.time.now;
  if (ready) it.landed ??= now;
  const since = it.landed === undefined ? -1 : now - it.landed;
  if (since >= FADE_MS + LINGER_MS) {
    fadeBoss(root, 1);
    it.shade.destroy();
    it.shape.destroy();
    shown.delete(root);
    return;
  }
  fadeBoss(root, clamp(since / FADE_MS));
  place(it, body, 1 - clamp((since - LINGER_MS) / FADE_MS));
}
/** The boss's own images: every layer of its rig but the drawn ones. */
function fadeBoss(root: Phaser.GameObjects.Container, alpha: number) {
  for (const layer of root.list)
    if (layer.type === "Container")
      (layer as Phaser.GameObjects.Container).setAlpha(alpha);
}
function place(it: StandIn, body: StandInBody, seen: number) {
  const alpha = seen * (body.alpha ?? 1),
    // Its pose lifts, drops or sinks its weak point: the shape goes with it.
    lift = body.core.y - body.y - it.outline.core[1];
  it.shade.setPosition(body.x, body.y).setAlpha(alpha);
  it.shape
    .setPosition(body.x, body.y + lift)
    .setScale(body.facing > 4 ? -1 : 1, 1)
    .setAlpha(alpha);
}
function createStandIn(
  root: Phaser.GameObjects.Container,
  { boss, body = 0, shade }: StandInBody,
): StandIn | undefined {
  const outline = redesignOutline(boss)?.[body];
  if (!outline) return undefined;
  const { scene } = root,
    it = {
      outline,
      shade: scene.add.graphics().setName("boss-stand-in-shade"),
      shape: scene.add.graphics().setName("boss-stand-in"),
    };
  drawShade(it.shade, shade ?? shadeUnder(outline));
  drawShape(it.shape, outline);
  root.addAt([it.shade, it.shape], 0);
  shown.set(root, it);
  return it;
}
function shadeUnder({ points }: Outline) {
  const xs = points.filter((_, i) => i % 2 === 0),
    ys = points.filter((_, i) => i % 2 === 1),
    w = Math.max(...xs) - Math.min(...xs);
  return { y: Math.max(...ys) - w * 0.08, w, h: w * 0.3, alpha: 0.33 };
}
const drawShade = (
  g: Phaser.GameObjects.Graphics,
  { y, w, h, alpha }: NonNullable<StandInBody["shade"]>,
) => g.fillStyle(0x030a18, alpha).fillEllipse(0, y, w, h);
function drawShape(g: Phaser.GameObjects.Graphics, { points }: Outline) {
  g.beginPath().moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
  // A pale rim keeps it seen on a dark floor.
  g.closePath()
    .fillStyle(INK, 0.72)
    .fillPath()
    .lineStyle(3, RIM, 0.85)
    .strokePath();
}
