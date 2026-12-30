/**
 * Looks for a box that opens where it must not:
 *   npx tsx scripts/series/check-lid.mts
 * In every frame its lid is down on its rim, but in the one moment the story
 * lifts it. Fails if it is up anywhere else, or if that moment is gone.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { SLOTH } from "./episodes/ep1/sloth-time";
import { lookOver } from "./look-over";
import { stretchesOf } from "./stretches";

/** Less than this, in the place's units, is a sine's rounding. */
const SHUT = 0.01;
/** The one moment, in the film's seconds: up, shut, and its last little hop. */
const landing = EPISODE_1.parts.find(
  (it) => it.scene.name === "ep1-sloth-time",
)!;
const MAY_LIFT = {
  from: landing.start - landing.from + SLOTH.lands,
  to: landing.start - landing.from + SLOTH.shuts + 0.12,
};

const stretches = stretchesOf(
  EPISODE_1.parts,
  0,
  Math.round(EPISODE_1.script.seconds * FPS),
);
const up: { t: number; lid: number }[] = [];
let boxes = 0;
await lookOver(stretches, async (film, s) => {
  const { from, to } = s;
  const times = Array.from({ length: to - from }, (_, i) =>
    Number(((from + i) / FPS).toFixed(5)),
  );
  for (const { t, lids } of await film.lids(times)) {
    boxes += lids.length;
    up.push(
      ...lids.filter((lid) => Math.abs(lid) > SHUT).map((lid) => ({ t, lid })),
    );
  }
});

const meant = ({ t }: { t: number }) => t >= MAY_LIFT.from && t <= MAY_LIFT.to;
const wrong = up.filter((it) => !meant(it)).sort((a, b) => a.t - b.t);
for (const { t, lid } of wrong)
  console.log(`BROKEN ${t.toFixed(2)} s: the lid is ${lid.toFixed(1)} up`);
const lifted = up.length - wrong.length;
console.log(
  `${boxes} boxes, ${wrong.length} open where they must be shut, ${lifted} in the one place they may be`,
);
if (!lifted) console.error("The one lift the story needs is gone");
process.exit(wrong.length || !lifted ? 1 : 0);
