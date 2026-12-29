/** A striped towel laid over a wet head: from between the ears down one side.
 *  In rig units about the neck. */
import { K } from "../../../../../apps/client/src/lobby-dens/kit";
import { paintProp } from "../../../engine/paint";

const CLOTH =
  "M-9 -34C-4 -41 12 -42 22 -34C31 -27 34 -17 34 -5Q30 -2 26 -5Q22 -8 18 -5C18 -15 15 -21 8 -25C2 -28 -5 -28 -9 -34Z";
const TOWEL = `<path d="${CLOTH}" fill="#fff3da"/>
<g clip-path="url(#towel)" fill="none" stroke-linecap="butt"><path d="M14 -10L38 -10M14 -15L38 -15" stroke="#4cc3c9" stroke-width="2.6"/><path d="M-10 -30C2 -24 14 -24 20 -4" stroke="#7a5a8c" stroke-opacity=".28" stroke-width="7"/><path d="M-4 -35C8 -40 20 -36 27 -24" stroke="#fff" stroke-width="2.4"/></g>
<path d="${CLOTH}" fill="none" ${K} stroke-width="1.7" stroke-linejoin="round"/>`;
export const paintTowel = () =>
  paintProp(
    "towel",
    TOWEL,
    16,
    `<clipPath id="towel"><path d="${CLOTH}"/></clipPath>`,
  );
