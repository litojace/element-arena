// Lumiwick: a balloon so vain of its toasting that the whole volcano is its
// campfire. Three drafts for the owner to choose from.
// Far to near: sky, smoke, fire, cone, columns, braziers, Lumiwick, embers.
import type { Picture, Poster, Vec } from "../../poster";
import { SCENE, LIT } from "./scene";
import { plumeBeads } from "./plume";
import { embers } from "./embers";

/** Its coals are this far under the middle of its cutout, of its height. */
const COALS = 0.3;

/** Broken basalt columns round the terrace: x, z, how thick, how tall. */
const COLUMNS = [
  [-8.3, 1, 1.25, 14],
  [-9.6, 13, 1.1, 9.4],
  [-15.5, 17, 1.2, 12.5],
  [-4.4, 18, 1.0, 3.4],
  [1.2, 22, 1.0, 1.4],
  [7.4, -1.2, 1.05, 2.3],
  [16.6, 11, 1.2, 7.2],
  [9.6, 19, 1.0, 2.6],
] as const;

/** What a draft of it says. */
interface Draft {
  pose: string;
  at: Vec;
  tall: number;
  tilt: number;
  eye: Picture["eye"];
  volcano: Vec;
  /** How large the eruption is, and which way the wind leans it. */
  plume: number;
  lean: -1 | 1;
  /** The way from Lumiwick to the crater's light, on the picture. */
  fireward: Vec;
  braziers: [Vec, Vec, Vec];
  /** The columns that would stand before the crater, moved out of the picture. */
  without?: number[];
  /** Fire streaming off its brazier: from where (x, y), how long, and turned how far (radians) from straight up. */
  trail?: [x: number, y: number, long: number, turned: number];
  /** Embers: where they come from and which way they fly. */
  from: Vec;
  wind: Vec;
}
const unit = (v: Vec) => v.map((k) => k / Math.hypot(...v)) as Vec;
const drafted = (id: string, draft: Draft): Poster => ({
  boss: id,
  scene: SCENE,
  bossLight: LIT,
  uniforms() {
    const { at, tall, volcano, plume, lean } = draft;
    return {
      uAir: 150,
      uKey: [at[0], at[1] - tall * COALS, at[2] - 0.6],
      uVolcano: volcano,
      uPlume: plume,
      uLean: lean,
      uTrail: draft.trail ?? [0, 0, 0, 0],
      uFireward: unit(draft.fireward),
      uBeads: plumeBeads(volcano, plume, lean),
      uBrazier: draft.braziers,
      uColumns: COLUMNS.map(([x, ...rest], i) => [
        draft.without?.includes(i) ? x - 60 : x,
        ...rest,
      ]),
    };
  },
  pictures: {
    hero: {
      size: [1536, 1024],
      eye: draft.eye,
      bosses: [
        {
          pose: draft.pose,
          at: draft.at,
          tall: draft.tall,
          tilt: draft.tilt,
        },
      ],
      places: {},
    },
  },
  over: (c, _picture, see) =>
    embers(c, see, {
      from: draft.from,
      wind: draft.wind,
      reach: 9,
      many: 70,
    }),
});
/** A: tipped over the crater's edge, its marshmallow in the fire's own tongue. */
const TOASTS = drafted("emberwing-a", {
  pose: "lumiwick-toasts",
  at: [-1.9, 4.5, 0],
  tall: 8.2,
  tilt: 27,
  eye: { from: [0, 0.9, -13], to: [0, 3.7, 0], tall: 43, roll: -5 },
  volcano: [22, 14, 75],
  plume: 27,
  lean: -1,
  fireward: [0.74, 0.36, 0.55],
  braziers: [
    [-1.6, 0, 9],
    [6.8, 0, 3],
    [3.2, 0, 13],
  ],
  from: [6, 2.5, 0],
  wind: [-0.9, 0.5, 0],
});
/** B: huge and near, reaching across the picture for the fire. */
const REACHES = drafted("emberwing-b", {
  pose: "lumiwick-reaches",
  at: [1.7, 4.15, -2],
  tall: 7.6,
  tilt: -8,
  eye: { from: [0, 0.9, -13], to: [0, 3.9, 0], tall: 46, roll: 5 },
  volcano: [-29, 11, 75],
  plume: 26,
  without: [0, 1, 3],
  lean: 1,
  fireward: [-0.74, 0.36, 0.55],
  braziers: [
    [-2.0, 0, 12],
    [2.6, 0, 9],
    [7.4, 0, 6],
  ],
  from: [-6, 2.5, 0],
  wind: [0.9, 0.5, 0],
});
/** C: thrown up by the blast itself, arms in the air, the crater right under it. */
const RIDES = drafted("emberwing-c", {
  pose: "lumiwick-rides",
  at: [-0.2, 6.3, 0],
  tall: 8.8,
  tilt: -24,
  eye: { from: [0, 0.9, -13], to: [0, 5.5, 0], tall: 50, roll: 4 },
  volcano: [1.5, 12, 75],
  plume: 36,
  without: [3, 4],
  lean: 1,
  fireward: [0.1, -0.85, 0.5],
  braziers: [
    [-5.6, 0, 5],
    [5.8, 0, 4],
    [8, 0, 13],
  ],
  trail: [0.45, 4.2, 4.0, Math.PI - 0.42],
  from: [0, 3, 0],
  wind: [0.1, 1, 0],
});
export const LUMIWICKS = [TOASTS, REACHES, RIDES];
