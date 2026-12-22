import type Phaser from "phaser";
import { COMMAND, FOLLOWED_BY } from "./graphics-commands";
import { arcSegments } from "./graphics-render";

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
  const commands = layer.commandBuffer as unknown;
  if (!Array.isArray(commands)) return 0;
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
    }
    const follows = FOLLOWED_BY[command];
    if (follows === undefined)
      throw new Error(
        `drawnPoints: unknown graphics command ${command} at ${i} of ${commands.length}`,
      );
    i += 1 + follows;
  }
  return drawn;
}
