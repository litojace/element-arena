/**
 * Every tail that bends, in every frame of the film or from one second of it to
 * another (HANDOVER.md, "Tails"):
 *   npx tsx scripts/series/check-film-tails.mts [from to]
 * Fails where one goes through the ground or its own feet, folds over itself,
 * shows its cut root, has its flame behind its own body, or where its tip jumps
 * from one frame to the next. It tells what is meant to
 * (episodes/ep1/flames-near.ts, quick-moves.ts, tails-unseen.ts) apart.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { flameNear } from "./episodes/ep1/flames-near";
import { quickMoveOf } from "./episodes/ep1/quick-moves";
import { whyUnseen } from "./episodes/ep1/tails-unseen";
import { lookOver } from "./look-over";
import { whenOf, spellsOf, spellTold, type Seen, type Spell } from "./spells";
import { stretchesOf } from "./stretches";

/** So far a tip may go from one frame to the next, in the body's art units: a
 *  tail is about 90 long. */
const JUMPS = 24;
const JUMP = "its tip jumps";

const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const waiting = stretchesOf(
  EPISODE_1.parts,
  Math.round(from * FPS),
  Math.round(to * FPS),
);
const cuts = (EPISODE_1.script.cuts ?? []).map((cut) => Math.round(cut * FPS));
const seen: Seen[] = [];
let tails = 0;
await lookOver(waiting, async (film, s) => {
  const { from, to } = s,
    frames = Array.from({ length: to - from }, (_, i) => from + i),
    times = frames.map((frame) => Number((frame / FPS).toFixed(5)));
  const all = await film.tails(times);
  for (const [i, { tails: drawn }] of all.entries()) {
    const frame = frames[i];
    tails += drawn.length;
    for (const { who, facing, tip, faults } of drawn) {
      for (const fault of faults)
        seen.push({
          // (Its size is not part of its name.)
          name: `${who}'s tail: ${fault.replace(/[\d.]+/, "so far")}`,
          ...{ frame, what: fault },
          much: Number(/[\d.]+/.exec(fault)?.[0] ?? 1),
        });
      const before = all[i - 1]?.tails.find((it) => it.who === who);
      if (!before || before.facing !== facing || cuts.includes(frame)) continue;
      const far = Math.hypot(tip.x - before.tip.x, tip.y - before.tip.y);
      if (far > JUMPS)
        seen.push({
          ...{ frame, much: far, what: far.toFixed(0) },
          name: `${who}'s tail: ${JUMP}`,
        });
    }
  }
});
/** Why that spell is no fault, or nothing where it is one. */
function whyMeant(spell: Spell): string | undefined {
  const who = spell.name.split("'s ")[0],
    when = whenOf(spell);
  const unseen = whyUnseen(who, when);
  if (unseen) return unseen;
  if (spell.name.endsWith(JUMP)) return quickMoveOf(who, when)?.why;
  if (/its light .* behind its body/.test(spell.name))
    return flameNear(who, when, spell.worst.much);
}
let wrong = 0;
for (const it of spellsOf(seen)) {
  const why = whyMeant(it);
  if (!why) wrong++;
  console.log(why ? `${spellTold(it, "meant")}: ${why}` : spellTold(it));
}
console.log(`${tails} tails looked at, ${wrong} stretches wrong`);
if (!tails) throw new Error("No tail was drawn: the check saw nothing");
if (wrong) process.exitCode = 1;
