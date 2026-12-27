/**
 * One stretch orb-match-search.ts found, played again from its seed: the
 * whole state of the match as it opens (for the film to go on from), and
 * where the ball and the bots are on the way to its goal (to look it over).
 * It plays the stretch from that state too, and stops if a hair differs.
 *
 *   npx tsx scripts/instagram/reels-2-0/tools/orb-match-replay.ts <seed> <from> <till> <file.json>
 */
import { writeFileSync } from "node:fs";
import { newMatch, seededDice } from "../../../perf/plaza-bots-alone";
import { PLAZA_STEP_MS } from "../../../../packages/shared/src/plaza";

const [seed, from, till] = process.argv.slice(2, 5).map(Number),
  file = process.argv[5];
const picture = (game: ReturnType<typeof newMatch>) => ({
  ball: [game.match.ball.x, game.match.ball.y, game.match.ball.z],
  bots: game.match.bots.map((b) => [b.body.x, b.body.y, b.body.stun]),
  score: [...game.score],
});
const game = newMatch(seededDice(seed));
let ms = PLAZA_STEP_MS;
for (; ms <= from * 1000 + 1e-6; ms += PLAZA_STEP_MS) game.step(ms, []);
const open = JSON.parse(
  JSON.stringify({ match: game.match, score: game.score }),
);
const again = newMatch(seededDice(1));
Object.assign(again.match, structuredClone(open.match));
again.score.splice(0, 2, ...open.score);
const path = [{ t: 0, ...picture(game) }];
let frame = 0,
  over = false;
for (; ms <= till * 1000; ms += PLAZA_STEP_MS) {
  over ||= game.step(ms, []).length > 0;
  again.step(ms, []);
  const now = picture(game);
  // (After the goal the dice differ: the next shots go elsewhere.)
  if (!over && JSON.stringify(now) !== JSON.stringify(picture(again)))
    throw new Error(`played again, it differs at ${ms / 1000} s`);
  const t = ms / 1000 - from;
  if (t * 30 >= frame + 1) path.push({ t, ...now }) && frame++;
}
console.log(`the same from its opening state: ${path.length} frames`);
const ball = path.map((p) => p.ball.slice(0, 2).map(Math.round));
writeFileSync(file, JSON.stringify({ seed, from, till, open, ball, path }));
