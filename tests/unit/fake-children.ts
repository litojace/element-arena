import MoveAbove from "phaser/src/utils/array/MoveAbove.js";
import MoveTo from "phaser/src/utils/array/MoveTo.js";

/**
 * The children of a Phaser container, for a rig in a unit test: assign it to
 * the test's stand-in for the container. The list is kept in order by
 * Phaser's own array code, and `moves.count` counts the changes of order.
 */
export function fakeChildren() {
  const list: any[] = [];
  const moves = { count: 0 };
  return {
    list,
    moves,
    add: (child: unknown) => void list.push(child),
    moveTo: (child: unknown, index: number) => {
      moves.count++;
      MoveTo(list, child, index);
    },
    moveAbove: (child: unknown, base: unknown) => {
      moves.count++;
      MoveAbove(list, child, base);
    },
  };
}
