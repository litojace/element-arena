import type { CharacterId } from "@arena/shared";
import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { dome } from "../../starlight-idol/props/dome";
import type { Kit } from "../../types";

/**
 * A sailor's rain hat: a round crown of a few panels, and a brim turned down
 * all round, short over the brow and long behind, so the rain runs off past
 * the collar. Cut from the champion's own head, like the close caps.
 */
export interface Souwester {
  head: CharacterId;
  cloth: Fabric;
  band: Fabric;
  brow: number;
  nape: number;
  top: number;
  past?: number;
  /** How far the brim stands out, and how far it hangs in front and behind. */
  brim: { out: number; front: number; behind: number };
}
/** The brim's rim from the viewer's left, past the edge of the crown. */
const rim = (
  edge: readonly Pt[],
  dir: RedesignView,
  { out, front, behind }: Souwester["brim"],
): Pt[] =>
  edge.map(([x, y], i) => {
    const across = (2 * i) / (edge.length - 1) - 1,
      side = (2 * front + behind) / 3,
      middle = dir === "up" ? behind : front;
    const down =
      dir === "left"
        ? front + (behind - front) * ((across + 1) / 2) ** 2.4
        : middle + (side - middle) * across * across;
    return [x + out * across, y + down];
  });

/** The crown's foot, from the viewer's left, and the brim's seams with it. */
const ROUND = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];

export const souwester = (k: Kit, dir: RedesignView, hat: Souwester) => {
  const { head, cloth, band, brow, nape, top, past = 3, brim } = hat;
  const crown = dome({ head, brow, nape, top, past }, dir),
    edge = ROUND.map((u) => crown.spot(u, 0)),
    end = rim(edge, dir, brim),
    d = smooth(end, false),
    foot = smooth(edge, false);
  const rib = (u: number, from = 0, to = 1) =>
    smooth(
      [0, 0.25, 0.5, 0.75, 1].map((t) => crown.spot(u, from + (to - from) * t)),
      false,
    );
  const [a, b] = [end[0][0], end[end.length - 1][0]];
  const shape = `${foot}L${smooth([...end].reverse(), false).slice(1)}Z`;
  return `<g data-hat="worn">${
    k.form(
      crown.shape,
      clothFill(k, "crown", cloth, [a, top, b, nape]),
      line(rib(-0.4) + rib(0.36), cloth.deep, 1.3, 0.7) +
        // The light on the shoulder of the crown.
        line(rib(-0.66, 0.3, 0.72), cloth.light, 4.4, 0.75),
    ) +
    k.form(
      shape,
      k.linear(
        "brim",
        [a, brow, b, nape],
        [
          [0, cloth.base],
          [0.28, cloth.light],
          [0.6, cloth.base],
          [1, cloth.deep],
        ],
      ),
      // The crown's shade on it, and its stitched, turned edge.
      line(foot, cloth.deep, 5, 0.4) +
        line(d, cloth.deep, 5.4, 0.5) +
        line(d, cloth.base, 3.6) +
        line(d, cloth.light, 1, 0.6),
    ) +
    line(foot, cloth.deep, 5.6) +
    line(foot, band.base, 3.6) +
    line(foot, band.light, 0.9, 0.8)
  }</g>`;
};
