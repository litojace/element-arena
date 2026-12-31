/** What moves by itself in episode 1, so that it doesn't only go by with the
 *  camera. check-glides.mts tells it apart. */
import { EPISODE_1 } from "./episode";
import { whyIn, type LetStand } from "./let-stand";

const ALWAYS = { from: 0, to: EPISODE_1.script.seconds },
  ON_A_TAIL = "it sits on a tail that moves",
  STARTS = "the camera sets off or comes to rest: all of the room goes with it";
const onTail = (who: string, thing: string): LetStand[] =>
  ["down", "left", "right"].map((way) => ({
    ...{ name: `rig-${who}-${way}-tail's ${thing}`, ...ALWAYS },
    why: ON_A_TAIL,
  }));
const all = (
  names: readonly string[],
  spell: { from: number; to: number },
  why: string,
): LetStand[] => names.map((name) => ({ name, ...spell, why }));
const DOOR = ["door wall", "door floor", "door step", "door frame"],
  KEEPER = ["latch keeper", "keeper lip"],
  ROOM = ["Treehouse", "pole", "lamp", "sign", "table", "post-bundle"];

export const whyMoving = whyIn([
  ...onTail("voltkit", "glow"),
  ...onTail("voltkit", "tip"),
  ...onTail("pyranda", "glow"),
  ...all(["door knob", "door latch"], ALWAYS, "knocks and gusts shake it"),
  ...all(["one nut", "chestnuts", "sprig"], ALWAYS, "somebody bears it"),
  ...all(["rig-voltkit-down-tail's tip 2"], ALWAYS, ON_A_TAIL),
  ...all(["tail ball"], { from: 85.9, to: 86.1 }, "he puffs himself up"),
  ...all(["the box"], { from: 2.73, to: 3.27 }, "it jumps at the knock"),
  ...all(["the box"], { from: 63.3, to: 63.9 }, "it jumps at the knock"),
  ...all(["the box"], { from: 72.8, to: 73.7 }, "it jumps at the knocks"),
  ...all(
    ["the box"],
    { from: 98.1, to: 128.1 },
    "it is borne along, and flies",
  ),
  ...all(["lamp"], { from: 63.4, to: 63.4 }, "the knock shakes it"),
  ...all([...DOOR, ...KEEPER, "the box"], { from: 29.3, to: 30.45 }, STARTS),
  ...all([...ROOM, "the box"], { from: 53.9, to: 55.8 }, STARTS),
  ...all(["stump"], { from: 135.37, to: 135.43 }, STARTS),
]);
