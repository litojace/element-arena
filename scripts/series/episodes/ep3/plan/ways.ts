/** What everybody in episode 3 means by the way it is turned: whoever faces,
 *  looks, reaches or goes to a side has a row (film/check-ways.mts). All
 *  twelve scenes. */
import type { Does, MeantWay } from "../../../continuity/ways";
import type { Place } from "../../ep2/kitchen/lens";
import {
  DOORBELL,
  ELEVATOR,
  HOUSE,
  HOUSE_DOOR,
  STAIRS,
  TANK,
} from "../roof-map";

/** What they turn to that no frame has to stage. */
export const PLACES: Readonly<Record<string, Place>> = {
  stairs: { x: (STAIRS.x0 + STAIRS.x1) / 2, y: STAIRS.front, up: 0.5 },
  elevator: { x: ELEVATOR.x1, y: -0.3, up: 0.5 },
  /** Where "to the last door" is: Coilemur's. */
  "iron door": {
    x: (HOUSE_DOOR.x0 + HOUSE_DOOR.x1) / 2,
    y: HOUSE.front,
    up: 0.5,
  },
  /** At the door's left edge. */
  keyhole: { x: HOUSE_DOOR.x0 + 0.1, y: HOUSE.front, up: 0.7 },
  /** What goes along the wall goes this way. */
  "pipe end": { x: -8, y: HOUSE.front, up: 1.6 },
  /** Under the tank, and on to the vent pipe. */
  /** Their box on the quilt, and before who sleeps. */
  box: { x: 5.95, y: 0.5, up: 0.3 },
  shadopus: { x: TANK.x, y: TANK.y, up: 0.2 },
  bell: { x: DOORBELL.x, y: HOUSE.front, up: DOORBELL.up },
};
/** Before these shots time goes by, and they have sat or stood up anew. */
export const LATER: Readonly<Record<string, string>> = {
  "47": "they have lain down round the tail and fallen asleep",
  "51": "they have got up, and the quilt is put away",
};
const way = (
  shot: string,
  who: string,
  does: Does,
  toward: string,
  more: Partial<MeantWay> = {},
): MeantWay => ({ shot, who, does, toward, ...more });

export const WAYS: readonly MeantWay[] = [
  // (Pulled back by the tail: it strains toward where it came from.)
  way("1", "voltkit", "faces", "stairs", { backs: true }),
  way("1", "voltkit", "looks", "stairs"),
  way("1", "voltkit", "looks", "coilemur"),
  way("1", "coilemur", "looks", "voltkit"),
  way("3", "voltkit", "faces", "stairs"),
  // (Out of Pyranda's way, its eyes on it.)
  way("4", "voltkit", "faces", "pyranda", { backs: true }),
  way("3b", "voltkit", "faces", "stairs"),
  way("4", "pyranda", "faces", "voltkit"),
  way("4", "pyranda", "goes", "voltkit"),
  way("5", "pyranda", "looks", "stairs"),
  way("5", "pyranda", "faces", "stairs"),
  way("5", "voltkit", "faces", "stairs"),
  way("6", "pyranda", "faces", "voltkit"),
  way("7", "pyranda", "looks", "stairs"),
  way("7", "pyranda", "looks", "voltkit"),
  // (Out of the door's way, on to where they are going.)
  way("7", "pyranda", "faces", "iron door"),
  way("7", "voltkit", "faces", "stairs"),
  way("7", "voltkit", "goes", "stairs"),
  way("8", "pyranda", "faces", "voltkit"),
  way("8", "pyranda", "faces", "iron door"),
  way("8", "voltkit", "faces", "stairs"),
  way("8", "voltkit", "faces", "iron door"),
  way("8b", "voltkit", "faces", "iron door"),
  way("8b", "voltkit", "goes", "iron door"),
  way("8b", "pyranda", "faces", "iron door"),
  way("8b", "pyranda", "goes", "iron door"),
  // (Down from its toes it comes back from the door a little.)
  way("9", "voltkit", "faces", "keyhole", { backs: true }),
  way("9", "voltkit", "reaches", "keyhole", { arm: "armL" }),
  way("11", "voltkit", "faces", "pyranda"),
  // (It hops back to let Coilemur out.)
  way("13", "voltkit", "faces", "iron door", { backs: true }),
  way("13", "pyranda", "faces", "iron door"),
  way("13", "mossloth", "faces", "iron door"),
  // (Seen from inside the door: Coilemur's tail is beside it.)
  way("15", "voltkit", "looks", "coilemur"),
  way("15", "pyranda", "looks", "coilemur"),
  way("15", "mossloth", "looks", "coilemur"),
  way("16", "pyranda", "looks", "iron door"),
  way("16", "mossloth", "faces", "pyranda"),
  // (Its eyes go after its goggles.)
  way("18a", "voltkit", "looks", "iron door"),
  way("18", "voltkit", "faces", "coilemur"),
  // (It hauls the box away from the tail, and slides back to it.)
  way("18", "voltkit", "faces", "pyranda", { backs: true }),
  // (Out of the way, its eyes on them.)
  way("18", "pyranda", "faces", "voltkit", { backs: true }),
  // (Away from the tail, which has it by the back.)
  way("19", "voltkit", "faces", "stairs", { backs: true }),
  way("19", "voltkit", "looks", "coilemur"),
  way("19", "coilemur", "looks", "voltkit"),
  way("20", "voltkit", "looks", "coilemur"),
  way("21", "voltkit", "looks", "coilemur"),
  way("21", "coilemur", "faces", "voltkit"),
  way("22", "coilemur", "faces", "voltkit"),
  way("22", "voltkit", "looks", "pyranda"),
  way("22", "pyranda", "looks", "voltkit"),
  way("22", "mossloth", "faces", "voltkit"),
  way("23", "voltkit", "looks", "coilemur"),
  way("23", "coilemur", "looks", "voltkit"),
  // (To its own door, and back.)
  way("23", "coilemur", "looks", "iron door"),
  way("24", "voltkit", "looks", "coilemur"),
  way("24", "voltkit", "looks", "pyranda"),
  way("24", "pyranda", "faces", "voltkit"),
  way("24", "pyranda", "faces", "stairs"),
  way("25", "voltkit", "faces", "stairs"),
  way("25", "pyranda", "faces", "stairs"),
  way("25", "coilemur", "looks", "voltkit"),
  way("25", "mossloth", "faces", "voltkit"),
  // (It looks after them.)
  way("25", "mossloth", "faces", "stairs"),
  // (The wire has it: it strains on toward the handle, and goes back.)
  way("26", "voltkit", "faces", "stairs", { backs: true }),
  way("26b", "coilemur", "faces", "stairs"),
  // (As in shot 1.)
  way("27", "voltkit", "faces", "stairs", { backs: true }),
  way("27", "coilemur", "faces", "voltkit"),
  way("27", "coilemur", "faces", "iron door"),
  // Scene 6. (Around to its own door, its guest on its tail.)
  way("30", "coilemur", "faces", "iron door"),
  // (It strews the coals, backs away from them and runs.)
  way("30", "pyranda", "faces", "coilemur", { backs: true }),
  way("30", "pyranda", "faces", "iron door"),
  way("30", "voltkit", "faces", "stairs"),
  // (The wire has it.)
  way("31", "voltkit", "faces", "stairs", { backs: true }),
  way("31", "voltkit", "looks", "stairs"),
  // Scene 7.
  way("37", "mossloth", "faces", "coilemur"),
  way("37", "pyranda", "faces", "iron door"),
  way("39", "mossloth", "faces", "coilemur"),
  // (Up at what goes along the pipe.)
  way("39", "coilemur", "looks", "pipe end"),
  way("39", "voltkit", "looks", "pipe end"),
  way("39", "pyranda", "looks", "pipe end"),
  way("39", "pyranda", "faces", "pipe end"),
  way("40", "pyranda", "faces", "coilemur"),
  // Scene 8.
  way("42", "mossloth", "faces", "coilemur"),
  way("42", "pyranda", "faces", "coilemur"),
  way("42", "voltkit", "looks", "mossloth"),
  way("42", "coilemur", "looks", "mossloth"),
  way("43", "mossloth", "looks", "box"),
  way("43", "coilemur", "looks", "box"),
  way("44", "mossloth", "looks", "box"),
  way("44", "coilemur", "looks", "box"),
  way("45", "mossloth", "looks", "coilemur"),
  way("45", "coilemur", "looks", "pyranda"),
  way("45", "pyranda", "faces", "coilemur"),
  way("45", "pyranda", "looks", "coilemur"),
  way("46", "voltkit", "looks", "mossloth"),
  way("46", "mossloth", "looks", "voltkit"),
  way("46", "pyranda", "faces", "coilemur"),
  way("46", "coilemur", "looks", "voltkit"),
  way("46", "voltkit", "looks", "coilemur"),
  // Scene 9.
  way("49", "pyranda", "faces", "box"),
  way("49", "pyranda", "looks", "box"),
  way("49", "pyranda", "looks", "voltkit"),
  way("50", "pyranda", "looks", "box"),
  way("51", "mossloth", "looks", "voltkit"),
  way("51", "pyranda", "faces", "voltkit"),
  way("51", "coilemur", "looks", "voltkit"),
  // Scenes 10 to 12.
  way("52", "voltkit", "faces", "coilemur"),
  way("52", "voltkit", "looks", "coilemur"),
  way("52", "coilemur", "faces", "voltkit"),
  way("52", "coilemur", "looks", "voltkit"),
  way("53", "coilemur", "faces", "voltkit"),
  way("53", "coilemur", "looks", "voltkit"),
  way("54", "voltkit", "looks", "coilemur"),
  way("57", "coilemur", "looks", "shadopus"),
  way("57", "coilemur", "faces", "shadopus"),
  way("58", "coilemur", "faces", "shadopus"),
  way("59", "coilemur", "looks", "shadopus"),
  way("60", "coilemur", "faces", "shadopus"),
  way("62", "coilemur", "faces", "shadopus"),
];
