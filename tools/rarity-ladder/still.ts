import { DRAWN_ENTRANCES, victoryStill } from "../../apps/client/src/skins/collection-fx";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import type { Piece } from "./pieces";
/** The moment a piece itself names as its best (s). */
/** AT=<id>@<s>,… shows other moments. */
const AT = Object.fromEntries((process.env.AT ?? "").split(",").filter(Boolean).map((q) => q.split("@")));
export function best(p: Piece) {
  if (AT[p.id]) return Number(AT[p.id]);
  const own = p.from === "skin" && ownScene(p.slot, p.id);
  if (own) return own.still;
  if (p.from === "skin") return 0.5;
  return (p.slot === "entrance" ? DRAWN_ENTRANCES[p.id]?.still : victoryStill(p.id)) ?? (p.slot === "entrance" ? 0.25 : 0.9);
}
