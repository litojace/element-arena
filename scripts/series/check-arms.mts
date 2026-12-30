/**
 * Looks for an arm or a leg that is stretched, or laid on its own body like a
 * sausage, over the whole film or from one second of it to another:
 *   npx tsx scripts/series/check-arms.mts [from to]
 * In every frame, each arm in the picture is measured from shoulder to paw
 * against the same champion's arm at rest in the game, and each leg a scene
 * bends from hip to foot. Lists each stretch of frames where one is longer
 * than allowed, or closed all round where it should come out of its body
 * (engine/limb-roots.ts), and fails if there is any. It also
 * tells (without failing) where a paw jumps from one frame to the next within
 * a shot, and where one was sent too far away to get there: look at those.
 */
import { RESTING } from "./engine/resting";
import { closedOnItsBody } from "./engine/limb-roots";
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { longestAllowed } from "./episodes/ep1/longest-limbs";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

/** A paw that goes further than this in one frame jumps, in rig units. */
const JUMPS = 6;
/** Sent this much too far, a paw hangs in the air instead, in rig units. */
const TOO_FAR = 4;

const { seconds, cuts = [] } = EPISODE_1.script;
/** Whether another shot starts with this frame: no paw comes from the last. */
const isCut = (t: number) => cuts.some((cut) => Math.abs(cut - t) < 0.5 / FPS);
const [from = 0, to = seconds] = process.argv.slice(2).map(Number);
const first = Math.round(from * FPS);
const times = Array.from({ length: Math.round(to * FPS) - first }, (_, i) =>
  Number(((first + i) / FPS).toFixed(5)),
);
/** Each page takes a stretch of the film. */
const PAGES = 3;
const each = Math.ceil(times.length / PAGES);
const seen = (
  await withServer(() =>
    Promise.all(
      Array.from({ length: PAGES }, (_, i) =>
        withFilmPage(async (page) =>
          (await openFilm(page)).arms(times.slice(i * each, (i + 1) * each)),
        ),
      ),
    ),
  )
).flat();

const middle = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const push = <T,>(to: Map<string, T[]>, name: string, it: T) =>
  void (to.get(name)?.push(it) ?? to.set(name, [it]));

/** Every limb's length against its rest, and how long it may be there, by whose
 *  it is and who draws it. */
const lengths = new Map<
  string,
  { t: number; long: number; allowed: number }[]
>();
/** The rig's own: against what that arm mostly is, seen from that side. */
const rigs = new Map<string, { t: number; scale: number; allowed: number }[]>();
const jumps = new Map<string, { t: number }[]>();
const tooFar = new Map<string, { t: number }[]>();
const closed = new Map<string, { t: number }[]>();
let before = new Map<string, { x: number; y: number }>();
for (const { t, arms } of seen) {
  const now: typeof before = new Map();
  if (isCut(t)) before = now;
  for (const it of arms.bent) {
    const name = `${it.who} ${it.arm}`,
      size = it.wide / RESTING[it.who].wide;
    push(lengths, `${name}, bent by the scene`, {
      ...{ t, long: it.long, allowed: longestAllowed(it.who, it.arm, t) },
    });
    if (it.short > TOO_FAR) push(tooFar, name, { t });
    const paw = {
      x: (it.paw.x - it.from.x) / size,
      y: (it.paw.y - it.from.y) / size,
    };
    const was = before.get(name);
    if (was && Math.hypot(paw.x - was.x, paw.y - was.y) > JUMPS)
      push(jumps, name, { t });
    now.set(name, paw);
  }
  before = now;
  for (const limb of arms.limbs) {
    const name = `${limb.who} ${limb.part}`;
    if (closedOnItsBody(limb)) push(closed, name, { t });
    if (limb.part === "legL" || limb.part === "legR")
      push(lengths, `${name}, bent by the scene`, {
        ...{ t, long: limb.long },
        allowed: longestAllowed(limb.who, limb.part, t),
      });
  }
  for (const it of arms.own)
    push(rigs, `${it.id} ${it.arm}, the rig's own, ${it.facing}`, {
      t,
      scale: it.scale,
      allowed: longestAllowed(it.id, it.arm, t),
    });
}
for (const [name, at] of rigs) {
  const rest = middle(at.map((it) => it.scale));
  lengths.set(
    name,
    at.map(({ t, scale, allowed }) => ({ t, long: scale / rest, allowed })),
  );
}

/** The frames at `times`, as the stretches they make. */
function tell(times: readonly { t: number }[]) {
  const runs: { from: number; to: number }[] = [];
  for (const { t } of times) {
    const run = runs.at(-1);
    if (run && t - run.to < 1.5 / FPS) run.to = t;
    else runs.push({ from: t, to: t });
  }
  for (const { from, to } of runs)
    console.log(`       ${from.toFixed(2)} to ${to.toFixed(2)} s`);
}
let stretched = 0;
for (const [name, at] of [...lengths].sort()) {
  const over = at.filter((it) => it.long > it.allowed);
  stretched += over.length;
  const most = at.reduce((a, b) => (b.long > a.long ? b : a));
  console.log(
    `${over.length ? "TOO LONG" : "ok      "} ${name}: at most ${most.long.toFixed(3)}x, at ${most.t.toFixed(2)} s, ${at.length} frames`,
  );
  tell(over);
}
let sausages = 0;
for (const [name, at] of closed) {
  sausages += at.length;
  console.log(`CLOSED   ${name} lies on its own body with a line all round it`);
  tell(at);
}
for (const [what, found] of [
  ["jumps", jumps],
  ["is sent too far", tooFar],
] as const)
  for (const [name, at] of found) {
    console.log(`look at: ${name} ${what}`);
    tell(at);
  }
console.log(
  `${seen.length} frames, ${stretched} limbs too long, ${sausages} closed on their own body`,
);
if (stretched || sausages) process.exitCode = 1;
