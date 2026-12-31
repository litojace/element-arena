/**
 * The Treehouse's roof in ink: what shows until its picture has loaded, or
 * offline. The same beams, planks and opening as the painted one
 * (geometry.ts), in flat wood.
 */
import { INK, K, n, WIDE, X0, X1, Y0 } from "../kit";
import {
  at,
  BEAM,
  BEAM_BOTTOM,
  BEAM_FOOT,
  BEAM_TOP,
  OPENING,
  RAFTER,
  RAFTERS,
  ROOF,
} from "./geometry";

export function roofInk() {
  let seams = "";
  for (let z = 1; z > 0.4; z -= 0.05)
    seams += `M${X0} ${n(at(0, ROOF, z)[1])}H${X1}`;
  const rafters = RAFTERS.map((X) => {
    const [a, b, c, d] = (
      [
        [X - RAFTER.half, BEAM.z],
        [X + RAFTER.half, BEAM.z],
        [X + RAFTER.half, 0.38],
        [X - RAFTER.half, 0.38],
      ] as const
    ).map(([x, z]) => at(x, RAFTER.bottom, z).map(n).join(" "));
    return `M${a}L${b}L${c}L${d}Z`;
  }).join("");
  const { cx, cy, rx, ry } = OPENING.under;
  return `<rect class="wo2" ${WIDE} y="${Y0}" height="${n(BEAM_TOP - Y0)}"/><rect ${WIDE} y="${Y0}" height="${n(BEAM_TOP - Y0)}" fill="${INK}" opacity=".25"/><path d="${seams}" ${K} stroke-opacity=".4" stroke-width="3"/><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="#7fb4d2" ${K} stroke-width="4"/><path d="${rafters}" class="wo2" ${K} stroke-width="3" stroke-linejoin="round"/><rect ${WIDE} y="${n(BEAM_BOTTOM)}" height="${n(BEAM_FOOT - BEAM_BOTTOM)}" class="wo2" ${K} stroke-width="2"/><rect ${WIDE} y="${n(BEAM_BOTTOM)}" height="${n(BEAM_FOOT - BEAM_BOTTOM)}" fill="${INK}" opacity=".35"/><rect ${WIDE} y="${n(BEAM_TOP)}" height="${n(BEAM_BOTTOM - BEAM_TOP)}" class="wo2" ${K} stroke-width="4"/>`;
}
