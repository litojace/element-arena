import type { Pt } from "./kit";
import { comingOut, type Kit } from "./plush/soft";
import type { ArmPose } from "./registry";

/**
 * Duskveil's wide sleeves raised, from the front and from behind. At rest the
 * root of one is cut straight, under the scarf or the hood. Raised, that cut
 * came out from under them: its cloth ended flat on the chest, and the line of
 * its underside in the air (the owner, 1 Jan). So the raised drawing, the
 * resting one otherwise, runs on into the robe: its cloth over the shoulder,
 * and both its lines out to nothing.
 *
 * Every measure is the right sleeve's as it rests (x 100 to 154).
 */
interface RaisedSleeve {
  /** Where the line of its upper side is all there. */
  from: Pt;
  /** That line from there round the hem and back up, and the armpit it ends at. */
  edge: string;
  armpit: Pt;
}
/** The cloth of a sleeve, closed; its line; and how that runs out at its ends. */
export interface OpenSleeve {
  cloth: string;
  edge: string;
  ends: readonly (readonly Pt[])[];
}
/**
 * The line of the underside from the armpit, where it has just met the robe's
 * side: short, and bending up, so none of it comes out below the scarf again.
 * The cloth ends on it, so that none shows past the ink.
 */
const UNDER_END: readonly Pt[] = [
  [1.6, 1.3],
  [0, 0],
  [-1.5, -1.6],
  [-2.6, -3.5],
  [-3.2, -5.6],
];
/** The cloth inside the robe, from there straight on and over the shoulder. */
const ROOT = "L106 119.4Q105.6 116 112 115.6";
/** The line of the upper side, from where it is all there toward the neck. */
const UPPER_END: readonly Pt[] = [
  [1.8, 1],
  [0, 0],
  [-4.2, -1.5],
  [-8.6, -2.5],
  [-13, -3],
];
const endAt = ([x, y]: Pt, end: readonly Pt[]) =>
  end.map(([dx, dy]): Pt => [x + dx, y + dy]);
export const openShoulder = ({
  from,
  edge: line,
  armpit,
}: RaisedSleeve): OpenSleeve => {
  const under = endAt(armpit, UNDER_END),
    edge = `M${from.join(" ")}${line} ${armpit.join(" ")}`;
  return {
    cloth: `${edge}L${under.slice(2).join("L")}${ROOT}Z`,
    edge,
    ends: [endAt(from, UPPER_END), under],
  };
};

/** Where the sleeve's cloth begins to come out of the robe's, and is all there. */
const COMES_OUT = [
  [105, 119],
  [111.6, 127.4],
] as const;
/** A raised sleeve, its root melting into the robe's own cloth. */
export function outOfRobe(
  k: Pick<Kit, "linear" | "url">,
  name: string,
  arms: ArmPose,
  sleeve: string,
  /** It is the left one, mirrored in its own numbers. */
  left = false,
) {
  if (arms !== "raised") return sleeve;
  const [from, to] = COMES_OUT.map(([x, y]): Pt => [left ? 200 - x : x, y]);
  return comingOut(k, `${name}root`, sleeve, from, to);
}
