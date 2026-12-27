/**
 * Looks for a face that comes apart, over the whole film:
 *   npx tsx scripts/series/check-faces.mts
 * In every frame, each one's eyes, ears and headwear must sit on its head
 * where they mostly do. (Nose and mouth are drawn on the head itself.) Lists
 * each stretch where one is off, and fails if there is any.
 */
import { FPS } from "./engine/scene";
import { voiceStyleFrom } from "./engine/voice-style";
import { episode1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

/** As far as a part may be off its place, in rig units (a head is 54 wide). */
const OFF = 1;
const { seconds } = episode1(voiceStyleFrom()).script;
const times = Array.from({ length: Math.round(seconds * FPS) }, (_, i) =>
  Number((i / FPS).toFixed(5)),
);
const seen = await withServer(() =>
  withFilmPage(async (page) => (await openFilm(page, "words")).faces(times)),
);

const middle = (values: number[]) =>
  values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
/** Every part's places over the film, by whose it is and which way it looks. */
const places = new Map<string, { t: number; across: number; up: number }[]>();
for (const { t, faces } of seen)
  for (const { id, facing, parts } of faces)
    for (const { part, across, up } of parts) {
      const name = `${id} ${facing} ${part}`;
      if (!places.has(name)) places.set(name, []);
      places.get(name)!.push({ t, across, up });
    }
let broken = 0;
for (const [name, at] of places) {
  const rest = {
    across: middle(at.map((p) => p.across)),
    up: middle(at.map((p) => p.up)),
  };
  const far = at.map((p) => ({
    t: p.t,
    off: Math.hypot(p.across - rest.across, p.up - rest.up),
  }));
  const most = Math.max(...far.map((p) => p.off));
  console.log(
    `${most > OFF ? "BROKEN" : "ok    "} ${name}: at most ${most.toFixed(2)} off`,
  );
  let from = NaN,
    last = NaN;
  const tell = () => {
    if (from >= 0)
      console.log(`       ${from.toFixed(2)} to ${last.toFixed(2)} s`);
  };
  for (const { t } of far.filter((p) => p.off > OFF)) {
    broken++;
    if (!(t - last < 0.1)) {
      tell();
      from = t;
    }
    last = t;
  }
  tell();
}
console.log(`${seen.length} frames`);
if (broken) process.exitCode = 1;
