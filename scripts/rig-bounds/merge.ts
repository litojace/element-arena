// Join the measured rig boxes of the two branches of an open git merge,
// instead of measuring every champion again (docs/rig-bounds.md, "When two
// branches measured"). Settle every other file first, then, with the merge
// still open:
//
//   npx tsx scripts/rig-bounds/merge.ts
import { execFileSync } from "node:child_process";
import { dirname, relative } from "node:path";
import {
  BOUNDS_FILE,
  INPUTS_FILE,
  MEASURE_COMMAND,
  compactLooks,
  expandLooks,
  parseBounds,
  sorted,
  writeBounds,
  writeInputs,
} from "./files";
import { joinMeasured } from "./join";

if (process.env.VISUAL_CAST)
  throw new Error("merge.ts joins the 2.0 champions' boxes only");
const git = (...args: string[]) =>
  execFileSync("git", args, {
    cwd: dirname(INPUTS_FILE),
    encoding: "utf8",
    maxBuffer: 1 << 28,
  });
const top = git("rev-parse", "--show-toplevel").trim();
/** Both files as a commit has them. */
const at = (commit: string) => {
  const show = (file: string) =>
    git("show", `${commit}:${relative(top, file)}`);
  const { looks, ...how } = parseBounds(
    show(BOUNDS_FILE),
    `${BOUNDS_FILE} at ${commit}`,
  );
  return {
    how,
    looks: expandLooks(looks),
    prints: JSON.parse(show(INPUTS_FILE)).looks as Record<string, string>,
  };
};

const ours = at("HEAD"),
  theirs = at("MERGE_HEAD");
if (JSON.stringify(ours.how) !== JSON.stringify(theirs.how))
  throw new Error(
    `The branches measured differently (${JSON.stringify(ours.how)}, ${JSON.stringify(theirs.how)}): measure every champion with ${MEASURE_COMMAND}`,
  );
// The drawings read the boxes' module, which git left full of conflict marks.
writeBounds({ ...ours.how, looks: sorted(compactLooks(ours.looks)) });
const { lookFingerprint, rigLooks } =
  await import("../../apps/client/src/animation/rig-drawings");
const now = Object.fromEntries(
  rigLooks().map((look) => [look.key, lookFingerprint(look)]),
);
const { prints, looks, stale } = joinMeasured(now, [ours, theirs]);
writeBounds({ ...ours.how, looks: sorted(compactLooks(looks)) });
writeInputs(sorted(prints));
console.log(
  `${Object.keys(now).length - stale.length} of ${Object.keys(now).length} looks joined.`,
);
if (stale.length) {
  const champions = [...new Set(stale.map((key) => key.split("~")[0]))];
  console.error(
    `Neither branch measured these as they are drawn now:\n  ${stale.join("\n  ")}\nRun: CHAMPIONS=${champions.join(",")} ${MEASURE_COMMAND}`,
  );
  process.exitCode = 1;
}
