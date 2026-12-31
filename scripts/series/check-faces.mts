/**
 * Looks for a face that comes apart, over the whole film:
 *   npx tsx scripts/series/check-faces.mts
 * In every frame, each one's eyes, ears and headwear must sit on its head
 * where they mostly do. (Nose and mouth are drawn on the head itself.) Lists
 * each stretch where one is off, and fails if there is any.
 *
 * Nor may two of them blink at once in a beat that lives on a look
 * (shut-together.ts).
 *
 * Nor may anybody's eyes be another drawing for a picture or two, and then what
 * they were, or shut and lift for as long (eye-changes.ts).
 *
 * Then asks for some of the frames again from the last to the first: a still
 * must show what the film does, eyes open or shut, whatever was drawn before.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import {
  eyeFlashes,
  eyeFlashTold,
  liftedLids,
  type EyesDrawn,
} from "./eye-changes";
import { shutTogether } from "./shut-together";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

/** As far as a part may be off its place, in rig units (a head is 54 wide). */
const OFF = 1;
const ON_HEAD = ["ears", "earFar", "flame"] as const;
/** Moments when they are a little further off, and are meant to be. */
const MEANT = [
  // Voltkit asleep hangs its head, and the ears hang on the neck's own line:
  // a pose the owner approved. Leave it.
  { who: "voltkit right", off: 1.3, from: 131.2, to: 137.1 },
  // It lands, pressed flat for four frames, its head hanging.
  { who: "voltkit left", off: 1.4, from: 106.8, to: 107 },
] as const;
const mayBeOff = (name: string, t: number) =>
  MEANT.find(
    ({ who, from, to }) =>
      ON_HEAD.some((part) => name === `${who} ${part}`) && t >= from && t <= to,
  )?.off ?? OFF;
const { seconds } = EPISODE_1.script;
const times = Array.from({ length: Math.round(seconds * FPS) }, (_, i) =>
  Number((i / FPS).toFixed(5)),
);
/** Every so many frames are asked for again, backward. */
const AGAIN = 47;
/** As much as an eye may be open more or less than it was. */
const LIDS = 0.05;
const { seen, again } = await withServer(() =>
  withFilmPage(async (page) => {
    const film = await openFilm(page);
    return {
      seen: await film.faces(times),
      again: await film.faces(
        times.filter((_, i) => i % AGAIN === 0).reverse(),
      ),
    };
  }),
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
  const most = Math.max(...far.map((p) => p.off)),
    beyond = far.filter((p) => p.off > mayBeOff(name, p.t));
  console.log(
    `${beyond.length ? "BROKEN" : most > OFF ? "meant " : "ok    "} ${name}: at most ${most.toFixed(2)} off`,
  );
  let from = NaN,
    last = NaN;
  const tell = () => {
    if (from >= 0)
      console.log(`       ${from.toFixed(2)} to ${last.toFixed(2)} s`);
  };
  for (const { t } of beyond) {
    broken++;
    if (!(t - last < 0.1)) {
      tell();
      from = t;
    }
    last = t;
  }
  tell();
}
for (const { from, to, who, on } of shutTogether(
  seen.map(({ t, faces }) => ({ t, eyes: eyes({ t, faces }) })),
)) {
  if (on) broken++;
  console.log(
    `${on ? "BROKEN" : "seen  "} ${who.join(" and ")} shut their eyes together, ${from.toFixed(2)} to ${to.toFixed(2)} s${on ? `: ${on}` : ""}`,
  );
}
const drawn = seen.map(({ faces }): EyesDrawn =>
  Object.fromEntries(faces.map(({ id, eyes }) => [id, eyes])),
);
for (const flash of eyeFlashes(drawn)) {
  broken++;
  console.log(`BROKEN ${eyeFlashTold(flash)}`);
}
/** How open each one's eyes are, in one frame. */
function eyes({ faces }: (typeof seen)[number]) {
  return new Map(
    faces.map(({ id, parts }) => [
      id,
      parts.find(({ part }) => part === "eyes")?.high ?? 0,
    ]),
  );
}
for (const { id } of seen[0].faces)
  for (const frame of liftedLids(seen.map((it) => eyes(it).get(id)!))) {
    broken++;
    console.log(
      `BROKEN ${id}'s shut lids lift at ${(frame / FPS).toFixed(2)} s`,
    );
  }
const first = new Map(seen.map((frame) => [frame.t, eyes(frame)]));
for (const frame of again)
  for (const [id, high] of eyes(frame)) {
    const before = first.get(frame.t)!.get(id)!;
    if (Math.abs(high - before) <= LIDS) continue;
    broken++;
    console.log(
      `BROKEN ${id}'s eyes at ${frame.t.toFixed(2)} s: ${before.toFixed(2)} open in the film, ${high.toFixed(2)} when asked for again`,
    );
  }
console.log(`${seen.length} frames, ${again.length} of them twice`);
if (broken) process.exitCode = 1;
