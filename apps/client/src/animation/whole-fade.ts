import type Phaser from "phaser";
import { CanvasSheet } from "./canvas-sheet";
import { FadeSheet } from "./fade-sheet";

type Container = Phaser.GameObjects.Container;
type Camera = Phaser.Cameras.Scene2D.Camera;
type WebGL = Phaser.Renderer.WebGL.WebGLRenderer;
type Canvas = Phaser.Renderer.Canvas.CanvasRenderer;
/** Phaser's own drawing of a container (private in its types). */
type Drawn = Container & {
  renderWebGL(renderer: WebGL, root: Container, camera: Camera): void;
  renderCanvas(renderer: Canvas, root: Container, camera: Camera): void;
};

const fading = (root: Container) => root.alpha > 0 && root.alpha < 1;

/** Draws `root` at full strength, whatever its own is. */
function atFull(root: Container, draw: () => void) {
  const { alpha } = root;
  root.alpha = 1;
  draw();
  root.alpha = alpha;
}

/**
 * Makes a figure fade as one picture. Phaser gives a container's alpha to
 * each of its children, and a figure is some twenty of them one over
 * another: at half strength the body showed through the arm and the flag
 * through the helmet. While its alpha is under 1 the whole figure is drawn
 * on a sheet at full strength, and the sheet at the figure's alpha. At full
 * strength nothing changes.
 *
 * A fight (WebGL) draws all its fading figures on one sheet, before the
 * frame (fade-sheet.ts); a stage's canvas draws its one on a sheet of its own.
 */
export function fadeWhole(scene: Phaser.Scene, root: Container) {
  const own = root as Drawn,
    renderer = scene.sys?.game?.renderer;
  if (!renderer) return;
  if ("gl" in renderer) {
    const draw = own.renderWebGL,
      sheet = FadeSheet.of(renderer);
    sheet.add(root, (camera) =>
      atFull(root, () => draw.call(root, renderer, root, camera)),
    );
    own.renderWebGL = (renderer, src, camera) => {
      if (!fading(root) || !sheet.lay(root))
        draw.call(root, renderer, src, camera);
    };
    return;
  }
  const draw = own.renderCanvas;
  let sheet: CanvasSheet | undefined;
  const drop = () => {
    sheet?.clear();
    sheet = undefined;
  };
  root.once("destroy", drop);
  own.renderCanvas = (renderer, src, camera) => {
    if (!fading(root)) {
      drop();
      return draw.call(root, renderer, src, camera);
    }
    sheet ??= new CanvasSheet();
    sheet.open(renderer);
    atFull(root, () => draw.call(root, renderer, src, camera));
    sheet.close(renderer, root.alpha);
  };
}
