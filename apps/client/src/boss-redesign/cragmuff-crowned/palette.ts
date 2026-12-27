// What the crowned ram is made of: the raid's own wool, face and hooves
// (../cragmuff/palette.ts), clearer amber, and the pillar it wears.
import type { Ramp } from "../kit/color";
import { rgb, type Rgb } from "../kit/color";
import {
  ASCENDANT as EVOLVED,
  RAID as TODAY,
  type Fire,
  type Materials,
} from "../cragmuff/palette";

export interface Stuff extends Materials {
  /** The pillar's courses, and the older, grayer stone of its foot. */
  course: Ramp;
  base: Ramp;
  moss: Ramp;
  /** The stud every pillar of the coliseum wears. */
  gold: Ramp;
  /** The pen, and the light in the crown's cracks: edge, heat, heart. */
  pen: Rgb;
  crack: Fire;
  /** Cracks its crown has before anything breaks it: how wide, how far down. */
  split?: { crack: number; down: number };
}
export const RAID: Stuff = {
  ...TODAY,
  amber: ["#7a2c03", "#b85408", "#ea8a10", "#ffb52e", "#ffd766", "#fff2b8"],
  course: ["#5a452f", "#8d7352", "#bfa27a", "#dcc49a", "#f0dfbc", "#fff6de"],
  base: ["#3d3630", "#625a51", "#8c8377", "#b0a798", "#d0c8b8", "#ece5d6"],
  moss: ["#26361a", "#3f5a24", "#5f7f34", "#86a34c", "#b5c878"],
  gold: ["#6b3206", "#b06a0e", "#eaa523", "#ffd75c", "#fff6c4"],
  pen: rgb(TODAY.line),
  crack: ["#7a2606", "#ff8a14", "#fff0ae"],
};
/** Ascendant: obsidian wool, and a pillar of burnt basalt split by magma. */
export const ASCENDANT: Stuff = {
  ...EVOLVED,
  course: ["#17111a", "#2b222d", "#433743", "#61525f", "#847382", "#ae9ca9"],
  base: ["#0f0c13", "#1d1922", "#302a37", "#4a4352", "#6a6272", "#938b9b"],
  moss: ["#17111a", "#2b222d", "#433743", "#61525f", "#847382"],
  gold: ["#4a1c06", "#8f3a0a", "#d8741a", "#ffb03c", "#ffe9a8"],
  pen: rgb(EVOLVED.line),
  crack: ["#4a0a02", "#ff5410", "#ffdf8a"],
  split: { crack: 0.07, down: -10 },
};
/** The same, once its light has gone out. */
export const goneOut = (m: Stuff): Stuff => ({
  ...m,
  amber: m.dim,
  crack: [m.dim[0], m.dim[1], m.dim[2]],
});
