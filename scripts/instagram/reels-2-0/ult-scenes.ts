/**
 * The Wed 30 Dec Reel's four ultimates, on main's live game: three foes come
 * at the caster, it casts its ultimate, and they are carried, thrown or
 * knocked down. Each on a calm court where its effect stands out; the caster
 * stands below its foes in the tall picture, so it faces us.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { Scene } from "./scene";

const FOES: [string, string][] = [
  ["moonpie_", "astrabun"],
  ["tofu_tank", "terradon"],
  ["biscuit", "sunbara"],
];

function ultScene(o: {
  caster: [string, string];
  arena: string;
  ability: string;
  starts: [number, number][];
  homes?: Record<string, [number, number]>;
  cast: number;
  blow: number;
  seconds: number;
  over: [number, number];
  high: [number, number];
  roam: number;
  seed?: number;
  lands: [number, number];
}): Scene {
  return {
    seed: o.seed,
    battle: {
      kind: "pvp",
      mode: "teams",
      sides: [0, 1, 1, 1],
      arena: o.arena,
      level: "normal",
      fighters: [o.caster, ...FOES],
      floors: [0.5, 0.35, 0.35, 0.35],
      charge: [100, 0, 0, 0],
      starts: o.starts,
    },
    seconds: o.seconds,
    warm: 50,
    // The foes come at it straight away; it holds its fire for the ultimate.
    opens: { steps: 0, fire: 0 },
    homes: o.homes,
    cues: [[o.cast, "me", ULT_SLOT, "foe"]],
    basicsOnly: true,
    hero: true,
    lands: { ability: o.ability, from: o.lands[0], to: o.lands[1] },
    blow: o.blow,
    roam: o.roam,
    camera: { closest: o.high[0], widest: o.high[1], over: o.over },
    // The game's own name plate stays off (no boxes): the Reel writes the
    // name at the top itself, till just after the cast.
    ultNames: false,
    wordsUntil: o.cast + 0.6,
  };
}

export const ULT_SCENES: Record<string, Scene> = {
  // Tidefin under the dojo's middle lantern: three foes run down at it, and
  // the wave rolls them back up into the lantern.
  "ult-riptide": ultScene({
    caster: ["lil_ember", "tidefin"],
    arena: "classic",
    ability: "riptide-wave",
    starts: [
      [800, 860],
      [738, 610],
      [800, 600],
      [862, 610],
    ],
    homes: { p2: [745, 650], p3: [800, 645], p4: [855, 650] },
    cast: 1.2,
    blow: 1.7,
    seconds: 4.0,
    over: [800, 690],
    high: [520, 565],
    roam: 48,
    lands: [1.5, 2.2],
  }),
};
