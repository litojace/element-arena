/** Which of a villager's drawings (pets/pet-art.ts, PetView) a comic shows. */
import type { PetView } from "../../../pets/pet-art";
import { SPIN_VIEWS, ringIndex, turnWay } from "../../../pets/pet-rig";
import { facingsOf, type PoseOrder } from "../comic-actors";
import type { Facing } from "../comic-types";

/** The drawing it shows facing each way, and whether mirrored. */
export const VIEW: Record<Facing, { view: PetView; flip: boolean }> = {
  down: { view: "front", flip: false },
  up: { view: "back", flip: false },
  // The art faces left.
  left: { view: "side", flip: false },
  right: { view: "side", flip: true },
};

/**
 * Every view the poses `orders` show: each way one faces, and the drawings
 * it goes round through from one to another (PetAnimator turns an eighth at
 * a time).
 */
export function viewsSeen(orders: readonly PoseOrder[]): Set<PetView> {
  const seen = new Set<PetView>();
  for (const order of orders) {
    const ways = facingsOf(order).map((facing) => VIEW[facing]);
    for (const from of ways)
      for (const to of ways) {
        const goal = ringIndex(to.view, to.flip);
        let at = ringIndex(from.view, from.flip);
        seen.add(SPIN_VIEWS[at]![0]);
        while (at !== goal) {
          at = (at + turnWay(at, goal, to.flip) + 8) % 8;
          seen.add(SPIN_VIEWS[at]![0]);
        }
      }
  }
  return seen;
}

/**
 * Every view to paint for the poses `orders`: those they show, and the front
 * of one who wears sunglasses, whose width is its eyes' seen from there
 * (PetGuest.glassesOn).
 */
export function viewsToPaint(orders: readonly PoseOrder[]): Set<PetView> {
  const views = viewsSeen(orders);
  if (orders.some((order) => order.glasses)) views.add("front");
  return views;
}
