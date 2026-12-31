/**
 * Paints the still picture of each pose a comic shows, off the screen: many
 * figures side by side on a sheet of its own (still-sheet.ts), each cut out
 * of it (cut-out.ts). The rig game's canvas is left alone, so a panel can
 * play while the pages after it are painted.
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
import type { ComicRig } from "./cast/guest";
import { cutOut } from "./cut-out";
import type { Pace } from "./pace";
import { layOutStills, splitSheets } from "./still-sheet";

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
interface SheetCamera extends PhaserLib.Cameras.Scene2D.Camera {
  renderToTexture: true;
  context: CanvasRenderingContext2D;
}

/** Runs `draw` with these figures' parts drawn from all their pixels, as
 *  they were painted: a panel that plays shrinks them (RigPart.setShare). */
export type AtFullSize = (
  figures: readonly { rig: ComicRig; edged: boolean }[],
  draw: () => void,
) => void;

export class StillPainter {
  private readonly sheet = document.createElement("canvas");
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
    const { own } = this;
    const { sizes } = this.art;
    const stills = new Map<string, PaintedPose>();
    const ownLooks = uniquePoses(orders.filter(hasMoreOn).map(inOwnLook));
    await this.paintSheets(
      ownLooks.filter((o) => !own.has(poseKey(o))),
      OWN_LOOK_ZOOM,
      own,
      pace,
    );
    // Those painted the same size, together. One look's figures share its art,
    // and an edge is in the art: those with one, in sheets of their own.
    for (const size of new Set(sizes.values()))
      for (const edged of [undefined, true])
        await this.paintSheets(
          orders.filter((o) => sizes.get(o.who) === size && o.edged === edged),
          size,
          stills,
          pace,
        );
    for (const o of orders)
      if (hasMoreOn(o)) {
        const { figure, stance } = own.get(poseKey(inOwnLook(o)))!;
        Object.assign(stills.get(poseKey(o))!, { figure, stance });
      }
    this.sheet.width = this.sheet.height = 0;
    return stills;
  }

  /** Poses painted `zoom` px a rig unit, `into` by their keys: a sheet at a
   *  time, or, behind what plays, a pose at a time. */
  private async paintSheets(
    orders: readonly PoseOrder[],
    zoom: number,
    into: Map<string, PaintedPose>,
    pace: Pace,
  ) {
    for (const sheet of splitSheets(orders, roomOf, zoom))
      for (let i = 0, n = 0; i < sheet.length; i += n) {
        await pace.pause();
        n = pace.waitedFor ? sheet.length : 1;
        await this.paintSheet(sheet.slice(i, i + n), zoom, into, pace);
      }
  }

  /** One sheet of poses, drawn at once: each one's picture by its key. */
  private async paintSheet(
    orders: readonly PoseOrder[],
    zoom: number,
    into: Map<string, PaintedPose>,
    pace: Pace,
  ) {
    const { cells, width, height } = layOutStills(orders.map(roomOf));
    // (Setting a canvas's size also clears it.)
    this.sheet.width = width * zoom;
    this.sheet.height = height * zoom;
    // Their rigs come and go before the panel that plays draws again.
    this.withRigs(orders, (rigs, things) => {
      orders.forEach((o, i) => {
        const { x, y, left, top } = cells[i];
        holdStill(rigs[i], o, x + left, y + top);
      });
      this.draw(things(), zoom);
    });
    for (const [i, o] of orders.entries()) {
      await pace.pause();
      try {
        into.set(poseKey(o), cutOut(this.sheet, cells[i], zoom));
      } catch (error) {
        throw new PoseUnpainted(poseKey(o), error);
      }
    }
  }

  /** Runs `work` with a rig for each of `orders`, and the way to what they
   *  have put in the scene, back to front; then they go. */
  private withRigs(
    orders: readonly PoseOrder[],
    work: (
      rigs: readonly ComicRig[],
      things: () => PhaserLib.GameObjects.GameObject[],
    ) => void,
  ) {
    const { children } = this.scene;
    const playing = new Set(children.list);
    const rigs = orders.map((o, i) => this.art.rig(o, i));
    const things = () => {
      children.depthSort();
      // (As before each frame: the guests put their pieces in place on it.)
      this.scene.events.emit(
        this.Phaser.Scenes.Events.PRE_RENDER,
        this.game.renderer,
      );
      return children.list.filter((thing) => !playing.has(thing));
    };
    try {
      this.atFullSize(
        orders.map((o, i) => ({ rig: rigs[i], edged: !!o.edged })),
        () => work(rigs, things),
      );
    } finally {
      for (const rig of rigs) rig.destroy();
    }
  }

  /** Draw `things` on the sheet, as the game draws them on its canvas. */
  private draw(things: PhaserLib.GameObjects.GameObject[], zoom: number) {
    const { sheet, scene } = this;
    const context = sheet.getContext("2d");
    if (!context)
      throw new Error(
        `still-painter: no 2D context for ${sheet.width}×${sheet.height} px`,
      );
    const camera = new this.Phaser.Cameras.Scene2D.Camera(
      0,
      0,
      sheet.width,
      sheet.height,
    ) as SheetCamera;
    camera.setScene(scene, false);
    camera.setZoom(zoom).setOrigin(0, 0).setScroll(0, 0);
    camera.setRoundPixels(scene.cameras.main.roundPixels);
    Object.assign(camera, { renderToTexture: true, context });
    (camera as unknown as { preRender(): void }).preRender();
    const { renderer } = this.game;
    (renderer as PhaserLib.Renderer.Canvas.CanvasRenderer).render(
      scene,
      things.filter((thing) => thing.willRender(camera)),
      camera,
    );
    camera.destroy();
  }
}
