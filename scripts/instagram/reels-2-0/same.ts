/**
 * Proves that a second film of a fight is the first but for the fighters whose
 * drawing changed (README.md here, "Filming a take again"): compares the two
 * frame by frame, leaving out a circle round each of those.
 *
 *   npx tsx scripts/instagram/reels-2-0/same.ts <scene> <first.mp4> <second.mp4> <fighter's name,...>
 *
 * Says how much of the picture differs elsewhere, and writes the frames that
 * differ most, first and second side by side, to OUT/same/<scene>-<frame>.jpg.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import type { Spot } from "../../app-store/preview/battle-sim";
import { run } from "../reel-page";
import { inPicture, track } from "./camera";
import { differs, type Round } from "./differs";
import { FPS, OUT, REEL } from "./plan";
import { SCENES } from "./scenes";

/** Compared at a quarter of the size, where the film's grain is gone. */
const WIDTH = REEL.width / 4,
  HEIGHT = REEL.height / 4;
/** What a fighter, its weapon and its swing take up, in world units. */
const REACH = 130;
/** The game draws a fighter a moment after its snapshot: this many frames. */
const LATE = 8;
/** More of the picture than this differing is worth a look. */
const SOME = 0.0005;
const SHOWN = 6;

const [name, first, second, who = ""] = process.argv.slice(2);
const scene = SCENES[name];
if (!scene || !second)
  throw new Error("same: <scene> <first.mp4> <second.mp4> <names>");
const names = who.split(",").filter(Boolean);
const read = <T>(suffix: string): T =>
  JSON.parse(readFileSync(`${OUT}/dumps/${name}${suffix}.json`, "utf8"));
const where = read<Spot[][]>("-spots");
const { battle } = read<{ battle: { fighters: [string, string][] } }>("-pick");
/** The seats are me, p2, p3 … in the order of the fighters. */
const seats = names.map((n) => {
  const i = battle.fighters.findIndex(([name]) => name === n);
  if (i < 0) throw new Error(`same: nobody is called "${n}" in ${name}`);
  return i ? `p${i + 1}` : "me";
});
const shots = track(scene, where);

/** The circles left out of frame `f`: wherever each fighter just was. */
function rounds(f: number): Round[] {
  const now = scene.warm + f;
  return where
    .slice(Math.max(0, now - LATE), now + 1)
    .flat()
    .filter((spot) => seats.includes(spot.id))
    .map((spot) => {
      const { x, y } = inPicture(spot, shots[now], scene.camera);
      const high = scene.camera.widest / shots[now].z;
      return { x: x * WIDTH, y: y * HEIGHT, r: (REACH / high) * HEIGHT };
    });
}

/** `count` frames of a film from its frame `from`, small, one after another. */
function frames(film: string, from: number, count: number): Uint8Array {
  // prettier-ignore
  const { status, stdout, stderr } = spawnSync("ffmpeg", ["-v", "error", "-ss", String(from / FPS), "-i", film, "-frames:v", String(count), "-vf", `scale=${WIDTH}:${HEIGHT}:flags=area`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 2 ** 30 });
  if (status) throw new Error(`same: ${film}: ${stderr}`);
  return stdout;
}

const size = WIDTH * HEIGHT * 3;
const total = Math.round(scene.seconds * FPS);
const found: { f: number; outside: number; inside: number }[] = [];
for (let from = 0; from < total; from += FPS) {
  const count = Math.min(FPS, total - from);
  const [a, b] = [first, second].map((film) => frames(film, from, count));
  if (a.length !== count * size || b.length !== count * size)
    throw new Error(
      `same: from frame ${from}, ${first} has ${a.length / size} frames and ${second} ${b.length / size}, not ${count}`,
    );
  for (let k = 0; k < count; k++) {
    const part = [k * size, (k + 1) * size] as const;
    const f = from + k;
    found.push({
      f,
      ...differs(a.subarray(...part), b.subarray(...part), WIDTH, rounds(f)),
    });
  }
}

const percent = (share: number) => `${(100 * share).toFixed(3)}%`;
const mean = (key: "outside" | "inside") =>
  percent(found.reduce((sum, at) => sum + at[key], 0) / total);
const more = found.filter(({ outside }) => outside > SOME);
console.log(
  `${name}: ${total} frames; ${mean("outside")} of the picture differs away from ${names.join(", ") || "nobody"}, ${mean("inside")} round them; ${more.length} frames over ${percent(SOME)} away`,
);
mkdirSync(`${OUT}/same`, { recursive: true });
for (const { f, outside } of more
  .sort((a, b) => b.outside - a.outside)
  .slice(0, SHOWN)) {
  const at = String(f / FPS);
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-y", "-ss", at, "-i", first, "-ss", at, "-i", second, "-filter_complex", "hstack", "-frames:v", "1", "-q:v", "3", `${OUT}/same/${name}-${String(f).padStart(4, "0")}.jpg`]);
  console.log(`  ${(f / FPS).toFixed(2)} s: ${percent(outside)}`);
}
