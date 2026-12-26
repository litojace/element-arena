import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { closedOn, gripOf, raisedWrist, type HandOf } from "../../closed-paw";
import { sheaf, sickle } from "../../props/harvest";
import type {
  Kit,
  Piece,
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
    sickle: { at: [138, 149.3], size: 1.06, turn: 32 },
    sheaf: { at: [60.1, 148.8], size: 1.02, turn: -14 },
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
  rest: { at: [99, 148.6], size: 1, turn: -104, over: false },
  raised: { at: [92.6, 154.6], size: 1.06, turn: -152, over: true },
};
const FAR: Held = { at: [64, 149.2], size: 0.94, turn: -12 };

const mirrored = ({ at: [x, y], turn, size }: Held): Held => ({
  at: [200 - x, y],
  turn: -turn,
  size,
});
const drawn =
  (tool: Tool, held: Held, over = false) =>
  (k: Kit) =>
    slungProp(tool, DRAWN[tool](k, { ...held, over }));
/** In profile the sheaf's paw stays low in a strike (free-paw.ts). */
const low =
  (piece: Piece): Piece =>
  (k) =>
    heldUp(piece(k));
/** How far up the cuff is: in profile the near one hangs lower. */
const WRIST_UP: Record<RedesignView, number> = { down: 14, left: 19, up: 14 };
const closed = (
  whose: HandOf,
  tool: Tool,
  held: Held,
  raised: boolean,
  over: boolean,
): TailoredLayer => {
  const [x, y] = held.at;
  return closedOn(
    whose,
    {
      ...PAW,
      // Its straw bracer comes down over the wrist.
      crossed: true,
      at: held.at,
      lean: held.turn,
      wrist: raised
        ? raisedWrist(whose, held.at)
        : [x - gripOf(whose).knuckles * 5, y - WRIST_UP[whose.dir]],
    },
    tool === "sheaf" && whose.dir === "left"
      ? low(drawn(tool, held, over))
      : drawn(tool, held, over),
  );
};
/** The paw of each tool: from behind they change sides. */
const armOf = (tool: Tool, dir: RedesignView): HandOf["arm"] =>
  (tool === "sickle") === (dir !== "up") ? "armR" : "armL";
const held = (
  tool: Tool,
  { dir, arms }: TailorView,
  place: Held,
  over = dir === "up",
): TailoredLayers => {
  const arm = armOf(tool, dir);
  return {
    [arm]: closed({ dir, arm }, tool, place, arms === "raised", over),
  };
};
export const harvest = (view: TailorView): TailoredLayers => {
  const { dir, arms } = view;
  if (dir === "left")
    return {
      ...held("sickle", view, NEAR[arms], NEAR[arms].over),
      // The far arm stays as it rests, and low in a strike: raised, it took the
      // sheaf behind the face.
      ...(arms === "rest" && held("sheaf", view, FAR)),
    };
  const { sickle: right, sheaf: left } = FRONT[arms],
    side = dir === "up" ? mirrored : (place: Held) => place;
  return {
    ...held("sickle", view, side(right)),
    ...held("sheaf", view, side(left)),
  };
};
