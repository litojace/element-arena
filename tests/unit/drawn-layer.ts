import { afterAll, beforeAll } from "vitest";
import { COMMAND } from "../../apps/client/src/graphics-list/commands";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import { setStillCutter } from "../../apps/client/src/graphics-list/stills";
import { TransformMatrix, phaserLib, pipeline } from "./phaser-pipeline";

const draw = commandDrawer(phaserLib);
beforeAll(() => setStillCutter(phaserLib, draw));
afterAll(() => setStillCutter(phaserLib));

/**
 * A layer the game's own renderer reads, for a unit test: `corners` are those
 * of every triangle it then draws, with how strong it is there.
 */
export function drawnLayer() {
  const list: number[] = [],
    push =
      (command: number) =>
      (...numbers: number[]) => (list.push(command, ...numbers), g),
    g: any = {
      scene: { sys: { game: { renderer: { type: 2 } } } },
      commandBuffer: list,
      fillStyle: push(COMMAND.FILL_STYLE),
      fillGradientStyle: (...a: number[]) => (
        list.push(COMMAND.GRADIENT_FILL_STYLE, ...a.slice(4), ...a.slice(0, 4)),
        g
      ),
      beginPath: push(COMMAND.BEGIN_PATH),
      moveTo: push(COMMAND.MOVE_TO),
      arc: (x: number, y: number, r: number, from: number, to: number) => (
        list.push(COMMAND.ARC, x, y, r, from, to, 0, 0),
        g
      ),
      closePath: push(COMMAND.CLOSE_PATH),
      fillPath: push(COMMAND.FILL_PATH),
    };
  const corners = () => {
    const { p, flushed } = pipeline();
    draw(list, p, new TransformMatrix(), 1);
    p.flush();
    return flushed.flatMap(({ vertices }) => {
      const at = new Float32Array(Uint32Array.from(vertices).buffer);
      return Array.from({ length: vertices.length / 7 }, (_, n) => ({
        x: at[n * 7],
        y: at[n * 7 + 1],
        alpha: (vertices[n * 7 + 6] >>> 24) / 255,
      }));
    });
  };
  return { g, corners };
}
