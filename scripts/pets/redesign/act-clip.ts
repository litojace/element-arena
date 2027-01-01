// One move of one pet as a clip at the game's pace, from several sides at
// once, drawn by the game's own rig (design review, not a check):
//   npx tsx scripts/pets/redesign/act-clip.ts pet-shellkin-classic tuck out.mp4
// VIEWS=front,front3q,side,back picks the sides, SIZE the size of one (px).
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PET_SKIN_BY_ID } from "../../../packages/shared/src/pets";
import { designOf } from "../../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../../apps/client/src/pet-redesign/registry";
import type { PetView } from "../../../apps/client/src/pets/pet-art";
import { withPage } from "../../champion-redesign/browser";
import { actsOf, drawFrame, playAct, secondsOf } from "./move-frames";

const FPS = 25;
/** It stands this long before and after (s). */
const REST = 0.5;
const [, , id, name, out] = process.argv;
const skin = id && PET_SKIN_BY_ID[id];
if (!skin || !name || !out)
  throw new Error("act-clip: <pet skin id> <move> <out.mp4>");
const act = actsOf(skin).find((a) => a.name === name);
if (!act) throw new Error(`act-clip: ${id} has no move "${name}"`);
const VIEWS = (process.env.VIEWS ?? "front,front3q,side,back").split(
  ",",
) as PetView[];
const SIZE = Number(process.env.SIZE ?? 300);
usePetDesign(skin.species, designOf(skin.species, "new") ?? null);

/** Each side's frames: standing, the move, standing. */
const films = VIEWS.map((view, v) => {
  const frames: string[] = [];
  playAct(
    skin,
    view,
    act,
    Math.round(secondsOf(act, skin.species) * FPS),
    (frame) => frames.push(drawFrame(skin, `v${v}`, act, frame)),
  );
  const still = Array<string>(Math.round(REST * FPS));
  return [
    ...still.fill(frames[0]!),
    ...frames,
    ...Array<string>(still.length).fill(frames.at(-1)!),
  ];
});
const dir = mkdtempSync(join(tmpdir(), "act-clip-"));
try {
  const width = SIZE * VIEWS.length;
  await withPage({ width, height: SIZE, scale: 1 }, async (page) => {
    for (let i = 0; i < films[0]!.length; i++) {
      const cells = films.map(
        (film) =>
          `<svg width="${SIZE}" height="${SIZE}" viewBox="-6 -14 112 112">${film[i]}</svg>`,
      );
      await page.setContent(
        `<body style="margin:0;display:flex;background:#cfe0b4">${cells.join("")}`,
      );
      await page.screenshot({
        path: join(dir, `f${String(i).padStart(4, "0")}.png`),
      });
    }
  });
  execFileSync("ffmpeg", [
    ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
    ...["-i", join(dir, "f%04d.png"), "-c:v", "libx264"],
    ...["-pix_fmt", "yuv420p", "-crf", "18", out],
  ]);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
