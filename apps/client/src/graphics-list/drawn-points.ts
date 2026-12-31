import type Phaser from "phaser";
import { arcSegments } from "./arc-segments";
import { CommandList, numbersOf } from "./command-list";
import { COMMAND, numbersAfter } from "./commands";
import { meshOf } from "./stills";

/**
 * How much shape a Graphics layer holds: the points of every path it fills
 * or strokes. Phaser turns them into triangles again each frame, on the
 * processor, so this is what drawn effects cost where glows cost area.
 *
 * Read off the layer's own list of commands, after it is drawn and only when
 * someone asks: a fight that nobody measures pays nothing for it.
 */

export function drawnPoints(
  layer: Pick<Phaser.GameObjects.Graphics, "commandBuffer">,
): number {
  // A stand-in scene's layers (unit tests) have no commands.
  const list = layer.commandBuffer as unknown;
  if (!Array.isArray(list) && !(list instanceof CommandList)) return 0;
  const commands = numbersOf(list);
  let drawn = 0,
    path = 0;
  for (let i = 0; i < commands.length;) {
    const command: number = commands[i];
    switch (command) {
      case COMMAND.BEGIN_PATH:
        path = 0;
        break;
      case COMMAND.LINE_TO:
      case COMMAND.MOVE_TO:
        path++;
        break;
      case COMMAND.ARC:
        // Its radius is the third number after it.
        path += arcSegments(Math.abs(commands[i + 3])) + 1;
        break;
      case COMMAND.FILL_PATH:
      case COMMAND.STROKE_PATH:
        drawn += path;
        break;
      case COMMAND.FILL_RECT:
        drawn += 4;
        break;
      case COMMAND.FILL_TRIANGLE:
      case COMMAND.STROKE_TRIANGLE:
        drawn += 3;
        break;
      case COMMAND.FILL_ELLIPSE:
      case COMMAND.STROKE_ELLIPSE:
        // Its points are the fifth number after it.
        drawn += commands[i + 5];
        break;
      case COMMAND.FILL_POINTS:
      case COMMAND.STROKE_POINTS:
        path = commands[i + 1];
        drawn += path;
        break;
      case COMMAND.FILL_BAND:
        // Two points a station.
        drawn += commands[i + 1] * 2;
        break;
      case COMMAND.STILL:
        // Cut once, but its triangles are still written every frame.
        drawn += (meshOf(commands[i + 1])?.vertices ?? 0) / 3;
    }
    const follows = numbersAfter(commands, i);
    if (follows === undefined)
      throw new Error(
        `drawnPoints: unknown graphics command ${command} at ${i} of ${commands.length}`,
      );
    i += 1 + follows;
  }
  return drawn;
}
