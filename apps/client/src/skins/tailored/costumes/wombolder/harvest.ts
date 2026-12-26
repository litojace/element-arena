import type { Pt } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { closedOn } from "../../closed-paw";
import { sheaf, sickle } from "../../props/harvest";
import type {
  Kit,
  TailoredLayer,
  TailoredLayers,
  TailorView,
} from "../../types";
import { PAW } from "./cloth";

/** The sickle in one paw, the first sheaf of the season in the other. */
interface Held {
  /** Where the paw closes on it. */
  at: Pt;
  turn: number;
  size: number;
}
type Tool = "sickle" | "sheaf";
const DRAWN = { sickle, sheaf };
/**
 * From in front, the sickle on the viewer's right. A raised arm is drawn
 * hanging and then turned out: what lies level there stands up again.
 */
const FRONT: Record<TailorView["arms"], Record<Tool, Held>> = {
  rest: {
    sickle: { at: [140.6, 155], size: 1.06, turn: 32 },
    sheaf: { at: [58, 153], size: 1.02, turn: -14 },
  },
  raised: {
    sickle: { at: [118, 152], size: 1.12, turn: 96 },
    sheaf: { at: [82, 152], size: 1.02, turn: -92 },
  },
};
/**
 * In profile both hang from the paws, the blade ahead of the knees. The arm
 * that strikes comes up under the chin: there the blade is turned over, so that
 * it reaches ahead and hooks down, as it reaps, clear of the snout.
 */
const NEAR: Record<TailorView["arms"], Held & { over: boolean }> = {
  rest: { at: [95, 159], size: 1, turn: -104, over: false },
  raised: { at: [92, 159], size: 1.06, turn: -152, over: true },
};
const FAR: Held = { at: [62, 151], size: 0.94, turn: -12 };

const mirrored = ({ at: [x, y], turn, size }: Held): Held => ({
  at: [200 - x, y],
  turn: -turn,
  size,
});
const drawn =
  (tool: Tool, held: Held, over = false) =>
  (k: Kit) =>
    slungProp(tool, DRAWN[tool](k, { ...held, over }));
/** `back`: which side of the tool the back of the hand is on. */
const closed = (
  tool: Tool,
  held: Held,
  raised: boolean,
  back: 1 | -1,
  over: boolean,
): TailoredLayer => {
  const [x, y] = held.at;
  return closedOn(
    {
      ...PAW,
      at: held.at,
      lean: held.turn,
      back,
      wrist: raised ? [x, y - 15] : [x - back * 5, y - 14],
      size: raised ? 1.35 : 1.22,
    },
    drawn(tool, held, over),
  );
};
export const harvest = ({ dir, arms }: TailorView): TailoredLayers => {
  const raised = arms === "raised";
  if (dir === "left")
    return {
      armR: { under: drawn("sickle", NEAR[arms], NEAR[arms].over) },
      // The far arm stays as it rests, and low in a strike: raised, it took the
      // sheaf behind the face.
      ...(!raised && {
        armL: { under: (k) => heldUp(drawn("sheaf", FAR)(k)) },
      }),
    };
  const held = FRONT[arms];
  return dir === "up"
    ? {
        armL: closed("sickle", mirrored(held.sickle), raised, -1, true),
        armR: closed("sheaf", mirrored(held.sheaf), raised, 1, true),
      }
    : {
        armR: closed("sickle", held.sickle, raised, 1, false),
        armL: closed("sheaf", held.sheaf, raised, -1, false),
      };
};
