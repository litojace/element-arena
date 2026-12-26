import type Phaser from "phaser";
import { battleCurves } from "../battle-curves";
import { sceneDensityFor, type LobbyPad } from "../shop-preview-layout";
import {
  roomFor,
  sceneView,
  shownPast,
  widerRoom,
  type SceneView,
  type StageRoom,
} from "./stage-room";
import { viewportSize } from "../viewport-size";

/**
 * The canvas a worn entrance or victory plays on in the Lobby, behind the
 * fighter's own and only while it draws.
 *
 * A wide scene (Skyfall, Nova) needs two to three times the canvas a
 * standing fighter does. The fighter's canvas used to have that room for as
 * long as the piece was worn, and drew everything coarser to pay for it: a
 * fighter wearing Nova stood at 0.63 canvas pixels a screen pixel on a 13"
 * iPad (22 Dec 2026). Growing it for the scene alone kept the fighter sharp
 * but drew the whole scene that finely too, at up to twice the cost a frame.
 *
 * So the fighter keeps one canvas, its own size, that a scene never touches:
 * nothing about it can blink, move or change its sharpness. The scene is
 * drawn as finely as it always was on a second one, which holds what lies
 * behind the fighter. What a scene throws in front of it (the near half of
 * its floor) is on the fighter's canvas, over the fighter; the part of that
 * past the fighter's canvas is drawn here, where no fighter stands
 * (docs/network-performance.md, section 34).
 */

/** Where a rig draws the scene it wears (FighterRig.worn). */
export interface SceneLayers {
  /** Behind the fighter: shown by the scene's canvas alone. */
  behind: Phaser.GameObjects.Graphics;
  /** In front of it: on the fighter's canvas, and here past its edges. */
  front: Phaser.GameObjects.Graphics;
}
/** The fighter's canvas as it stands on the stage. */
export interface FighterCanvas {
  host: HTMLElement;
  element: HTMLElement;
  /** Its box (CSS px), and CSS px a framing pixel. */
  box: { width: number; height: number };
  unit: number;
  framing: { x: number; cameraY: number };
  /** The room it has around the framing, and the one the scene needs. */
  held: LobbyPad;
  scene: LobbyPad;
  /** The screen's density. */
  density: number;
  /** The Lobby's camera may step back while this scene plays
   *  (lobby/scene-framing.ts). */
  camera: boolean;
}
/** Phaser's own canvas drawing of a Graphics (private in its types). */
type Drawn = Phaser.GameObjects.Graphics & {
  commandBuffer: unknown[];
  renderCanvas(
    renderer: Phaser.Renderer.Canvas.CanvasRenderer,
    source: Phaser.GameObjects.Graphics,
    camera: Phaser.Cameras.Scene2D.Camera,
    parent: null,
    context: CanvasRenderingContext2D,
    clip: boolean,
  ): void;
};
const hasInk = (g: Phaser.GameObjects.Graphics) =>
  (g as Drawn).commandBuffer.length > 0;

export class SceneCanvas {
  readonly layers: SceneLayers;
  private canvas?: HTMLCanvasElement;
  /** The canvas's place on the stage: a box like the fighter's own, under
   *  everyone's (lobby.css). */
  private place?: HTMLElement;
  private room?: StageRoom;

  /** `camera`: one of its own, not the scene's. `depth`: over the fighter's
   *  own front effects (animation/rig-depth.ts). */
  constructor(
    private scene: Phaser.Scene,
    private camera: Phaser.Cameras.Scene2D.Camera,
    depth: number,
  ) {
    this.layers = {
      behind: battleCurves(scene.make.graphics({}, false)),
      front: battleCurves(scene.add.graphics()).setDepth(depth),
    };
    camera.setScene(scene);
    scene.events.once("destroy", () => {
      this.clear();
      this.layers.behind.destroy();
      camera.destroy();
    });
  }

  /**
   * Show what the rig drew on the layers in this frame. `playing`: the scene
   * is still on, so its canvas stays through a frame without ink.
   */
  show(fighter: FighterCanvas, playing: boolean) {
    const { behind, front } = this.layers,
      ink = hasInk(behind) || hasInk(front);
    if (!ink && !playing) return this.clear();
    if (!ink && !this.canvas) return;
    const canvas = this.placed(fighter),
      view = this.fit(canvas, fighter),
      context = canvas.getContext("2d");
    if (!context) {
      console.warn(
        `scene-canvas: no 2D context for a ${view.width}×${view.height} scene; it doesn't show`,
      );
      return;
    }
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = 1;
    context.clearRect(0, 0, canvas.width, canvas.height);
    // As the fighter's canvas strokes (animation/canvas-corners.ts).
    context.lineJoin = "round";
    this.camera.setSize(view.width, view.height);
    this.camera.setZoom(view.zoom).centerOn(view.centerX, view.centerY);
    (this.camera as unknown as { preRender(): void }).preRender();
    this.draw(behind, context);
    if (!hasInk(front)) return;
    const { held } = view;
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.beginPath();
    context.rect(0, 0, canvas.width, canvas.height);
    context.rect(held.x, held.y, held.width, held.height);
    context.clip("evenodd");
    this.draw(front, context);
    context.restore();
  }

  /** The scene is over, or its stage went: let its pixels go. */
  clear() {
    this.room = undefined;
    if (!this.canvas) return;
    this.place?.remove();
    this.place = undefined;
    this.canvas.width = this.canvas.height = 0;
    this.canvas = undefined;
  }

  /**
   * The canvas on this stage, beside the fighter's box, not in it: there it
   * would lie as high as the fighter does and cover whoever stands before
   * them in a party's row.
   */
  private placed({ host, held }: FighterCanvas) {
    if (!this.canvas || !this.place) {
      this.canvas = document.createElement("canvas");
      this.canvas.className = "stage-scene";
      this.canvas.setAttribute("aria-hidden", "true");
      this.place = document.createElement("div");
      this.place.className = "stage-scene-place";
      this.place.append(this.canvas);
    }
    const figure = host.parentElement;
    if (figure && this.place.parentElement !== figure)
      figure.append(this.place);
    // The room the fighter's canvas has, as on its own box (shop-preview.ts).
    this.canvas.style.setProperty("--pad-x", `${held.x}`);
    this.canvas.style.setProperty("--pad-top", `${held.top}`);
    this.canvas.style.setProperty("--pad-bottom", `${held.bottom}`);
    return this.canvas;
  }

  /** Its box and pixels for the room the scene has now. */
  private fit(canvas: HTMLCanvasElement, fighter: FighterCanvas): SceneView {
    const { box, framing, unit, held, scene, camera } = fighter,
      room = widerRoom(
        this.room,
        roomFor(
          scene,
          held,
          unit,
          shownPast(
            fighter.element.getBoundingClientRect(),
            box.width,
            viewportSize(),
          ),
          camera,
        ),
      ),
      view = sceneView(
        box,
        framing,
        unit,
        sceneDensityFor(scene, unit, fighter.density),
        room,
      );
    this.room = room;
    for (const side of ["left", "right", "top", "bottom"] as const)
      canvas.style.setProperty(`--room-${side}`, `${room[side]}px`);
    if (canvas.width !== view.width) canvas.width = view.width;
    if (canvas.height !== view.height) canvas.height = view.height;
    return view;
  }

  private draw(
    g: Phaser.GameObjects.Graphics,
    context: CanvasRenderingContext2D,
  ) {
    (g as Drawn).renderCanvas(
      this.scene.sys.renderer as Phaser.Renderer.Canvas.CanvasRenderer,
      g,
      this.camera,
      null,
      context,
      false,
    );
  }
}
