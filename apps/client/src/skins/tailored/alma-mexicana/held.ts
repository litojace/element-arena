import { group, line, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { heldUp } from "../../free-paw";
import { slungProp } from "../../modern-designs";
import { closedOn, type ClosedPaw } from "../closed-paw";
import type { Kit, TailoredLayers, TailorView } from "../types";

/** Where a stick stands: its lower end, and the end it points to. */
export interface Stick {
  foot: Pt;
  top: Pt;
}
/** Art drawn upright from (0, 0) up, stood on that stick; `long`: its length. */
export const stood = (
  { foot: [x, y], top: [tx, ty] }: Stick,
  drawn: (long: number) => string,
) =>
  group(
    drawn(Math.hypot(tx - x, ty - y)),
    `translate(${x} ${y}) rotate(${leanOf({ foot: [x, y], top: [tx, ty] }).toFixed(1)})`,
  );
/** Its lean from upright, in degrees. */
export const leanOf = ({ foot: [x, y], top: [tx, ty] }: Stick) =>
  (Math.atan2(tx - x, y - ty) * 180) / Math.PI;

/** Something in a fist: where it is closed, and the wrist under the cuff. */
interface Grip {
  at: Pt;
  wrist: Pt;
}
type Paw = Pick<ClosedPaw, "fur" | "claws" | "size">;
/**
 * In the paw that never casts, which is on the viewer's right from behind. It
 * is gone in a raised paw: held as at rest it would hang upside down.
 */
const inFreePaw = (
  { armsDir, arms }: TailorView,
  layer: (dir: RedesignView) => TailoredLayers["armL"],
): TailoredLayers =>
  arms === "raised"
    ? {}
    : { [armsDir === "up" ? "armR" : "armL"]: layer(armsDir) };
const drawnAs =
  (
    name: string,
    drawn: (k: Kit, dir: RedesignView) => string,
    dir: RedesignView,
  ) =>
  (k: Kit) =>
    heldUp(slungProp(name, drawn(k, dir)));

/** A stick in the fist, both its ends past it, clear of the cheek. */
export type HeldStick = Stick & Grip;
export const ASIDE: Record<RedesignView, HeldStick> = {
  down: { foot: [59.6, 164], top: [24, 76], at: [54, 150], wrist: [63, 139] },
  left: { foot: [66, 160], top: [14, 82], at: [58, 148], wrist: [70, 138] },
  up: { foot: [140.4, 164], top: [176, 76], at: [146, 150], wrist: [137, 139] },
};
export const stickInPaw =
  (
    name: string,
    paw: Paw,
    drawn: (k: Kit, long: number) => string,
    sticks = ASIDE,
  ) =>
  (view: TailorView) =>
    inFreePaw(view, (dir) => {
      const stick = sticks[dir];
      return closedOn(
        {
          ...paw,
          at: stick.at,
          wrist: stick.wrist,
          lean: leanOf(stick),
          // The back of the hand outward, the fingertips toward the belly.
          back: dir === "up" ? 1 : -1,
        },
        drawnAs(name, (k) => stood(stick, (long) => drawn(k, long)), dir),
      );
    });

/** Something hung by its handle, drawn from (0, 0) where the handle is held. */
export const hungFromPaw =
  (
    name: string,
    paw: Paw,
    drawn: (k: Kit) => string,
    grips: Record<RedesignView, Grip>,
  ) =>
  (view: TailorView) =>
    inFreePaw(view, (dir) => {
      const { at, wrist } = grips[dir],
        back = dir === "up" ? -1 : 1;
      return closedOn(
        { ...paw, at, wrist, back, lean: -90 * back },
        drawnAs(
          name,
          (k) => group(drawn(k), `translate(${at.join(" ")})`),
          dir,
        ),
      );
    });

/** The forearm down to a palm turned up at (x, y), behind what lies on it. */
const forearm = (k: Kit, { fur }: Paw, { at: [x, y], wrist: [wx, wy] }: Grip) =>
  k.form(
    `M${wx - 7} ${wy}L${wx + 7} ${wy}Q${x + 17} ${y + 2} ${x + 9} ${y + 7}Q${x} ${y + 9} ${x - 6} ${y + 4}Z`,
    k.linear(
      "forearm",
      [x, wy, x, y + 8],
      [
        [0, fur.mid],
        [1, fur.deep],
      ],
    ),
    "",
  );
/** The palm under it, the fingers curled up in front, tips outward. */
const palm = (k: Kit, { fur }: Paw, { at: [x, y], wrist: [wx] }: Grip) => {
  const out = Math.sign(x - wx);
  return group(
    k.form(
      "M-13 -5Q-9 -1 0 -.6Q9 -1 13 -4Q15 5 8 8.6Q0 11 -8 8Q-15.6 4 -13 -5Z",
      k.linear(
        "palm",
        [-10, -4, 8, 10],
        [
          [0, fur.lit],
          [0.6, fur.mid],
          [1, fur.deep],
        ],
      ),
      line("M-8.6 2.6Q-7.6 6 -4.4 8M-2.4 2.6Q-1.6 6 1 8.4", fur.ink, 1.7),
    ),
    `translate(${x} ${y}) scale(${-out} 1)`,
  );
};
/** Something resting on an open palm, drawn standing on (0, 0). */
export const onPalm =
  (
    name: string,
    paw: Paw,
    drawn: (k: Kit) => string,
    grips: Record<RedesignView, Grip>,
  ) =>
  (view: TailorView) =>
    inFreePaw(view, (dir) => ({
      keep: "",
      under: (k) => forearm(k, paw, grips[dir]),
      over: (k) =>
        drawnAs(
          name,
          (kit) => group(drawn(kit), `translate(${grips[dir].at.join(" ")})`),
          dir,
        )(k) + palm(k, paw, grips[dir]),
    }));
