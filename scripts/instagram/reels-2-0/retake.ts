/**
 * Films a finished Reel again from the very fights it was made of, because the
 * game now draws something else (README.md here, "Filming a take again").
 *
 *   npx tsx scripts/instagram/reels-2-0/retake.ts <reel> [fighter's name,...]
 *
 * It never casts: OUT/dumps/ holds the kept fights. The film before stays as
 * OUT/raw/<scene>.before.mp4, and same.ts tells how the new one differs from it
 * away from the named fighters. The approved film's own sound track is laid
 * under the new picture if it is kept (OUT/sound/<reel>-kept.m4a).
 */
import { spawnSync } from "node:child_process";
import { existsSync, renameSync } from "node:fs";
import { changedIn } from "./changed";
import { COVERS, makeCover } from "./covers";
import { soundsOf } from "./mix";
import { OUT } from "./plan";
import { SCENES } from "./scenes";
import { EDITS } from "./trials";

const HERE = "scripts/instagram/reels-2-0";
const [name, changed = ""] = process.argv.slice(2);
const reel = EDITS[name];
if (!reel) throw new Error(`retake: no Reel "${name}" in reels.ts`);

const step = (
  cmd: string,
  args: string[],
  env: Record<string, string> = {},
) => {
  console.log(`retake: ${args.join(" ")}`);
  const { status } = spawnSync(cmd, args, {
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
  if (status) throw new Error(`retake: ${cmd} ${args.join(" ")} failed`);
};
const tool = (file: string, ...args: string[]) =>
  step("npx", ["tsx", `${HERE}/${file}`, ...args]);
const spec = (file: string, env: Record<string, string>) =>
  // prettier-ignore
  step("npx", ["playwright", "test", "--config", `${HERE}/playwright.config.ts`, file, "--trace", "off", "--reporter=line"], env);

/** Gives a film a finished sound track, untouched, in place of its own. */
function layUnder(film: string, track: string) {
  const whole = film.replace(/\.mp4$/, "-kept-sound.mp4");
  // prettier-ignore
  step("ffmpeg", ["-v", "error", "-y", "-i", film, "-i", track, "-map", "0:v", "-map", "1:a", "-c", "copy", "-movflags", "+faststart", whole]);
  renameSync(whole, film);
}

const shown = reel.shots.map(({ film }) => film);
const cover = COVERS[name]?.film;
const fights = [...new Set(cover ? [...shown, cover] : shown)].filter(
  (film) => SCENES[film],
);
if (!fights.length) throw new Error(`retake: ${name} has no fight to film`);
const redrawn = changedIn(
  changed.split(",").filter(Boolean),
  fights.map((film) => ({ film, fighters: SCENES[film].battle.fighters })),
);
const uncast = fights.filter(
  (film) => !existsSync(`${OUT}/dumps/${film}.json`),
);
if (uncast.length)
  throw new Error(
    `retake: ${uncast.join(", ")} not in ${OUT}/dumps: unpack the kept fights there first`,
  );

const kept = `${OUT}/sound/${name}-kept.m4a`;
// Before the long filming, so that nothing is found missing after it.
const silent = existsSync(kept)
  ? []
  : soundsOf(name, reel).filter(
      (sound) => !existsSync(`${OUT}/sound/${sound}.wav`),
    );
if (silent.length) {
  console.log(`retake: no ${silent.join(", ")} in ${OUT}/sound: rendering all`);
  spec("sound.spec.ts", { REELS: name });
}

const raw = (film: string) => `${OUT}/raw/${film}.mp4`;
const before = (film: string) => `${OUT}/raw/${film}.before.mp4`;
for (const film of fights)
  if (existsSync(raw(film))) renameSync(raw(film), before(film));
spec("record.spec.ts", { SCENES: fights.join(",") });

if (shown.includes("lineup")) tool("lineup.ts");
tool("draw.ts", name);
if (shown.includes("lineup")) step("python3", [`${HERE}/lineup-picture.py`]);
tool("edit.ts", name);
if (existsSync(kept)) layUnder(`${OUT}/${name}.mp4`, kept);
if (cover) console.log(`retake: ${makeCover(name)}`);

for (const film of fights)
  if (existsSync(before(film)))
    tool("same.ts", film, before(film), raw(film), redrawn[film].join(","));
