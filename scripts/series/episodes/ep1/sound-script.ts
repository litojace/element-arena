/** Episode 1's sound script, as it is written to docs/series. */
import { takeOf } from "../../sound/nature";
import { soundTable } from "../../sound/script-table";
import { EPISODE_1 } from "./episode";
import { SHOTS } from "./shots";
import { EYE } from "./the-eye";

export function episode1SoundScript() {
  const { script, parts } = EPISODE_1,
    last = parts.at(-1)!,
    freeze = last.start - last.from + EYE.freeze;
  const next = Math.min(
    ...script.sounds.map((it) => it.at).filter((at) => at > freeze),
  );
  return `# Episode 1, sound script

Made from the scenes by \`npx tsx scripts/series/sound-script.mts\`: don't edit
it here, change the scene and make it again
(\`tests/unit/series-sound-script.test.ts\` fails when it is out of date).

Times are the film's, in minutes and seconds; the film is ${script.seconds.toFixed(1)} s long.
Each effect is given with how loud it is on a phone's speaker beside a spoken
line. Ambience lies well under every voice (\`check-mix.mts\` holds it there),
steps back further under a line, and holds its breath round a knock. Music
steps back under a line too.

Approved by the owner on 29 Dec 2026, for this and every later episode: near
thunder is the recording \`${takeOf("thunder-near")}\`, far thunder \`${takeOf("thunder-far")}\`.

${soundTable(EPISODE_1, SHOTS, { from: freeze, to: next })}
`;
}
