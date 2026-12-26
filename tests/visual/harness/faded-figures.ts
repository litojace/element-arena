// Figures at any strength on a plain floor, drawn by the real rig: what
// whole-fade.spec.ts reads the pixels of.
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { FighterRig } from "../../../apps/client/src/animation/rig";
import {
  rigAssets,
  skinSuffix,
} from "../../../apps/client/src/animation/assets";
import type { SkinLook } from "../../../apps/client/src/creature-design";

export interface Figure {
  id: CharacterId;
  skin?: SkinLook;
  x: number;
  y: number;
  /** Where it looks (radians). */
  angle?: number;
}
const WIDTH = 800,
  HEIGHT = 460,
  /** One moment for every picture, so that only the strength differs. */
  NOW = 5000;

/** The figures on `floor` (0xrrggbb), seen by a camera zoomed `zoom` times. */
export async function fadedFigures(
  figures: Figure[],
  {
    canvas = false,
    floor = 0xffffff,
    zoom = 1,
  }: { canvas?: boolean; floor?: number; zoom?: number } = {},
) {
  const sets = figures.map(({ id, skin }) => rigAssets(id, skin));
  let rigs: FighterRig[] = [];
  const game = await new Promise<Phaser.Game>((resolve) => {
    const made = new Phaser.Game({
      type: canvas ? Phaser.CANVAS : Phaser.WEBGL,
      width: WIDTH,
      height: HEIGHT,
      backgroundColor: floor,
      banner: false,
      audio: { noAudio: true },
      render: { preserveDrawingBuffer: true },
      scene: {
        preload(this: Phaser.Scene) {
          for (const a of sets.flat())
            this.load.svg(a.key, a.url, { width: a.width, height: a.height });
        },
        create(this: Phaser.Scene) {
          this.cameras.main.setZoom(zoom);
          rigs = figures.map(({ id }, i) => {
            const rig = new FighterRig(this, id, sets[i]);
            rig.root.setScale(1.4);
            return rig;
          });
          resolve(made);
        },
      },
    });
  });
  game.loop.sleep();
  return {
    game,
    suffixes: figures.map(({ id, skin }) => skinSuffix(id, skin ?? null)),
    /** The picture's pixels (RGBA, by row) with each figure at its strength. */
    pixels(strengths: number[]): number[] {
      rigs.forEach((rig, i) => {
        const { id, skin, x, y, angle = Math.PI / 2 } = figures[i];
        rig.setVisible(strengths[i] > 0);
        rig.render(
          {
            hp: CHARACTERS[id].health,
            speed: 0,
            angle,
            dash: false,
            jump: false,
            skin: skin ?? null,
          },
          x,
          y,
          NOW,
          strengths[i],
          true,
        );
      });
      // Its effects (wisps, floor rings) keep a strength of their own.
      for (const o of rigs[0].root.scene.children.list)
        if (o instanceof Phaser.GameObjects.Graphics) o.setVisible(false);
      game.step(NOW, 0);
      const sheet = document.createElement("canvas");
      Object.assign(sheet, { width: WIDTH, height: HEIGHT });
      const ink = sheet.getContext("2d", { willReadFrequently: true })!;
      ink.drawImage(game.canvas, 0, 0);
      return Array.from(ink.getImageData(0, 0, WIDTH, HEIGHT).data);
    },
    /** The graphics card's complaint since the last time it was asked (0: none). */
    glError() {
      const { gl } = game.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
      return gl ? gl.getError() : 0;
    },
    destroy: () => game.destroy(true),
  };
}
