/** The moments of the picture the two pushes are scored to: from the grab to
 *  the flour, and from the leap to the blast. In seconds of the piece. */

import type { Stretch } from "../../engine/scene";

/** Every danger comes with one of these; the score never counts seconds. */
export const KITCHEN = [
  "enters", // Cindrake marches out from behind the cake
  "shouts", // "You're LATE!"
  "delivers", // Voltkit
  "points", // Cindrake, with the spoon; then the box is set down: a clue, so
  // nothing in the music may point at it
  "counts", // Pyranda's paw, down the row of doors
  "oven", // the last of them
  "um", // Pyranda has understood
  "baking", // Cindrake hasn't
  "dead", // nothing is played any more
] as const;
export const FIRST_PUSH = [
  "grabs", // Cindrake has the box, and is off
  "lunges", // Voltkit after it
  "answers", // it talks to the box
  "backsAway", // Pyranda; nobody speaks from here on
  "caught", // the box, on a joint
  "leaves", // the lightning
  "hits", // the sack
  "hush", // all hold their breath
  "bursts",
] as const;
export const SECOND_PUSH = [
  "leaps",
  "lands",
  "held", // Voltkit is before the box
  "harder", // it pushes harder, and the box goes again
  "whichOne", // nothing is played until the heels
  "heels", // on the iron
  "shoves",
  "shovesAgain",
  "tooLate", // Mossloth's arm
  "alone", // Pyranda
  "sorry",
  "sorryAgain",
  "sorryLoud",
  "throws",
  "hush",
  "bursts",
] as const;
export type Marks<Name extends string = string> = Readonly<
  Record<Name, number>
>;
export type Kitchen = Marks<(typeof KITCHEN)[number]>;
export type FirstPush = Marks<(typeof FIRST_PUSH)[number]>;
export type SecondPush = Marks<(typeof SECOND_PUSH)[number]>;

/** Where nobody plays in the second push: "Which one?" stands bare, Mossloth's
 *  arm has all to itself, and there is a breath before the blast. */
export const silencesOf = (m: SecondPush): Stretch[] => [
  { from: m.whichOne, to: m.heels },
  { from: m.tooLate, to: m.tooLate },
  { from: m.hush, to: m.bursts },
];

/** The same marks, if every one is there and each comes after the last. */
export function inOrder<Name extends string>(
  names: readonly Name[],
  marks: Marks | undefined,
): Marks<Name> {
  names.forEach((name, i) => {
    const at = marks?.[name];
    if (at === undefined || !Number.isFinite(at))
      throw new Error(`The score has no moment "${name}"`);
    if (i && at <= marks![names[i - 1]])
      throw new Error(
        `The score's "${name}" (${at.toFixed(2)} s) isn't after "${names[i - 1]}" (${marks![names[i - 1]].toFixed(2)} s)`,
      );
  });
  return marks as Marks<Name>;
}
