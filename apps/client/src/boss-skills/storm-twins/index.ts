// The Storm Twins' redrawn attacks: which effect each warning, each hit and
// each thing that is live in the fight has. Called for each twin in turn;
// what both share is drawn with the first.
import type { BossCast } from "../../boss-performance";
import { type Attacks, drawAttacks } from "../kit/attacks";
import { playMoment } from "../kit/calm";
import type { Follow } from "../kit/follow";
import type { Stage } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { drawShort, SHORT_LIFE, shortWarning } from "./cable";
import { CHAIN_LIFE, chainWarning, drawChain } from "./chain";
import { CLAP_LIFE, clapWarning, drawClap } from "./clap";
import {
  drawField,
  drawFieldGone,
  drawZap,
  FALLS,
  fieldsNow,
  fieldWarning,
  ZAP_LIFE,
} from "./field";
import {
  drawHoopGone,
  drawHoops,
  drawMirrorSigns,
  type Hoop,
  HOOP_GONE,
  hoopsNow,
} from "./mirror";
import { drawMoment, MOMENT_LIFE } from "./moments";
import { BURST_LIFE, drawBurst, overloadWarning } from "./overload";
import {
  type Dock,
  DOCK_GONE,
  docksNow,
  drawDockGone,
  drawHalfGone,
  drawPolarity,
  HALF_GONE,
  halvesNow,
  type Held,
} from "./polarity";
import {
  drawRope,
  drawSnapped,
  type Rope,
  ropeNow,
  ropeWarning,
  SNAPS,
} from "./rope";
import { drawRush, RUSH_LIFE, rushWarning } from "./rush";
import { isFirst } from "./twins";

const ATTACKS: Attacks = {
  "link-beam": {
    life: 0.1,
    // Its ends meet where it will be; the rope itself is the fight's (below).
    still: { warning: 1, hit: false },
    warning: ropeWarning,
    hit: () => {},
  },
  "twin-rush": {
    life: RUSH_LIFE,
    still: { warning: 0.8, hit: 0.4, over: 0.9 },
    warning: rushWarning,
    hit: drawRush,
  },
  "chain-lightning": {
    life: CHAIN_LIFE,
    still: { warning: 0.7, hit: 0.3, over: 0.65 },
    warning: chainWarning,
    hit: drawChain,
  },
  "static-field": {
    life: ZAP_LIFE,
    still: { warning: 0.9, hit: 0.1 },
    warning: fieldWarning,
    hit: drawZap,
  },
  thunderclap: {
    life: CLAP_LIFE,
    still: { warning: 0.6, hit: 0.04, over: 0.5 },
    warning: clapWarning,
    hit: drawClap,
  },
  // The Ascendant's.
  "mirror-charge": {
    life: BURST_LIFE,
    still: { warning: 0.6, hit: 0.25, over: 0.5 },
    warning: overloadWarning,
    hit: drawBurst,
  },
  "short-circuit": {
    life: SHORT_LIFE,
    // Its count of who stands on it has to be live.
    still: { warning: true, hit: 0.12, over: 0.55 },
    warning: shortWarning,
    hit: drawShort,
  },
};
/** How each thing that is gone from the fight went. */
const GONE: Record<
  string,
  { life: number; draw: (stage: Stage, g: never) => void }
> = {
  rope: { life: SNAPS, draw: (s, g: Gone & Rope) => drawSnapped(s, g) },
  field: { life: FALLS, draw: (s, g: Gone) => drawFieldGone(s, g) },
  half: { life: HALF_GONE, draw: (s, g: Gone & Held) => drawHalfGone(s, g) },
  dock: { life: DOCK_GONE, draw: (s, g: Gone & Dock) => drawDockGone(s, g) },
  hoop: { life: HOOP_GONE, draw: (s, g: Gone & Hoop) => drawHoopGone(s, g) },
};

export function drawStormTwinsSkills(
  stage: Stage,
  { landings, moments, vanished }: Follow,
  casts: readonly BossCast[],
  clock: number,
) {
  const r = stage.state.raid!,
    first = isFirst(stage),
    hoops = hoopsNow(stage),
    ropes = first ? ropeNow(stage) : [],
    fields = first ? fieldsNow(stage) : [],
    halves: Thing[] = first ? halvesNow(stage) : [],
    docks = first ? docksNow(stage) : [],
    gone = vanished.follow(
      stage.state,
      [...hoops, ...ropes, ...fields, ...halves, ...docks],
      clock,
      Math.max(...Object.values(GONE).map((g) => g.life)),
    );
  for (const [i, f] of fields.entries())
    drawField(stage, { ...f, until: r.stormFields![i].until });
  drawAttacks(stage, ATTACKS, landings, casts, clock);
  for (const rope of ropes) drawRope(stage, rope);
  drawHoops(stage, hoops);
  if (first) {
    drawPolarity(stage, gone);
    if (r.stormMirror) drawMirrorSigns(stage, r.stormMirror);
  }
  for (const g of gone)
    if (g.age < GONE[g.kind].life) GONE[g.kind].draw(stage, g as never);
  for (const m of moments.follow(stage.state, stage.boss, clock, MOMENT_LIFE))
    playMoment(stage, m, MOMENT_LIFE, drawMoment, {
      chapter: 0.62,
      beaten: 1.6,
    });
}
