// Prismell's skeleton in the redesign: where each piece hangs in each view,
// and what its temper lights on the shell.
import { ATT } from "../../boss-prismell-paint";
import { lerp } from "../kit/color";
import { VIEWS } from "../kit/view";
import { eyesAt } from "./eyes";
import { feelersAt } from "./feeler";
import { mouthAt } from "./mouth";
import { FEELER, HEAD_LEVEL, JOINTS } from "./shape";
import type { PrismellBuild, ShellPart } from "./skeleton";
import { TEMPER } from "./temper";

const FACES = [0, 1, 2];
/** The crest in the second chapter: its crystals only budding. */
const BUDS = 0.87;

export const BUILD: PrismellBuild = {
  at: VIEWS.map((V, view) => {
    const shell = V.at(JOINTS.shell),
      core = V.at(JOINTS.core);
    return {
      head: { x: V.at(JOINTS.head).x, y: HEAD_LEVEL },
      shell: { x: shell.x, y: shell.y },
      core: { x: shell.x + core.x, y: shell.y + core.y },
      ants: feelersAt(view),
      // The shell is as big as today's, so it twinkles where it did.
      shellTop: ATT[view].shellTop,
      glints: ATT[view].glints,
      headFront: view < 3,
    };
  }),
  headR: 39,
  headHidden: (view) => view === 4,
  feeler: FEELER.long,
  eyes: FACES.map(eyesAt),
  mouth: FACES.map((view) => {
    const { x, y } = mouthAt(view);
    return { x, y };
  }),
  shell: (view, phase, P) =>
    `shell_${view}_${P.gilt ? "gilded" : phase === 3 && (P.turned ?? 1) >= 1 ? "blazing" : "calm"}`,
  ground: (view) => `ground_${view}`,
  ownGold: true,
  heartShielded: true,
  ringBehindHead: true,
  ownShine: true,
  headDim: (view) => `headD_${view}`,
  onShell(view, P, phase) {
    const out: ShellPart[] = [],
      turned = P.turned ?? 1;
    // Fan Display: the slice that strikes fills the whole shell with its color.
    const clear = P.hot >= 0 ? P.hotGlow : 0;
    if (phase > 1)
      out.push({
        key: "crest",
        piece: `crest_${view}`,
        // Laid down while it glares: the rays are the warning.
        alpha: (phase === 3 ? 1 : turned) * (1 - 0.75 * P.flash),
        size: phase === 3 ? lerp(BUDS, 1, turned) : BUDS,
        behind: true,
      });
    if (phase === 3) {
      // The new colors come up through the old ones as it roars.
      if (turned < 1 && !P.gilt)
        out.push({
          key: "turning",
          piece: `shell_${view}_blazing`,
          alpha: turned,
        });
    }
    if (clear > 0.02)
      out.push({ key: "clear", piece: `clear_${view}`, alpha: 0.85 * clear });
    if (phase > 1 && clear < 1)
      out.push({
        key: "seams",
        piece: `seams_${view}`,
        alpha: TEMPER.seams(phase, P) * (1 - clear),
        own: true,
      });
    return out;
  },
  temper: TEMPER,
};
