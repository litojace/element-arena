/**
 * Paints the still picture of each pose a comic shows, off the screen: one
 * figure at a time on a canvas of its own, cut out of it (cut-out.ts). The
 * rig game's canvas is left alone, so a panel can play while the pages after
 * it are painted.
 */
import type PhaserLib from "phaser";
import {
  hasMoreOn,
  holdStill,
  inOwnLook,
  poseKey,
  uniquePoses,
  type PaintedPose,
  type PoseOrder,
} from "./comic-actors";
import { roomOf } from "./cast";
import { OWN_LOOK_ZOOM, type CastArt } from "./cast-art";
import type { RigPart } from "./cast/guest";
import { cutOut } from "./cut-out";
import { sizedBox } from "./figure-size";
import type { Pace } from "./pace";

/** A pose whose still didn't come out, by its key (poseKey). */
export class PoseUnpainted extends Error {
  constructor(
    readonly pose: string,
    cause: unknown,
  ) {
    const why = cause instanceof Error ? cause.message : String(cause);
    super(`still-painter: ${pose}: ${why}`, { cause });
  }
}

/** Phaser draws a camera marked so on `context`, not on the game's canvas
 *  (CanvasRenderer.render). */
interface OffScreenCamera extends PhaserLib.Cameras.Scene2D.Camera {
  renderToTexture: true;
  context: CanvasRenderingContext2D;
}

/** Runs `draw` with a figure's `parts` drawn from all their pixels, as they
 *  were painted: a panel that plays shrinks them (RigPart.setShare). `edged`:
 *  the figure has its pen edge, which is in its parts. */
export type AtFullSize = (
  parts: readonly RigPart[],
  edged: boolean,
  draw: () => void,
) => void;

export class StillPainter {
  private readonly canvas = document.createElement("canvas");
  /** The own looks figures are measured by, painted so far. */
  private readonly own = new Map<string, PaintedPose>();

  constructor(
    private readonly Phaser: typeof PhaserLib,
    private readonly game: PhaserLib.Game,
    private readonly scene: PhaserLib.Scene,
    private readonly art: CastArt,
    private readonly atFullSize: AtFullSize,
  ) {}

  /** The stills of `orders` (their art is loaded), by their keys; throws
   *  PoseUnpainted. */
  async paint(
    orders: readonly PoseOrder[],
    pace: Pace,
  ): Promise<Map<string, PaintedPose>> {
    const { own, art, canvas } = this;
    const stills = new Map<string, PaintedPose>();
    for (const o of uniquePoses(orders.filter(hasMoreOn).map(inOwnLook)))
      if (!own.has(poseKey(o)))
        own.set(poseKey(o), await this.paintOne(o, OWN_LOOK_ZOOM, pace));
    for (const o of orders) {
      const still = await this.paintOne(o, art.sizes.get(o.who)!, pace);
      if (hasMoreOn(o)) {
        const { figure, stance } = own.get(poseKey(inOwnLook(o)))!;
        Object.assign(still, { figure, stance });
      }
      stills.set(poseKey(o), still);
      art.parts.drawn(o, still);
    }
    canvas.width = canvas.height = 0;
    return stills;
  }

  /** One pose's picture, painted `zoom` px a rig unit. */
  private async paintOne(
    order: PoseOrder,
    zoom: number,
    pace: Pace,
  ): Promise<PaintedPose> {
    await pace.pause();
    const { canvas } = this;
    const room = roomOf(order);
    // (Setting a canvas's size also clears it.)
    canvas.width = (room.left + room.right) * zoom;
    canvas.height = (room.top + room.bottom) * zoom;
    // Its rig comes and goes before the panel that plays draws again.
    const playing = new Set(this.scene.children.list);
    const rig = this.art.rig(order, 0);
    try {
      this.atFullSize(rig.parts ?? [], !!order.edged, () => {
        holdStill(rig, order, room.left, room.top);
        this.draw((thing) => !playing.has(thing), zoom);
      });
    } finally {
      rig.destroy();
    }
    try {
      const cut = cutOut(canvas, room, zoom);
      return { ...cut, figure: sizedBox(cut.figure, order) };
    } catch (error) {
      throw new PoseUnpainted(poseKey(order), error);
    }
  }

  /** Draw what is in the scene and `wanted` on the canvas, as the game draws
   *  a frame (Phaser.Scenes.Systems.render). */
  private draw(
    wanted: (thing: PhaserLib.GameObjects.GameObject) => boolean,
    zoom: number,
  ) {
    const { canvas, scene, Phaser } = this;
    const renderer = this.game
      .renderer as PhaserLib.Renderer.Canvas.CanvasRenderer;
    const context = canvas.getContext("2d");
    if (!context)
      throw new Error(
        `still-painter: no 2D context for ${canvas.width}×${canvas.height} px`,
      );
    const camera = new Phaser.Cameras.Scene2D.Camera(
      0,
      0,
      canvas.width,
      canvas.height,
    ) as OffScreenCamera;
    camera.setScene(scene, false);
    camera.setZoom(zoom).setOrigin(0, 0).setScroll(0, 0);
    camera.setRoundPixels(scene.cameras.main.roundPixels);
    Object.assign(camera, { renderToTexture: true, context });
    (camera as unknown as { preRender(): void }).preRender();
    scene.children.depthSort();
    // (The guests put their pieces in place on it.)
    scene.events.emit(Phaser.Scenes.Events.PRE_RENDER, renderer);
    const things = scene.children.list.filter(
      (thing) => wanted(thing) && thing.willRender(camera),
    );
    renderer.render(scene, things, camera);
    camera.destroy();
  }
}
