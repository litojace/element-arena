/**
 * Cuts the version 1.1 Reel (README.md here): the filmed shots, crossfaded
 * on the beat, the words over them, the end card over the last shot, and
 * the sound (mix.ts). Writes OUT/update-reel.mp4, and stops if it came out
 * wrong.
 *
 *   PW_CHROMIUM=<chrome> npx tsx scripts/instagram/update-reel/edit.ts
 *
 * KEEP_PICTURE=1 keeps the last run's picture, to try another mix.
 */
import { existsSync } from "node:fs";
import { run } from "../reel-page";
import { ENCODE, addSound, checkReel } from "../reel-file";
import { WORDS, drawWords } from "./draw";
import { mix } from "./mix";
import { FPS, OUT } from "./plan";
import { CUTS, FADE_FRAMES, PRESS_AT, TOTAL_FRAMES } from "./timing";

const PICTURE = `${OUT}/picture.mp4`;
const VIDEO = `${OUT}/update-reel.mp4`;
const TOTAL = TOTAL_FRAMES / FPS;
/** Words rise this far (px) as they fade in, over this long (s). */
const RISE = { by: 26, over: 0.22 };

for (const { shot } of CUTS)
  if (!existsSync(`${OUT}/raw/${shot}.mp4`))
    throw new Error(`update-reel: ${OUT}/raw/${shot}.mp4 is not filmed yet`);

/** How long the end card's button stays down, in frames. */
const PRESSED = 5;
type Up = { name: string; from: number; to: number; in: boolean; out: boolean };
/** When each picture of words is up, in frames, and whether it fades; the first is there from the start. */
const WORDS_UP: Up[] = CUTS.flatMap(({ shot, start, frames }, i): Up[] => {
  const from = i ? start + FADE_FRAMES : 0;
  if (shot !== "end")
    return [
      {
        name: shot,
        from,
        to: start + frames - FADE_FRAMES,
        in: !!i,
        out: true,
      },
    ];
  const up = PRESS_AT + PRESSED;
  return [
    { name: "end", from, to: PRESS_AT, in: true, out: false },
    { name: "pressed", from: PRESS_AT, to: up, in: false, out: false },
    { name: "end", from: up, to: TOTAL_FRAMES, in: false, out: false },
  ];
});

function cutPicture() {
  const inputs: string[] = [];
  const chain: string[] = [];
  let n = 0;
  const add = (args: string[]) => (inputs.push(...args), n++);
  const still = (name: string) =>
    // prettier-ignore
    add(["-loop", "1", "-framerate", String(FPS), "-t", TOTAL.toFixed(3), "-i", `${WORDS}/${name}.png`]);
  const even = `fps=${FPS},setsar=1,settb=1/${FPS}`;

  for (const { shot, frames } of CUTS)
    chain.push(
      `[${add(["-i", `${OUT}/raw/${shot}.mp4`])}:v]trim=end_frame=${frames},setpts=PTS-STARTPTS,${even}[${shot}]`,
    );
  let shown: string = CUTS[0].shot;
  for (const { shot, start } of CUTS.slice(1)) {
    chain.push(
      `[${shown}][${shot}]xfade=transition=fade:duration=${FADE_FRAMES / FPS}:offset=${(start / FPS).toFixed(4)}[to-${shot}]`,
    );
    shown = `to-${shot}`;
  }
  chain.push(
    `[${shown}][${still("shade")}:v]overlay=0:0:format=yuv444[shaded]`,
  );
  shown = "shaded";
  WORDS_UP.forEach((up, i) => {
    const [a, b] = [up.from / FPS, up.to / FPS];
    const fades = [
      "format=yuva444p",
      ...(up.in ? [`fade=t=in:st=${a.toFixed(3)}:d=${RISE.over}:alpha=1`] : []),
      ...(up.out
        ? [`fade=t=out:st=${(b - 0.2).toFixed(3)}:d=0.2:alpha=1`]
        : []),
    ].join(",");
    const y = up.in
      ? `'${RISE.by}*pow(max(0,1-(t-${a.toFixed(3)})/${RISE.over}),2)'`
      : "0";
    chain.push(
      `[${still(up.name)}:v]${fades}[words${i}]`,
      `[${shown}][words${i}]overlay=0:${y}:format=yuv444:enable='between(n,${up.from},${up.to - 1})'[with${i}]`,
    );
    shown = `with${i}`;
  });
  chain.push(`[${shown}]format=yuv420p[v]`);
  // prettier-ignore
  run("ffmpeg", [
    "-v", "error", "-xerror", "-y", ...inputs,
    "-filter_complex", chain.join(";"), "-map", "[v]",
    "-frames:v", String(TOTAL_FRAMES), "-r", String(FPS), ...ENCODE, PICTURE,
  ]);
}

if (!process.env.KEEP_PICTURE) {
  await drawWords();
  cutPicture();
}
for (const { shot, start, frames } of CUTS)
  console.log(
    `  ${(start / FPS).toFixed(2)} to ${((start + frames) / FPS).toFixed(2)} s  ${shot}`,
  );
addSound(PICTURE, mix(), VIDEO, TOTAL, 1.2);
checkReel(VIDEO, TOTAL);
